import { createBrowserRouter } from 'react-router-dom'
import HomeLayout from '../features/home/layouts/HomeLayout'
import HomePage from '../pages/HomePage'
import ProductsPage from '../pages/ProductsPage'
import RecordProductPage from '../pages/RecordProductPage'
import RemindersPage from '../pages/RemindersPage'
import { ROUTES } from '../shared/utils/Routes'

export const router = createBrowserRouter([
  {
    path: ROUTES.HOME,
    Component: HomeLayout,
    children: [
      { index: true, Component: HomePage },
      { path: ROUTES.PRODUCTS, Component: ProductsPage },
      { path: ROUTES.RECORD_PRODUCT, Component: RecordProductPage },
      { path: ROUTES.REMINDERS, Component: RemindersPage },
    ],
  },
])
