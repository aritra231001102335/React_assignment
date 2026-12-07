import { createSelector } from '@reduxjs/toolkit'

const localDateString = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`

export const selectFilteredStudents = createSelector(
  [
    (state) => state.students.items,
    (state) => state.filters.search,
    (state) => state.filters.department,
    (state) => state.filters.semester,
    (state) => state.filters.section,
  ],
  (students, search, department, semester, section) => {
    const query = search.trim().toLowerCase()
    return students.filter((student) => (
      (!query || `${student.name} ${student.id} ${student.email}`.toLowerCase().includes(query))
      && (department === 'All departments' || student.department === department)
      && (semester === 'All semesters' || student.semester === semester)
      && (section === 'All sections' || student.section === section)
    ))
  },
)

export const selectTodaySummary = createSelector(
  [
    (state) => state.students.items,
    (state) => state.attendance.records,
    (state) => state.attendance.selectedDate,
    (state) => state.attendance.selectedSubject,
    (state) => state.attendance.selectedClass,
  ],
  (students, records, date, subject, selectedClass) => {
    const classStudents = students.filter((student) => `${student.department} · Semester ${student.semester} · Section ${student.section}` === selectedClass)
    const studentIds = new Set(classStudents.map((student) => student.id))
    const dayRecords = records.filter((record) => studentIds.has(record.studentId) && record.date === date && record.subject === subject)
    const counts = { P: 0, A: 0, PL: 0, E: 0 }
    dayRecords.forEach((record) => { counts[record.status] = (counts[record.status] || 0) + 1 })
    const attended = counts.P + counts.PL + counts.E
    return {
      ...counts,
      marked: dayRecords.length,
      roster: classStudents.length,
      attended,
      percentage: students.length ? Math.round((attended / students.length) * 100) : 0,
    }
  },
)

export const selectMonthlyReport = createSelector(
  [
    (state) => state.students.items,
    (state) => state.attendance.records,
    (state) => state.filters.reportMonth,
    (state) => state.filters.threshold,
    (state) => state.filters.reportStatus,
  ],
  (students, records, month, threshold, reportStatus) => students.map((student) => {
    const studentRecords = records.filter((record) => (
      record.studentId === student.id
      && record.date.startsWith(month)
    ))
    const counts = { P: 0, A: 0, PL: 0, E: 0 }
    studentRecords.forEach((record) => { counts[record.status] = (counts[record.status] || 0) + 1 })
    const total = studentRecords.length
    const percentage = total ? Math.round(((counts.P + counts.PL + counts.E) / total) * 100) : 0
    return { ...student, ...counts, total, percentage, belowThreshold: total > 0 && percentage < threshold }
  }).filter((student) => reportStatus === 'All statuses' || student[reportStatus] > 0),
)

export const selectWeeklyTrend = createSelector(
  [
    (state) => state.attendance.records,
    (state) => state.students.items,
    (state) => state.attendance.selectedDate,
    (state) => state.attendance.selectedSubject,
    (state) => state.attendance.selectedClass,
  ],
  (records, students, selectedDate, subject, selectedClass) => Array.from({ length: 7 }, (_, index) => {
    const roster = students.filter((student) => `${student.department} · Semester ${student.semester} · Section ${student.section}` === selectedClass).length
    const date = new Date(`${selectedDate}T12:00:00`)
    date.setDate(date.getDate() - (6 - index))
    const key = localDateString(date)
    const dayRecords = records.filter((record) => record.date === key && record.subject === subject)
    const present = dayRecords.filter((record) => ['P', 'PL', 'E'].includes(record.status)).length
    return { date: key, label: date.toLocaleDateString('en', { weekday: 'short' }), percentage: roster ? Math.round((present / roster) * 100) : 0 }
  }),
)
