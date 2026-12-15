import { useEffect, useId, useRef, useState } from "react";
import { Download, FileText, Upload, X } from "lucide-react";
import toast from "react-hot-toast";
import {
  ALLOWED_RECEIPT_TYPES,
  MAX_RECEIPT_SIZE_LABEL,
  readFileAsDataUrl,
  saveReceiptSafely,
  validateReceiptFile,
} from "../../../shared/utils/receiptUpload";

interface ReceiptPreviewModalProps {
  productId?: string;
  productName: string;
  receiptUrl: string;
  onClose: () => void;
}

export default function ReceiptPreviewModal({
  productId,
  productName,
  receiptUrl,
  onClose,
}: ReceiptPreviewModalProps) {
  const titleId = useId();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const isPdf = receiptUrl.startsWith("data:application/pdf");

  useEffect(() => {
    closeButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const handleReplaceFile = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || !productId) return;

    setErrorMessage(null);
    const validationError = validateReceiptFile(file);
    if (validationError) {
      setErrorMessage(validationError);
      toast.error(validationError);
      return;
    }

    setIsSaving(true);
    try {
      const dataUrl = await readFileAsDataUrl(file);
      const result = saveReceiptSafely(productId, dataUrl);
      if (!result.ok) {
        setErrorMessage(result.error);
        toast.error(result.error);
      } else {
        toast.success("Comprobante actualizado correctamente");
      }
    } catch (error) {
      const message =
        error instanceof Error
          ? error.message
          : "No se pudo leer el comprobante.";
      setErrorMessage(message);
      toast.error(message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#071F4A]/65 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        onClick={(event) => event.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/60 bg-white shadow-2xl"
      >
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <h3
              id={titleId}
              className="truncate font-display text-lg font-bold text-[#071F4A]"
            >
              Comprobante — {productName}
            </h3>
            <p className="text-xs text-[#47607F]">
              Formatos admitidos: JPG, PNG, WebP o PDF (máx. {MAX_RECEIPT_SIZE_LABEL})
            </p>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Cerrar vista previa del comprobante"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#071F4A]/15 text-[#071F4A] transition hover:bg-[#CBE9FB]/50"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex-1 overflow-auto bg-[#EEF5FC] p-4 sm:p-6">
          {isPdf ? (
            <div className="flex flex-col items-center justify-center gap-3 rounded-2xl border border-[#071F4A]/10 bg-white p-6 text-center">
              <FileText className="h-12 w-12 text-[#1450D8]" />
              <p className="text-sm font-medium text-[#071F4A]">
                Documento PDF adjunto
              </p>
              <iframe
                src={receiptUrl}
                title={`Comprobante PDF de ${productName}`}
                className="h-80 w-full rounded-xl border border-slate-200"
              />
            </div>
          ) : (
            <img
              src={receiptUrl}
              alt={`Comprobante de compra de ${productName}`}
              className="mx-auto max-h-[60vh] rounded-2xl border border-[#071F4A]/10 bg-white object-contain shadow-sm"
            />
          )}

          {errorMessage && (
            <p
              role="alert"
              className="mt-4 rounded-xl border border-[#A61B12]/25 bg-[#A61B12]/5 px-4 py-2.5 text-xs font-medium text-[#A61B12]"
            >
              {errorMessage}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-white px-5 py-4 sm:px-6">
          <a
            href={receiptUrl}
            download={`comprobante-${productName.toLowerCase().replace(/\s+/g, "-")}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#071F4A]/20 px-4 py-2 text-xs font-semibold text-[#071F4A] transition hover:bg-[#CBE9FB]/40 sm:text-sm"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>Descargar</span>
          </a>

          {productId && (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept={ALLOWED_RECEIPT_TYPES.join(",")}
                onChange={handleReplaceFile}
                className="sr-only"
                aria-label={`Reemplazar comprobante de ${productName}`}
              />
              <button
                type="button"
                disabled={isSaving}
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#1450D8] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#0F3FB0] disabled:opacity-60 sm:text-sm"
              >
                <Upload className="h-4 w-4" aria-hidden="true" />
                <span>{isSaving ? "Guardando..." : "Reemplazar comprobante"}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
