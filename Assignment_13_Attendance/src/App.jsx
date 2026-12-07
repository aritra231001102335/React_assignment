import { useEffect, useMemo, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { addStudent, deleteStudent, fetchStudents, updateStudent } from './features/students/studentsSlice.js'
import { deleteStudentAttendance, saveAttendance, setSelectedDate, setSelectedSubject, subjects } from './features/attendance/attendanceSlice.js'
import { selectFilteredStudents, selectMonthlyReport, selectTodaySummary, selectWeeklyTrend } from './features/attendance/attendanceSelectors.js'
import { setDepartment, setReportMonth, setReportStatus, setSearch, setSection, setSemester, setThreshold } from './features/filters/filtersSlice.js'

const pages = [
  { id: 'overview', icon: '◫', label: 'Overview' },
  { id: 'attendance', icon: '✓', label: 'Attendance' },
  { id: 'students', icon: '♙', label: 'Students' },
  { id: 'reports', icon: '▥', label: 'Reports' },
]
const statuses = [
  { code: 'P', label: 'Present' },
  { code: 'A', label: 'Absent' },
  { code: 'PL', label: 'Internship' },
  { code: 'E', label: 'Official' },
]
const initials = (name) => name.split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase()
const todayLabel = new Intl.DateTimeFormat('en', { weekday: 'long', month: 'long', day: 'numeric' }).format(new Date())

function Sidebar({ activePage, setActivePage }) {
  return <aside className="sidebar"><a className="school-brand" href="#overview"><span className="school-mark">C</span><span>classroom<small>STUDENT SERVICES</small></span></a><div className="side-label">WORKSPACE</div><nav className="side-nav">{pages.map((page) => <button key={page.id} className={activePage === page.id ? 'side-link active' : 'side-link'} onClick={() => setActivePage(page.id)}><span className="side-icon">{page.icon}</span>{page.label}{page.id === 'attendance' && <span className="nav-indicator"></span>}</button>)}</nav><div className="sidebar-bottom"><div className="semester-card"><span className="semester-dot"></span><div><strong>Spring semester</strong><small>January — May 2025</small></div></div><div className="profile-mini"><div className="profile-avatar">AM</div><div><strong>Alex Morgan</strong><small>Administrator</small></div><span className="profile-dots">···</span></div></div></aside>
}

function Topbar({ title, description, activePage }) {
  return <header className="main-topbar"><div><div className="breadcrumbs">Workspace <span>/</span> {pages.find((page) => page.id === activePage)?.label}</div><h1>{title}</h1><p>{description}</p></div><div className="topbar-right"><button className="icon-button notification-button" aria-label="Notifications">♧<i></i></button><div className="topbar-date"><span className="date-icon">▦</span><span>{todayLabel}</span></div></div></header>
}

function StatCard({ label, value, note, icon, tone, trend }) {
  return <article className="stat-card"><div className="stat-top"><span>{label}</span><span className={`stat-icon ${tone}`}>{icon}</span></div><strong className="stat-value">{value}</strong><div className="stat-bottom"><span className={trend ? 'stat-trend' : ''}>{note}</span>{trend && <span className="trend-value">↗ {trend}</span>}</div></article>
}

function AttendanceDonut({ summary }) {
  const attendedPct = summary.roster ? Math.round((summary.attended / summary.roster) * 100) : 0
  const absentPct = summary.roster ? Math.round((summary.A / summary.roster) * 100) : 0
  return <div className="donut-wrap"><div className="donut-chart" style={{ '--present': `${attendedPct}%`, '--absent': `${absentPct}%` }}><div><strong>{attendedPct}%</strong><span>attendance</span></div></div><div className="donut-legend"><span><i className="legend-dot green"></i>Present <b>{summary.P}</b></span><span><i className="legend-dot amber"></i>Internship <b>{summary.PL}</b></span><span><i className="legend-dot blue"></i>Official <b>{summary.E}</b></span><span><i className="legend-dot red"></i>Absent <b>{summary.A}</b></span></div></div>
}

function TrendChart({ trend }) {
  return <div className="trend-chart" role="img" aria-label="Attendance percentage over the last seven days">{trend.map((day) => <div className="trend-column" key={day.date}><span className="trend-percent">{day.percentage}%</span><div className="bar-track"><div className="bar-fill" style={{ height: `${Math.max(4, day.percentage)}%` }}></div></div><span className="trend-label">{day.label}</span></div>)}</div>
}

function Overview({ setActivePage }) {
  const summary = useSelector(selectTodaySummary)
  const report = useSelector(selectMonthlyReport)
  const trend = useSelector(selectWeeklyTrend)
  const threshold = useSelector((state) => state.filters.threshold)
  const students = useSelector((state) => state.students.items)
  const belowCount = report.filter((student) => student.belowThreshold).length
  const selectedDate = useSelector((state) => state.attendance.selectedDate)
  const recent = useSelector((state) => state.attendance.records)
    .filter((record) => record.date === selectedDate)
    .slice(0, 5)
  return <div className="page-content">
    <div className="welcome-strip"><div><span className="welcome-spark">✳</span><div><strong>Your class, at a glance</strong><p>A clear view of today's classroom activity and who's showing up.</p></div></div><button onClick={() => setActivePage('attendance')}>Take attendance <span>→</span></button></div>
    <section className="stats-grid">
      <StatCard label="Total students" value={students.length} note="Active in this class" icon="♙" tone="lavender" />
      <StatCard label="Today's attendance" value={`${summary.percentage}%`} note={`${summary.marked} of ${summary.roster} marked`} icon="◉" tone="mint" trend="+4.2%" />
      <StatCard label="Present today" value={summary.attended} note="Includes internship & official" icon="✓" tone="peach" />
      <StatCard label="Below threshold" value={belowCount} note={`Attendance under ${threshold}% this month`} icon="!" tone="rose" />
    </section>
    <section className="overview-grid">
      <article className="panel attendance-panel"><div className="panel-heading"><div><span className="panel-kicker">TODAY · {todayLabel.toUpperCase()}</span><h2>Attendance overview</h2></div><button className="more-button" onClick={() => setActivePage('attendance')}>Mark attendance <span>→</span></button></div><AttendanceDonut summary={summary} /><div className="panel-footer"><span>{summary.marked} records in this class today</span><span>{summary.roster - summary.marked} not marked yet</span></div></article>
      <article className="panel trend-panel"><div className="panel-heading"><div><span className="panel-kicker">WEEKLY SNAPSHOT</span><h2>Showing up, steadily</h2></div><span className="panel-unit">Last 7 days</span></div><TrendChart trend={trend} /><div className="chart-caption"><span><i className="legend-dot green"></i>Attendance rate</span><span>Target: 85%</span></div></article>
    </section>
    <section className="overview-grid lower-grid"><article className="panel"><div className="panel-heading"><div><span className="panel-kicker">NEEDS A LITTLE ATTENTION</span><h2>Attendance watchlist</h2></div><button className="link-button" onClick={() => setActivePage('reports')}>View report ↗</button></div><div className="watch-list">{report.filter((student) => student.belowThreshold).slice(0, 4).map((student) => <div className="watch-row" key={student.id}><div className="student-avatar">{initials(student.name)}</div><div className="watch-name"><strong>{student.name}</strong><span>{student.id} · {student.department}</span></div><div className="watch-meter"><div><i style={{ width: `${student.percentage}%` }}></i></div><span>{student.percentage}%</span></div></div>)}{belowCount === 0 && <div className="inline-empty">Everyone is above the {threshold}% threshold. Nice work!</div>}</div></article>
      <article className="panel recent-panel"><div className="panel-heading"><div><span className="panel-kicker">LATEST UPDATES</span><h2>Recent attendance</h2></div><button className="link-button" onClick={() => setActivePage('attendance')}>View all ↗</button></div><div className="recent-list">{recent.map((record) => { const student = students.find((item) => item.id === record.studentId); return student && <div className="recent-row" key={record.id}><div className="student-avatar small">{initials(student.name)}</div><span className="recent-name">{student.name}</span><span className={`status-pill status-${record.status}`}>{statuses.find((item) => item.code === record.status)?.label}</span></div> })}{recent.length === 0 && <div className="inline-empty">No attendance records for today yet.</div>}</div></article></section>
    <p className="demo-footnote">Sample classroom data is provided for demonstration. Your changes are saved in this browser.</p>
  </div>
}

function FilterBar() {
  const dispatch = useDispatch()
  const filters = useSelector((state) => state.filters)
  const students = useSelector((state) => state.students.items)
  const departments = [...new Set(students.map((student) => student.department))]
  const semesters = [...new Set(students.map((student) => student.semester))]
  const sections = [...new Set(students.map((student) => student.section))]
  return <div className="filter-bar"><label className="search-box"><span>⌕</span><input value={filters.search} onChange={(event) => dispatch(setSearch(event.target.value))} placeholder="Search students..." /></label><select value={filters.department} onChange={(event) => dispatch(setDepartment(event.target.value))}><option>All departments</option>{departments.map((item) => <option key={item}>{item}</option>)}</select><select value={filters.semester} onChange={(event) => dispatch(setSemester(event.target.value))}><option>All semesters</option>{semesters.map((item) => <option key={item}>{item}</option>)}</select><select value={filters.section} onChange={(event) => dispatch(setSection(event.target.value))}><option>All sections</option>{sections.map((item) => <option key={item}>{item}</option>)}</select><span className="filter-total">{students.length} students</span></div>
}

function StudentModal({ student, onClose }) {
  const dispatch = useDispatch()
  const [form, setForm] = useState(student || { name: '', department: 'Computer Science', semester: '5', section: 'A', email: '' })
  const [error, setError] = useState('')
  function change(field, value) { setForm((current) => ({ ...current, [field]: value })) }
  function submit(event) {
    event.preventDefault()
    if (!form.name.trim() || !form.email.trim()) { setError('Name and email are required.'); return }
    if (student) dispatch(updateStudent(form))
    else dispatch(addStudent({ ...form, name: form.name.trim(), email: form.email.trim(), id: `ST${Date.now().toString().slice(-6)}` }))
    onClose()
  }
  return <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}><form className="student-modal" onSubmit={submit}><button type="button" className="modal-x" aria-label="Close dialog" onClick={onClose}>×</button><span className="panel-kicker">{student ? 'UPDATE RECORD' : 'NEW ENROLLMENT'}</span><h2>{student ? 'Edit student' : 'Add a student'}</h2><label>Full name<input autoFocus value={form.name} onChange={(event) => change('name', event.target.value)} placeholder="Student name" /></label><label>Email address<input type="email" value={form.email} onChange={(event) => change('email', event.target.value)} placeholder="name@campus.edu" /></label><div className="form-row"><label>Department<input value={form.department} onChange={(event) => change('department', event.target.value)} /></label><label>Semester<select value={form.semester} onChange={(event) => change('semester', event.target.value)}>{['1', '2', '3', '4', '5', '6', '7', '8'].map((term) => <option key={term} value={term}>Semester {term}</option>)}</select></label></div><label>Section<input value={form.section} onChange={(event) => change('section', event.target.value.toUpperCase())} maxLength="3" /></label>{error && <p className="form-error">{error}</p>}<div className="modal-actions"><button type="button" className="secondary-button" onClick={onClose}>Cancel</button><button className="primary-button">{student ? 'Save changes' : 'Add student'} <span>→</span></button></div></form></div>
}

function StudentsPage() {
  const dispatch = useDispatch()
  const students = useSelector(selectFilteredStudents)
  const [editing, setEditing] = useState(null)
  const [isAdding, setIsAdding] = useState(false)
  const [notice, setNotice] = useState('')
  function removeStudent(student) {
    dispatch(deleteStudent(student.id))
    dispatch(deleteStudentAttendance(student.id))
    setNotice(`${student.name} and their attendance records were removed.`)
    setTimeout(() => setNotice(''), 3500)
  }
  return <div className="page-content">
    <div className="page-toolbar"><div><h2 className="content-title">Your students <span className="count-bubble">{students.length}</span></h2><p>Keep class details organized and up to date.</p></div><button className="primary-button compact-button" onClick={() => setIsAdding(true)}><span className="button-plus">＋</span> Add student</button></div>
    <FilterBar />{notice && <div className="notice-banner">{notice}<button onClick={() => setNotice('')}>×</button></div>}
    <div className="table-panel"><table><thead><tr><th>STUDENT</th><th>STUDENT ID</th><th>DEPARTMENT</th><th>SEMESTER / SECTION</th><th>EMAIL</th><th></th></tr></thead><tbody>{students.map((student) => <tr key={student.id}><td><div className="table-student"><div className="student-avatar">{initials(student.name)}</div><strong>{student.name}</strong></div></td><td><span className="id-code">{student.id}</span></td><td>{student.department}</td><td>Semester {student.semester} <span className="section-chip">Sec {student.section}</span></td><td className="email-cell">{student.email}</td><td><div className="row-actions"><button aria-label={`Edit ${student.name}`} onClick={() => setEditing(student)}>Edit</button><button aria-label={`Delete ${student.name}`} onClick={() => removeStudent(student)}>Delete</button></div></td></tr>)}</tbody></table>{students.length === 0 && <div className="table-empty"><span>⌕</span><strong>No students match those filters.</strong><p>Try changing your search or filters.</p></div>}</div>
    {(isAdding || editing) && <StudentModal student={editing} onClose={() => { setIsAdding(false); setEditing(null) }} />}
  </div>
}

function AttendancePage() {
  const dispatch = useDispatch()
  const students = useSelector(selectFilteredStudents)
  const { records, selectedDate, selectedSubject, selectedClass, status: saveStatus, error } = useSelector((state) => state.attendance)
  const summary = useSelector(selectTodaySummary)
  const allStudents = useSelector((state) => state.students.items)
  const classOptions = [...new Set(allStudents.map((student) => `${student.department} · Semester ${student.semester} · Section ${student.section}`))]
  const classStudents = students.filter((student) => `${student.department} · Semester ${student.semester} · Section ${student.section}` === selectedClass)
  const [notice, setNotice] = useState('')
  function currentStatus(studentId) {
    return records.find((record) => record.studentId === studentId && record.date === selectedDate && record.subject === selectedSubject)?.status
  }
  function mark(studentId, code) {
    dispatch(saveAttendance({ studentId, date: selectedDate, subject: selectedSubject, status: code }))
  }
  function markAll(code) {
    Promise.all(classStudents.map((student) => dispatch(saveAttendance({ studentId: student.id, date: selectedDate, subject: selectedSubject, status: code }))))
      .then((results) => {
        const failed = results.filter((result) => saveAttendance.rejected.match(result))
        setNotice(failed.length ? `${failed.length} attendance record(s) could not be saved.` : `Marked ${classStudents.length} students ${statuses.find((item) => item.code === code)?.label.toLowerCase()}.`)
        setTimeout(() => setNotice(''), 3500)
      })
  }
  return <div className="page-content">
    <div className="page-toolbar attendance-toolbar"><div><h2 className="content-title">Take attendance</h2><p>Choose your class, set a date, and record each student's status.</p></div><button className="primary-button compact-button" onClick={() => markAll('P')}><span className="button-plus">✓</span> Mark all present</button></div>
    <div className="attendance-controls"><label>CLASS & SECTION<select value={selectedClass} onChange={(event) => dispatch(setSelectedClass(event.target.value))}>{classOptions.map((item) => <option key={item}>{item}</option>)}</select></label><label>SUBJECT<select value={selectedSubject} onChange={(event) => dispatch(setSelectedSubject(event.target.value))}>{subjects.map((subject) => <option key={subject}>{subject}</option>)}</select></label><label>CLASS DATE<input type="date" value={selectedDate} onChange={(event) => dispatch(setSelectedDate(event.target.value))} /></label><div className="mark-progress"><div><strong>{summary.marked}</strong><span> / {summary.roster} marked</span></div><div className="progress-track"><i style={{ width: `${summary.roster ? (summary.marked / summary.roster) * 100 : 0}%` }}></i></div></div></div>
    <div className="attendance-summary-strip"><span><i className="legend-dot green"></i><strong>{summary.P}</strong> Present</span><span><i className="legend-dot red"></i><strong>{summary.A}</strong> Absent</span><span><i className="legend-dot amber"></i><strong>{summary.PL}</strong> Internship</span><span><i className="legend-dot blue"></i><strong>{summary.E}</strong> Official engagement</span><span className="saving-state">{saveStatus === 'saving' ? 'Saving changes…' : saveStatus === 'saved' ? '✓ Saved' : ''}</span></div>
    {notice && <div className="notice-banner">{notice}</div>}{error && <div className="notice-banner error-banner">{error}</div>}
    <div className="attendance-roster"><div className="roster-head"><span>STUDENT</span><span>STATUS</span></div>{classStudents.map((student) => { const active = currentStatus(student.id); return <div className="roster-row" key={student.id}><div className="roster-student"><div className="student-avatar">{initials(student.name)}</div><div><strong>{student.name}</strong><span>{student.id} · {student.department}</span></div></div><div className="status-options">{statuses.map((status) => <button key={status.code} title={status.label} aria-label={`${status.label} for ${student.name}`} className={`status-option ${active === status.code ? `selected selected-${status.code}` : ''}`} onClick={() => mark(student.id, status.code)}><span>{status.code}</span><small>{status.label}</small></button>)}</div></div> })}
      {classStudents.length === 0 && <div className="table-empty"><strong>No students found.</strong><p>Update your class or filters to take attendance.</p></div>}
    </div><p className="demo-footnote">Attendance is stored locally in this browser. Selecting the same student, subject, and date updates their existing record.</p>
  </div>
}

function ReportsPage() {
  const dispatch = useDispatch()
  const report = useSelector(selectMonthlyReport)
  const filters = useSelector((state) => state.filters)
  const stats = useMemo(() => report.reduce((total, student) => ({
    P: total.P + student.P, A: total.A + student.A, PL: total.PL + student.PL, E: total.E + student.E,
    below: total.below + Number(student.belowThreshold),
  }), { P: 0, A: 0, PL: 0, E: 0, below: 0 }), [report])
  const visible = filters.reportStatus === 'All statuses' ? report : report.filter((student) => student.total > 0)
  function exportCsv() {
    const header = ['Student ID', 'Name', 'Department', 'Semester', 'Section', 'Present', 'Absent', 'Internship', 'Official engagement', 'Classes', 'Attendance %']
    const rows = visible.map((student) => [student.id, student.name, student.department, student.semester, student.section, student.P, student.A, student.PL, student.E, student.total, student.percentage])
    const csv = [header, ...rows].map((row) => row.map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')).join('\r\n')
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `attendance-${filters.reportMonth}.csv`
    anchor.click()
    URL.revokeObjectURL(url)
  }
  return <div className="page-content">
    <div className="page-toolbar"><div><h2 className="content-title">Attendance reports</h2><p>Understand the patterns, celebrate consistency, and spot support needs.</p></div><button className="secondary-button export-button" onClick={exportCsv}><span>⇩</span> Export CSV</button></div>
    <div className="report-controls"><label>MONTH<input type="month" value={filters.reportMonth} onChange={(event) => dispatch(setReportMonth(event.target.value))} /></label><label>STATUS<select value={filters.reportStatus} onChange={(event) => dispatch(setReportStatus(event.target.value))}><option>All statuses</option>{statuses.map((status) => <option key={status.code} value={status.code}>{status.label}</option>)}</select></label><label className="threshold-control">LOW ATTENDANCE ALERT <span>{filters.threshold}%</span><input type="range" min="0" max="100" step="5" value={filters.threshold} onChange={(event) => dispatch(setThreshold(event.target.value))} /></label><div className="report-caption">{visible.length} students shown</div></div>
    <section className="report-stats"><StatCard label="Present" value={stats.P} note="Days attended" icon="✓" tone="mint" /><StatCard label="Absent" value={stats.A} note="Days missed" icon="×" tone="rose" /><StatCard label="Internship" value={stats.PL} note="Placement days" icon="↗" tone="peach" /><StatCard label="Needs attention" value={stats.below} note={`Below ${filters.threshold}%`} icon="!" tone="lavender" /></section>
    <div className="panel report-panel"><div className="panel-heading"><div><span className="panel-kicker">MONTHLY CLASS REGISTER</span><h2>Student attendance</h2></div><span className="panel-unit">{filters.reportMonth}</span></div><div className="table-panel report-table"><table><thead><tr><th>STUDENT</th><th>PRESENT</th><th>ABSENT</th><th>INTERNSHIP</th><th>OFFICIAL</th><th>CLASSES</th><th>ATTENDANCE</th></tr></thead><tbody>{visible.map((student) => <tr key={student.id}><td><div className="table-student"><div className="student-avatar small">{initials(student.name)}</div><div><strong>{student.name}</strong><small className="id-code">{student.id}</small></div></div></td><td><span className="report-count present-count">{student.P}</span></td><td><span className="report-count absent-count">{student.A}</span></td><td><span className="report-count internship-count">{student.PL}</span></td><td><span className="report-count official-count">{student.E}</span></td><td>{student.total}</td><td><div className="percentage-cell"><div className="mini-progress"><i className={student.belowThreshold ? 'low' : ''} style={{ width: `${student.percentage}%` }}></i></div><strong className={student.belowThreshold ? 'low-text' : ''}>{student.total ? `${student.percentage}%` : '—'}</strong></div></td></tr>)}</tbody></table>{visible.length === 0 && <div className="table-empty"><strong>No records for this month.</strong><p>Take attendance to start a report.</p></div>}</div><div className="report-legend"><span><i className="legend-dot green"></i>Present</span><span><i className="legend-dot red"></i>Absent</span><span><i className="legend-dot amber"></i>Internship placement</span><span><i className="legend-dot blue"></i>Official engagement</span></div></div>
    <p className="demo-footnote">Attendance percentage counts Present, Internship, and Official Engagement as attended. The threshold is adjustable and saved with your report preferences.</p>
  </div>
}

const pageCopy = {
  overview: ['Good morning, Alex', 'Here is what is happening with your class today.'],
  attendance: ['Attendance', 'A little consistency goes a long way.'],
  students: ['Students', 'Your classroom roster, all in one place.'],
  reports: ['Reports & insights', 'Small signals make a big difference.'],
}

export default function App() {
  const dispatch = useDispatch()
  const [activePage, setActivePage] = useState('overview')
  const { status, error, hydrated } = useSelector((state) => state.students)
  useEffect(() => { if (!hydrated && status === 'idle') dispatch(fetchStudents()) }, [dispatch, hydrated, status])
  return <div className="dashboard-app"><Sidebar activePage={activePage} setActivePage={setActivePage} /><main className="main-area"><Topbar title={pageCopy[activePage][0]} description={pageCopy[activePage][1]} activePage={activePage} />{status === 'loading' && <div className="loading-banner"><span className="loading-spinner"></span>Loading your classroom roster…</div>}{status === 'failed' && <div className="notice-banner error-banner">The sample roster could not be loaded: {error}<button onClick={() => dispatch(fetchStudents())}>Retry</button></div>}{activePage === 'overview' && <Overview setActivePage={setActivePage} />}{activePage === 'students' && <StudentsPage />}{activePage === 'attendance' && <AttendancePage />}{activePage === 'reports' && <ReportsPage />}</main></div>
}
