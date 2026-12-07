import { describe, expect, it } from 'vitest'
import attendanceReducer, { markAttendance } from './attendanceSlice.js'
import { selectMonthlyReport, selectTodaySummary } from './attendanceSelectors.js'
import filtersReducer, { setThreshold } from '../filters/filtersSlice.js'

describe('attendance records', () => {
  it('updates the same student-subject-date record instead of duplicating it', () => {
    const record = { studentId: 'ST1', date: '2025-01-02', subject: 'Math', status: 'P' }
    let attendance = attendanceReducer(undefined, markAttendance(record))
    attendance = attendanceReducer(attendance, markAttendance({ ...record, status: 'A' }))
    expect(attendance.records.filter((item) => item.studentId === 'ST1' && item.date === record.date && item.subject === record.subject)).toHaveLength(1)
    expect(attendance.records.find((item) => item.studentId === 'ST1' && item.date === record.date).status).toBe('A')
  })

  it('calculates report attendance and flags students below the chosen threshold', () => {
    const state = {
      students: { items: [{ id: 'ST1', name: 'Alex', department: 'Computer Science', semester: '5', section: 'A' }] },
      attendance: {
        selectedDate: '2025-01-02',
        selectedSubject: 'Math',
        selectedClass: 'Computer Science · Semester 5 · Section A',
        records: [
          { studentId: 'ST1', date: '2025-01-02', subject: 'Math', status: 'P' },
          { studentId: 'ST1', date: '2025-01-03', subject: 'Math', status: 'A' },
        ],
      },
      filters: { reportMonth: '2025-01', threshold: 60, reportStatus: 'All statuses' },
    }
    expect(selectTodaySummary(state).percentage).toBe(100)
    expect(selectMonthlyReport(state)[0]).toMatchObject({ percentage: 50, belowThreshold: true })
    expect(filtersReducer(undefined, setThreshold(20)).threshold).toBe(20)
  })
})
