import { configureStore } from '@reduxjs/toolkit'
import studentsReducer from '../features/students/studentsSlice.js'
import attendanceReducer from '../features/attendance/attendanceSlice.js'
import filtersReducer from '../features/filters/filtersSlice.js'

const STORAGE_KEY = 'classroom-redux-state'

function readPersistedState() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    if (!saved) return undefined
    const parsed = JSON.parse(saved)
    return {
      students: {
        ...parsed.students,
        hydrated: parsed.students?.hydrated ?? true,
        status: 'idle',
        error: null,
      },
      attendance: parsed.attendance,
      filters: parsed.filters,
    }
  } catch (error) {
    console.warn('Saved classroom data could not be read.', error)
    return undefined
  }
}

const loggerMiddleware = () => (next) => (action) => {
  if (import.meta.env.DEV) console.info('[store]', action.type)
  return next(action)
}

export const store = configureStore({
  reducer: {
    students: studentsReducer,
    attendance: attendanceReducer,
    filters: filtersReducer,
  },
  preloadedState: readPersistedState(),
  middleware: (getDefaultMiddleware) => getDefaultMiddleware().concat(loggerMiddleware),
})

store.subscribe(() => {
  const { students, attendance, filters } = store.getState()
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      students: { items: students.items, hydrated: students.hydrated },
      attendance,
      filters,
    }))
  } catch (error) {
    console.warn('Classroom data could not be saved in this browser.', error)
  }
})
