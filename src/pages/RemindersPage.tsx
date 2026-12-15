import { useState } from "react";
import { Link } from "react-router-dom";
import { Bell, ShieldCheck } from "lucide-react";
import { useProductFilters } from "../features/products/hooks/useProducts";
import { getWarrantyStatus } from "../features/warranty/utils/warrantyStatus.js";
import { formatShortDate } from "../shared/utils/formatDate.js";
import { useStoreHydration } from "../shared/hooks/useStoreHydration";
import ReceiptPreviewModal from "../features/products/components/ReceiptPreviewModal";
import { ROUTES } from "../shared/utils/Routes";

export default function RemindersPage() {
  const { isHydrated, storageError } = useStoreHydration();
  const { allProductsWithWarranty, totalProductCount } = useProductFilters();
  const [selectedReceipt, setSelectedReceipt] = useState<{
    id?: string;
    name: string;
    receipt: string;
  } | null>(null);

  const upcoming = allProductsWithWarranty.filter((product) => {
    const status = getWarrantyStatus(product);
    return (
      status.variant === "expiring-soon" || status.variant === "expired"
    );
  });

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-bold text-[#071F4A] sm:text-3xl">
          Recordatorios
        </h1>
        <p className="mt-1 text-sm text-[#47607F]">
          Garantías próximas a vencer (en 30 días o menos) o ya vencidas.
        </p>
      </header>

      {storageError && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-[#A61B12]/25 bg-white p-4 text-sm text-[#A61B12]"
        >
          {storageError}
        </div>
      )}

      {!isHydrated ? (
        <div className="space-y-3" aria-busy="true" aria-label="Cargando recordatorios">
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-24 animate-pulse rounded-2xl border border-white bg-white/80 p-5"
            />
          ))}
        </div>
      ) : totalProductCount === 0 ? (
        <div className="rounded-2xl border border-[#071F4A]/10 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#CBE9FB] text-[#1450D8]">
            <Bell className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#071F4A]">
            Sin productos registrados
          </h2>
          <p className="mt-1.5 text-sm text-[#47607F]">
            Agregá productos para recibir alertas antes de que venzan sus garantías.
          </p>
          <Link
            to={ROUTES.RECORD_PRODUCT}
            className="mt-5 inline-flex items-center justify-center rounded-full bg-[#1450D8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0F3FB0]"
          >
            Agregar producto
          </Link>
        </div>
      ) : upcoming.length === 0 ? (
        <div className="rounded-2xl border border-[#071F4A]/10 bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#CBE9FB] text-[#1450D8]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h2 className="mt-4 font-display text-lg font-bold text-[#071F4A]">
            ¡Todo en orden!
          </h2>
          <p className="mt-1.5 text-sm text-[#47607F]">
            No hay garantías vencidas ni próximas a vencer en los próximos 30 días.
          </p>
        </div>
      ) : (
        <ul className="space-y-3">
          {upcoming.map((product) => {
            const status = getWarrantyStatus(product);
            const isExpired = status.variant === "expired";

            return (
              <li
                key={product.id ?? product.name}
                className="flex flex-col justify-between gap-4 rounded-2xl border border-[#071F4A]/10 bg-white p-5 shadow-sm sm:flex-row sm:items-center"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="font-display text-lg font-bold text-[#071F4A]">
                      {product.name}
                    </h2>
                    <span
                      className={`inline-flex rounded-full px-3 py-0.5 text-xs font-semibold ${
                        isExpired
                          ? "bg-[#A61B12]/10 text-[#A61B12]"
                          : "bg-[#8A5300]/10 text-[#8A5300]"
                      }`}
                    >
                      {status.title} ({status.stampDetail})
                    </span>
                  </div>
                  <p className="mt-1 text-sm text-[#47607F]">
                    {isExpired ? "Venció el " : "Vence el "}
                    <strong className="font-semibold text-[#071F4A]">
                      {formatShortDate(status.expiryDate)}
                    </strong>
                  </p>
                </div>

                {product.receipt && (
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedReceipt({
                        id: product.id,
                        name: product.name,
                        receipt: product.receipt!,
                      })
                    }
                    className="inline-flex w-fit shrink-0 items-center justify-center rounded-full border border-[#1450D8] px-4 py-1.5 text-xs font-semibold text-[#1450D8] transition hover:bg-[#1450D8]/5 sm:text-sm"
                  >
                    Ver comprobante
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}

      {selectedReceipt && (
        <ReceiptPreviewModal
          productId={selectedReceipt.id}
          productName={selectedReceipt.name}
          receiptUrl={selectedReceipt.receipt}
          onClose={() => setSelectedReceipt(null)}
        />
      )}
    </div>
  );
}
