import { createAsyncThunk, createEntityAdapter, createSelector, createSlice } from '@reduxjs/toolkit'

const productsAdapter = createEntityAdapter()

export const fetchProducts = createAsyncThunk('products/fetchProducts', async (_, { rejectWithValue }) => {
  const response = await fetch('https://fakestoreapi.com/products')
  if (!response.ok) return rejectWithValue(`Product service returned ${response.status}.`)
  return response.json()
})

const productsSlice = createSlice({
  name: 'products',
  initialState: productsAdapter.getInitialState({
    status: 'idle',
    error: null,
    search: '',
    category: 'All',
    sort: 'featured',
    maxPrice: 1000,
  }),
  reducers: {
    setSearch(state, action) {
      state.search = action.payload
    },
    setCategory(state, action) {
      state.category = action.payload
    },
    setSort(state, action) {
      state.sort = action.payload
    },
    setMaxPrice(state, action) {
      state.maxPrice = Number(action.payload)
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchProducts.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.status = 'succeeded'
        productsAdapter.setAll(state, action.payload)
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.payload || action.error.message || 'Products could not be loaded.'
      })
  },
})

export const { setSearch, setCategory, setSort, setMaxPrice } = productsSlice.actions
export const productSelectors = productsAdapter.getSelectors((state) => state.products)
export const selectProductCategories = createSelector(
  [productSelectors.selectAll],
  (products) => ['All', ...new Set(products.map((product) => product.category))],
)
export const selectVisibleProducts = createSelector(
  [
    productSelectors.selectAll,
    (state) => state.products.search,
    (state) => state.products.category,
    (state) => state.products.sort,
    (state) => state.products.maxPrice,
  ],
  (products, search, category, sort, maxPrice) => {
    const query = search.trim().toLowerCase()
    const visible = products.filter((product) => {
      const matchesSearch = !query || product.title.toLowerCase().includes(query)
      const matchesCategory = category === 'All' || product.category === category
      return matchesSearch && matchesCategory && product.price <= maxPrice
    })
    if (sort === 'price-low') visible.sort((a, b) => a.price - b.price)
    if (sort === 'price-high') visible.sort((a, b) => b.price - a.price)
    if (sort === 'rating') visible.sort((a, b) => b.rating.rate - a.rating.rate)
    return visible
  },
)

export default productsSlice.reducer
