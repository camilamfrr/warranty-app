import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Plus, ShieldCheck } from "lucide-react";
import type { ProductRow } from "../hooks/useProducts";
import ProductFilters from "./ProductFilters";
import CertificateCard from "./CertificateCard";
import { ROUTES } from "../../../shared/utils/Routes";

interface CertificatesGridProps {
  title?: string;
  products: ProductRow[];
  visibleProducts: ProductRow[];
  totalProductCount: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  categoryFilter: string;
  onCategoryChange: (value: string) => void;
  onResetFilters: () => void;
  activeFilterCount: number;
  currentPage: number;
  totalPages: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  isLoading?: boolean;
  storageError?: string | null;
}

export default function CertificatesGrid({
  title = "Certificados",
  products,
  visibleProducts,
  totalProductCount,
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  onResetFilters,
  activeFilterCount,
  currentPage,
  totalPages,
  pageSize,
  onPageChange,
  isLoading = false,
  storageError = null,
}: CertificatesGridProps) {
  const safePage = Math.min(currentPage, totalPages);
  const startIndex = (safePage - 1) * pageSize;

  return (
    <section aria-labelledby="certificates-heading" className="mt-8 sm:mt-10">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-2">
        <h2
          id="certificates-heading"
          className="font-display text-xl font-bold text-[#071F4A] sm:text-2xl"
        >
          {title}
        </h2>
      </div>

      <ProductFilters
        searchQuery={searchQuery}
        onSearchChange={onSearchChange}
        categoryFilter={categoryFilter}
        onCategoryChange={onCategoryChange}
        onReset={onResetFilters}
        activeFilterCount={activeFilterCount}
      />

      {storageError && (
        <div
          role="alert"
          className="mb-5 rounded-2xl border border-[#A61B12]/25 bg-white p-4 text-sm text-[#A61B12] shadow-sm"
        >
          {storageError}
        </div>
      )}

      {isLoading ? (
        <div
          aria-busy="true"
          aria-label="Cargando certificados"
          className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5"
        >
          {[0, 1, 2, 3].map((idx) => (
            <div
              key={idx}
              className="flex h-44 animate-pulse rounded-2xl border border-white bg-white/80 p-6"
            >
              <div className="flex-1 space-y-3">
                <div className="h-5 w-40 rounded bg-slate-200" />
                <div className="h-4 w-28 rounded bg-slate-100" />
                <div className="h-4 w-48 rounded bg-slate-100" />
              </div>
              <div className="ml-4 flex w-28 items-center justify-center border-l-2 border-dashed border-slate-200">
                <div className="h-20 w-20 rounded-full bg-slate-100" />
              </div>
            </div>
          ))}
        </div>
      ) : totalProductCount === 0 ? (
        <div className="rounded-2xl border border-[#071F4A]/10 bg-white p-8 text-center shadow-sm sm:p-10">
          <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#CBE9FB] text-[#1450D8]">
            <ShieldCheck className="h-6 w-6" aria-hidden="true" />
          </div>
          <h3 className="mt-4 font-display text-lg font-bold text-[#071F4A]">
            Todavía no hay certificados
          </h3>
          <p className="mt-1.5 text-sm text-[#47607F]">
            Registrá tu primer producto para emitir su certificado de garantía y hacer seguimiento del vencimiento.
          </p>
          <Link
            to={ROUTES.RECORD_PRODUCT}
            className="mt-5 inline-flex items-center gap-1.5 rounded-full bg-[#1450D8] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#0F3FB0]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>Agregar producto</span>
          </Link>
        </div>
      ) : products.length === 0 ? (
        <div className="rounded-2xl border border-[#071F4A]/10 bg-white p-8 text-center shadow-sm">
          <h3 className="font-display text-lg font-bold text-[#071F4A]">
            Sin coincidencias
          </h3>
          <p className="mt-1.5 text-sm text-[#47607F]">
            No encontramos certificados con los filtros aplicados.
          </p>
          <button
            type="button"
            onClick={onResetFilters}
            className="mt-4 inline-flex items-center justify-center rounded-full border border-[#1450D8] px-5 py-2 text-sm font-semibold text-[#1450D8] transition hover:bg-[#1450D8]/5"
          >
            Limpiar filtros
          </button>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2 lg:gap-5">
            {visibleProducts.map((product) => (
              <CertificateCard key={product.id ?? product.name} product={product} />
            ))}
          </div>

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="text-xs font-medium text-[#47607F] sm:text-sm">
              {activeFilterCount > 0
                ? `Mostrando ${startIndex + 1}–${Math.min(startIndex + pageSize, products.length)} de ${products.length} resultados (${totalProductCount} totales)`
                : `Mostrando ${visibleProducts.length} de ${totalProductCount} productos`}
            </p>

            {totalPages > 1 && (
              <nav
                aria-label="Paginación de certificados"
                className="flex items-center gap-2"
              >
                <button
                  type="button"
                  onClick={() => onPageChange(Math.max(1, safePage - 1))}
                  disabled={safePage <= 1}
                  className="inline-flex items-center gap-1 rounded-full border border-[#071F4A]/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#071F4A] transition hover:bg-white/80 disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                  <span>Anterior</span>
                </button>

                <span className="px-1 text-xs font-medium text-[#47607F] sm:text-sm">
                  Página {safePage} de {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => onPageChange(Math.min(totalPages, safePage + 1))}
                  disabled={safePage >= totalPages}
                  className="inline-flex items-center gap-1 rounded-full border border-[#071F4A]/15 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#071F4A] transition hover:bg-white/80 disabled:cursor-not-allowed disabled:opacity-45 sm:text-sm"
                >
                  <span>Siguiente</span>
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </nav>
            )}
          </div>
        </>
      )}
    </section>
  );
}
