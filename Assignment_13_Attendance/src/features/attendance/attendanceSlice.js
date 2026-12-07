import { createAsyncThunk, createSlice } from '@reduxjs/toolkit'

const localDateString = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
const today = localDateString(new Date())
const statusCodes = ['P', 'P', 'P', 'A', 'P', 'PL', 'P', 'E', 'P', 'P', 'A', 'P']
const subjects = ['Data Structures', 'Database Systems', 'Web Development', 'Computer Networks']

function makeDemoRecords() {
  const records = []
  for (let dayOffset = 0; dayOffset < 7; dayOffset += 1) {
    const date = new Date()
    date.setDate(date.getDate() - dayOffset)
    const day = localDateString(date)
    const subject = subjects[0]
    for (let index = 0; index < statusCodes.length; index += 1) {
      if (dayOffset === 0 && index > 8) continue
      records.push({
        id: `ST240${String(index + 1).padStart(2, '0')}-${day}-${subject}`,
        studentId: `ST240${String(index + 1).padStart(2, '0')}`,
        date: day,
        subject,
        status: statusCodes[(index + dayOffset) % statusCodes.length],
      })
    }
  }
  return records
}

export const saveAttendance = createAsyncThunk('attendance/saveAttendance', async (record) => {
  await new Promise((resolve) => setTimeout(resolve, 180))
  if (!record.studentId || !record.date || !record.subject) throw new Error('Choose a student, date, and subject.')
  return record
})

const attendanceSlice = createSlice({
  name: 'attendance',
  initialState: {
    records: makeDemoRecords(),
    selectedDate: today,
    selectedSubject: subjects[0],
    selectedClass: 'Computer Science · Semester 5 · Section A',
    status: 'idle',
    error: null,
  },
  reducers: {
    setSelectedDate(state, action) {
      state.selectedDate = action.payload
    },
    setSelectedSubject(state, action) {
      state.selectedSubject = action.payload
    },
    setSelectedClass(state, action) {
      state.selectedClass = action.payload
    },
    markAttendance(state, action) {
      const next = action.payload
      const key = `${next.studentId}|${next.date}|${next.subject}`
      const existing = state.records.find((record) => `${record.studentId}|${record.date}|${record.subject}` === key)
      if (existing) existing.status = next.status
      else state.records.push({ ...next, id: key })
    },
    deleteStudentAttendance(state, action) {
      state.records = state.records.filter((record) => record.studentId !== action.payload)
    },
  },
  extraReducers(builder) {
    builder
      .addCase(saveAttendance.pending, (state) => {
        state.status = 'saving'
        state.error = null
      })
      .addCase(saveAttendance.fulfilled, (state, action) => {
        state.status = 'saved'
        const next = action.payload
        const key = `${next.studentId}|${next.date}|${next.subject}`
        const existing = state.records.find((record) => `${record.studentId}|${record.date}|${record.subject}` === key)
        if (existing) existing.status = next.status
        else state.records.push({ ...next, id: key })
      })
      .addCase(saveAttendance.rejected, (state, action) => {
        state.status = 'failed'
        state.error = action.error.message || 'Attendance could not be saved.'
      })
  },
})

export const { setSelectedDate, setSelectedSubject, setSelectedClass, markAttendance, deleteStudentAttendance } = attendanceSlice.actions
export { subjects }
export default attendanceSlice.reducer
