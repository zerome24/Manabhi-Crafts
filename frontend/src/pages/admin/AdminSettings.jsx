import { useEffect, useState } from "react";
import { AlertCircle, Check } from "lucide-react";
import { AdminLayout } from "../../components/admin/AdminLayout";
import { useStoreSettings } from "../../context/StoreSettingsContext";
import { adminApi } from "../../services/adminApi";
import { resolveMediaUrl } from "../../utils/mediaUrl";

export default function AdminSettings() {
  const { refreshStoreSettings } = useStoreSettings();

  const [storeName, setStoreName] = useState("");
  const [storeDescription, setStoreDescription] = useState("");
  const [whatsappNumber, setWhatsappNumber] = useState("");
  const [contactEmail, setContactEmail] = useState("");
  const [instagramUrl, setInstagramUrl] = useState("");
  const [logoUrl, setLogoUrl] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [savedNotice, setSavedNotice] = useState("");

  useEffect(() => {
    let active = true;
    adminApi
      .fetchSettings()
      .then((data) => {
        if (!active || !data) return;
        setStoreName(data.store_name || "");
        setStoreDescription(data.store_description || "");
        setWhatsappNumber(data.whatsapp_number || "");
        setContactEmail(data.contact_email || "");
        setInstagramUrl(data.instagram_url || "");
        setLogoUrl(data.logo_url || "");
      })
      .catch((err) => {
        if (active) setError(err.message || "Failed to load store settings.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError("");
    setSavedNotice("");
    try {
      await adminApi.updateSettings({
        store_name: storeName,
        store_description: storeDescription,
        whatsapp_number: whatsappNumber,
        contact_email: contactEmail.trim() || null,
        instagram_url: instagramUrl,
        logo_url: logoUrl,
      });
      await refreshStoreSettings();
      setSavedNotice(
        "Store settings updated and synchronized with the customer storefront."
      );
    } catch (err) {
      setError(err.message || "Unable to save settings.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminLayout
      title="Store Settings"
      subtitle="Configure store identity, official WhatsApp contact number, Instagram URL, and logo reference."
    >
      {loading ? (
        <div className="border border-[#4A3028]/14 bg-white p-12 text-center text-xs uppercase tracking-[0.2em] text-[#81766F]">
          Loading store settings...
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            className="space-y-5 border border-[#4A3028]/14 bg-white p-6 sm:p-8 lg:col-span-8"
          >
            {savedNotice && (
              <div
                role="status"
                className="flex items-center gap-2 border border-[#B99A62]/50 bg-[#F7F1E9] px-4 py-3 text-xs text-[#4A3028]"
              >
                <Check className="h-4 w-4 text-[#B99A62]" />
                <span>{savedNotice}</span>
              </div>
            )}

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 border border-red-700/40 bg-red-50/70 px-4 py-3 text-xs text-red-900"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label
                htmlFor="set-store-name"
                className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
              >
                Store Name *
              </label>
              <input
                id="set-store-name"
                type="text"
                required
                value={storeName}
                onChange={(e) => setStoreName(e.target.value)}
                className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="set-store-desc"
                className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
              >
                Store Description *
              </label>
              <textarea
                id="set-store-desc"
                rows={3}
                required
                value={storeDescription}
                onChange={(e) => setStoreDescription(e.target.value)}
                className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="set-whatsapp"
                  className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                >
                  WhatsApp Number (International Format) *
                </label>
                <input
                  id="set-whatsapp"
                  type="text"
                  required
                  value={whatsappNumber}
                  onChange={(e) => setWhatsappNumber(e.target.value)}
                  placeholder="919177805777"
                  className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
                />
                <p className="mt-1 text-[11px] text-[#81766F]">
                  Used for https://wa.me/{whatsappNumber || "919177805777"} across
                  Cart, Product Enquiries, Custom Creations, and Floating CTA.
                </p>
              </div>

              <div>
                <label
                  htmlFor="set-email"
                  className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                >
                  Contact Email (Optional)
                </label>
                <input
                  id="set-email"
                  type="email"
                  value={contactEmail}
                  onChange={(e) => setContactEmail(e.target.value)}
                  placeholder="Leave blank if unused"
                  className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="set-instagram"
                  className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                >
                  Instagram URL *
                </label>
                <input
                  id="set-instagram"
                  type="url"
                  required
                  value={instagramUrl}
                  onChange={(e) => setInstagramUrl(e.target.value)}
                  className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="set-logo"
                  className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]"
                >
                  Store Logo Reference *
                </label>
                <input
                  id="set-logo"
                  type="text"
                  required
                  value={logoUrl}
                  onChange={(e) => setLogoUrl(e.target.value)}
                  className="mt-1.5 w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3.5 py-2.5 text-sm text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
                />
              </div>
            </div>

            <div className="border-t border-[#4A3028]/12 pt-5">
              <button
                type="submit"
                disabled={saving}
                className="bg-[#4A3028] px-7 py-3 text-xs font-semibold uppercase tracking-[0.2em] text-[#F7F1E9] transition-colors hover:bg-[#331F19] disabled:opacity-60"
              >
                {saving ? "Saving Settings..." : "Save Store Settings"}
              </button>
            </div>
          </form>

          <aside className="lg:col-span-4">
            <div className="border border-[#4A3028]/14 bg-white p-6">
              <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-[#B99A62]">
                Brand Identity Preview
              </p>
              <div className="mt-4 flex items-center gap-4">
                <div className="h-16 w-16 overflow-hidden rounded-full border border-[#4A3028]/15 bg-[#F7F1E9]">
                  {logoUrl && (
                    <img
                      src={resolveMediaUrl(logoUrl)}
                      alt={storeName}
                      className="h-full w-full object-cover"
                    />
                  )}
                </div>
                <div>
                  <h2 className="font-editorial text-2xl text-[#4A3028]">
                    {storeName || "MANABHI CRAFTS"}
                  </h2>
                  <p className="text-xs text-[#81766F]">
                    wa.me/{whatsappNumber || "919177805777"}
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs leading-relaxed text-[#81766F]">
                {storeDescription}
              </p>
            </div>
          </aside>
        </div>
      )}
    </AdminLayout>
  );
}
