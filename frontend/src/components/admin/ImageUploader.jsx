import { useRef, useState } from "react";
import { AlertCircle, ImagePlus, Upload } from "lucide-react";
import { adminApi } from "../../services/adminApi";
import { resolveMediaUrl } from "../../utils/mediaUrl";

const ALLOWED_TYPES = ["image/jpeg", "image/png", "image/webp"];
const MAX_BYTES = 5 * 1024 * 1024;

export function ImageUploader({ value, onChange, label = "Product Image" }) {
  const fileInputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");

  const handleFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadError("");

    if (!ALLOWED_TYPES.includes(file.type)) {
      setUploadError("Please select a JPEG, PNG, or WEBP image.");
      return;
    }
    if (file.size > MAX_BYTES) {
      setUploadError("Image must be 5 MB or smaller.");
      return;
    }

    setUploading(true);
    try {
      const res = await adminApi.uploadProductImage(file);
      if (res?.url) {
        onChange(res.url);
      }
    } catch (err) {
      setUploadError(err.message || "Image upload failed.");
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-[11px] font-medium uppercase tracking-[0.18em] text-[#4A3028]">
        {label}
      </label>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
        <div className="h-32 w-28 shrink-0 overflow-hidden border border-[#4A3028]/15 bg-[#EFE5D8]">
          {value ? (
            <img
              src={resolveMediaUrl(value)}
              alt="Product preview"
              className="h-full w-full object-cover"
            />
          ) : (
            <div className="flex h-full w-full flex-col items-center justify-center text-[#81766F]">
              <ImagePlus className="h-6 w-6" />
              <span className="mt-1 text-[10px] uppercase tracking-[0.14em]">
                No Image
              </span>
            </div>
          )}
        </div>

        <div className="flex-1 space-y-2.5">
          <div className="flex flex-wrap items-center gap-2.5">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 border border-[#4A3028] bg-[#4A3028] px-4 py-2 text-xs font-medium uppercase tracking-[0.16em] text-[#F7F1E9] transition-colors hover:bg-[#331F19] disabled:opacity-60"
            >
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? "Uploading..." : "Upload Photograph"}</span>
            </button>
            <span className="text-[11px] text-[#81766F]">
              JPEG, PNG, or WEBP up to 5 MB
            </span>
          </div>

          <div>
            <input
              type="text"
              value={value}
              onChange={(e) => onChange(e.target.value)}
              placeholder="/images/products/... or uploaded URL"
              aria-label="Image URL or path"
              className="w-full border border-[#4A3028]/20 bg-[#F7F1E9]/45 px-3 py-2 text-xs text-[#4A3028] focus:border-[#4A3028] focus:bg-white focus:outline-none"
            />
          </div>

          {uploadError && (
            <p className="flex items-center gap-1.5 text-xs text-red-800">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{uploadError}</span>
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
