import { useState, useEffect } from "react";
import { Plus, Pencil, Trash2, FolderTree, Eye, Package, Search, ArrowLeft } from "lucide-react";
import AdminSidebar from "@/components/layout/AdminSidebar";
import AdminNavbar from "@/components/layout/AdminNavbar";
import { getCategories, getProducts, API_BASE_URL } from "@/lib/api";
import { Category } from "@/data/products";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Link } from "react-router-dom";
import { getProductImageSrc, handleProductImageError } from "@/lib/utils";

const AdminCategories = () => {
  const { token } = useAuth();
  const [cats, setCats] = useState<Category[]>([]);
  const [allProducts, setAllProducts] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [viewingCategory, setViewingCategory] = useState<Category | null>(null);

  const [form, setForm] = useState({ name: "", image: "", categoryCode: "100" });
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const openCreate = () => {
    setEditing(null);
    let maxCode = 90;
    cats.forEach((c) => {
      const num = parseInt(c.categoryCode || "", 10);
      if (!isNaN(num) && num > maxCode) {
        maxCode = num;
      }
    });
    const autoCode = (maxCode + 10).toString();

    setForm({ name: "", image: "", categoryCode: autoCode });
    setImageFile(null);
    setDialogOpen(true);
  };

  const loadCategoriesWithCounts = async () => {
    try {
      const [categoriesData, productsData] = await Promise.all([
        getCategories(),
        getProducts()
      ]);

      const safeCategories = Array.isArray(categoriesData) ? categoriesData : [];
      const safeProducts = Array.isArray(productsData) ? productsData : [];
      setAllProducts(safeProducts);

      // Count products per category
      const productCountByCategory = safeProducts.reduce((acc: Record<string, number>, product: any) => {
        const categoryId = (product.category && typeof product.category === 'object') 
          ? (product.category._id || product.category.id) 
          : product.category;
          
        if (categoryId) {
          acc[categoryId] = (acc[categoryId] || 0) + 1;
        }
        return acc;
      }, {});

      // Map categories with calculated product counts
      const categoriesWithCounts = safeCategories
        .map((c: any) => ({
          id: c._id || c.id || c.slug,
          name: c.name,
          categoryCode: c.categoryCode || 'N/A',
          productCount: productCountByCategory[c._id || c.id || c.slug] || 0,
          image: c.image || ''
        }))
        .sort((a: Category, b: Category) => {
          const numA = parseInt(a.categoryCode || '', 10);
          const numB = parseInt(b.categoryCode || '', 10);
          if (!isNaN(numA) && !isNaN(numB)) return numA - numB;
          return String(a.categoryCode || '').localeCompare(String(b.categoryCode || ''));
        });

      setCats(categoriesWithCounts);
    } catch (err) {
      console.error('Failed to load categories and products:', err);
      setCats([]);
    }
  };

  useEffect(() => {
    loadCategoriesWithCounts();

    const interval = setInterval(loadCategoriesWithCounts, 15000);
    const onFocus = () => loadCategoriesWithCounts();
    window.addEventListener('focus', onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setForm({ name: cat.name, image: cat.image, categoryCode: cat.categoryCode || "100" });
    setImageFile(null);
    setDialogOpen(true);
  };

  const handleDelete = async (cat: Category) => {
    if (isSubmitting) return;
    if (!window.confirm(`Are you sure you want to delete "${cat.name}"? This action cannot be undone.`)) return;

    setIsSubmitting(true);
    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      const res = await fetch(`${API_BASE_URL}/api/categories/${cat.id}`, {
        method: 'DELETE',
        headers,
        credentials: 'include'
      });

      if (!res.ok) {
        const data = await res.json();
        const errorMsg = data.error?.message || data.error || 'Delete failed';
        if (res.status === 400 && errorMsg.includes('products')) {
          throw new Error('Cannot delete: This category contains products. Please delete or move them first.');
        }
        throw new Error(errorMsg);
      }

      setCats((prev) => prev.filter((c) => c.id !== cat.id));
      await loadCategoriesWithCounts();
      toast.success('Category deleted');
    } catch (err) {
      console.error('Delete error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete category';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSave = async () => {
    if (isSubmitting) return;
    if (!form.name.trim()) {
      toast.error('Category name is required');
      return;
    }

    setIsSubmitting(true);
    const fd = new FormData();
    fd.append('name', form.name);
    if (form.categoryCode) {
      fd.append('categoryCode', form.categoryCode);
    }
    if (imageFile) {
      const maxSize = 1 * 1024 * 1024; // 1MB
      if (imageFile.size > maxSize) {
        toast.error('Image must be less than 1MB');
        setIsSubmitting(false);
        return;
      }
      fd.append('image', imageFile);
    }

    try {
      const headers: Record<string, string> = {};
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }

      if (editing) {
        console.log('Updating category:', editing.id);
        const res = await fetch(`${API_BASE_URL}/api/categories/${editing.id}`, {
          method: 'PUT',
          body: fd,
          headers,
          credentials: 'include'
        });
        const data = await res.json();

        if (!res.ok) {
          const errorMsg = data.error?.message || data.error || 'Update failed';
          console.error('Update failed:', res.status, errorMsg);
          throw new Error(errorMsg);
        }

        const updated = {
          id: data.category._id || data.category.id || data.category.slug,
          name: data.category.name,
          categoryCode: data.category.categoryCode || form.categoryCode,
          productCount: cats.find(c => c.id === (data.category._id || data.category.id || data.category.slug))?.productCount || 0,
          image: data.category.image || '',
        };
        setCats((prev) => prev.map((c) => (c.id === editing.id ? updated : c)));
        toast.success('Category updated');

        setTimeout(() => {
          loadCategoriesWithCounts();
        }, 500);
      } else {
        console.log('Creating new category');
        const res = await fetch(`${API_BASE_URL}/api/categories`, {
          method: 'POST',
          body: fd,
          headers,
          credentials: 'include'
        });
        const data = await res.json();

        if (!res.ok) {
          const errorMsg = data.error?.message || data.error || 'Create failed';
          console.error('Create failed:', res.status, errorMsg);
          throw new Error(errorMsg);
        }

        const created = {
          id: data.category._id || data.category.id || data.category.slug,
          name: data.category.name,
          categoryCode: data.category.categoryCode || form.categoryCode,
          productCount: 0,
          image: data.category.image || '',
        };
        setCats((prev) => [...prev, created]);
        toast.success('Category created');

        setTimeout(() => {
          loadCategoriesWithCounts();
        }, 500);
      }
      setDialogOpen(false);
      setForm({ name: '', image: '', categoryCode: '100' });
      setImageFile(null);
    } catch (err) {
      console.error('Save error:', err);
      const errorMessage = err instanceof Error ? err.message : 'Save failed';
      toast.error(errorMessage);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <AdminNavbar />
      <div className="flex min-h-screen">
        <AdminSidebar />
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          {dialogOpen ? (
            <div className="max-w-3xl mx-auto space-y-6">
              <div className="flex items-center gap-3">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  disabled={isSubmitting}
                  className="gap-2"
                >
                  <ArrowLeft className="h-4 w-4" />
                  <span>Back to Categories</span>
                </Button>
                <div>
                  <h1 className="font-display text-2xl font-bold">
                    {editing ? "Edit Category" : "New Category"}
                  </h1>
                  <p className="text-sm text-muted-foreground">
                    {editing ? "Rename or update this category." : "Add a new product category."}
                  </p>
                </div>
              </div>

              <div className="bg-card border border-border rounded-xl p-6 lg:p-8 shadow-sm space-y-5">
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase text-gray-700">Category Code (Auto Generated)</Label>
                  <Input
                    value={editing ? (editing.categoryCode || 'N/A') : `${form.categoryCode} (Auto Created)`}
                    disabled
                    className="font-mono font-bold bg-gray-100 text-[#5C0411] border-[#EABF83]"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase text-gray-700">Category Name</Label>
                  <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="e.g. Fancy Lights" />
                </div>
                <div className="space-y-2">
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
                  }} className="block w-full text-xs text-gray-600 file:mr-2 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-xs file:font-semibold file:bg-[#FCEBD0] file:text-[#5C0411] hover:file:bg-[#F8DCBA] cursor-pointer" />
                  {editing?.image && !imageFile && (
                    <div className="mt-3 flex items-center gap-3">
                      <img src={editing.image} alt={editing.name} className="w-16 h-16 rounded-lg object-cover border border-gray-200" />
                      <span className="text-xs text-muted-foreground">Current image</span>
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap gap-3 pt-4 border-t border-gray-100">
                  <Button onClick={handleSave} disabled={!form.name.trim() || isSubmitting} className="bg-gradient-to-r from-[#42020B] via-[#5C0411] to-[#340108] hover:brightness-110 text-white font-bold px-8">
                    {isSubmitting ? (editing ? "Saving..." : "Creating...") : (editing ? "Save Changes" : "Create Category")}
                  </Button>
                  <Button variant="outline" onClick={() => setDialogOpen(false)} disabled={isSubmitting}>Cancel</Button>
                </div>
              </div>
            </div>
          ) : viewingCategory ? (
            <div className="max-w-5xl mx-auto space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setViewingCategory(null)}
                    className="gap-2"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Categories</span>
                  </Button>
                  {viewingCategory.image ? (
                    <img src={viewingCategory.image} alt={viewingCategory.name} className="w-12 h-12 rounded-lg object-cover border p-0.5 shrink-0" />
                  ) : null}
                  <div>
                    <div className="flex items-center gap-2">
                      <h1 className="font-display text-2xl font-bold text-gray-900">{viewingCategory.name}</h1>
                      <Badge variant="outline" className="font-mono text-xs font-bold text-[#5C0411] bg-[#FCEBD0] border-[#EABF83]">
                        Code: {viewingCategory.categoryCode}
                      </Badge>
                    </div>
                    <p className="text-xs text-gray-500 mt-0.5">
                      Showing all products under {viewingCategory.name}
                    </p>
                  </div>
                </div>
              </div>

              <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
                {(() => {
                  const categoryProducts = allProducts.filter(p => {
                    const pCatId = (p.category && typeof p.category === 'object') ? (p.category._id || p.category.id) : p.category;
                    const pCatName = (p.category && typeof p.category === 'object') ? p.category.name : p.category;
                    return pCatId === viewingCategory.id || pCatName === viewingCategory.name || (p.sku && viewingCategory.categoryCode && p.sku.startsWith(viewingCategory.categoryCode));
                  });

                  if (categoryProducts.length === 0) {
                    return (
                      <div className="p-12 text-center text-gray-500 space-y-2">
                        <Package className="h-10 w-10 text-gray-300 mx-auto" />
                        <p className="font-semibold text-sm">No products found under "{viewingCategory.name}"</p>
                        <p className="text-xs text-gray-400">Add products and select "{viewingCategory.name}" as the category in Products page.</p>
                      </div>
                    );
                  }

                  return (
                    <Table>
                      <TableHeader className="bg-gray-50">
                        <TableRow>
                          <TableHead className="text-xs font-bold uppercase">SKU</TableHead>
                          <TableHead className="text-xs font-bold uppercase">Product</TableHead>
                          <TableHead className="text-xs font-bold uppercase">Retail Price</TableHead>
                          <TableHead className="text-xs font-bold uppercase">Net Rate</TableHead>
                          <TableHead className="text-xs font-bold uppercase">Stock (Pcs)</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody className="divide-y divide-gray-100">
                        {categoryProducts.map((p) => (
                          <TableRow key={p.id || p._id} className="hover:bg-gray-50">
                            <TableCell className="py-2.5 font-mono text-xs text-[#5C0411] font-bold">
                              {p.sku || p.code || 'N/A'}
                            </TableCell>
                            <TableCell className="py-2.5">
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded border p-1 bg-white flex items-center justify-center shrink-0">
                                  <img src={getProductImageSrc(p)} onError={handleProductImageError} alt={p.name} className="max-w-full max-h-full object-contain" />
                                </div>
                                <div>
                                  <p className="font-bold text-sm text-gray-900">{p.name}</p>
                                  {p.brand && <p className="text-[10px] text-gray-500 font-medium">Brand: {p.brand}</p>}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="py-2.5 font-bold text-[#5C0411]">₹{p.price}</TableCell>
                            <TableCell className="py-2.5 font-medium text-gray-700">{p.netRate ? `₹${p.netRate}` : '-'}</TableCell>
                            <TableCell className="py-2.5">
                              <Badge variant={p.stock > 0 ? "outline" : "destructive"} className="text-xs font-bold">
                                {p.stock > 0 ? `${p.stock} Pcs` : "Out of Stock"}
                              </Badge>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  );
                })()}
              </div>
            </div>
          ) : (
          <>
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div className="flex items-start justify-between w-full md:w-auto">
              <div>
                <h1 className="font-display text-2xl font-bold flex items-center gap-2">
                  <FolderTree className="h-6 w-6 text-primary" /> Categories
                </h1>
                <p className="text-sm text-muted-foreground">
                  {cats.length} categories. Click on any row or view icon to see products inside that category.
                </p>
              </div>
              <Link to="/" className="text-sm text-primary hover:underline lg:hidden mt-1">← Store</Link>
            </div>
            <Button onClick={openCreate} className="gap-2 bg-gradient-to-r from-[#42020B] via-[#5C0411] to-[#340108] hover:brightness-110 text-white font-bold w-full md:w-auto">
              <Plus className="h-4 w-4" /> New Category
            </Button>
          </div>

          {/* Search Card */}
          <div className="bg-card border border-border rounded-lg p-4 mb-6 shadow-sm">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-400" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search categories by name or code..."
                className="pl-9 bg-white"
              />
            </div>
          </div>

          <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm mb-24">
            <Table>
              <TableHeader className="bg-gray-50">
                <TableRow>
                  <TableHead className="font-extrabold text-xs text-gray-700 uppercase">Code</TableHead>
                  <TableHead className="font-extrabold text-xs text-gray-700 uppercase">Category Name</TableHead>
                  <TableHead className="font-extrabold text-xs text-gray-700 uppercase">Products</TableHead>
                  <TableHead className="font-extrabold text-xs text-gray-700 uppercase">Image</TableHead>
                  <TableHead className="font-extrabold text-xs text-gray-700 uppercase text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody className="divide-y divide-gray-100">
                {cats.filter(cat => cat.name.toLowerCase().includes(searchQuery.toLowerCase()) || cat.categoryCode.toLowerCase().includes(searchQuery.toLowerCase())).map((cat) => (
                  <TableRow 
                    key={cat.id} 
                    onClick={() => setViewingCategory(cat)}
                    className="hover:bg-[#FCEBD0]/40 cursor-pointer transition-colors"
                  >
                    <TableCell className="py-2.5">
                      <Badge variant="outline" className="font-mono font-bold text-[#5C0411] bg-[#FCEBD0] border-[#EABF83]">
                        {cat.categoryCode}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-bold text-gray-900 py-2.5">{cat.name}</TableCell>
                    <TableCell className="py-2.5">
                      <Badge variant="secondary" className="font-bold whitespace-nowrap">
                        {cat.productCount} Items
                      </Badge>
                    </TableCell>
                    <TableCell className="py-2.5">
                      {cat.image ? (
                        <img src={cat.image} alt={cat.name} className="w-12 h-12 rounded-lg object-cover border border-gray-200 shrink-0" />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-gray-100 border border-gray-200 flex items-center justify-center text-[10px] text-gray-400">No Image</div>
                      )}
                    </TableCell>
                    <TableCell className="py-2.5 text-right">
                      <div className="flex justify-end gap-1.5" onClick={(e) => e.stopPropagation()}>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => setViewingCategory(cat)}
                          className="h-8 w-8 p-0 text-gray-700 border-gray-200 hover:bg-gray-100 hover:text-[#5C0411]"
                          title="View Products"
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => openEdit(cat)}
                          className="h-8 w-8 p-0 text-[#5C0411] border-[#EABF83] hover:bg-[#FCEBD0]"
                          title="Edit Category"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                        <Button 
                          variant="destructive" 
                          size="sm" 
                          onClick={() => handleDelete(cat)}
                          className="h-8 w-8 p-0"
                          title="Delete Category"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
          </>
          )}
        </main>
      </div>
    </>
  );
};

export default AdminCategories;
