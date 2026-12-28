import { useState, useEffect } from "react";
import { Save, Settings, Loader, Edit2, X, Plus, Trash2, Upload, Loader2, KeyRound, Eye, EyeOff, Image as ImageIcon, ArrowLeft, ArrowRight, Youtube } from "lucide-react";
import AdminSidebar from "@/components/layout/AdminSidebar";
import AdminNavbar from "@/components/layout/AdminNavbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useSiteSettings, SiteSettings } from "@/context/SiteSettingsContext";
import { changeAdminPassword, updateSettings as updateSettingsAPI, uploadImageToCloudinary } from "@/lib/api";
import { toast } from "sonner";

const AdminContent = () => {
  const { settings, updateSettings } = useSiteSettings();
  const [form, setForm] = useState<SiteSettings>(settings);
  const [isSaving, setIsSaving] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingBanner, setIsUploadingBanner] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [isChangingPassword, setIsChangingPassword] = useState(false);

  useEffect(() => {
    // Only sync remote settings into the form when not actively editing
    if (!isEditing) {
      setForm(settings);
    }
  }, [settings, isEditing]);

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingLogo(true);
    try {
      const url = await uploadImageToCloudinary(file, "site_settings");
      setForm((prev) => ({ ...prev, logo: url }));
      toast.success("Site logo uploaded to Cloudinary successfully!");
    } catch (err: any) {
      toast.error(`Failed to upload logo: ${err.message || err}`);
    } finally {
      setIsUploadingLogo(false);
      e.target.value = "";
    }
  };

  const handleBannerUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const currentBanners = form.heroBanners || [];
    const remainingSlots = 4 - currentBanners.length;
    if (remainingSlots <= 0) {
      toast.error("Maximum 4 banner images allowed");
      e.target.value = "";
      return;
    }

    const filesToUpload = files.slice(0, remainingSlots);
    if (files.length > remainingSlots) {
      toast.warning(`Only ${remainingSlots} more banner${remainingSlots > 1 ? "s" : ""} can be added (max 4).`);
    }

    setIsUploadingBanner(true);
    try {
      const uploadedUrls: string[] = [];
      for (const file of filesToUpload) {
        const url = await uploadImageToCloudinary(file, "hero_banners");
        uploadedUrls.push(url);
      }
      setForm((prev) => ({
        ...prev,
        heroBanners: [...(prev.heroBanners || []), ...uploadedUrls].slice(0, 4),
      }));
      toast.success(`${uploadedUrls.length} banner image${uploadedUrls.length > 1 ? "s" : ""} uploaded!`);
    } catch (err: any) {
      toast.error(`Failed to upload banner: ${err.message || err}`);
    } finally {
      setIsUploadingBanner(false);
      e.target.value = "";
    }
  };

  const handleRemoveBanner = (index: number) => {
    setForm((prev) => ({
      ...prev,
      heroBanners: (prev.heroBanners || []).filter((_, i) => i !== index),
    }));
  };

  const handleMoveBanner = (index: number, direction: -1 | 1) => {
    setForm((prev) => {
      const list = [...(prev.heroBanners || [])];
      const targetIndex = index + direction;
      if (targetIndex < 0 || targetIndex >= list.length) return prev;
      [list[index], list[targetIndex]] = [list[targetIndex], list[index]];
      return { ...prev, heroBanners: list };
    });
  };

  const handleCancel = () => {
    setForm(settings);
    setIsEditing(false);
    toast.info("Changes discarded");
  };

  const handleSave = async () => {
    if (!form.contact?.phone?.trim() || !form.contact?.address?.trim()) {
      toast.error("Please fill in phone and address");
      return;
    }
    if (form.discountPercent < 0 || form.discountPercent > 100) {
      toast.error("Discount must be between 0 and 100");
      return;
    }
    if (form.minimumPurchaseAmount < 0 || form.minPurchaseOutsideTN < 0) {
      toast.error("Minimum purchase amount cannot be negative");
      return;
    }

    setIsSaving(true);
    try {
      await updateSettingsAPI({
        siteName: form.siteName,
        siteDescription: form.siteDescription,
        logo: form.logo,
        discountPercent: form.discountPercent,
        minimumPurchaseAmount: form.minimumPurchaseAmount,
        minPurchaseOutsideTN: form.minPurchaseOutsideTN,
        currency: form.currency,
        contact: form.contact,
        socialLinks: form.socialLinks,
        news: form.news,
        billing: form.billing,
        enablePackingCharge: form.enablePackingCharge,
        youtubeVideos: (form.youtubeVideos || []).filter((v) => v.url?.trim()),
        heroBanners: (form.heroBanners || []).slice(0, 4),
      });

      // Update global context state immediately
      await updateSettings(form);

      toast.success("Settings saved successfully! Changes will appear across the site.");
      setIsEditing(false);
    } catch (error: any) {
      const msg = error?.message || "Failed to save settings";
      toast.error(msg);
      console.error("Failed to update settings:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPassword || !confirmPassword) {
      toast.error("Please fill in both password fields");
      return;
    }
    if (newPassword.length < 6) {
      toast.error("New password must be at least 6 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error("New password and confirmation do not match");
      return;
    }

    setIsChangingPassword(true);
    try {
      const res = await changeAdminPassword(newPassword);
      toast.success(res.message || "Admin password updated successfully!");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      toast.error(error?.message || "Failed to update password");
    } finally {
      setIsChangingPassword(false);
    }
  };

  return (
    <>
      <AdminNavbar />
      <div className="flex min-h-screen">
        <AdminSidebar />
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 overflow-x-hidden">
          <div className="mb-8 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h1 className="font-display text-2xl font-bold flex items-center gap-2">
                <Settings className="h-6 w-6 text-primary" /> Settings & Shop Details
              </h1>
              <p className="text-sm text-muted-foreground">Manage shop invoice details, contact info, pricing & website settings</p>
            </div>
            {!isEditing && (
              <Button onClick={() => setIsEditing(true)} className="gap-2">
                <Edit2 className="h-4 w-4" /> Edit
              </Button>
            )}
          </div>

          <div className="max-w-2xl space-y-6">
            {/* Site Information */}
            <div className="bg-card border border-border rounded-lg p-6 space-y-4">
              <h2 className="font-display font-bold text-lg">Site Information</h2>
              <div className="space-y-2">
                <Label>Site Name</Label>
                <Input
                  value={form.siteName}
                  onChange={(e) => setForm({ ...form, siteName: e.target.value })}
                  disabled={!isEditing}
                  maxLength={100}
                  className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : "focus:bg-white"}`}
                />
              </div>
              <div className="space-y-2">
                <Label>Site Logo (Uploads to Cloudinary)</Label>
                <div className="flex items-center gap-4">
                  {form.logo && (
                    <img src={form.logo} alt="Site Logo" className="h-12 w-auto object-contain border border-border rounded p-1 bg-white" />
                  )}
                  {isEditing && (
                    <label className="cursor-pointer bg-gray-100 text-gray-900 border border-gray-300 text-xs font-semibold px-3 py-2 rounded-md hover:bg-gray-200 flex items-center gap-1.5">
                      {isUploadingLogo ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                      <span>{isUploadingLogo ? "Uploading..." : "Upload Logo"}</span>
                      <input type="file" accept="image/*" disabled={isUploadingLogo} onChange={handleLogoUpload} className="hidden" />
                    </label>
                  )}
                </div>
              </div>
              <div className="space-y-2">
                <Label>Site Description</Label>
                <textarea
                  className={`w-full rounded-lg border border-gray-300 bg-white text-gray-900 p-2.5 text-sm min-h-[60px] focus:outline-none focus:ring-2 focus:ring-[#5C0411] ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : ""}`}
                  value={form.siteDescription}
                  onChange={(e) => setForm({ ...form, siteDescription: e.target.value.slice(0, 300) })}
                  disabled={!isEditing}
                />
              </div>
            </div>

            {/* Homepage Banner Images (Max 4) */}
            <div className="bg-card border border-border rounded-lg p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-lg flex items-center gap-2">
                    <ImageIcon className="h-5 w-5 text-[#5C0411]" /> Homepage Banner Images
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Upload up to 4 banner images for the homepage hero slider. If none are uploaded, the default banner is shown.
                  </p>
                </div>
                <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#5C0411]/10 text-[#5C0411] border border-[#5C0411]/20">
                  {(form.heroBanners || []).length} / 4 Uploaded
                </span>
              </div>

              {(form.heroBanners || []).length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {(form.heroBanners || []).map((bannerUrl, idx) => (
                    <div
                      key={`${bannerUrl}-${idx}`}
                      className="relative group rounded-xl overflow-hidden border border-border bg-white shadow-sm"
                    >
                      <div className="aspect-[16/9] w-full bg-gray-100 overflow-hidden">
                        <img
                          src={bannerUrl}
                          alt={`Homepage Banner ${idx + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex items-center justify-between px-3 py-2 bg-gray-50 border-t border-border">
                        <span className="text-xs font-semibold text-gray-700">
                          Banner #{idx + 1}
                        </span>
                        {isEditing && (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => handleMoveBanner(idx, -1)}
                              disabled={idx === 0}
                              title="Move Left"
                              className="p-1 rounded hover:bg-gray-200 text-gray-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowLeft className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleMoveBanner(idx, 1)}
                              disabled={idx === (form.heroBanners?.length || 0) - 1}
                              title="Move Right"
                              className="p-1 rounded hover:bg-gray-200 text-gray-700 disabled:opacity-30 cursor-pointer disabled:cursor-not-allowed"
                            >
                              <ArrowRight className="h-3.5 w-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveBanner(idx)}
                              title="Remove Banner"
                              className="p-1 rounded hover:bg-red-100 text-red-600 cursor-pointer"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-gray-300 bg-gray-50/70 p-6 text-center text-xs text-muted-foreground">
                  No custom banners uploaded yet. Default festive banner will be displayed on the homepage.
                </div>
              )}

              {isEditing ? (
                (form.heroBanners || []).length < 4 ? (
                  <div className="pt-1">
                    <label className="inline-flex cursor-pointer bg-gray-100 text-gray-900 border border-gray-300 text-xs font-semibold px-4 py-2.5 rounded-md hover:bg-gray-200 items-center gap-2 transition-colors">
                      {isUploadingBanner ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      <span>
                        {isUploadingBanner
                          ? "Uploading Banner..."
                          : `Upload Banner Image (${4 - (form.heroBanners || []).length} left)`}
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        disabled={isUploadingBanner}
                        onChange={handleBannerUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                ) : (
                  <p className="text-xs font-medium text-amber-700">
                    Maximum limit of 4 banner images reached. Remove one to upload a new banner.
                  </p>
                )
              ) : (
                <p className="text-[11px] text-muted-foreground italic">
                  Click the Edit button at the top to upload, reorder, or remove banner images.
                </p>
              )}
            </div>

            {/* News / Marquee Section */}
            <div className="bg-card border border-border rounded-lg p-6 space-y-4">
              <h2 className="font-display font-bold text-lg flex items-center gap-2">
                News / Announcement
              </h2>
              <div className="space-y-2">
                <Label>News (Marquee Text)</Label>
                <textarea
                  className={`w-full rounded-lg border border-gray-300 bg-white text-gray-900 p-2.5 text-sm min-h-[80px] focus:outline-none focus:ring-2 focus:ring-[#5C0411] ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : ""}`}
                  placeholder="Enter important news or announcements to show in the marquee..."
                  value={form.news || ""}
                  onChange={(e) => setForm({ ...form, news: e.target.value })}
                  disabled={!isEditing}
                />
                <p className="text-[10px] text-muted-foreground italic">This text will run across the top of the home page as a scrolling marquee.</p>
              </div>
            </div>

            {/* YouTube Video Showcase Links */}
            <div className="bg-card border border-border rounded-lg p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="font-display font-bold text-lg flex items-center gap-2">
                    <Youtube className="h-5 w-5 text-[#5C0411]" /> Homepage YouTube Shorts
                  </h2>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Add YouTube Shorts links to display in the vertical (9:16) slow-motion scrolling showcase on the homepage.
                  </p>
                </div>
                {isEditing && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setForm((prev) => ({
                        ...prev,
                        youtubeVideos: [...(prev.youtubeVideos || []), { title: "", url: "" }],
                      }))
                    }
                    className="gap-1.5"
                  >
                    <Plus className="h-4 w-4" /> Add Video
                  </Button>
                )}
              </div>

              {(form.youtubeVideos || []).length > 0 ? (
                <div className="space-y-3">
                  {(form.youtubeVideos || []).map((video, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end p-3 rounded-lg border border-border bg-gray-50/70"
                    >
                      <div className="sm:col-span-4 space-y-1">
                        <Label className="text-xs">Title (Optional)</Label>
                        <Input
                          placeholder="e.g. Sky Shots Demo"
                          value={video.title || ""}
                          disabled={!isEditing}
                          onChange={(e) => {
                            const updated = [...(form.youtubeVideos || [])];
                            updated[idx] = { ...updated[idx], title: e.target.value };
                            setForm({ ...form, youtubeVideos: updated });
                          }}
                          className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : ""}`}
                        />
                      </div>
                      <div className="sm:col-span-7 space-y-1">
                        <Label className="text-xs">YouTube Shorts URL</Label>
                        <Input
                          placeholder="https://www.youtube.com/shorts/..."
                          value={video.url || ""}
                          disabled={!isEditing}
                          onChange={(e) => {
                            const updated = [...(form.youtubeVideos || [])];
                            updated[idx] = { ...updated[idx], url: e.target.value };
                            setForm({ ...form, youtubeVideos: updated });
                          }}
                          className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : ""}`}
                        />
                      </div>
                      <div className="sm:col-span-1 flex justify-end">
                        {isEditing && (
                          <button
                            type="button"
                            onClick={() =>
                              setForm((prev) => ({
                                ...prev,
                                youtubeVideos: (prev.youtubeVideos || []).filter((_, i) => i !== idx),
                              }))
                            }
                            title="Remove Video"
                            className="p-2 rounded-md text-red-600 hover:bg-red-100 cursor-pointer"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-gray-300 bg-gray-50/70 p-4 text-center text-xs text-muted-foreground">
                  No YouTube videos added yet. Click Edit and "+ Add Video" to add video links.
                </div>
              )}
            </div>



            {/* Contact Information */}
            <div className="bg-card border border-border rounded-lg p-6 space-y-4">
              <h2 className="font-display font-bold text-lg">Contact Information</h2>
              <div className="space-y-2">
                <Label>Email</Label>
                <Input
                  type="email"
                  value={form.contact?.email || ""}
                  onChange={(e) => setForm({ ...form, contact: { ...form.contact!, email: e.target.value } })}
                  disabled={!isEditing}
                  className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : "focus:bg-white"}`}
                />
              </div>
              <div className="space-y-2">
                <Label>Phone Number</Label>
                <Input
                  value={form.contact?.phone || ""}
                  onChange={(e) => setForm({ ...form, contact: { ...form.contact!, phone: e.target.value } })}
                  disabled={!isEditing}
                  maxLength={20}
                  className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : "focus:bg-white"}`}
                />
              </div>
              <div className="space-y-2">
                <Label>Address</Label>
                <textarea
                  className={`w-full rounded-lg border border-gray-300 bg-white text-gray-900 p-2.5 text-sm min-h-[80px] focus:outline-none focus:ring-2 focus:ring-[#5C0411] ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : ""}`}
                  value={form.contact?.address || ""}
                  onChange={(e) => setForm({ ...form, contact: { ...form.contact!, address: e.target.value.slice(0, 300) } })}
                  disabled={!isEditing}
                />
              </div>
            </div>

            {/* Shop & Bill Invoice Settings */}
            <div className="bg-card border border-border rounded-lg p-6 space-y-4">
              <div>
                <h2 className="font-display font-bold text-lg">Shop & Invoice Bill Details</h2>
                <p className="text-xs text-muted-foreground">These details appear directly on customer order bills / tax invoices.</p>
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Shop / Trade Name (on Bill)</Label>
                  <Input
                    placeholder="e.g. THULASI CRACKERS"
                    value={form.billing?.companyName || ""}
                    onChange={(e) => setForm({ ...form, billing: { ...form.billing, companyName: e.target.value } })}
                    disabled={!isEditing}
                    className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : "focus:bg-white"}`}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Shop Subtitle / Tagline</Label>
                  <Input
                    placeholder="e.g. Fireworks Whole Sale & Retail & Gift Boxes"
                    value={form.billing?.tagline ?? "Fireworks Whole Sale & Retail & Gift Boxes"}
                    onChange={(e) => setForm({ ...form, billing: { ...form.billing, tagline: e.target.value } })}
                    disabled={!isEditing}
                    className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : "focus:bg-white"}`}
                  />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <Label>Shop Bill Address</Label>
                  <textarea
                    className={`w-full rounded-lg border border-gray-300 bg-white text-gray-900 p-2.5 text-sm min-h-[64px] focus:outline-none focus:ring-2 focus:ring-[#5C0411] ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : ""}`}
                    placeholder="Full shop address displayed at top of bill (falls back to Contact Address if empty)"
                    value={form.billing?.address || ""}
                    onChange={(e) => setForm({ ...form, billing: { ...form.billing, address: e.target.value } })}
                    disabled={!isEditing}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Shop GSTIN</Label>
                  <Input
                    placeholder="e.g. 33BGUPM7062H1ZZ"
                    value={form.billing?.gstNumber || ""}
                    onChange={(e) => setForm({ ...form, billing: { ...form.billing, gstNumber: e.target.value.toUpperCase() } })}
                    disabled={!isEditing}
                    className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : "focus:bg-white"}`}
                  />
                </div>
                <div className="space-y-2">
                  <Label>HSN Code</Label>
                  <Input
                    placeholder="e.g. 3604"
                    value={form.billing?.hsnCode ?? "3604"}
                    onChange={(e) => setForm({ ...form, billing: { ...form.billing, hsnCode: e.target.value } })}
                    disabled={!isEditing}
                    className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : "focus:bg-white"}`}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Despatch From (Place)</Label>
                  <Input
                    placeholder="e.g. SIVAKASI or THIRUTHANGAL"
                    value={form.billing?.dispatchFrom ?? "SIVAKASI"}
                    onChange={(e) => setForm({ ...form, billing: { ...form.billing, dispatchFrom: e.target.value } })}
                    disabled={!isEditing}
                    className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : "focus:bg-white"}`}
                  />
                </div>
                <div className="space-y-2">
                  <Label>IGST / GST Percentage (%)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={form.billing?.gstPercent ?? 18}
                    onChange={(e) => setForm({ ...form, billing: { ...form.billing, gstPercent: Number(e.target.value) } })}
                    disabled={!isEditing}
                    className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : "focus:bg-white"}`}
                  />
                </div>
                <div className="flex items-center justify-between pt-5">
                  <div>
                    <Label>Apply IGST on Website Orders</Label>
                    <p className="text-[11px] text-muted-foreground">Add GST % to bill subtotal at checkout</p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      className="sr-only peer"
                      checked={form.billing?.applyGst ?? false}
                      onChange={(e) => setForm({ ...form, billing: { ...form.billing, applyGst: e.target.checked } })}
                      disabled={!isEditing}
                    />
                    <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                  </label>
                </div>
              </div>
            </div>

            {/* Pricing Settings */}
            <div className="bg-card border border-border rounded-lg p-6 space-y-4">
              <h2 className="font-display font-bold text-lg">Pricing</h2>
              <div className="grid md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Discount Percentage (%)</Label>
                  <Input
                    type="number"
                    min={0}
                    max={100}
                    value={form.discountPercent}
                    onChange={(e) => setForm({ ...form, discountPercent: Number(e.target.value) })}
                    disabled={!isEditing}
                    className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : "focus:bg-white"}`}
                  />
                  <p className="text-xs text-muted-foreground">Applied to all discounted products</p>
                </div>
                <div className="space-y-2">
                  <Label>Min Purchase (Inside Tamil Nadu) (₹)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={form.minimumPurchaseAmount}
                    onChange={(e) => setForm({ ...form, minimumPurchaseAmount: Number(e.target.value) })}
                    disabled={!isEditing}
                    className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : "focus:bg-white"}`}
                  />
                  <p className="text-[10px] text-muted-foreground">Minimum order value for TN customers</p>
                </div>
                <div className="space-y-2">
                  <Label>Min Purchase (Outside Tamil Nadu) (₹)</Label>
                  <Input
                    type="number"
                    min={0}
                    value={form.minPurchaseOutsideTN}
                    onChange={(e) => setForm({ ...form, minPurchaseOutsideTN: Number(e.target.value) })}
                    disabled={!isEditing}
                    className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : "focus:bg-white"}`}
                  />
                  <p className="text-[10px] text-muted-foreground">Minimum order value for Outside TN customers</p>
                </div>
                <div className="space-y-2 col-span-1 md:col-span-2 pt-2 border-t border-border mt-2">
                  <div className="flex items-center justify-between">
                    <div>
                      <Label>Enable Packing Charge (Flat / 3%)</Label>
                      <p className="text-xs text-muted-foreground">Automatically add ₹120 (for orders ≤ 3999) or 3% packing charge to website orders</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input 
                        type="checkbox" 
                        className="sr-only peer" 
                        checked={form.enablePackingCharge ?? true}
                        onChange={(e) => setForm({ ...form, enablePackingCharge: e.target.checked })}
                        disabled={!isEditing}
                      />
                      <div className="w-11 h-6 bg-muted peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-primary"></div>
                    </label>
                  </div>
                </div>
              </div>
            </div>

            {/* YouTube Promotional Videos */}
            <div className="bg-card border border-border rounded-lg p-6 space-y-4">
              <h2 className="font-display font-bold text-lg flex items-center gap-2">
                Promotional YouTube Videos
              </h2>
              <div className="space-y-4">
                {(form.youtubeVideos || []).map((video, index) => (
                  <div key={index} className="flex gap-4 items-end bg-gray-50 p-4 rounded-lg border border-gray-200 flex-wrap md:flex-nowrap">
                    <div className="flex-1 space-y-2 w-full min-w-[200px]">
                      <Label>Title</Label>
                      <Input
                        placeholder="e.g. Grand Celebration Video"
                        value={video.title}
                        onChange={(e) => {
                          const newVideos = [...(form.youtubeVideos || [])];
                          newVideos[index].title = e.target.value;
                          setForm({ ...form, youtubeVideos: newVideos });
                        }}
                        disabled={!isEditing}
                        className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : "focus:bg-white"}`}
                      />
                    </div>
                    <div className="flex-1 space-y-2 w-full min-w-[200px]">
                      <Label>YouTube URL</Label>
                      <Input
                        placeholder="e.g. https://www.youtube.com/watch?v=..."
                        value={video.url}
                        onChange={(e) => {
                          const newVideos = [...(form.youtubeVideos || [])];
                          newVideos[index].url = e.target.value;
                          setForm({ ...form, youtubeVideos: newVideos });
                        }}
                        disabled={!isEditing}
                        className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : "focus:bg-white"}`}
                      />
                    </div>
                    {isEditing && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        onClick={() => {
                          const newVideos = [...(form.youtubeVideos || [])];
                          newVideos.splice(index, 1);
                          setForm({ ...form, youtubeVideos: newVideos });
                        }}
                        className="shrink-0"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                ))}
                
                {isEditing && (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full gap-2 border-dashed"
                    onClick={() => {
                      const newVideos = [...(form.youtubeVideos || []), { title: '', url: '' }];
                      setForm({ ...form, youtubeVideos: newVideos });
                    }}
                  >
                    <Plus className="h-4 w-4" /> Add Video
                  </Button>
                )}
                <p className="text-[10px] text-muted-foreground italic">These videos will be displayed in the Fireworks Showcase section on the Home page.</p>
              </div>
            </div>

            {/* Social Links */}
            <div className="bg-card border border-border rounded-lg p-6 space-y-4">
              <h2 className="font-display font-bold text-lg">Social Media Links</h2>
              <div className="grid md:grid-cols-3 gap-4">
                {["facebook", "instagram", "youtube"].map((platform) => (
                  <div key={platform} className="space-y-2">
                    <Label className="capitalize">{platform}</Label>
                    <Input
                      value={form.socialLinks?.[platform as keyof typeof form.socialLinks] || ""}
                      onChange={(e) =>
                        setForm({
                          ...form,
                          socialLinks: {
                            ...form.socialLinks,
                            [platform]: e.target.value,
                          },
                        })
                      }
                      disabled={!isEditing}
                      className={`bg-white text-gray-900 border-gray-300 ${!isEditing ? "bg-gray-100 cursor-not-allowed opacity-90" : "focus:bg-white"}`}
                    />
                  </div>
                ))}
              </div>
            </div>

            {/* Action Buttons */}
            {isEditing && (
              <div className="flex gap-3 justify-end pt-4 border-t border-border">
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  className="gap-2"
                >
                  <X className="h-4 w-4" /> Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="gap-2"
                >
                  {isSaving ? (
                    <>
                      <Loader className="h-4 w-4 animate-spin" /> Saving...
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" /> Save Changes
                    </>
                  )}
                </Button>
              </div>
            )}

            {/* Admin Security / Change Password */}
            <form onSubmit={handlePasswordChange} className="bg-card border border-border rounded-lg p-6 space-y-4">
              <div>
                <h2 className="font-display font-bold text-lg flex items-center gap-2">
                  <KeyRound className="h-5 w-5 text-[#5C0411]" /> Admin Password
                </h2>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Update your admin panel login password.
                </p>
              </div>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="new-password">New Password</Label>
                  <div className="relative">
                    <Input
                      id="new-password"
                      type={showNewPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Min 6 characters"
                      disabled={isChangingPassword}
                      className="bg-white text-gray-900 border-gray-300 pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowNewPassword((prev) => !prev)}
                      aria-label={showNewPassword ? "Hide new password" : "Show new password"}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-800 cursor-pointer"
                    >
                      {showNewPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm-password">Confirm New Password</Label>
                  <Input
                    id="confirm-password"
                    type={showNewPassword ? "text" : "password"}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter new password"
                    disabled={isChangingPassword}
                    className="bg-white text-gray-900 border-gray-300"
                  />
                </div>
              </div>

              <div className="flex justify-end pt-2">
                <Button
                  type="submit"
                  disabled={isChangingPassword}
                  className="bg-none bg-gradient-to-r from-[#FAD065] via-[#EF9A28] to-[#FAD065] hover:from-[#EF9A28] hover:to-[#FAD065] text-[#5C0411] border border-[#EABF83] font-bold gap-2 cursor-pointer"
                >
                  {isChangingPassword ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Updating...
                    </>
                  ) : (
                    <>
                      <KeyRound className="h-4 w-4" /> Update Password
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </main>
      </div>
    </>
  );
};

export default AdminContent;
