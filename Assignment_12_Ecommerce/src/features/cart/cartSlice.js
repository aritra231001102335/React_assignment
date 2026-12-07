import { createSelector, createSlice } from '@reduxjs/toolkit'

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: [], coupon: '', couponError: '' },
  reducers: {
    addToCart(state, action) {
      const product = action.payload
      const existing = state.items.find((item) => item.id === product.id)
      if (existing) existing.quantity += 1
      else state.items.push({ id: product.id, title: product.title, price: product.price, image: product.image, quantity: 1 })
      state.couponError = ''
    },
    setQuantity(state, action) {
      const { id, quantity } = action.payload
      const item = state.items.find((entry) => entry.id === id)
      if (!item) return
      if (quantity <= 0) state.items = state.items.filter((entry) => entry.id !== id)
      else item.quantity = Math.min(99, quantity)
    },
    removeFromCart(state, action) {
      state.items = state.items.filter((item) => item.id !== action.payload)
    },
    applyCoupon(state, action) {
      const code = action.payload.trim().toUpperCase()
      if (code === 'SAVE10' || code === 'STUDENT15') {
        state.coupon = code
        state.couponError = ''
      } else {
        state.couponError = 'That code is not valid. Try SAVE10 or STUDENT15.'
      }
    },
    clearCoupon(state) {
      state.coupon = ''
      state.couponError = ''
    },
    clearCart(state) {
      state.items = []
      state.coupon = ''
      state.couponError = ''
    },
  },
})

export const { addToCart, setQuantity, removeFromCart, applyCoupon, clearCoupon, clearCart } = cartSlice.actions
export const selectCartItems = (state) => state.cart.items
export const selectCartCount = createSelector([selectCartItems], (items) =>
  items.reduce((total, item) => total + item.quantity, 0),
)
export const selectCartTotals = createSelector(
  [selectCartItems, (state) => state.cart.coupon],
  (items, coupon) => {
    const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0)
    const discount = subtotal * (coupon === 'STUDENT15' ? 0.15 : coupon === 'SAVE10' ? 0.1 : 0)
    const tax = (subtotal - discount) * 0.08
    return { subtotal, discount, tax, total: subtotal - discount + tax }
  },
)

export default cartSlice.reducer
