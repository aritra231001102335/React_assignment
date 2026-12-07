import { describe, expect, it } from 'vitest'
import productsReducer, { fetchProducts, selectVisibleProducts, setCategory, setSearch } from './productsSlice.js'

const products = [
  { id: 1, title: 'Canvas bag', category: 'bags', price: 30, rating: { rate: 4.5 } },
  { id: 2, title: 'Ceramic mug', category: 'home', price: 15, rating: { rate: 4.1 } },
]

describe('products slice', () => {
  it('normalizes fetched products and derives category/search filters', () => {
    let state = productsReducer(undefined, fetchProducts.fulfilled(products, 'request-id'))
    state = productsReducer(state, setCategory('bags'))
    state = productsReducer(state, setSearch('canvas'))
    expect(selectVisibleProducts({ products: state }).map((product) => product.id)).toEqual([1])
  })
})
