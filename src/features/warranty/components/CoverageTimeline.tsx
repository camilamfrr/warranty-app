import { useMemo } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ProductRow } from "../../products/hooks/useProducts";
import {
  getWarrantyStatus,
  parseLocalDate,
  type WarrantyStatusVariant,
} from "../utils/warrantyStatus.js";
import { formatShortDate } from "../../../shared/utils/formatDate.js";

interface CoverageTimelineProps {
  allProducts: ProductRow[];
  visibleProducts: ProductRow[];
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
}

const BAR_COLOR_BY_VARIANT: Record<WarrantyStatusVariant, string> = {
  valid: "bg-[#1450D8]",
  "expiring-soon": "bg-[#8A5300]",
  expired: "bg-[#A61B12]",
  unknown: "bg-[#47607F]/40",
};

function clampPercent(value: number): number {
  return Math.min(100, Math.max(0, value));
}

export default function CoverageTimeline({
  allProducts,
  visibleProducts,
  currentPage,
  totalPages,
  onPageChange,
  isLoading = false,
}: CoverageTimelineProps) {
  const { years, rangeStartMs, totalSpanMs, todayPercent } = useMemo(() => {
    const today = parseLocalDate(new Date()) ?? new Date();
    const todayYear = today.getFullYear();

    let minYear = todayYear;
    let maxYear = todayYear;

    for (const product of allProducts) {
      const purchaseDate = parseLocalDate(product.purchaseDate);
      const status = getWarrantyStatus(product, today);

      if (purchaseDate) {
        minYear = Math.min(minYear, purchaseDate.getFullYear());
        maxYear = Math.max(maxYear, purchaseDate.getFullYear());
      }
      if (status.expiryDate) {
        minYear = Math.min(minYear, status.expiryDate.getFullYear());
        maxYear = Math.max(maxYear, status.expiryDate.getFullYear());
      }
    }

    const start = new Date(minYear, 0, 1).getTime();
    const end = new Date(maxYear + 1, 0, 1).getTime();
    const span = Math.max(end - start, 1);

    const yearList: number[] = [];
    for (let year = minYear; year <= maxYear + 1; year += 1) {
      yearList.push(year);
    }

    const step = yearList.length > 6 ? Math.ceil(yearList.length / 6) : 1;
    const filteredYears = yearList.filter(
      (_year, index) =>
        index === 0 || index === yearList.length - 1 || index % step === 0
    );

    const todayPos = clampPercent(((today.getTime() - start) / span) * 100);

    return {
      years: filteredYears,
      rangeStartMs: start,
      totalSpanMs: span,
      todayPercent: todayPos,
    };
  }, [allProducts]);

  return (
    <section
      aria-labelledby="coverage-timeline-title"
      className="rounded-3xl border border-white bg-white p-5 shadow-[0_18px_45px_rgba(7,31,74,0.12)] sm:p-8"
    >
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2
          id="coverage-timeline-title"
          className="font-display text-lg font-bold text-[#071F4A] sm:text-xl"
        >
          Línea de cobertura
        </h2>

        {totalPages > 1 && (
          <div className="flex items-center gap-1.5 text-xs font-medium text-[#47607F]">
            <button
              type="button"
              onClick={() => onPageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage <= 1}
              aria-label="Página anterior en línea de cobertura"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#071F4A]/15 text-[#071F4A] transition hover:bg-[#CBE9FB]/45 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="px-1.5">
              {currentPage} / {totalPages}
            </span>
            <button
              type="button"
              onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage >= totalPages}
              aria-label="Página siguiente en línea de cobertura"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-[#071F4A]/15 text-[#071F4A] transition hover:bg-[#CBE9FB]/45 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </div>

      {isLoading ? (
        <div className="mt-6 space-y-4" aria-busy="true" aria-label="Cargando línea de cobertura">
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="grid grid-cols-1 gap-2 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center sm:gap-4"
            >
              <div className="h-4 w-28 animate-pulse rounded bg-slate-200" />
              <div className="h-3 w-full animate-pulse rounded-full bg-slate-100" />
            </div>
          ))}
        </div>
      ) : visibleProducts.length === 0 ? (
        <p className="mt-5 text-sm text-[#47607F]">
          {allProducts.length === 0
            ? "Cuando agregues productos vas a ver aquí la duración de cada garantía."
            : "No hay productos que coincidan con la búsqueda o categoría seleccionada."}
        </p>
      ) : (
        <div className="mt-6">
          {/* Eje de años */}
          <div className="grid grid-cols-1 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-5">
            <div className="hidden sm:block" aria-hidden="true" />
            <div className="flex items-center justify-between text-[11px] font-medium text-[#47607F] sm:text-xs">
              {years.map((year) => (
                <span key={year}>{year}</span>
              ))}
            </div>
          </div>

          {/* Filas + línea vertical Hoy (desktop) */}
          <div className="relative mt-3">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 right-0 hidden sm:grid sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-5"
            >
              <div />
              <div className="relative">
                <div
                  className="absolute -bottom-6 -top-1 w-0.5 bg-[#071F4A]"
                  style={{ left: `${todayPercent}%` }}
                />
              </div>
            </div>

            <ul className="space-y-4">
              {visibleProducts.map((product) => {
                const status = getWarrantyStatus(product);
                const purchaseDate = parseLocalDate(product.purchaseDate);
                const expiryDate = status.expiryDate;

                const hasSpan = Boolean(purchaseDate && expiryDate);
                let leftPercent = 0;
                let widthPercent = 0;

                if (purchaseDate && expiryDate) {
                  const startMs = purchaseDate.getTime();
                  const endMs = Math.max(expiryDate.getTime(), startMs);
                  const rawStart =
                    ((startMs - rangeStartMs) / totalSpanMs) * 100;
                  const rawEnd = ((endMs - rangeStartMs) / totalSpanMs) * 100;

                  leftPercent = clampPercent(rawStart);
                  widthPercent = Math.max(
                    3,
                    Math.min(100 - leftPercent, clampPercent(rawEnd) - leftPercent)
                  );
                }

                const accessibleRange = hasSpan
                  ? `${product.name}: desde ${formatShortDate(product.purchaseDate)} hasta ${formatShortDate(expiryDate)}. Estado: ${status.title} (${status.stampDetail}).`
                  : `${product.name}: sin datos suficientes para calcular la cobertura.`;

                return (
                  <li
                    key={product.id ?? product.name}
                    className="grid grid-cols-1 gap-1.5 sm:grid-cols-[180px_minmax(0,1fr)] sm:items-center sm:gap-5"
                  >
                    <div className="flex items-center justify-between gap-2 sm:block">
                      <span
                        title={product.name}
                        className="block truncate text-sm font-medium text-[#071F4A]"
                      >
                        {product.name}
                      </span>
                      {!hasSpan && (
                        <span className="text-xs font-medium text-[#47607F] sm:hidden">
                          Sin datos
                        </span>
                      )}
                    </div>

                    <div
                      role="img"
                      aria-label={accessibleRange}
                      title={accessibleRange}
                      className="relative h-3 w-full overflow-hidden rounded-full bg-[#EEF5FC]"
                    >
                      {/* Marcador Hoy en móvil dentro de cada pista */}
                      <span
                        aria-hidden="true"
                        className="absolute inset-y-0 z-10 w-0.5 bg-[#071F4A] sm:hidden"
                        style={{ left: `${todayPercent}%` }}
                      />

                      {hasSpan ? (
                        <span
                          className={`absolute inset-y-0 rounded-full transition-all ${BAR_COLOR_BY_VARIANT[status.variant]}`}
                          style={{
                            left: `${leftPercent}%`,
                            width: `${widthPercent}%`,
                          }}
                        />
                      ) : (
                        <span className="absolute inset-y-0 left-0 right-0 flex items-center justify-center text-[10px] font-medium text-[#47607F]">
                          Sin datos
                        </span>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Etiqueta "Hoy" al pie del eje */}
          <div className="mt-3 grid grid-cols-1 sm:mt-6 sm:grid-cols-[180px_minmax(0,1fr)] sm:gap-5">
            <div className="hidden sm:block" aria-hidden="true" />
            <div className="relative h-5 text-xs font-bold text-[#071F4A]">
              <span
                className="absolute top-0 -translate-x-1/2 whitespace-nowrap"
                style={{
                  left: `${Math.min(94, Math.max(6, todayPercent))}%`,
                }}
              >
                Hoy
              </span>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
