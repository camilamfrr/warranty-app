import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { productSchema, type productFormDataT } from "../schema";
import { useProductStore } from "../store";
import { useWarrantyStore } from "../../warranty/store";
import { CATEGORIES } from "../categories";
import {
  ALLOWED_RECEIPT_TYPES,
  MAX_RECEIPT_SIZE_LABEL,
  readFileAsDataUrl,
  validateReceiptFile,
} from "../../../shared/utils/receiptUpload";

export function ProductForm() {
  const addProduct = useProductStore((state) => state.addProduct);
  const evaluateWarranty = useWarrantyStore((state) => state.evaluateWarranty);
  const [receiptError, setReceiptError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm<productFormDataT>({
    resolver: zodResolver(productSchema),
  });

  const selectedCategory = useWatch({ control, name: "category" });
  const receiptPreview = useWatch({ control, name: "receipt" });

  const handleReceiptChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setReceiptError(null);
    const validationError = validateReceiptFile(file);
    if (validationError) {
      event.target.value = "";
      setReceiptError(validationError);
      toast.error(validationError);
      return;
    }

    try {
      const dataUrl = await readFileAsDataUrl(file);
      setValue("receipt", dataUrl);
    } catch (error) {
      const msg =
        error instanceof Error
          ? error.message
          : "No se pudo leer el comprobante.";
      setReceiptError(msg);
      toast.error(msg);
    }
  };

  const onSubmit = (data: productFormDataT) => {
    const newProduct = { ...data, id: crypto.randomUUID() };
    const previousProducts = useProductStore.getState().products;
    const previousWarranties = useWarrantyStore.getState().warranties;

    try {
      addProduct(newProduct);
      evaluateWarranty(newProduct);
      reset();
      setReceiptError(null);
      toast.success("Producto agregado correctamente", { duration: 3000 });
    } catch {
      useProductStore.setState({ products: previousProducts });
      useWarrantyStore.setState({ warranties: previousWarranties });
      toast.error(
        "No se pudo guardar el producto por falta de espacio en el navegador."
      );
    }
  };

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col gap-5 rounded-3xl border border-[#071F4A]/10 bg-white p-5 shadow-sm sm:p-8"
    >
      <div>
        <label
          htmlFor="name"
          className="block text-sm font-semibold text-[#071F4A]"
        >
          Producto
        </label>
        <input
          id="name"
          {...register("name")}
          className="mt-1.5 w-full rounded-xl border border-[#071F4A]/15 px-3.5 py-2.5 text-sm text-[#071F4A] focus:border-[#1450D8] focus:outline-none"
          placeholder="Smart TV Samsung"
        />
        {errors.name && (
          <p className="mt-1 text-xs font-medium text-[#A61B12]">
            {errors.name.message}
          </p>
        )}
      </div>

      <fieldset>
        <legend className="block text-sm font-semibold text-[#071F4A]">
          Categoría
        </legend>

        <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
          {CATEGORIES.map((category) => {
            const isSelected = selectedCategory === category.value;
            return (
              <label
                key={category.value}
                className={`flex cursor-pointer flex-col items-center gap-1.5 rounded-xl border p-2.5 text-center text-xs font-semibold transition ${
                  isSelected
                    ? "border-[#1450D8] bg-[#CBE9FB]/55 text-[#071F4A]"
                    : "border-[#071F4A]/15 text-[#47607F] hover:border-[#1450D8]/50"
                }`}
              >
                <input
                  type="radio"
                  value={category.value}
                  {...register("category")}
                  className="sr-only"
                />
                <category.icon size={20} aria-hidden="true" />
                <span>{category.label}</span>
              </label>
            );
          })}
        </div>

        {errors.category && (
          <p className="mt-1 text-xs font-medium text-[#A61B12]">
            {errors.category.message}
          </p>
        )}
      </fieldset>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="price"
            className="block text-sm font-semibold text-[#071F4A]"
          >
            Precio
          </label>
          <input
            id="price"
            type="number"
            {...register("price", { valueAsNumber: true })}
            className="mt-1.5 w-full rounded-xl border border-[#071F4A]/15 px-3.5 py-2.5 text-sm text-[#071F4A] focus:border-[#1450D8] focus:outline-none"
            placeholder="1200"
          />
          {errors.price && (
            <p className="mt-1 text-xs font-medium text-[#A61B12]">
              {errors.price.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="importance"
            className="block text-sm font-semibold text-[#071F4A]"
          >
            Importancia
          </label>
          <select
            id="importance"
            {...register("importance")}
            className="mt-1.5 w-full rounded-xl border border-[#071F4A]/15 bg-white px-3.5 py-2.5 text-sm text-[#071F4A] focus:border-[#1450D8] focus:outline-none"
          >
            <option value="">Elegir importancia...</option>
            <option value="Low">Alta</option>
            <option value="Medium">Media</option>
            <option value="High">Baja</option>
          </select>
          {errors.importance && (
            <p className="mt-1 text-xs font-medium text-[#A61B12]">
              {errors.importance.message}
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="purchaseDate"
            className="block text-sm font-semibold text-[#071F4A]"
          >
            Fecha de compra
          </label>
          <input
            id="purchaseDate"
            type="date"
            {...register("purchaseDate")}
            className="mt-1.5 w-full rounded-xl border border-[#071F4A]/15 px-3.5 py-2.5 text-sm text-[#071F4A] focus:border-[#1450D8] focus:outline-none"
          />
          {errors.purchaseDate && (
            <p className="mt-1 text-xs font-medium text-[#A61B12]">
              {errors.purchaseDate.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="durationMonths"
            className="block text-sm font-semibold text-[#071F4A]"
          >
            Duración (meses)
          </label>
          <input
            id="durationMonths"
            type="number"
            {...register("durationMonths", { valueAsNumber: true })}
            className="mt-1.5 w-full rounded-xl border border-[#071F4A]/15 px-3.5 py-2.5 text-sm text-[#071F4A] focus:border-[#1450D8] focus:outline-none"
            placeholder="24"
          />
          {errors.durationMonths && (
            <p className="mt-1 text-xs font-medium text-[#A61B12]">
              {errors.durationMonths.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label
          htmlFor="receipt"
          className="block text-sm font-semibold text-[#071F4A]"
        >
          Comprobante de compra
        </label>
        <p className="mt-0.5 text-xs text-[#47607F]">
          Opcional. JPG, PNG, WebP o PDF hasta {MAX_RECEIPT_SIZE_LABEL}.
        </p>
        <input
          id="receipt"
          type="file"
          accept={ALLOWED_RECEIPT_TYPES.join(",")}
          onChange={handleReceiptChange}
          className="mt-2 w-full rounded-xl border border-[#071F4A]/15 px-3.5 py-2 text-sm text-[#071F4A] file:mr-3 file:rounded-full file:border-0 file:bg-[#CBE9FB] file:px-3 file:py-1 file:text-xs file:font-semibold file:text-[#071F4A]"
        />
        {receiptError && (
          <p role="alert" className="mt-1.5 text-xs font-medium text-[#A61B12]">
            {receiptError}
          </p>
        )}
        {receiptPreview && !receiptPreview.startsWith("data:application/pdf") && (
          <img
            src={receiptPreview}
            alt="Vista previa del comprobante"
            className="mt-3 h-20 rounded-xl border border-[#071F4A]/10 object-cover"
          />
        )}
        {receiptPreview && receiptPreview.startsWith("data:application/pdf") && (
          <p className="mt-2 text-xs font-medium text-[#1450D8]">
            Archivo PDF adjuntado correctamente.
          </p>
        )}
      </div>

      <button
        type="submit"
        className="mt-1 rounded-full bg-[#1450D8] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#0F3FB0]"
      >
        Agregar producto
      </button>
    </form>
  );
}
