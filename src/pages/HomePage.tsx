import { useMemo, useState } from "react";
import { useProductFilters } from "../features/products/hooks/useProducts";
import SummaryCards from "../features/home/components/SummaryCards";
import CoverageTimeline from "../features/warranty/components/CoverageTimeline";
import CertificatesGrid from "../features/products/components/CertificatesGrid";
import { useStoreHydration } from "../shared/hooks/useStoreHydration";

const ITEMS_PER_PAGE = 4;

export default function HomePage() {
  const [currentPage, setCurrentPage] = useState(1);
  const { isHydrated, storageError } = useStoreHydration();

  const {
    allProductsWithWarranty,
    filteredProductsWithWarranty,
    warrantySummary,
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    resetFilters,
    totalProductCount,
    activeFilterCount,
  } = useProductFilters();

  const totalPages = Math.max(
    1,
    Math.ceil(filteredProductsWithWarranty.length / ITEMS_PER_PAGE)
  );
  const safePage = Math.min(currentPage, totalPages);

  const visibleProducts = useMemo(() => {
    const startIndex = (safePage - 1) * ITEMS_PER_PAGE;
    return filteredProductsWithWarranty.slice(
      startIndex,
      startIndex + ITEMS_PER_PAGE
    );
  }, [filteredProductsWithWarranty, safePage]);

  const handleSearchChange = (value: string) => {
    setSearchQuery(value);
    setCurrentPage(1);
  };

  const handleCategoryChange = (value: string) => {
    setCategoryFilter(value);
    setCurrentPage(1);
  };

  const handleResetFilters = () => {
    resetFilters();
    setCurrentPage(1);
  };

  return (
    <div className="pb-14">
      {/* Cabecera azul marino solo en Inicio */}
      <section className="warranty-navy-pattern pb-28 pt-8 text-white sm:pb-36 sm:pt-12">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <h1 className="max-w-xl font-display text-3xl font-bold leading-[1.08] tracking-tight text-white sm:text-5xl">
            Tus compras, con respaldo.
          </h1>
          <SummaryCards summary={warrantySummary} />
        </div>
      </section>

      {/* Tarjeta blanca superpuesta + sección Certificados */}
      <div className="relative z-10 mx-auto -mt-20 max-w-6xl px-4 sm:-mt-28 sm:px-6 lg:px-8">
        <CoverageTimeline
          allProducts={allProductsWithWarranty}
          visibleProducts={visibleProducts}
          currentPage={safePage}
          totalPages={totalPages}
          onPageChange={setCurrentPage}
          isLoading={!isHydrated}
        />

        <CertificatesGrid
          title="Certificados"
          products={filteredProductsWithWarranty}
          visibleProducts={visibleProducts}
          totalProductCount={totalProductCount}
          searchQuery={searchQuery}
          onSearchChange={handleSearchChange}
          categoryFilter={categoryFilter}
          onCategoryChange={handleCategoryChange}
          onResetFilters={handleResetFilters}
          activeFilterCount={activeFilterCount}
          currentPage={safePage}
          totalPages={totalPages}
          pageSize={ITEMS_PER_PAGE}
          onPageChange={setCurrentPage}
          isLoading={!isHydrated}
          storageError={storageError}
        />
      </div>
    </div>
  );
}
