import { createSlice } from '@reduxjs/toolkit'

const now = new Date()
const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`

const filtersSlice = createSlice({
  name: 'filters',
  initialState: {
    search: '',
    department: 'All departments',
    semester: 'All semesters',
    section: 'All sections',
    reportMonth: currentMonth,
    threshold: 45,
    reportStatus: 'All statuses',
  },
  reducers: {
    setSearch(state, action) {
      state.search = action.payload
    },
    setDepartment(state, action) {
      state.department = action.payload
    },
    setSemester(state, action) {
      state.semester = action.payload
    },
    setSection(state, action) {
      state.section = action.payload
    },
    setReportMonth(state, action) {
      state.reportMonth = action.payload
    },
    setThreshold(state, action) {
      state.threshold = Math.max(0, Math.min(100, Number(action.payload)))
    },
    setReportStatus(state, action) {
      state.reportStatus = action.payload
    },
  },
})

export const { setSearch, setDepartment, setSemester, setSection, setReportMonth, setThreshold, setReportStatus } = filtersSlice.actions
export default filtersSlice.reducer
