import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

export const signIn = createAsyncThunk('auth/signIn', async (credentials) => {
  await new Promise((resolve) => setTimeout(resolve, 350))
  const username = credentials.username.trim()
  if (!username || !credentials.password) throw new Error('Enter both a name and password.')
  return { name: username, email: username.includes('@') ? username : `${username.toLowerCase().replace(/\s+/g, '.')}@demo.com` }
})

const authSlice = createSlice({
  name: 'auth',
  initialState: { user: null, status: 'idle', error: null },
  reducers: {
    signOut(state) {
      state.user = null
      state.status = 'idle'
      state.error = null
    },
  },
  extraReducers(builder) {
    builder
      .addCase(signIn.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(signIn.fulfilled, (state, action) => {
        state.status = 'succeeded'
        state.user = action.payload
      })
      .addCase(signIn.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message || 'Sign in failed.'
      })
  },
})

export const { signOut } = authSlice.actions
export default authSlice.reducer
