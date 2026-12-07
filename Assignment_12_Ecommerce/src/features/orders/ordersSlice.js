import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

export const placeOrder = createAsyncThunk('orders/placeOrder', async (order) => {
  await new Promise((resolve) => setTimeout(resolve, 500))
  return {
    ...order,
    id: `CG-${Date.now().toString().slice(-7)}`,
    placedAt: new Date().toISOString(),
  }
})

const ordersSlice = createSlice({
  name: 'orders',
  initialState: { items: [], status: 'idle', error: null, latestOrderId: null },
  reducers: {
    clearLatestOrder(state) {
      state.latestOrderId = null
    },
  },
  extraReducers(builder) {
    builder
      .addCase(placeOrder.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(placeOrder.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.items.unshift(action.payload)
        state.latestOrderId = action.payload.id
      })
      .addCase(placeOrder.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message || 'Order could not be placed.'
      })
  },
})

export const { clearLatestOrder } = ordersSlice.actions
export default ordersSlice.reducer
