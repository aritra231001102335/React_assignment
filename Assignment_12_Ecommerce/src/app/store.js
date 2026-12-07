import { configureStore } from '@reduxjs/toolkit'
import productsReducer from '../features/products/productsSlice.js'
import cartReducer from '../features/cart/cartSlice.js'
import authReducer from '../features/auth/authSlice.js'
import ordersReducer from '../features/orders/ordersSlice.js'

const STORAGE_KEY = 'common-goods-redux-state'

function readPersistedState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return undefined
    const parsed = JSON.parse(saved)
    return {
      ...parsed,
      products: parsed.products ? { ...parsed.products, status: 'idle', error: null } : undefined,
      orders: parsed.orders ? { ...parsed.orders, status: 'idle', error: null } : undefined,
    }
  } catch (error) {
    console.warn('Saved store data could not be read.', error)
    return undefined
  }
}

const loggerMiddleware = () => (next) => (action) => {
  if (import.meta.env.DEV) console.info('[store]', action.type)
  return next(action)
}

export const store = configureStore({
  reducer: {
    products: productsReducer,
    cart: cartReducer,
    auth: authReducer,
    orders: ordersReducer,
  },
  preloadedState: readPersistedState(),
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(loggerMiddleware),
})

store.subscribe(() => {
  const { cart, auth, products, orders } = store.getState()
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      cart,
      auth,
      products: {
        ids: products.ids,
        entities: products.entities,
        search: products.search,
        category: products.category,
        sort: products.sort,
        maxPrice: products.maxPrice,
      },
      orders: { items: orders.items, latestOrderId: orders.latestOrderId },
    }))
  } catch (error) {
    console.warn('Store data could not be saved in this browser.', error)
  }
})
