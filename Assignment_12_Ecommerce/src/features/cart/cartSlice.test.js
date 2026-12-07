import { describe, expect, it } from 'vitest'
import cartReducer, { addToCart, applyCoupon, selectCartCount, selectCartTotals, setQuantity } from './cartSlice.js'

const product = { id: 1, title: 'Desk lamp', price: 20, image: '/lamp.png' }
const stateWithCart = (cart) => ({ cart })

describe('cart slice', () => {
  it('updates quantities and removes an item when quantity reaches zero', () => {
    let cart = cartReducer(undefined, addToCart(product))
    cart = cartReducer(cart, addToCart(product))
    expect(selectCartCount(stateWithCart(cart))).toBe(2)
    cart = cartReducer(cart, setQuantity({ id: 1, quantity: 0 }))
    expect(cart.items).toHaveLength(0)
  })

  it('applies discounts before calculating tax', () => {
    let cart = cartReducer(undefined, addToCart(product))
    cart = cartReducer(cart, applyCoupon('SAVE10'))
    expect(selectCartTotals(stateWithCart(cart))).toEqual({
      subtotal: 20,
      discount: 2,
      tax: 1.44,
      total: 19.44,
    })
  })
})
