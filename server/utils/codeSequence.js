import Category from '../models/Category.js';
import Product from '../models/Product.js';

/**
 * Computes numeric category code info and base SKU prefix following the store's
 * 3-digit category code convention (e.g., "140" -> base 1400, products 1401+).
 */
export const computeCategoryBase = (categoryCode) => {
  const str = String(categoryCode || '').trim();
  const num = parseInt(str, 10);
  if (!str || isNaN(num) || !/^\d+$/.test(str)) {
    return { isNumeric: false, num: NaN, base: null, str };
  }
  return {
    isNumeric: true,
    num,
    base: str.length === 3 ? num * 10 : num,
    str,
  };
};

/**
 * Extracts 1-based sequence number from a product SKU within its category.
 */
export const extractProductSeq = (sku, categoryCode) => {
  if (!sku || !categoryCode) return null;
  const skuStr = String(sku).trim();
  const { isNumeric, base, str } = computeCategoryBase(categoryCode);

  if (isNumeric && base !== null && /^\d+$/.test(skuStr)) {
    const pSkuNum = parseInt(skuStr, 10);
    if (!isNaN(pSkuNum) && pSkuNum > base && pSkuNum < base + 100) {
      return pSkuNum - base;
    }
    return null;
  }

  if (skuStr.startsWith(str)) {
    const seqStr = skuStr.substring(str.length).trim();
    if (/^\d+$/.test(seqStr)) {
      return parseInt(seqStr, 10);
    }
  }
  return null;
};

/**
 * Formats a product SKU given categoryCode and 1-based sequence number.
 */
export const formatProductSku = (categoryCode, seq) => {
  const { isNumeric, base, str } = computeCategoryBase(categoryCode);
  if (isNumeric && base !== null) {
    return (base + seq).toString();
  }
  return `${str}${seq}`;
};

/**
 * Executes updates on unique-indexed fields in two phases (temp unique key first,
 * then final key) so MongoDB unique constraints never collide mid-shift.
 */
const runTwoPhaseBulkWrite = async (batches) => {
  const activeBatches = batches.filter((b) => b.updates.length > 0);
  if (activeBatches.length === 0) return;

  for (const { Model, updates, buildTempSet } of activeBatches) {
    await Model.bulkWrite(
      updates.map((u) => ({
        updateOne: {
          filter: { _id: u.id },
          update: { $set: buildTempSet(u) },
        },
      }))
    );
  }

  for (const { Model, updates, buildFinalSet } of activeBatches) {
    await Model.bulkWrite(
      updates.map((u) => ({
        updateOne: {
          filter: { _id: u.id },
          update: { $set: buildFinalSet(u) },
        },
      }))
    );
  }
};

/**
 * After deleting a category with `deletedCategoryCode` (e.g. "140"), shifts all
 * higher numeric categories down (e.g. "150" -> "140", "160" -> "150") and
 * updates SKUs of products inside those shifted categories (e.g. 1501 -> 1401).
 */
export const resequenceCategoriesAfterDelete = async (deletedCategoryCode) => {
  const deletedInfo = computeCategoryBase(deletedCategoryCode);
  if (!deletedInfo.isNumeric) return;

  const allCategories = await Category.find({}, '_id categoryCode');
  const higherCategories = allCategories
    .map((cat) => ({
      cat,
      info: computeCategoryBase(cat.categoryCode),
    }))
    .filter(({ info }) => info.isNumeric && info.num > deletedInfo.num)
    .sort((a, b) => a.info.num - b.info.num);

  if (higherCategories.length === 0) return;

  const categoryUpdates = higherCategories
    .map(({ cat, info }, idx) => {
      const newCode = (deletedInfo.num + idx * 10).toString();
      return {
        id: cat._id,
        oldCode: info.str,
        newCode,
      };
    })
    .filter((u) => u.oldCode !== u.newCode);

  if (categoryUpdates.length === 0) return;

  const catUpdateMap = new Map(categoryUpdates.map((u) => [String(u.id), u]));
  const productsToCheck = await Product.find(
    { category: { $in: categoryUpdates.map((u) => u.id) } },
    '_id category sku code'
  );

  const productUpdates = [];
  for (const prod of productsToCheck) {
    const catShift = catUpdateMap.get(String(prod.category));
    if (!catShift) continue;
    const seq = extractProductSeq(prod.sku, catShift.oldCode);
    if (seq === null) continue;
    const newSku = formatProductSku(catShift.newCode, seq);
    if (newSku && newSku !== prod.sku) {
      productUpdates.push({
        id: prod._id,
        newSku,
      });
    }
  }

  await runTwoPhaseBulkWrite([
    {
      Model: Category,
      updates: categoryUpdates,
      buildTempSet: (u) => ({ categoryCode: `__tmp_cat_${u.id}` }),
      buildFinalSet: (u) => ({ categoryCode: u.newCode }),
    },
    {
      Model: Product,
      updates: productUpdates,
      buildTempSet: (u) => ({ sku: `__tmp_sku_${u.id}`, code: `__tmp_sku_${u.id}` }),
      buildFinalSet: (u) => ({ sku: u.newSku, code: u.newSku }),
    },
  ]);
};

/**
 * After deleting a product with `deletedSku` in `categoryId`, shifts all higher-sequence
 * products in the same category down cleanly (e.g. 1405 -> 1404, 1406 -> 1405).
 */
export const resequenceProductsInCategoryAfterDelete = async (categoryId, deletedSku) => {
  if (!categoryId || !deletedSku) return;
  const cat = await Category.findById(categoryId, 'categoryCode');
  if (!cat || !cat.categoryCode) return;

  const deletedSeq = extractProductSeq(deletedSku, cat.categoryCode);
  if (deletedSeq === null) return;

  const siblings = await Product.find({ category: categoryId }, '_id sku code createdAt');
  const higherSiblings = siblings
    .map((prod) => ({
      prod,
      seq: extractProductSeq(prod.sku, cat.categoryCode),
    }))
    .filter(({ seq }) => seq !== null && seq > deletedSeq)
    .sort((a, b) => {
      if (a.seq !== b.seq) return a.seq - b.seq;
      return new Date(a.prod.createdAt || 0).getTime() - new Date(b.prod.createdAt || 0).getTime();
    });

  if (higherSiblings.length === 0) return;

  const productUpdates = higherSiblings
    .map(({ prod }, idx) => {
      const targetSeq = deletedSeq + idx;
      const newSku = formatProductSku(cat.categoryCode, targetSeq);
      return {
        id: prod._id,
        oldSku: prod.sku,
        newSku,
      };
    })
    .filter((u) => u.newSku !== u.oldSku);

  await runTwoPhaseBulkWrite([
    {
      Model: Product,
      updates: productUpdates,
      buildTempSet: (u) => ({ sku: `__tmp_sku_${u.id}`, code: `__tmp_sku_${u.id}` }),
      buildFinalSet: (u) => ({ sku: u.newSku, code: u.newSku }),
    },
  ]);
};
