/**
 * Generate and download / print order invoice PDF in GST Tax Invoice format
 * Uses html2canvas + jsPDF for A4 portrait rendering
 */

export interface OrderItem {
  productName: string;
  quantity: number;
  price: number;
  originalPrice?: number;
  hasDiscount?: boolean;
  netRate?: number;
  displayNetRate?: boolean;
}

export interface OrderData {
  orderNumber: string;
  customerName: string;
  customerEmail?: string;
  customerPhone: string;
  customerTaxId?: string;
  preferredTransport?: string;
  deliveryAddress: string;
  state?: string;
  district?: string;
  items: OrderItem[];
  subtotal?: number;
  discountPercent?: number;
  total?: number;
  packingCharge?: number;
  gstAmount?: number;
  gstPercent?: number;
  applyGst?: boolean;
  date: string;
  siteName?: string;
  companyName?: string;
  shopTagline?: string;
  siteAddress?: string;
  sitePhone?: string;
  siteEmail?: string;
  siteWebsite?: string;
  gstNumber?: string;
  hsnCode?: string;
  dispatchFrom?: string;
  authorizedSignatory?: string;
}

function escapeHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatInvoiceDate(dateStr: string): string {
  if (!dateStr) {
    const now = new Date();
    const dd = String(now.getDate()).padStart(2, '0');
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    return `${dd}-${mm}-${now.getFullYear()}`;
  }
  // Normalize dd/mm/yyyy or yyyy-mm-dd -> dd-mm-yyyy
  const datePart = String(dateStr).split(' ')[0].split('T')[0];
  if (/^\d{4}-\d{1,2}-\d{1,2}$/.test(datePart)) {
    const [y, m, d] = datePart.split('-');
    return `${d.padStart(2, '0')}-${m.padStart(2, '0')}-${y}`;
  }
  if (/^\d{1,2}[/-]\d{1,2}[/-]\d{2,4}$/.test(datePart)) {
    const parts = datePart.split(/[/-]/);
    return `${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}-${parts[2]}`;
  }
  return datePart;
}

export function downloadOrderReceiptPDF(orderData: OrderData, copies: number = 1) {
  const html = generateReceiptHTML(orderData, copies);

  const tempDiv = document.createElement('div');
  tempDiv.innerHTML = html;
  tempDiv.style.position = 'absolute';
  tempDiv.style.left = '-9999px';
  tempDiv.style.width = '210mm';
  document.body.appendChild(tempDiv);

  const cleanup = () => {
    if (document.body.contains(tempDiv)) {
      document.body.removeChild(tempDiv);
    }
  };

  try {
    import('html2canvas')
      .then((html2canvas) => {
        html2canvas
          .default(tempDiv, {
            allowTaint: true,
            useCORS: true,
            scale: 1.75,
            backgroundColor: '#ffffff',
          })
          .then((canvas) => {
            import('jspdf')
              .then((jsPDF) => {
                const pdf = new jsPDF.jsPDF({
                  orientation: 'portrait',
                  unit: 'mm',
                  format: 'a4',
                  compress: true,
                });

                const imgData = canvas.toDataURL('image/jpeg', 0.9);
                const pdfWidth = pdf.internal.pageSize.getWidth();
                const pdfHeight = pdf.internal.pageSize.getHeight();
                const imgWidth = pdfWidth;
                const imgHeight = (canvas.height * imgWidth) / canvas.width;
                const pageHeight = pdfHeight;

                let heightLeft = imgHeight;
                let position = 0;

                pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'MEDIUM');
                heightLeft -= pageHeight;

                while (heightLeft > 0.5) {
                  position -= pageHeight;
                  pdf.addPage();
                  pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'MEDIUM');
                  heightLeft -= pageHeight;
                }

                const currentYear = new Date().getFullYear();
                pdf.save(`Invoice_${orderData.orderNumber || currentYear}.pdf`);
                cleanup();
              })
              .catch(() => {
                printOrderReceipt(orderData);
                cleanup();
              });
          })
          .catch(() => {
            printOrderReceipt(orderData);
            cleanup();
          });
      })
      .catch(() => {
        printOrderReceipt(orderData);
        cleanup();
      });
  } catch {
    printOrderReceipt(orderData);
    cleanup();
  }
}

export function printOrderReceipt(orderData: OrderData, copies: number = 1) {
  const html = generateReceiptHTML(orderData, copies);
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow?.document;
  if (iframeDoc) {
    iframeDoc.open();
    iframeDoc.write(html);
    iframeDoc.close();

    setTimeout(() => {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
      setTimeout(() => {
        if (document.body.contains(iframe)) {
          document.body.removeChild(iframe);
        }
      }, 1000);
    }, 600);
  }
}

export function promptAndPrintOrderReceipt(orderData: OrderData) {
  printOrderReceipt(orderData, 1);
}

export function promptAndDownloadOrderReceiptPDF(orderData: OrderData) {
  downloadOrderReceiptPDF(orderData, 1);
}

function numberToWords(n: number): string {
  const ones = [
    '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine',
    'Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen',
  ];
  const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];
  const rounded = Math.round(n);
  if (rounded === 0) return 'Zero Only';

  const convert = (num: number): string => {
    if (num < 20) return ones[num];
    if (num < 100) return tens[Math.floor(num / 10)] + (num % 10 ? ' ' + ones[num % 10] : '');
    if (num < 1000) return ones[Math.floor(num / 100)] + ' Hundred' + (num % 100 ? ' ' + convert(num % 100) : '');
    if (num < 100000) return convert(Math.floor(num / 1000)) + ' Thousand' + (num % 1000 ? ' ' + convert(num % 1000) : '');
    if (num < 10000000) return convert(Math.floor(num / 100000)) + ' Lakh' + (num % 100000 ? ' ' + convert(num % 100000) : '');
    return convert(Math.floor(num / 10000000)) + ' Crore' + (num % 10000000 ? ' ' + convert(num % 10000000) : '');
  };

  return `${convert(rounded)} Only`;
}

function generateReceiptHTML(order: OrderData, copies: number = 1): string {
  const allItems = order.items || [];
  const discountPct = order.discountPercent || 0;

  const formatFixed = (num: number) => Number(num || 0).toFixed(2);

  let computedSubTotal = 0;
  const rowsHTML: string[] = [];

  allItems.forEach((item, idx) => {
    const isNetRate =
      (item.displayNetRate === true || String(item.displayNetRate) === 'true') &&
      item.netRate !== undefined &&
      item.netRate > 0;

    let rate = isNetRate ? Number(item.netRate) : Number(item.price || 0);
    const origPrice = item.originalPrice !== undefined ? Number(item.originalPrice) : rate;

    if (!isNetRate && origPrice === rate && discountPct > 0 && item.hasDiscount !== false) {
      rate = Math.round(origPrice * (1 - discountPct / 100));
    }

    const qty = Number(item.quantity || 1);
    const amount = rate * qty;
    computedSubTotal += amount;

    rowsHTML.push(`
      <tr>
        <td class="col-sno">${idx + 1}</td>
        <td class="col-name">${escapeHtml(item.productName)}</td>
        <td class="col-qty">${qty}</td>
        <td class="col-rate">${formatFixed(rate)}</td>
        <td class="col-amt">${formatFixed(amount)}</td>
      </tr>
    `);
  });

  const subTotal = order.subtotal !== undefined && order.subtotal > 0 ? Number(order.subtotal) : computedSubTotal;
  const packingCharge = Number(order.packingCharge || 0);

  const gstPct = Number(order.gstPercent ?? 18);
  let gstAmount = 0;
  if (order.gstAmount !== undefined && order.gstAmount > 0) {
    gstAmount = Number(order.gstAmount);
  } else if (order.applyGst) {
    gstAmount = Math.round(subTotal * (gstPct / 100) * 100) / 100;
  }

  const exactTotal = subTotal + packingCharge + gstAmount;
  const grandTotal = order.total && order.total > 0 && Math.abs(order.total - exactTotal) < 2
    ? Math.round(order.total)
    : Math.round(exactTotal);
  const roundOff = Number((grandTotal - exactTotal).toFixed(2));
  const inWords = numberToWords(grandTotal);

  const MAX_FIRST_AND_LAST = 22;
  const MAX_MULTI = 30;
  const pages: { rows: string[]; isFirst: boolean; isLast: boolean }[] = [];

  if (rowsHTML.length <= MAX_FIRST_AND_LAST) {
    pages.push({ rows: rowsHTML, isFirst: true, isLast: true });
  } else {
    let cursor = 0;
    let first = true;
    while (cursor < rowsHTML.length) {
      const remaining = rowsHTML.length - cursor;
      const limit = first ? MAX_MULTI : MAX_MULTI;
      if (remaining <= MAX_FIRST_AND_LAST) {
        pages.push({ rows: rowsHTML.slice(cursor), isFirst: first, isLast: true });
        break;
      }
      pages.push({ rows: rowsHTML.slice(cursor, cursor + limit), isFirst: first, isLast: false });
      cursor += limit;
      first = false;
    }
    if (!pages[pages.length - 1].isLast) {
      pages.push({ rows: [], isFirst: false, isLast: true });
    }
  }

  const shopName = escapeHtml(
    (order.companyName?.trim() || order.siteName?.trim() || 'THULASI CRACKERS').toUpperCase()
  );
  const shopTagline = escapeHtml(
    order.shopTagline?.trim() || 'Fireworks Whole Sale & Retail & Gift Boxes'
  );
  const shopAddress = escapeHtml(
    (order.siteAddress?.trim() || 'Sattur, Virudhunagar District, Tamil Nadu').toUpperCase()
  );
  const shopGst = escapeHtml((order.gstNumber || '').trim().toUpperCase());
  const hsnCode = escapeHtml((order.hsnCode || '3604').trim());
  const dispatchFrom = escapeHtml((order.dispatchFrom || 'SIVAKASI').trim().toUpperCase());
  const despatchTo = escapeHtml(
    (order.district || order.state || order.deliveryAddress?.split(',').pop() || '').trim().toUpperCase()
  );
  const authorizedSignatory = escapeHtml(order.authorizedSignatory?.trim() || 'Authorized Signature');
  const formattedDate = escapeHtml(formatInvoiceDate(order.date));

  const pinSvg = `<svg width="11" height="11" viewBox="0 0 24 24" fill="#334155" style="display: block;"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/></svg>`;

  const singleInvoicePagesHTML = pages
    .map((page) => {
      const headerSection = page.isFirst
        ? `
          <div class="shop-header">
            <div class="shop-title">${shopName}</div>
            <div class="shop-tagline">${shopTagline}</div>
            <table class="address-table">
              <tr>
                <td class="pin-cell">${pinSvg}</td>
                <td class="addr-cell">${shopAddress}</td>
              </tr>
            </table>
            ${shopGst ? `<div class="shop-gstin">GSTIN : ${shopGst}</div>` : ''}
          </div>

          <div class="party-row">
            <table class="party-left">
              <tr>
                <td class="lbl">Name</td>
                <td class="sep">:</td>
                <td class="val">${escapeHtml(order.customerName.toUpperCase())}</td>
              </tr>
              <tr>
                <td class="lbl" valign="top">Address</td>
                <td class="sep" valign="top">:</td>
                <td class="val">${escapeHtml(order.deliveryAddress.toUpperCase())}</td>
              </tr>
              <tr>
                <td class="lbl">GSTIN</td>
                <td class="sep">:</td>
                <td class="val">${escapeHtml((order.customerTaxId || '').toUpperCase())}</td>
              </tr>
              <tr>
                <td class="lbl">Contact</td>
                <td class="sep">:</td>
                <td class="val">${escapeHtml(order.customerPhone || '')}</td>
              </tr>
            </table>
            <div class="party-right">
              <div><strong>Invoice No : ${escapeHtml(order.orderNumber)}</strong></div>
              <div><strong>Date : ${formattedDate}</strong></div>
            </div>
          </div>
        `
        : '';

      const footerSection = page.isLast
        ? `
          <div class="summary-split">
            <div class="summary-hsn">
              HSN CODE : ${hsnCode}
            </div>
            <div class="summary-totals">
              <div class="t-row">
                <span>Sub Total :</span>
                <span>${formatFixed(subTotal)}</span>
              </div>
              ${
                packingCharge > 0
                  ? `<div class="t-row"><span>Packing :</span><span>${formatFixed(packingCharge)}</span></div>`
                  : ''
              }
              <div class="t-row">
                <span>IGST ${gstPct} % :</span>
                <span>${formatFixed(gstAmount)}</span>
              </div>
              <div class="t-row">
                <span>Round off :</span>
                <span>${formatFixed(roundOff)}</span>
              </div>
              <div class="t-row t-grand">
                <span>Grant total :</span>
                <span>${formatFixed(grandTotal)}</span>
              </div>
            </div>
          </div>

          <div class="words-row">
            ${escapeHtml(inWords)}
          </div>

          <div class="bottom-row">
            <div class="transport-box">
              <div>Transport:${order.preferredTransport ? ' ' + escapeHtml(order.preferredTransport.toUpperCase()) : ''}</div>
              <div>Despatch from: ${dispatchFrom}</div>
              <div>Despatch to: ${despatchTo}</div>
            </div>
            <div class="sig-box">
              <div class="sig-label">${authorizedSignatory}</div>
            </div>
          </div>
        `
        : '';

      return `
        <div class="page">
          <div class="invoice-frame">
            ${headerSection}
            <div class="table-wrap">
              <div class="col-guides">
                <div class="g-sno"></div>
                <div class="g-name"></div>
                <div class="g-qty"></div>
                <div class="g-rate"></div>
                <div class="g-amt"></div>
              </div>
              <table class="items-table">
                <thead>
                  <tr>
                    <th class="col-sno" style="text-align:center;">S.No</th>
                    <th class="col-name" style="text-align:center;">Particulars</th>
                    <th class="col-qty" style="text-align:center;">Qty</th>
                    <th class="col-rate" style="text-align:center;">Rate</th>
                    <th class="col-amt" style="text-align:center;">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  ${page.rows.join('')}
                </tbody>
              </table>
            </div>
            ${footerSection}
          </div>
        </div>
      `;
    })
    .join('');

  let allCopiesHTML = '';
  for (let c = 0; c < copies; c++) {
    allCopiesHTML += singleInvoicePagesHTML;
  }

  return `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<style>
@page {
  size: A4;
  margin: 0;
}
* {
  box-sizing: border-box;
}
body {
  margin: 0;
  padding: 0;
  background: #ffffff;
  color: #111827;
  font-family: Arial, Helvetica, sans-serif;
  -webkit-print-color-adjust: exact;
  print-color-adjust: exact;
}
.page {
  width: 210mm;
  height: 297mm;
  padding: 12mm 11mm;
  margin: 0 auto;
  background: #ffffff;
  page-break-after: always;
  display: flex;
  flex-direction: column;
}
.invoice-frame {
  border: 1.4px solid #1e293b;
  flex: 1;
  display: flex;
  flex-direction: column;
  width: 100%;
  overflow: hidden;
}
.shop-header {
  text-align: center;
  padding: 10px 14px 8px 14px;
  border-bottom: 1.4px solid #1e293b;
}
.shop-title {
  font-family: Georgia, 'Times New Roman', serif;
  font-size: 22px;
  font-weight: 800;
  color: #111827;
  letter-spacing: 0.8px;
}
.shop-tagline {
  font-size: 12.5px;
  font-weight: 700;
  color: #1f2937;
  margin-top: 3px;
}
.address-table {
  margin: 4px auto 0 auto;
  border-collapse: collapse;
  max-width: 86%;
}
.address-table td.pin-cell {
  vertical-align: top;
  padding: 2px 5px 0 0;
  width: 16px;
}
.address-table td.addr-cell {
  vertical-align: top;
  text-align: center;
  font-size: 10.5px;
  font-weight: 600;
  color: #1f2937;
  line-height: 1.38;
}
.shop-gstin {
  font-size: 12px;
  font-weight: 800;
  color: #111827;
  margin-top: 4px;
  letter-spacing: 0.4px;
}
.party-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 8px 10px;
  border-bottom: 1.4px solid #1e293b;
  font-size: 11.5px;
  line-height: 1.45;
}
.party-left {
  width: 66%;
  border-collapse: collapse;
  font-size: 11.5px;
}
.party-left td {
  padding: 1px 2px;
}
.party-left td.lbl {
  width: 78px;
  font-weight: 600;
}
.party-left td.sep {
  width: 12px;
  font-weight: 600;
}
.party-left td.val {
  font-weight: 700;
}
.party-right {
  width: 32%;
  text-align: left;
  font-size: 12px;
  line-height: 1.6;
  padding-top: 1px;
}
.table-wrap {
  position: relative;
  flex: 1;
  width: 100%;
  display: flex;
  flex-direction: column;
}
.col-guides {
  position: absolute;
  inset: 0;
  display: flex;
  pointer-events: none;
  z-index: 0;
}
.col-guides > div {
  height: 100%;
  border-right: 1px solid #1e293b;
}
.col-guides > div:last-child {
  border-right: none;
}
.g-sno, .col-sno { width: 8%; }
.g-name, .col-name { width: 51%; }
.g-qty, .col-qty { width: 10%; }
.g-rate, .col-rate { width: 15%; }
.g-amt, .col-amt { width: 16%; }

table.items-table {
  position: relative;
  z-index: 1;
  width: 100%;
  table-layout: fixed;
  border-collapse: collapse;
  font-size: 11.5px;
}
.items-table thead th {
  border-bottom: 1.2px solid #1e293b;
  border-right: 1px solid #1e293b;
  background: #f8fafc;
  padding: 6px 4px;
  font-weight: 700;
  color: #111827;
  text-align: center;
  vertical-align: middle;
}
.items-table thead th:last-child {
  border-right: none;
}
.items-table tbody td {
  padding: 6px 8px;
  color: #111827;
  vertical-align: top;
}
.items-table tbody td.col-sno { text-align: right; font-weight: 600; }
.items-table tbody td.col-name { text-align: left; font-weight: 500; }
.items-table tbody td.col-qty { text-align: right; font-weight: 600; }
.items-table tbody td.col-rate { text-align: right; }
.items-table tbody td.col-amt { text-align: right; font-weight: 600; }

.summary-split {
  display: flex;
  border-top: 1.4px solid #1e293b;
  border-bottom: 1.4px solid #1e293b;
  font-size: 12px;
}
.summary-hsn {
  width: 66%;
  border-right: 1px solid #1e293b;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 12.5px;
  letter-spacing: 0.4px;
  padding: 12px;
}
.summary-totals {
  width: 34%;
  padding: 7px 10px 8px 10px;
}
.t-row {
  display: flex;
  justify-content: space-between;
  padding: 2px 0;
  font-weight: 600;
}
.t-grand {
  margin-top: 10px;
  padding-top: 4px;
  font-size: 13.5px;
  font-weight: 800;
  color: #000000;
}
.words-row {
  padding: 6px 10px;
  border-bottom: 1.4px solid #1e293b;
  font-size: 12px;
  font-weight: 700;
}
.bottom-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-end;
  padding: 8px 10px 10px 10px;
  min-height: 60px;
  font-size: 11px;
  line-height: 1.45;
}
.transport-box {
  font-weight: 600;
}
.sig-box {
  text-align: center;
  min-width: 145px;
  padding-top: 28px;
}
.sig-label {
  font-weight: 800;
  font-size: 11.5px;
  color: #111827;
}
</style>
</head>
<body>
${allCopiesHTML}
</body>
</html>`;
}
