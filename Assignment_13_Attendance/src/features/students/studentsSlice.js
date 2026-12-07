import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

export const initialStudents = [
  { id: 'ST24001', name: 'Aarav Sharma', department: 'Computer Science', semester: '5', section: 'A', email: 'aarav.sharma@campus.edu' },
  { id: 'ST24002', name: 'Ananya Das', department: 'Computer Science', semester: '5', section: 'A', email: 'ananya.das@campus.edu' },
  { id: 'ST24003', name: 'Ishaan Mehta', department: 'Computer Science', semester: '5', section: 'A', email: 'ishaan.mehta@campus.edu' },
  { id: 'ST24004', name: 'Diya Banerjee', department: 'Computer Science', semester: '5', section: 'A', email: 'diya.banerjee@campus.edu' },
  { id: 'ST24005', name: 'Kabir Roy', department: 'Computer Science', semester: '5', section: 'A', email: 'kabir.roy@campus.edu' },
  { id: 'ST24006', name: 'Meera Iyer', department: 'Computer Science', semester: '5', section: 'A', email: 'meera.iyer@campus.edu' },
  { id: 'ST24007', name: 'Rohan Gupta', department: 'Computer Science', semester: '5', section: 'A', email: 'rohan.gupta@campus.edu' },
  { id: 'ST24008', name: 'Sana Ali', department: 'Computer Science', semester: '5', section: 'A', email: 'sana.ali@campus.edu' },
  { id: 'ST24009', name: 'Arjun Nair', department: 'Computer Science', semester: '5', section: 'A', email: 'arjun.nair@campus.edu' },
  { id: 'ST24010', name: 'Tara Sen', department: 'Computer Science', semester: '5', section: 'A', email: 'tara.sen@campus.edu' },
  { id: 'ST24011', name: 'Neil Kapoor', department: 'Computer Science', semester: '5', section: 'A', email: 'neil.kapoor@campus.edu' },
  { id: 'ST24012', name: 'Zoya Mukherjee', department: 'Computer Science', semester: '5', section: 'A', email: 'zoya.mukherjee@campus.edu' },
]

export const fetchStudents = createAsyncThunk('students/fetchStudents', async () => {
  await new Promise((resolve) => setTimeout(resolve, 300))
  return initialStudents
})

const studentsSlice = createSlice({
  name: 'students',
  initialState: { items: [], status: 'idle', error: null, hydrated: false },
  reducers: {
    addStudent(state, action) {
      const student = { ...action.payload, id: action.payload.id || `ST${Date.now()}` }
      if (!state.items.some((item) => item.id === student.id)) state.items.push(student)
      state.hydrated = true
    },
    updateStudent(state, action) {
      const index = state.items.findIndex((student) => student.id === action.payload.id)
      if (index !== -1) state.items[index] = { ...state.items[index], ...action.payload }
      state.hydrated = true
    },
    deleteStudent(state, action) {
      state.items = state.items.filter((student) => student.id !== action.payload)
      state.hydrated = true
    },
  },
  extraReducers(builder) {
    builder
      .addCase(fetchStudents.pending, (state) => {
        state.status = 'loading'
        state.error = null
      })
      .addCase(fetchStudents.fulfilled, (state, action) => {
        state.status = 'succeeded'
        if (!state.hydrated) state.items = action.payload
        state.hydrated = true
      })
      .addCase(fetchStudents.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message || 'Students could not be loaded.'
      })
  },
})

export const { addStudent, updateStudent, deleteStudent } = studentsSlice.actions
export default studentsSlice.reducer
