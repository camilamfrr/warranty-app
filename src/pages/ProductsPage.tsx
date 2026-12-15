import { useMemo, useState } from "react";
import { useProductFilters } from "../features/products/hooks/useProducts";
import CertificatesGrid from "../features/products/components/CertificatesGrid";
import { useStoreHydration } from "../shared/hooks/useStoreHydration";

const ITEMS_PER_PAGE = 6;

export default function ProductsPage() {
  const [currentPage, setCurrentPage] = useState(1);
  const { isHydrated, storageError } = useStoreHydration();

  const {
    filteredProductsWithWarranty,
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
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      <header className="mb-2">
        <h1 className="font-display text-2xl font-bold text-[#071F4A] sm:text-3xl">
          Productos
        </h1>
        <p className="mt-1 text-sm text-[#47607F]">
          Consultá todos tus certificados registrados, filtrá por categoría y adjuntá comprobantes.
        </p>
      </header>

      <CertificatesGrid
        title="Todos los certificados"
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
  );
}
