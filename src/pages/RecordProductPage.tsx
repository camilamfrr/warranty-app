import { ProductForm } from "../features/products/components/ProductForm";

export default function RecordProductPage() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
      <header className="mb-6">
        <h1 className="font-display text-2xl font-bold text-[#071F4A] sm:text-3xl">
          Agregar producto
        </h1>
        <p className="mt-1 text-sm text-[#47607F]">
          Completá los datos de compra para emitir su certificado de garantía.
        </p>
      </header>

      <ProductForm />
    </div>
  );
}
