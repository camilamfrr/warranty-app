import { useProductStore } from '../../features/products/store'

export const ALLOWED_RECEIPT_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
] as const

export const MAX_RECEIPT_SIZE_BYTES = 1.5 * 1024 * 1024 // 1.5 MB
export const MAX_RECEIPT_SIZE_LABEL = '1,5 MB'

const PRODUCT_STORAGE_KEY = 'product-storage'

export function validateReceiptFile(file: File): string | null {
  if (!ALLOWED_RECEIPT_TYPES.includes(file.type as (typeof ALLOWED_RECEIPT_TYPES)[number])) {
    return 'Formato no permitido. Usá una imagen JPG, PNG, WebP o un archivo PDF.'
  }

  if (file.size > MAX_RECEIPT_SIZE_BYTES) {
    return `El archivo supera el tamaño máximo permitido (${MAX_RECEIPT_SIZE_LABEL}).`
  }

  return null
}

export function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('No se pudo leer el archivo seleccionado.'))
      }
    }
    reader.onerror = () => {
      reject(new Error('Ocurrió un error al leer el archivo seleccionado.'))
    }
    reader.readAsDataURL(file)
  })
}

export type SaveReceiptResult =
  | { ok: true }
  | { ok: false; error: string }

/**
 * Persists a product receipt safely without losing existing stored data if
 * browser localStorage quota is exceeded or unavailable.
 */
export function saveReceiptSafely(productId: string, dataUrl: string): SaveReceiptResult {
  const storeState = useProductStore.getState()
  const previousProducts = storeState.products
  const targetExists = previousProducts.some((item) => item.id === productId)

  if (!targetExists) {
    return {
      ok: false,
      error: 'No se encontró el producto para adjuntar el comprobante.',
    }
  }

  let previousRawStorage: string | null
  try {
    previousRawStorage = window.localStorage.getItem(PRODUCT_STORAGE_KEY)
  } catch {
    return {
      ok: false,
      error: 'No se pudo acceder al almacenamiento local del navegador.',
    }
  }

  const nextProducts = previousProducts.map((item) =>
    item.id === productId ? { ...item, receipt: dataUrl } : item
  )

  try {
    const parsedStorage = previousRawStorage
      ? (JSON.parse(previousRawStorage) as { state?: Record<string, unknown>; version?: number })
      : { state: {}, version: 0 }

    const testPayload = JSON.stringify({
      ...parsedStorage,
      state: {
        ...(parsedStorage.state ?? {}),
        products: nextProducts,
      },
    })

    window.localStorage.setItem(PRODUCT_STORAGE_KEY, testPayload)
    storeState.updateProduct(productId, { receipt: dataUrl })
    return { ok: true }
  } catch {
    try {
      if (previousRawStorage !== null) {
        window.localStorage.setItem(PRODUCT_STORAGE_KEY, previousRawStorage)
      }
    } catch {
      // Ignore rollback write failure if storage is locked
    }

    useProductStore.setState({ products: previousProducts })

    return {
      ok: false,
      error:
        'No hay suficiente espacio en el navegador para guardar este comprobante. Tus datos anteriores siguen intactos.',
    }
  }
}
