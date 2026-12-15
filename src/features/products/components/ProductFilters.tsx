import { RotateCcw, Search } from "lucide-react";
import { CATEGORIES } from "../categories";

interface ProductFiltersProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  categoryFilter: string;
  onCategoryChange: (value: string) => void;
  onReset: () => void;
  activeFilterCount: number;
}

export default function ProductFilters({
  searchQuery,
  onSearchChange,
  categoryFilter,
  onCategoryChange,
  onReset,
  activeFilterCount,
}: ProductFiltersProps) {
  return (
    <div className="mb-5 flex flex-col gap-3 rounded-2xl border border-[#071F4A]/10 bg-white/85 p-3.5 shadow-sm backdrop-blur-sm sm:flex-row sm:items-center sm:p-4">
      <div className="relative min-w-0 flex-1">
        <Search
          aria-hidden="true"
          className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#47607F]"
        />
        <input
          type="search"
          placeholder="Buscar por nombre..."
          aria-label="Buscar por nombre"
          value={searchQuery}
          onChange={(event) => onSearchChange(event.target.value)}
          className="w-full rounded-xl border border-[#071F4A]/15 bg-white py-2.5 pl-10 pr-4 text-sm text-[#071F4A] placeholder:text-[#47607F]/75 transition focus:border-[#1450D8] focus:outline-none"
        />
      </div>

      <div className="flex flex-col gap-2.5 min-[420px]:flex-row sm:w-auto">
        <select
          value={categoryFilter}
          aria-label="Filtrar por categoría"
          onChange={(event) => onCategoryChange(event.target.value)}
          className="w-full rounded-xl border border-[#071F4A]/15 bg-white px-3.5 py-2.5 text-sm text-[#071F4A] transition focus:border-[#1450D8] focus:outline-none min-[420px]:flex-1 sm:w-52 sm:flex-none"
        >
          <option value="">Todas las categorías</option>
          {CATEGORIES.map((singleCategory) => (
            <option key={singleCategory.value} value={singleCategory.value}>
              {singleCategory.label}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={onReset}
          disabled={activeFilterCount === 0}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#071F4A]/15 bg-[#CBE9FB]/45 px-4 py-2.5 text-sm font-semibold text-[#071F4A] transition hover:bg-[#CBE9FB] disabled:cursor-not-allowed disabled:opacity-45"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
          <span>Limpiar</span>
        </button>
      </div>
    </div>
  );
}
