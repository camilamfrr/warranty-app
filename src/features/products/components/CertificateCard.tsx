import { useRef, useState } from "react";
import toast from "react-hot-toast";
import { CATEGORIES } from "../categories";
import type { ProductRow } from "../hooks/useProducts";
import {
  getWarrantyStatus,
  type WarrantyStatusVariant,
} from "../../warranty/utils/warrantyStatus.js";
import {
  formatCurrency,
  formatShortDate,
} from "../../../shared/utils/formatDate.js";
import {
  ALLOWED_RECEIPT_TYPES,
  readFileAsDataUrl,
  saveReceiptSafely,
  validateReceiptFile,
} from "../../../shared/utils/receiptUpload";
import ReceiptPreviewModal from "./ReceiptPreviewModal";

interface CertificateCardProps {
  product: ProductRow;
}

const STAMP_STYLE_BY_VARIANT: Record<
  WarrantyStatusVariant,
  {
    outerBorder: string;
    innerBorder: string;
    text: string;
    bg: string;
  }
> = {
  valid: {
    outerBorder: "border-[#1450D8]/55",
    innerBorder: "border-[#1450D8]/75",
    text: "text-[#1450D8]",
    bg: "bg-[#1450D8]/[0.03]",
  },
  "expiring-soon": {
    outerBorder: "border-[#8A5300]/55",
    innerBorder: "border-[#8A5300]/75",
    text: "text-[#8A5300]",
    bg: "bg-[#8A5300]/[0.04]",
  },
  expired: {
    outerBorder: "border-[#A61B12]/55",
    innerBorder: "border-[#A61B12]/75",
    text: "text-[#A61B12]",
    bg: "bg-[#A61B12]/[0.03]",
  },
  unknown: {
    outerBorder: "border-[#47607F]/45",
    innerBorder: "border-[#47607F]/60",
    text: "text-[#47607F]",
    bg: "bg-slate-50",
  },
};

function getCategoryLabel(categoryValue: string): string {
  return (
    CATEGORIES.find((category) => category.value === categoryValue)?.label ??
    categoryValue
  );
}

export default function CertificateCard({ product }: CertificateCardProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const status = getWarrantyStatus(product);
  const stampStyle = STAMP_STYLE_BY_VARIANT[status.variant];
  const categoryLabel = getCategoryLabel(product.category);

  const handleReceiptSelected = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setUploadError(null);
    if (!product.id) {
      const msg = "Este producto no tiene identificador para guardar el comprobante.";
      setUploadError(msg);
      toast.error(msg);
      return;
    }

    const validationError = validateReceiptFile(file);
    if (validationError) {
      setUploadError(validationError);
      toast.error(validationError);
      return;
    }

    setIsUploading(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const saveResult = saveReceiptSafely(product.id, dataUrl);
      if (!saveResult.ok) {
        setUploadError(saveResult.error);
        toast.error(saveResult.error);
      } else {
        toast.success("Comprobante guardado correctamente");
      }
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "No se pudo procesar el comprobante.";
      setUploadError(msg);
      toast.error(msg);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <>
      <article className="flex flex-row overflow-hidden rounded-2xl border border-[#071F4A]/10 bg-white shadow-[0_8px_24px_rgba(7,31,74,0.06)] transition-shadow hover:shadow-[0_12px_30px_rgba(7,31,74,0.1)]">
        {/* Datos principales del certificado */}
        <div className="flex min-w-0 flex-1 flex-col justify-between gap-3.5 p-4 sm:p-6">
          <div className="min-w-0">
            <h3 className="break-words font-display text-base font-bold leading-snug text-[#071F4A] sm:text-lg">
              {product.name}
            </h3>
            <p className="mt-0.5 text-xs text-[#47607F] sm:text-sm">
              {categoryLabel}, {formatCurrency(product.price)}
            </p>

            <div className="mt-3 space-y-0.5 text-xs text-[#071F4A]/85 sm:text-sm">
              <p>Comprado el {formatShortDate(product.purchaseDate)}</p>
              {status.variant === "unknown" ? (
                <p>
                  Vencimiento:{" "}
                  <strong className="font-semibold text-[#071F4A]">
                    Sin datos
                  </strong>
                </p>
              ) : (
                <p>
                  {status.variant === "expired" ? "Venció el " : "Vence el "}
                  <strong className="font-semibold text-[#071F4A]">
                    {formatShortDate(status.expiryDate)}
                  </strong>
                </p>
              )}
            </div>
          </div>

          <div>
            {product.receipt ? (
              <button
                type="button"
                onClick={() => setIsPreviewOpen(true)}
                className="inline-flex items-center justify-center rounded-full border border-[#1450D8] bg-[#1450D8]/5 px-4 py-1.5 text-xs font-semibold text-[#1450D8] transition hover:bg-[#1450D8]/12 sm:text-sm"
              >
                Ver comprobante
              </button>
            ) : (
              <>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept={ALLOWED_RECEIPT_TYPES.join(",")}
                  onChange={handleReceiptSelected}
                  className="sr-only"
                  aria-label={`Subir comprobante de ${product.name}`}
                />
                <button
                  type="button"
                  disabled={isUploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center justify-center rounded-full border border-[#1450D8] px-4 py-1.5 text-xs font-semibold text-[#1450D8] transition hover:bg-[#1450D8]/6 disabled:opacity-60 sm:text-sm"
                >
                  {isUploading ? "Subiendo..." : "Subir comprobante"}
                </button>
              </>
            )}

            {uploadError && (
              <p
                role="alert"
                className="mt-2 text-xs font-medium text-[#A61B12]"
              >
                {uploadError}
              </p>
            )}
          </div>
        </div>

        {/* Línea troquelada + sello circular inclinado */}
        <div className="flex w-[116px] shrink-0 items-center justify-center border-l-2 border-dashed border-[#071F4A]/15 px-2 py-4 sm:w-44 sm:px-4 sm:py-5">
          <div
            aria-label={`Estado de garantía: ${status.title}, ${status.stampDetail}`}
            className={`flex h-24 w-24 -rotate-12 items-center justify-center rounded-full border-2 p-1 sm:h-[108px] sm:w-[108px] ${stampStyle.outerBorder} ${stampStyle.bg}`}
          >
            <div
              className={`flex h-full w-full flex-col items-center justify-center rounded-full border px-1.5 text-center ${stampStyle.innerBorder} ${stampStyle.text}`}
            >
              <span className="font-display text-xs font-bold leading-tight sm:text-sm">
                {status.title}
              </span>
              <span className="mt-0.5 text-[10px] font-medium leading-tight sm:text-xs">
                {status.stampDetail}
              </span>
            </div>
          </div>
        </div>
      </article>

      {isPreviewOpen && product.receipt && (
        <ReceiptPreviewModal
          productId={product.id}
          productName={product.name}
          receiptUrl={product.receipt}
          onClose={() => setIsPreviewOpen(false)}
        />
      )}
    </>
  );
}
