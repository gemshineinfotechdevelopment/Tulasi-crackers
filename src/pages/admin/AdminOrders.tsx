import AdminSidebar from "@/components/layout/AdminSidebar";
import AdminNavbar from "@/components/layout/AdminNavbar";
import { useEffect, useState } from "react";
import { getOrders, approveOrder, unapproveOrder, updatePackingStatus, deleteOrder } from "@/lib/api";
import { notifyAdminOrdersUpdated } from "@/hooks/useAdminOrderNotifications";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Trash2, ArrowLeft, Printer, Download } from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "@/components/ui/badge";
import { promptAndDownloadOrderReceiptPDF, promptAndPrintOrderReceipt } from "@/lib/pdf-generator";
import { useSiteSettings } from "@/context/SiteSettingsContext";

const AdminOrders = () => {
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 20;
  const [orderList, setOrderList] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any>(null);
  const [isApproving, setIsApproving] = useState(false);
  const { settings } = useSiteSettings();

  const getOrderData = (order: any) => ({
    orderNumber: order.orderNumber || order._id,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    deliveryAddress: order.deliveryAddress?.fullAddress || order.shippingAddress?.fullAddress || '',
    state: order.deliveryAddress?.state || '',
    district: order.deliveryAddress?.district || '',
    items: order.items.map((i: any) => ({
      ...i,
      productName: i.product?.name || i.productName || 'Product',
      originalPrice: i.originalPrice !== undefined ? i.originalPrice : (i.product?.price || i.price),
      hasDiscount: i.hasDiscount !== undefined ? i.hasDiscount : (i.product?.hasDiscount !== undefined ? i.product.hasDiscount : true),
      netRate: i.netRate !== undefined ? i.netRate : i.product?.netRate,
      displayNetRate: i.displayNetRate !== undefined ? i.displayNetRate : i.product?.displayNetRate
    })),
    subtotal: order.subtotal,
    packingCharge: order.packingCharge ?? 0,
    gstAmount: order.gst ?? 0,
    gstPercent: settings.billing?.gstPercent ?? 18,
    applyGst: Boolean(settings.billing?.applyGst),
    total: order.total || (order.subtotal + (order.packingCharge || 0) + (order.gst || 0)),
    date: new Date(order.createdAt || Date.now()).toLocaleDateString('en-IN'),
    discountPercent: settings.discountPercent,
    preferredTransport: order.preferredTransport || '',
    customerTaxId: order.customerTaxId || '',
    siteName: settings.siteName,
    companyName: settings.billing?.companyName || settings.siteName,
    shopTagline: settings.billing?.tagline || '',
    siteAddress: settings.billing?.address || settings.contact?.address || '',
    sitePhone: settings.contact?.phone || '',
    siteEmail: settings.contact?.email || '',
    gstNumber: settings.billing?.gstNumber || '',
    hsnCode: settings.billing?.hsnCode || '3604',
    dispatchFrom: settings.billing?.dispatchFrom || 'SIVAKASI',
    authorizedSignatory: settings.billing?.authorizedSignatory || 'Authorized Signature',
  });

  const handleDownloadPDF = (order: any) => {
    promptAndDownloadOrderReceiptPDF(getOrderData(order));
    toast.success("Downloading PDF...");
  };

  const handlePrintPDF = (order: any) => {
    promptAndPrintOrderReceipt(getOrderData(order));
    toast.success("Preparing Print...");
  };
  const [phoneFilter, setPhoneFilter] = useState("");
  type StatusFilter = 'all' | 'pending' | 'approved' | 'packing';
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [isUpdatingPacking, setIsUpdatingPacking] = useState(false);
  const [isUnapproving, setIsUnapproving] = useState(false);
  const [isDeletingOrder, setIsDeletingOrder] = useState(false);

  const handleDeleteOrder = async (orderId: string) => {
    if (isDeletingOrder) return;
    if (!window.confirm("Are you sure you want to delete this order? This action cannot be undone.")) return;
    setIsDeletingOrder(true);
    try {
      await deleteOrder(orderId);
      setOrderList((prev) => prev.filter((o) => o._id !== orderId));
      if (selectedOrder && selectedOrder._id === orderId) {
        setSelectedOrder(null);
      }
      notifyAdminOrdersUpdated();
      toast.success("Order deleted successfully!");
    } catch (error) {
      console.error("Error deleting order:", error);
      toast.error(error instanceof Error ? error.message : "Failed to delete order");
    } finally {
      setIsDeletingOrder(false);
    }
  };

  const fetchOrders = () => {
    getOrders().then((data) => {
      if (Array.isArray(data)) {
        setOrderList(data);
      }
    }).catch(() => setOrderList([]));
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleApproveOrder = async () => {
    if (!selectedOrder) return;
    
    try {
      setIsApproving(true);
      const resOrder = await approveOrder(selectedOrder._id);
      const newStatus = resOrder?.status || (selectedOrder.packingStatus === 'packed' ? 'Shipped' : 'Approved');
      
      setOrderList((prev) =>
        prev.map((o) =>
          o._id === selectedOrder._id ? { ...o, approved: true, status: newStatus } : o
        )
      );
      
      setSelectedOrder((prev: any) => ({ ...prev, approved: true, status: newStatus }));
      notifyAdminOrdersUpdated();
      toast.success("Order approved and customer updated!");
    } catch (error) {
      console.error("Error approving order:", error);
      toast.error(error instanceof Error ? error.message : "Failed to approve order");
    } finally {
      setIsApproving(false);
    }
  };

  const handleUnapproveOrder = async () => {
    if (!selectedOrder) return;

    try {
      setIsUnapproving(true);
      const resOrder = await unapproveOrder(selectedOrder._id);
      const newStatus = resOrder?.status || 'pending';

      setOrderList((prev) =>
        prev.map((o) =>
          o._id === selectedOrder._id
            ? { ...o, approved: false, packingStatus: 'unpacked', status: newStatus }
            : o
        )
      );

      setSelectedOrder((prev: any) => ({
        ...prev,
        approved: false,
        packingStatus: 'unpacked',
        status: newStatus,
      }));
      notifyAdminOrdersUpdated();
      toast.success("Order unapproved — status set back to Pending for customer.");
    } catch (error) {
      console.error("Error unapproving order:", error);
      toast.error(error instanceof Error ? error.message : "Failed to unapprove order");
    } finally {
      setIsUnapproving(false);
    }
  };

  const handleTogglePackingStatus = async () => {
    if (!selectedOrder) return;
    
    try {
      setIsUpdatingPacking(true);
      const newPackingStatus = selectedOrder.packingStatus === 'packed' ? 'unpacked' : 'packed';
      const resOrder = await updatePackingStatus(selectedOrder._id, newPackingStatus);
      const newStatus = resOrder?.status || (newPackingStatus === 'packed' ? 'Shipped' : (selectedOrder.approved ? 'Approved' : 'Pending'));
      
      setOrderList((prev) =>
        prev.map((o) =>
          o._id === selectedOrder._id ? { ...o, packingStatus: newPackingStatus, status: newStatus } : o
        )
      );
      
      setSelectedOrder((prev: any) => ({ ...prev, packingStatus: newPackingStatus, status: newStatus }));
      notifyAdminOrdersUpdated();
      toast.success(`Order marked as ${newPackingStatus === 'packed' ? 'Shipped' : 'Unshipped'}!`);
    } catch (error) {
      console.error("Error updating packing status:", error);
      toast.error(error instanceof Error ? error.message : "Failed to update packing status");
    } finally {
      setIsUpdatingPacking(false);
    }
  };

  const phoneFiltered = orderList.filter((o) => {
    const q = phoneFilter.trim().toLowerCase();
    if (!q) return true;
    const phone = String(o.customerPhone || o.phone || "").toLowerCase();
    const name = String(o.customerName || o.name || "").toLowerCase();
    const email = String(o.customerEmail || o.email || "").toLowerCase();
    const orderNo = String(o.orderNumber || o._id || "").toLowerCase();
    return phone.includes(q) || name.includes(q) || email.includes(q) || orderNo.includes(q);
  });

  const tabCounts = {
    all: phoneFiltered.length,
    pending: phoneFiltered.filter((o) => !o.approved && String(o.status || '').toLowerCase() !== 'cancelled').length,
    approved: phoneFiltered.filter((o) => o.approved).length,
    packing: phoneFiltered.filter((o) => o.packingStatus === 'packed').length,
  };

  const filteredOrders = phoneFiltered
    .filter((o) => {
      if (statusFilter === 'pending') return !o.approved && String(o.status || '').toLowerCase() !== 'cancelled';
      if (statusFilter === 'approved') return o.approved;
      if (statusFilter === 'packing') return o.packingStatus === 'packed';
      return true;
    })
    .sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });

  const totalPages = Math.ceil(filteredOrders.length / ITEMS_PER_PAGE);
  const paginatedData = filteredOrders.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  return (
    <>
      <AdminNavbar />
      <div className="flex min-h-screen">
        <AdminSidebar />
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          {selectedOrder ? (
            <div className="max-w-5xl mx-auto space-y-6 pb-16">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setSelectedOrder(null)}
                    className="gap-2"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back to Orders</span>
                  </Button>
                  <div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h1 className="font-display text-2xl font-bold">
                        Order #{selectedOrder.orderNumber || selectedOrder._id?.slice(-8)}
                      </h1>
                      {selectedOrder.approved ? (
                        <Badge variant="default" className="bg-green-600">✓ Approved</Badge>
                      ) : (
                        <Badge variant="secondary">Pending</Badge>
                      )}
                      <Badge
                        variant={selectedOrder.packingStatus === 'packed' ? 'default' : 'secondary'}
                        className={selectedOrder.packingStatus === 'packed' ? 'bg-gradient-to-r from-[#42020B] via-[#5C0411] to-[#340108]' : ''}
                      >
                        {selectedOrder.packingStatus ? (selectedOrder.packingStatus === 'packed' ? '🚚 Shipped' : '🔹 Unshipped') : 'Unshipped'}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      Placed on {selectedOrder.createdAt ? new Date(selectedOrder.createdAt).toLocaleString('en-IN') : 'N/A'}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" onClick={() => handlePrintPDF(selectedOrder)} className="gap-2">
                    <Printer className="h-4 w-4" />
                    <span>Print Bill</span>
                  </Button>
                  <Button variant="secondary" onClick={() => handleDownloadPDF(selectedOrder)} className="gap-2">
                    <Download className="h-4 w-4" />
                    <span>Download PDF</span>
                  </Button>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-card border border-border rounded-xl p-6 space-y-3 shadow-xs">
                  <h2 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">
                    Customer Information
                  </h2>
                  <div className="space-y-1.5 text-sm">
                    <p><strong>Name:</strong> {selectedOrder.customerName}</p>
                    <p><strong>Email:</strong> {selectedOrder.customerEmail || "N/A"}</p>
                    <p><strong>Phone:</strong> {selectedOrder.customerPhone}</p>
                    {selectedOrder.alternatePhoneNumber && (
                      <p><strong>Alternate Phone:</strong> {selectedOrder.alternatePhoneNumber}</p>
                    )}
                    {selectedOrder.customerTaxId && (
                      <p><strong>Tax / ID:</strong> {selectedOrder.customerTaxId}</p>
                    )}
                    {selectedOrder.preferredTransport && (
                      <p><strong>Preferred Transport:</strong> {selectedOrder.preferredTransport}</p>
                    )}
                  </div>
                  <div className="pt-3 border-t border-border">
                    <h3 className="font-bold text-xs uppercase tracking-wider text-muted-foreground mb-1.5">
                      Delivery Address
                    </h3>
                    <p className="text-sm text-gray-800 bg-gray-50 p-3 rounded-lg border border-gray-200 leading-relaxed">
                      {selectedOrder.deliveryAddress?.fullAddress || selectedOrder.shippingAddress?.fullAddress || "No address provided"}
                      {selectedOrder.deliveryAddress?.district && (
                        <span className="block mt-1"><strong>District:</strong> {selectedOrder.deliveryAddress.district}</span>
                      )}
                      {selectedOrder.deliveryAddress?.state && (
                        <span className="block mt-1"><strong>State:</strong> {selectedOrder.deliveryAddress.state}</span>
                      )}
                    </p>
                  </div>
                </div>

                <div className="bg-card border border-border rounded-xl p-6 space-y-3 shadow-xs flex flex-col justify-between">
                  <div className="space-y-3">
                    <h2 className="font-bold text-sm uppercase tracking-wider text-muted-foreground">
                      Order Summary
                    </h2>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Subtotal:</span>
                        <span className="font-semibold">₹{selectedOrder.subtotal}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Packing Charges:</span>
                        <span className="font-semibold">
                          ₹{selectedOrder.packingCharge ?? (Number(selectedOrder.subtotal) <= 3999 ? 120 : Math.round(Number(selectedOrder.subtotal) * 0.03))}
                        </span>
                      </div>
                      <div className="flex justify-between text-xs text-green-600 italic">
                        <span>Delivery Charges:</span>
                        <span>Excluded</span>
                      </div>
                      <div className="flex justify-between pt-2 border-t border-border text-base font-bold text-primary">
                        <span>Grand Total:</span>
                        <span>
                          ₹{Math.round(Number(selectedOrder.subtotal) + (Number(selectedOrder.packingCharge ?? (Number(selectedOrder.subtotal) <= 3999 ? 120 : Math.round(Number(selectedOrder.subtotal) * 0.03)))))}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-2.5 pt-4 border-t border-border">
                    {!selectedOrder.approved ? (
                      <Button
                        onClick={handleApproveOrder}
                        disabled={isApproving || isDeletingOrder}
                        className="flex-1 bg-none bg-green-600 hover:bg-green-700 text-white"
                      >
                        {isApproving ? "Approving..." : "Approve & Update Customer"}
                      </Button>
                    ) : (
                      <Button
                        onClick={handleUnapproveOrder}
                        disabled={isUnapproving || isUpdatingPacking || isDeletingOrder}
                        className="flex-1 bg-none bg-amber-600 hover:bg-amber-700 text-white"
                      >
                        {isUnapproving ? "Reverting..." : "Unapprove (Set Pending)"}
                      </Button>
                    )}

                    {selectedOrder.approved && (
                      <Button
                        onClick={handleTogglePackingStatus}
                        disabled={isUpdatingPacking || isUnapproving || isDeletingOrder}
                        className={`flex-1 ${selectedOrder.packingStatus === 'packed' ? 'bg-gradient-to-r from-[#42020B] via-[#5C0411] to-[#340108] hover:brightness-110' : 'bg-none bg-orange-600 hover:bg-orange-700'} text-white`}
                      >
                        {isUpdatingPacking ? "Updating..." : selectedOrder.packingStatus === 'packed' ? '🚚 Mark Unshipped' : '🚚 Mark Shipped'}
                      </Button>
                    )}

                    <Button
                      variant="destructive"
                      onClick={() => handleDeleteOrder(selectedOrder._id)}
                      disabled={isDeletingOrder || isApproving || isUpdatingPacking || isUnapproving}
                      className="bg-red-600 hover:bg-red-700 text-white flex items-center gap-1.5"
                    >
                      <Trash2 className="h-4 w-4" />
                      <span>{isDeletingOrder ? "Deleting..." : "Delete Order"}</span>
                    </Button>
                  </div>
                </div>
              </div>

              <div className="bg-card border border-border rounded-xl overflow-hidden shadow-xs">
                <div className="p-4 border-b border-border bg-gray-50 flex items-center justify-between">
                  <h2 className="font-bold text-sm uppercase tracking-wider text-gray-700">
                    Ordered Items ({selectedOrder.items?.length || 0})
                  </h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm text-left">
                    <thead className="bg-gray-50/70 border-b border-gray-200">
                      <tr>
                        <th className="p-3.5 text-xs font-bold uppercase text-gray-600">#</th>
                        <th className="p-3.5 text-xs font-bold uppercase text-gray-600">Product</th>
                        <th className="p-3.5 text-xs font-bold uppercase text-gray-600 text-center">Qty</th>
                        <th className="p-3.5 text-xs font-bold uppercase text-gray-600 text-right">Rate</th>
                        <th className="p-3.5 text-xs font-bold uppercase text-gray-600 text-right">Amount</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100">
                      {selectedOrder.items?.map((item: any, idx: number) => (
                        <tr key={idx} className="hover:bg-[#FCEBD0]/30">
                          <td className="p-3.5 text-gray-500">{idx + 1}</td>
                          <td className="p-3.5 font-semibold text-gray-900">
                            {item.product?.name || item.productName || 'Product'}
                          </td>
                          <td className="p-3.5 text-center font-medium">{item.quantity}</td>
                          <td className="p-3.5 text-right">₹{item.price}</td>
                          <td className="p-3.5 text-right font-bold text-primary">
                            ₹{(Number(item.quantity || 1) * Number(item.price || 0)).toLocaleString('en-IN')}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
          <>
          <div className="flex items-center justify-between mb-6">
            <h1 className="font-display text-2xl font-bold">Orders</h1>
            <Link to="/" className="text-sm text-primary hover:underline lg:hidden">← Store</Link>
          </div>

          {/* Filter tabs */}
          <div className="mb-4 flex flex-wrap gap-2">
            {([
              { key: 'all',      label: 'All Orders',    icon: '📋', activeClass: 'bg-gradient-to-r from-[#42020B] via-[#5C0411] to-[#340108] text-white border-transparent' },
              { key: 'pending',  label: 'New / Pending', icon: '🔔', activeClass: 'bg-amber-500 text-white border-amber-500' },
              { key: 'approved', label: 'Approved',      icon: '✅', activeClass: 'bg-green-600 text-white border-green-600' },
              { key: 'packing',  label: 'Shipped',       icon: '🚚', activeClass: 'bg-gradient-to-r from-[#42020B] via-[#5C0411] to-[#340108] text-white border-transparent' },
            ] as { key: StatusFilter; label: string; icon: string; activeClass: string }[]).map(({ key, label, icon, activeClass }) => (
              <button
                key={key}
                onClick={() => { setStatusFilter(key); setCurrentPage(1); }}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium border transition-all ${
                  statusFilter === key
                    ? activeClass
                    : 'border-border bg-card text-muted-foreground hover:text-foreground hover:border-foreground/40'
                }`}
              >
                <span>{icon}</span>
                <span>{label}</span>
                <span className={`ml-0.5 px-1.5 py-0.5 rounded-full text-xs font-bold ${
                  statusFilter === key ? 'bg-white/20' : 'bg-secondary'
                }`}>
                  {tabCounts[key]}
                </span>
              </button>
            ))}
          </div>

          {/* Search + count */}
          <div className="mb-6 flex gap-3 flex-wrap items-center">
            <input
              type="text"
              placeholder="Filter by phone number..."
              value={phoneFilter}
              onChange={(e) => { setPhoneFilter(e.target.value); setCurrentPage(1); }}
              className="px-3 py-2 border border-border rounded-md bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary flex-1 max-w-xs"
            />
            {phoneFilter && (
              <button
                onClick={() => setPhoneFilter("")}
                className="px-3 py-2 text-sm text-muted-foreground hover:text-foreground"
              >
                Clear
              </button>
            )}
            <span className="px-3 py-2 text-sm text-muted-foreground">Showing {filteredOrders.length} orders</span>
          </div>

          <div className="bg-card border border-border rounded-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-sm text-left">
                <thead className="bg-gray-50">
                  <tr className="border-b border-gray-200">
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4">Order ID</th>
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4">Customer</th>
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4">Phone</th>
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4 hidden sm:table-cell">Items</th>
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4 text-right">Total</th>
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4 text-center">Shipping</th>
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4 text-center">Approved</th>
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4 text-right hidden md:table-cell">Date</th>
                    <th className="font-extrabold text-xs text-gray-700 uppercase p-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {paginatedData.map((o) => {
                    const isNewOrder = !o.approved && String(o.status || '').toLowerCase() !== 'cancelled';
                    return (
                    <tr
                      key={o._id}
                      className={
                        isNewOrder
                          ? "bg-amber-50/85 hover:bg-amber-100/75 border-l-4 border-l-amber-500 transition-colors"
                          : "hover:bg-[#FCEBD0]/40 transition-colors"
                      }
                    >
                      <td className="p-4 font-semibold text-gray-900">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span>{o.orderNumber || o._id?.slice(-8)}</span>
                          {isNewOrder && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-500 to-orange-500 text-white text-[10px] font-black uppercase tracking-wider shadow-xs">
                              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                              NEW
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4">
                        <p className="font-bold text-gray-900">{o.customerName}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{o.customerEmail}</p>
                      </td>
                      <td className="p-4 text-sm text-gray-700">{o.customerPhone}</td>
                      <td className="p-4 hidden sm:table-cell">
                        <Badge variant="secondary" className="font-bold whitespace-nowrap">
                          {o.items?.length || 0} Items
                        </Badge>
                      </td>
                      <td className="p-4 text-right font-bold text-primary">₹{Math.round(Number(o.subtotal) + (Number(o.packingCharge) || 0))}</td>
                      <td className="p-4 text-center">
                        <Badge variant={o.packingStatus === 'packed' ? 'default' : 'secondary'} className={o.packingStatus === 'packed' ? 'bg-gradient-to-r from-[#42020B] via-[#5C0411] to-[#340108]' : ''}>
                          {o.packingStatus ? (o.packingStatus === 'packed' ? '🚚 Shipped' : '🔹 Unshipped') : 'N/A'}
                        </Badge>
                      </td>
                      <td className="p-4 text-center">
                        {o.approved ? (
                          <Badge variant="default" className="bg-green-600">✓ Approved</Badge>
                        ) : (
                          <Badge variant="secondary">Pending</Badge>
                        )}
                      </td>
                      <td className="p-4 text-right text-gray-500 hidden md:table-cell text-xs">
                        {o.createdAt ? new Date(o.createdAt).toLocaleDateString() : "N/A"}
                      </td>
                      <td className="p-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => setSelectedOrder(o)}
                            className="text-xs px-2.5 h-8"
                          >
                            View Details
                          </Button>
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDeleteOrder(o._id)}
                            className="text-xs px-2.5 h-8 bg-red-600 hover:bg-red-700 text-white flex items-center gap-1"
                            title="Delete Order"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span className="hidden sm:inline">Delete</span>
                          </Button>
                        </div>
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            {totalPages > 1 && (
              <div className="flex items-center justify-between p-4 bg-card border-t border-border mt-4 rounded-b-lg">
                <div className="text-sm text-muted-foreground">
                  Showing {Math.min((currentPage - 1) * ITEMS_PER_PAGE + 1, filteredOrders.length)} to {Math.min(currentPage * ITEMS_PER_PAGE, filteredOrders.length)} of {filteredOrders.length} entries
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

export default AdminOrders;