import { useSyncExternalStore } from 'react'
import { useProductStore } from '../../features/products/store'
import { useWarrantyStore } from '../../features/warranty/store'

function subscribeHydration(onStoreChange: () => void) {
  const unsubProducts = useProductStore.persist.onFinishHydration(onStoreChange)
  const unsubWarranties = useWarrantyStore.persist.onFinishHydration(onStoreChange)

  return () => {
    unsubProducts()
    unsubWarranties()
  }
}

function getHydrationSnapshot(): boolean {
  return (
    useProductStore.persist.hasHydrated() &&
    useWarrantyStore.persist.hasHydrated()
  )
}

function checkStorageAvailability(): string | null {
  try {
    const testKey = '__warranty_storage_check__'
    window.localStorage.setItem(testKey, '1')
    window.localStorage.removeItem(testKey)
    return null
  } catch {
    return 'No se pudo acceder al almacenamiento local del navegador. Verificá los permisos o el espacio disponible.'
  }
}

export function useStoreHydration() {
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    getHydrationSnapshot,
    () => true
  )

  const storageError = isHydrated ? checkStorageAvailability() : null

  return {
    isHydrated,
    storageError,
  }
}
