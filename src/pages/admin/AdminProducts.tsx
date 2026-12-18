import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, Search, ArrowLeft } from "lucide-react";
import AdminSidebar from "@/components/layout/AdminSidebar";
import AdminNavbar from "@/components/layout/AdminNavbar";
import { getProducts, getCategories, API_BASE_URL } from "@/lib/api";
import { Product, Category } from "@/data/products";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { getProductImageSrc, handleProductImageError } from "@/lib/utils";

const AdminProducts = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 20;
  const { token } = useAuth();
  const [productList, setProductList] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);

  const [form, setForm] = useState({ name: "", sku: "", price: "", wholesalePrice: "", netRate: "", stock: "", brand: "", category: "", description: "", quantity: "", rating: "5", hasDiscount: false, displayNetRate: false, storeStockPieces: "0", godownStockCases: "0", piecesPerCase: "1", crackerType: "Day Crackers" });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [editing, setEditing] = useState<Product | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const getCategoryName = (category: string | any) => {
    if (!category) return 'N/A';
    if (typeof category === 'object' && category !== null) {
      return category.name || category.slug || 'N/A';
    }
    const cat = categories.find((c) => c.id === category || (c as any)._id === category);
    return cat?.name || String(category);
  };

  const openEdit = (product: Product) => {
    setEditing(product);
    const brandName = typeof product.brand === 'object' && product.brand !== null 
      ? (product.brand as any).name || "" 
      : product.brand || "";
    const catId = product.category && typeof product.category === 'object' 
      ? (product.category as any)._id || (product.category as any).id || "" 
      : product.category || "";

    setForm({
      name: product.name || "",
      sku: product.sku || product.code || "",
      price: (product.price ?? "").toString(),
      stock: (product.stock ?? "").toString(),
      brand: brandName,
      category: catId,
      description: product.description || "",
      quantity: product.quantity || "",
      rating: (product.rating ?? 5).toString(),
      hasDiscount: product.hasDiscount || false,
      displayNetRate: product.displayNetRate || false,
      netRate: (product.netRate ?? "").toString(),
      wholesalePrice: (product.wholesalePrice ?? "").toString(),
      storeStockPieces: (product.storeStockPieces ?? 0).toString(),
      godownStockCases: (product.godownStockCases ?? 0).toString(),
      piecesPerCase: (product.piecesPerCase ?? 1).toString(),
      crackerType: product.crackerType || "Day Crackers"
    });
    setImageFile(null);
    setDialogOpen(true);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: "", sku: "", price: "", wholesalePrice: "", netRate: "", stock: "", brand: "", category: "", description: "", quantity: "", rating: "5", hasDiscount: false, displayNetRate: false, storeStockPieces: "0", godownStockCases: "0", piecesPerCase: "1", crackerType: "Day Crackers" });
    setImageFile(null);
    setDialogOpen(true);
  };

  useEffect(() => {
    const loadAll = () => {
      getProducts()
        .then((data) => {
          const safeData = Array.isArray(data) ? data : [];
          const mappedProducts = safeData.map((p: any) => ({
            ...p,
            id: p._id || p.id,
          }));
          setProductList(mappedProducts);
        })
        .catch((err) => {
          console.error('Failed to fetch products (AdminProducts):', err);
        });

      getCategories()
        .then((arr) => {
          const safeArr = Array.isArray(arr) ? arr : [];
          setCategories(safeArr.map((c: any) => ({
            id: c._id || c.id || c.slug,
            name: c.name,
            categoryCode: c.categoryCode || '',
            productCount: c.productCount || 0,
            image: c.image || ''
          })));
        })
        .catch((err) => {
          console.error('Failed to fetch categories (AdminProducts):', err);
        });
    };

    loadAll();

    // Auto sync from MongoDB Atlas every 15s or on window focus
    const interval = setInterval(loadAll, 15000);
    const onFocus = () => loadAll();
    window.addEventListener('focus', onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const filtered = productList.filter((p) => {
    if (!p) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;

    const name = String(p.name || "").toLowerCase();

    let brandStr = "";
    if (p.brand) {
      if (typeof p.brand === 'object' && p.brand !== null) {
        brandStr = String((p.brand as any).name || (p.brand as any).brandId || "").toLowerCase();
      } else {
        brandStr = String(p.brand).toLowerCase();
      }
    }

    const skuStr = String(p.sku || p.code || "").toLowerCase();

    let catStr = "";
    if (p.category) {
      if (typeof p.category === 'object' && p.category !== null) {
        catStr = String((p.category as any).name || (p.category as any).slug || "").toLowerCase();
      } else {
        const catObj = categories.find((c) => c.id === p.category || (c as any)._id === p.category);
        catStr = String(catObj?.name || p.category).toLowerCase();
      }
    }

    return name.includes(q) || brandStr.includes(q) || skuStr.includes(q) || catStr.includes(q);
  });

  const handleDelete = async (id: string) => {
    console.log('Attempting to delete product with ID:', id);
    if (!id) {
      toast.error("Error: Invalid product ID");
      return;
    }
    if (!confirm('Are you sure you want to delete this product?')) return;

    if (isSubmitting) return;
    setIsSubmitting(true);
    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`${API_BASE_URL}/api/products/${id}`, {
        method: 'DELETE',
        headers,
        credentials: 'include'
      });

      if (!res.ok && res.status !== 404) {
        const data = await res.json().catch(() => ({}));
        const errorMsg = data.error?.message || data.error || data.message || 'Delete failed';
        throw new Error(errorMsg);
      }

      setProductList((prev) => prev.filter((p) => p.id !== id && (p as any)._id !== id));
      const refreshedProducts = await getProducts().catch(() => null);
      if (Array.isArray(refreshedProducts)) {
        setProductList(
          refreshedProducts.map((p: any) => ({
            ...p,
            id: p._id || p.id,
          }))
        );
      }
      toast.success("Product deleted");
    } catch (err) {
      console.error('Delete error:', err);
      const msg = err instanceof Error ? err.message : "Failed to delete product";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedData = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);
  

  return (
    <>
      <AdminNavbar />
      <div className="flex min-h-screen">
        <AdminSidebar />
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-x-hidden pb-32">
          {dialogOpen ? (
            <div className="max-w-5xl mx-auto space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDialogOpen(false)}
                    disabled={isSubmitting}
                    className="gap-2"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Products</span>
                  </Button>
                  <div>
                    <h1 className="font-display text-2xl font-bold">
                      {editing ? "Edit Product" : "Add New Product"}
                    </h1>
                    <p className="text-sm text-muted-foreground">
                      {editing ? "Update product details and inventory" : "Create a new product in the store catalog"}
                    </p>
                  </div>
                </div>
              </div>

              <Card className="shadow-sm border-gray-200">
                <CardContent className="p-6 lg:p-8 space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                    <div>
                      <Label className="text-xs font-bold uppercase text-gray-700">Product Name *</Label>
                      <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Enter product name" className="mt-1" />
                    </div>
                    <div>
                      <Label className="text-xs font-bold uppercase text-gray-700">SKU / Code (Auto Generated)</Label>
                      <Input 
                        value={editing ? (editing.sku || editing.code || 'N/A') : (form.sku || 'Select category to generate SKU')} 
                        disabled 
                        className="mt-1 font-mono font-bold bg-gray-100 text-[#5C0411] border-[#EABF83]" 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-start">
                    <div>
                      <Label className="text-xs font-bold uppercase text-gray-700">Retail Price (₹)</Label>
                      <Input
                        value={form.price}
                        onChange={(e) => setForm({ ...form, price: e.target.value })}
                        onWheel={(e) => e.currentTarget.blur()}
                        type="number"
                        placeholder="0"
                        className="mt-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-bold uppercase text-gray-700">Net-Rate (₹)</Label>
                      <Input
                        value={form.netRate}
                        onChange={(e) => setForm({ ...form, netRate: e.target.value })}
                        onWheel={(e) => e.currentTarget.blur()}
                        type="number"
                        placeholder="0"
                        className="mt-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-bold uppercase text-gray-700">Shop Stock (Pcs)</Label>
                      <Input
                        value={form.storeStockPieces}
                        onChange={(e) => {
                          const val = e.target.value;
                          setForm({ ...form, storeStockPieces: val, stock: val });
                        }}
                        onWheel={(e) => e.currentTarget.blur()}
                        type="number"
                        placeholder="0"
                        className="mt-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>
                    <div>
                      <Label className="text-xs font-bold uppercase text-gray-700">Star Rating (1 - 5 ⭐)</Label>
                      <Input 
                        value={form.rating} 
                        onChange={(e) => setForm({ ...form, rating: e.target.value })} 
                        onWheel={(e) => e.currentTarget.blur()}
                        type="number" 
                        min="1" 
                        max="5" 
                        step="0.1" 
                        placeholder="5" 
                        className="mt-1 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none" 
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-start">
                    <div>
                      <Label className="text-xs font-bold uppercase text-gray-700">Category</Label>
                      <select 
                        value={form.category} 
                        onChange={(e) => {
                          const selectedCatId = e.target.value;
                          const selectedCat = categories.find(c => (c.id === selectedCatId || (c as any)._id === selectedCatId));
                          let calculatedSku = form.sku || '';

                          if (selectedCat && selectedCat.categoryCode && selectedCat.categoryCode !== 'N/A' && !editing) {
                            const code = selectedCat.categoryCode;
                            const catNum = parseInt(code, 10);
                            const isNumericCat = !isNaN(catNum);
                            const base = isNumericCat ? (code.length === 3 ? catNum * 10 : catNum) : null;
                            let maxSeq = 0;

                            productList.forEach(p => {
                              if (p.sku) {
                                if (isNumericCat && base !== null) {
                                  const pSkuNum = parseInt(p.sku, 10);
                                  if (!isNaN(pSkuNum) && pSkuNum > base && pSkuNum < base + 100) {
                                    const seqNum = pSkuNum - base;
                                    if (seqNum > maxSeq) maxSeq = seqNum;
                                  }
                                } else if (p.sku.startsWith(code)) {
                                  const seqStr = p.sku.substring(code.length).trim();
                                  const seqNum = parseInt(seqStr, 10);
                                  if (!isNaN(seqNum) && seqNum > maxSeq) {
                                    maxSeq = seqNum;
                                  }
                                }
                              }
                            });

                            if (isNumericCat && base !== null) {
                              calculatedSku = (base + maxSeq + 1).toString();
                            } else {
                              calculatedSku = `${code}${maxSeq + 1}`;
                            }
                          }

                          setForm({ 
                            ...form, 
                            category: selectedCatId,
                            sku: calculatedSku
                          });
                        }} 
                        className="w-full mt-1 rounded-md border border-gray-300 bg-white p-2.5 text-sm text-gray-900 focus:border-[#5C0411] focus:ring-1 focus:ring-[#5C0411] outline-none font-medium shadow-xs"
                      >
                        <option value="">Select category</option>
                        {categories.map((c) => (
                          <option key={c.id} value={c.id}>
                            {c.name} {c.categoryCode && c.categoryCode !== 'N/A' ? `(Code: ${c.categoryCode})` : ''}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label className="text-xs font-bold uppercase text-gray-700">Crackers Type *</Label>
                      <select
                        value={form.crackerType}
                        onChange={(e) => setForm({ ...form, crackerType: e.target.value })}
                        className="w-full mt-1 rounded-md border border-gray-300 bg-white p-2.5 text-sm text-gray-900 focus:border-[#5C0411] focus:ring-1 focus:ring-[#5C0411] outline-none font-medium shadow-xs"
                      >
                        <option value="Day Crackers">☀️ Day Crackers</option>
                        <option value="Night Crackers">🌙 Night Crackers</option>
                      </select>
                    </div>
                    <div>
                      <Label className="text-xs font-bold uppercase text-gray-700">Content / Items Count (e.g. 10Pcs, 36 Items)</Label>
                      <Input value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} type="text" placeholder="e.g. 10Pcs or 36 Items" className="mt-1" />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-6 pt-1">
                    <div className="flex items-center gap-2">
                      <Checkbox 
                        id="hasDiscount" 
                        checked={form.hasDiscount && !form.displayNetRate} 
                        disabled={form.displayNetRate}
                        onCheckedChange={(checked) => setForm({ ...form, hasDiscount: !!checked })} 
                      />
                      <Label htmlFor="hasDiscount" className={`cursor-pointer ${form.displayNetRate ? 'opacity-50' : ''}`}>
                        Has Discount
                      </Label>
                    </div>
                    <div className="flex items-center gap-2">
                      <Checkbox 
                        id="displayNetRate" 
                        checked={form.displayNetRate} 
                        onCheckedChange={(checked) => {
                          const isChecked = !!checked;
                          setForm({ 
                            ...form, 
                            displayNetRate: isChecked,
                            hasDiscount: isChecked ? false : form.hasDiscount
                          });
                        }} 
                      />
                      <Label htmlFor="displayNetRate" className="cursor-pointer">
                        Display Net Rate on Shop
                      </Label>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
                    <div>
                      <Label className="text-xs font-bold uppercase text-gray-700">Image (Max 1200x1600px, Max 1MB)</Label>
                      <input type="file" accept="image/*" onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) {
                          setImageFile(null);
                          return;
                        }
                        if (file.size > 1 * 1024 * 1024) {
                          toast.error("Image file size must be less than 1MB");
                          setImageFile(null);
                          e.target.value = '';
                          return;
                        }
                        const img = new Image();
                        const url = URL.createObjectURL(file);
                        img.onload = () => {
                          if (img.width > 1200 || img.height > 1600) {
                            toast.error("Image dimensions must not exceed 1200x1600 pixels");
                            setImageFile(null);
                            e.target.value = '';
                          } else {
                            setImageFile(file);
                          }
                          URL.revokeObjectURL(url);
                        };
                        img.src = url;
                      }} className="mt-1 block w-full text-xs text-gray-600 file:mr-2 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#FCEBD0] file:text-[#5C0411] hover:file:bg-[#F8DCBA] cursor-pointer" />
                      {editing?.image && !imageFile && (
                        <div className="mt-3 flex items-center gap-3">
                          <img src={getProductImageSrc(editing)} onError={handleProductImageError} alt={editing.name} className="w-16 h-16 rounded-lg object-contain border border-gray-200 bg-white p-1" />
                          <span className="text-xs text-muted-foreground">Current image</span>
                        </div>
                      )}
                    </div>
                    <div>
                      <Label className="text-xs font-bold uppercase text-gray-700">Description</Label>
                      <textarea 
                        value={form.description} 
                        onChange={(e) => setForm({ ...form, description: e.target.value })} 
                        className="w-full mt-1 rounded-md border border-gray-300 bg-white p-2.5 text-sm text-gray-900 focus:border-[#5C0411] focus:ring-1 focus:ring-[#5C0411] outline-none font-medium shadow-xs min-h-[100px]" 
                        placeholder="Product description..." 
                      />
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100">
                    <Button className="bg-gradient-to-r from-[#42020B] via-[#5C0411] to-[#340108] hover:brightness-110 text-white font-bold px-8" disabled={isSubmitting} onClick={async () => {
                      if (isSubmitting) return;
                      if (!form.name.trim()) return toast.error('Name required');
                      const maxSize = 1 * 1024 * 1024;
                      if (imageFile && imageFile.size > maxSize) return toast.error('Image must be less than 1MB');

                      setIsSubmitting(true);
                      const fd = new FormData();
                      fd.append('name', form.name);
                      if (form.sku) {
                        fd.append('sku', form.sku);
                        fd.append('code', form.sku);
                      }
                      fd.append('price', form.price);
                      fd.append('stock', form.stock);
                      fd.append('brand', form.brand);
                      fd.append('category', form.category);
                      fd.append('description', form.description);
                      fd.append('quantity', form.quantity);
                      fd.append('rating', form.rating || "5");
                      fd.append('wholesalePrice', form.wholesalePrice || "");
                      fd.append('netRate', form.netRate || "");
                      fd.append('hasDiscount', String(form.hasDiscount));
                      fd.append('displayNetRate', String(form.displayNetRate));
                      fd.append('storeStockPieces', form.storeStockPieces);
                      fd.append('godownStockCases', form.godownStockCases);
                      fd.append('piecesPerCase', form.piecesPerCase);
                      fd.append('crackerType', form.crackerType || 'Day Crackers');
                      if (imageFile) {
                        fd.append('image', imageFile);
                      }

                      try {
                        const headers: Record<string, string> = {};
                        if (token) {
                          headers['Authorization'] = `Bearer ${token}`;
                        }

                        const url = editing ? `${API_BASE_URL}/api/products/${editing.id}` : `${API_BASE_URL}/api/products`;
                        const method = editing ? 'PUT' : 'POST';

                        const res = await fetch(url, {
                          method,
                          body: fd,
                          headers,
                          credentials: 'include'
                        });

                        if (!res.ok) {
                          const data = await res.json();
                          const errorMsg = data.error?.message || 'Upload failed';
                          throw new Error(errorMsg);
                        }

                        setDialogOpen(false);
                        setForm({ name: '', sku: '', price: '', wholesalePrice: '', netRate: '', stock: '', brand: '', category: '', description: '', quantity: '', rating: '5', hasDiscount: false, displayNetRate: false, storeStockPieces: '0', godownStockCases: '0', piecesPerCase: '1', crackerType: 'Day Crackers' });
                        setImageFile(null);
                        setEditing(null);
                        toast.success(editing ? 'Product updated!' : 'Product added!');

                        getProducts().then((d) => {
                          const safeData = Array.isArray(d) ? d : [];
                          const mappedProducts = safeData.map((p: any) => ({
                            ...p,
                            id: p._id || p.id,
                          }));
                          setProductList(mappedProducts);
                        }).catch(() => { });
                      } catch (err) {
                        const errorMsg = err instanceof Error ? err.message : 'Failed to save product';
                        console.error('Product save error:', err);
                        toast.error(errorMsg);
                      } finally {
                        setIsSubmitting(false);
                      }
                    }}>
                      {isSubmitting ? (editing ? 'Updating Product...' : 'Saving Product...') : (editing ? 'Update Product' : 'Save Product')}
                    </Button>
                    <Button variant="outline" disabled={isSubmitting} onClick={() => setDialogOpen(false)}>Cancel</Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
          <>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div className="flex items-start justify-between w-full md:w-auto">
              <div>
                <h1 className="font-display text-2xl font-bold">Products</h1>
                <p className="text-sm text-muted-foreground">{productList.length} products total</p>
              </div>
              <Link to="/" className="text-sm text-primary hover:underline lg:hidden mt-1">← Store</Link>
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              <Button onClick={openCreate} className="w-full md:w-auto bg-gradient-to-r from-[#42020B] via-[#5C0411] to-[#340108] hover:brightness-110 text-white font-bold gap-2">
                <Plus className="h-4 w-4" /> Add Product
              </Button>
            </div>
          </div>

          {/* Search Card */}
          <Card className="shadow-sm border-gray-200 mb-6">
            <CardContent className="p-4">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input 
                  value={search} 
                  onChange={(e) => { setSearch(e.target.value); setCurrentPage(1); }} 
                  placeholder="Search products..." 
                  className="pl-9" 
                />
              </div>
            </CardContent>
          </Card>

          <div className="bg-card border border-border rounded-lg overflow-hidden mb-24">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50">
                  <tr className="border-b border-gray-200">
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4">SKU</th>
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4">Product</th>
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4 hidden sm:table-cell">Category</th>
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4 hidden md:table-cell">Type</th>
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4 text-right">Price</th>
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4 text-right">Net Rate</th>
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4 text-center hidden md:table-cell">Discount</th>
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4 text-right hidden md:table-cell">Stock</th>
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedData.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="text-center p-8 text-muted-foreground">
                        {search ? `No products found matching "${search}"` : 'No products found'}
                      </td>
                    </tr>
                  ) : (
                    paginatedData.map((p) => (
                      <tr key={p.id || p._id} className="hover:bg-[#FCEBD0]/40 transition-colors">
                        <td className="p-4 font-mono text-xs text-gray-500 whitespace-nowrap">{p.sku || p.code || 'N/A'}</td>
                        <td className="p-4 whitespace-nowrap">
                          <div className="flex items-center gap-4 pr-6">
                            <img src={getProductImageSrc(p)} onError={handleProductImageError} alt={p.name || 'Product'} className="w-12 h-12 rounded-lg object-contain bg-white p-0.5 border border-gray-200 shrink-0 shadow-sm" />
                            <div>
                              <p className="font-bold text-gray-900 text-base tracking-tight">{p.name}</p>
                              {p.quantity && (
                                <div className="flex items-center gap-2 mt-0.5">
                                  <span className="bg-[#FCEBD0] text-[#5C0411] border border-[#EABF83] text-[10px] font-black px-2 py-0.5 rounded-md">
                                    {p.quantity}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                        </td>
                      <td className="p-3 hidden sm:table-cell capitalize text-muted-foreground">{getCategoryName(p.category)}</td>
                      <td className="p-3 hidden md:table-cell">
                        <span className={`text-[11px] font-extrabold px-2.5 py-1 rounded-full border inline-flex items-center gap-1 ${
                          p.crackerType === 'Night Crackers'
                            ? 'bg-purple-50 text-purple-700 border-purple-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {p.crackerType === 'Night Crackers' ? '🌙 Night' : '☀️ Day'}
                        </span>
                      </td>
                      <td className="p-3 text-right">
                        <span className="font-bold text-primary">₹{p.price}</span>
                      </td>
                      <td className="p-3 text-right font-bold text-[#5C0411]">
                        ₹{p.netRate || 0}
                      </td>
                      <td className="p-3 text-center hidden md:table-cell">
                        <Checkbox
                          checked={p.hasDiscount && !p.displayNetRate}
                          disabled={p.displayNetRate}
                          onCheckedChange={async (checked) => {
                            try {
                              const newStatus = !!checked;
                              // Optimistic update
                              setProductList((prev) =>
                                prev.map((prod) =>
                                  prod.id === p.id ? { ...prod, hasDiscount: newStatus } : prod
                                )
                              );

                              const headers: Record<string, string> = {
                                'Content-Type': 'application/json'
                              };
                              if (token) headers['Authorization'] = `Bearer ${token}`;

                              const res = await fetch(`${API_BASE_URL}/api/products/${p.id}`, {
                                method: 'PUT',
                                headers,
                                body: JSON.stringify({ hasDiscount: newStatus }),
                                credentials: 'include'
                              });

                              if (!res.ok) throw new Error('Update failed');
                              toast.success(`Discount ${newStatus ? 'enabled' : 'disabled'}`);
                            } catch (err) {
                              console.error('Update error:', err);
                              toast.error('Failed to update discount status');
                              // Revert on error
                              setProductList((prev) =>
                                prev.map((prod) =>
                                  prod.id === p.id ? { ...prod, hasDiscount: !checked } : prod
                                )
                              );
                            }
                          }}
                        />
                      </td>
                      <td className="p-3 text-right hidden md:table-cell">
                        <span className={(p.storeStockPieces || 0) < 30 ? "text-accent font-bold" : ""}>{p.storeStockPieces || 0}</span>
                      </td>
                      <td className="p-3 text-right">
                        <div className="flex justify-end gap-1">
                          <button className="p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground hover:text-primary" onClick={() => openEdit(p)}><Pencil className="h-4 w-4" /></button>
                          <button className="p-1.5 rounded hover:bg-secondary transition-colors text-muted-foreground hover:text-destructive" onClick={() => handleDelete(String(p._id || p.id))}><Trash2 className="h-4 w-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
                </tbody>
              </table>
            </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-between p-4 bg-card border-t border-border mt-4 rounded-b-lg">
              <div className="text-sm text-muted-foreground">
                Showing {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, filtered.length)} to {Math.min(currentPage * ITEMS_PER_PAGE, filtered.length)} of {filtered.length} entries
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1}>Previous</Button>
                <div className="text-sm font-medium">Page {currentPage} of {Math.max(1, totalPages)}</div>
                <Button variant="outline" size="sm" onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages || totalPages === 0}>Next</Button>
              </div>
            </div>
          )}
          </div>
          </>
          )}
        </main>
      </div>
    </>
  );
};

export default AdminProducts;
