import { useCallback, useEffect, useState } from 'react';
import {
  Award,
  Bell,
  Calendar,
  CalendarCheck,
  GraduationCap,
  LayoutDashboard,
  Pencil,
  Plus,
  Receipt,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { apiRequest } from '../api/client';
import DashboardShell, {
  BarChartCard,
  DonutChartCard,
  KpiMetricCard,
  StatusIndicator,
} from './DashboardShell';

const NAV_ITEMS = [
  { id: 'overview', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'students', label: 'Students', icon: GraduationCap },
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { id: 'fees', label: 'Fee Ledger', icon: Receipt },
  { id: 'marks', label: 'Exam Marks', icon: Award },
  { id: 'notices', label: 'Notices', icon: Bell },
];

export default function SchoolAdminPortal({
  user,
  token,
  onGoToWebsite,
  onSignOut,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [stats, setStats] = useState({
    totalStudents: 0,
    todayAttendancePct: 0,
    markedTodayCount: 0,
    collectedFees: 0,
    pendingFeeCount: 0,
  });
  const [students, setStudents] = useState([]);
  const [chalans, setChalans] = useState([]);
  const [marks, setMarks] = useState([]);
  const [notices, setNotices] = useState([]);

  const [studentQuery, setStudentQuery] = useState('');
  const [showAddStudent, setShowAddStudent] = useState(false);
  const [studentFormError, setStudentFormError] = useState('');
  const [savingStudent, setSavingStudent] = useState(false);
  const [newStudent, setNewStudent] = useState({
    name: '',
    classRoom: 'Grade 10-A',
    guardianName: '',
    guardianPhone: '',
    studentId: '',
    username: '',
    password: '',
  });

  const [attendanceDate, setAttendanceDate] = useState(() =>
    new Date().toISOString().slice(0, 10)
  );
  const [attendanceClass, setAttendanceClass] = useState('All');
  const [attendanceRows, setAttendanceRows] = useState([]);
  const [attendanceSaved, setAttendanceSaved] = useState('');

  const [showAddChalan, setShowAddChalan] = useState(false);
  const [chalanForm, setChalanForm] = useState({
    studentId: '',
    month: 'Dec 2026',
    total: '200',
    dueDate: 'Dec 25, 2026',
  });

  const [markForm, setMarkForm] = useState({
    studentId: '',
    subject: 'Mathematics',
    examTitle: 'Mid-Term Exam',
    maxMarks: '100',
    obtainedMarks: '',
  });

  const [noticeForm, setNoticeForm] = useState({
    title: '',
    audience: 'All',
    body: '',
  });

  const [editingStudent, setEditingStudent] = useState(null);
  const [studentEditError, setStudentEditError] = useState('');
  const [updatingStudent, setUpdatingStudent] = useState(false);
  const [confirmDeleteStudent, setConfirmDeleteStudent] = useState(null);

  const [editingChalan, setEditingChalan] = useState(null);
  const [chalanModalError, setChalanModalError] = useState('');

  const [editingMark, setEditingMark] = useState(null);
  const [markEditError, setMarkEditError] = useState('');

  const [editingNotice, setEditingNotice] = useState(null);
  const [noticeEditError, setNoticeEditError] = useState('');
  const [chartMode, setChartMode] = useState('fees');

  const loadAllSchoolData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const [ov, stu, fee, mrk, ntc] = await Promise.all([
        apiRequest('/school/overview', { token }),
        apiRequest('/school/students', { token }),
        apiRequest('/school/fees', { token }),
        apiRequest('/school/marks', { token }),
        apiRequest('/school/notices', { token }),
      ]);
      setStats(
        ov?.stats || {
          totalStudents: 0,
          todayAttendancePct: 0,
          markedTodayCount: 0,
          collectedFees: 0,
          pendingFeeCount: 0,
        }
      );
      setStudents(stu?.students || []);
      setChalans(fee?.chalans || []);
      setMarks(mrk?.marks || []);
      setNotices(ntc?.notices || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  const loadAttendance = useCallback(async () => {
    try {
      const res = await apiRequest(
        `/school/attendance?date=${encodeURIComponent(
          attendanceDate
        )}&classRoom=${encodeURIComponent(attendanceClass)}`,
        { token }
      );
      setAttendanceRows(res.rows || []);
    } catch (err) {
      setError(err.message);
    }
  }, [attendanceClass, attendanceDate, token]);

  useEffect(() => {
    loadAllSchoolData();
  }, [loadAllSchoolData]);

  useEffect(() => {
    if (activeTab === 'attendance') {
      loadAttendance();
    }
  }, [activeTab, loadAttendance]);

  const filteredStudents = students.filter((s) => {
    const q = studentQuery.toLowerCase();
    return (
      (s.name || '').toLowerCase().includes(q) ||
      (s.studentId || '').toLowerCase().includes(q) ||
      (s.username || '').toLowerCase().includes(q) ||
      (s.classRoom || '').toLowerCase().includes(q)
    );
  });

  const classOptions = [
    'All',
    ...new Set(students.map((s) => s.classRoom || 'General')),
  ];

  // Live class counts for Bar Chart & Progress List
  const classCounts = Object.entries(
    students.reduce((acc, s) => {
      const key = s.classRoom || 'General';
      acc[key] = (acc[key] || 0) + 1;
      return acc;
    }, {})
  );

  // Fee volume by month for Bar Chart (Paid vs Total Billed)
  const feeMonthMap = chalans.reduce((acc, c) => {
    const key = c.month || 'Current';
    if (!acc[key]) acc[key] = { label: key, primary: 0, secondary: 0 };
    acc[key].secondary += Number(c.total || 0);
    acc[key].primary += Number(c.paidAmount || 0);
    return acc;
  }, {});
  const feeBarItems = Object.values(feeMonthMap).slice(0, 7);

  const paidChalansCount = chalans.filter((c) => c.status === 'Paid').length;
  const pendingChalansCount = chalans.filter((c) => c.status !== 'Paid').length;
  const totalBilled = chalans.reduce((sum, c) => sum + Number(c.total || 0), 0);

  const feeSegments = [
    {
      name: 'Paid Chalans',
      value: paidChalansCount,
      color: 'var(--erp-accent, #0d9488)',
      opacity: 1,
    },
    {
      name: 'Pending Chalans',
      value: pendingChalansCount,
      color: '#64748b',
      opacity: 0.75,
    },
  ];

  async function handleCreateStudent(e) {
    e.preventDefault();
    setStudentFormError('');
    setSavingStudent(true);
    try {
      await apiRequest('/school/students', {
        method: 'POST',
        token,
        body: newStudent,
      });
      setShowAddStudent(false);
      setNewStudent({
        name: '',
        classRoom: 'Grade 10-A',
        guardianName: '',
        guardianPhone: '',
        studentId: '',
        username: '',
        password: '',
      });
      await loadAllSchoolData();
      setActiveTab('students');
    } catch (err) {
      setStudentFormError(err.message);
    } finally {
      setSavingStudent(false);
    }
  }

  async function handleUpdateStudent(e) {
    e.preventDefault();
    if (!editingStudent) return;
    setStudentEditError('');
    setUpdatingStudent(true);
    try {
      await apiRequest(`/school/students/${editingStudent._id}`, {
        method: 'PATCH',
        token,
        body: {
          name: editingStudent.name,
          classRoom: editingStudent.classRoom,
          guardianName: editingStudent.guardianName,
          guardianPhone: editingStudent.guardianPhone,
          studentId: editingStudent.studentId,
          username: editingStudent.username,
          status: editingStudent.status,
          password: editingStudent.password || '',
        },
      });
      setEditingStudent(null);
      await loadAllSchoolData();
    } catch (err) {
      setStudentEditError(err.message);
    } finally {
      setUpdatingStudent(false);
    }
  }

  async function handleDeleteStudent(id) {
    try {
      await apiRequest(`/school/students/${id}`, { method: 'DELETE', token });
      setConfirmDeleteStudent(null);
      await loadAllSchoolData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleSaveAttendance() {
    setAttendanceSaved('');
    try {
      const entries = attendanceRows.map((r) => ({
        studentId: r._id,
        status: r.attendanceStatus || 'Present',
      }));
      await apiRequest('/school/attendance', {
        method: 'POST',
        token,
        body: { date: attendanceDate, entries },
      });
      setAttendanceSaved(`Attendance saved for ${attendanceDate}.`);
      await loadAllSchoolData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleCreateChalan(e) {
    e.preventDefault();
    setChalanModalError('');
    try {
      await apiRequest('/school/fees', {
        method: 'POST',
        token,
        body: {
          ...chalanForm,
          total: Number(chalanForm.total),
        },
      });
      setShowAddChalan(false);
      setChalanForm({
        studentId: '',
        month: 'Dec 2026',
        total: '200',
        dueDate: 'Dec 25, 2026',
      });
      await loadAllSchoolData();
    } catch (err) {
      setChalanModalError(err.message);
    }
  }

  async function handleUpdateChalan(e) {
    e.preventDefault();
    if (!editingChalan) return;
    setChalanModalError('');
    try {
      await apiRequest(`/school/fees/${editingChalan._id}`, {
        method: 'PATCH',
        token,
        body: {
          month: editingChalan.month,
          total: Number(editingChalan.total),
          dueDate: editingChalan.dueDate,
          status: editingChalan.status,
        },
      });
      setEditingChalan(null);
      await loadAllSchoolData();
    } catch (err) {
      setChalanModalError(err.message);
    }
  }

  async function handleDeleteChalan(id) {
    try {
      await apiRequest(`/school/fees/${id}`, { method: 'DELETE', token });
      await loadAllSchoolData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePayChalan(id) {
    try {
      await apiRequest(`/school/fees/${id}/pay`, { method: 'PATCH', token });
      await loadAllSchoolData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleAddMark(e) {
    e.preventDefault();
    try {
      await apiRequest('/school/marks', {
        method: 'POST',
        token,
        body: {
          ...markForm,
          maxMarks: Number(markForm.maxMarks),
          obtainedMarks: Number(markForm.obtainedMarks),
        },
      });
      setMarkForm({ ...markForm, obtainedMarks: '' });
      await loadAllSchoolData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdateMark(e) {
    e.preventDefault();
    if (!editingMark) return;
    setMarkEditError('');
    try {
      await apiRequest(`/school/marks/${editingMark._id}`, {
        method: 'PATCH',
        token,
        body: {
          subject: editingMark.subject,
          examTitle: editingMark.examTitle,
          maxMarks: Number(editingMark.maxMarks),
          obtainedMarks: Number(editingMark.obtainedMarks),
        },
      });
      setEditingMark(null);
      await loadAllSchoolData();
    } catch (err) {
      setMarkEditError(err.message);
    }
  }

  async function handleDeleteMark(id) {
    try {
      await apiRequest(`/school/marks/${id}`, { method: 'DELETE', token });
      await loadAllSchoolData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handlePublishNotice(e) {
    e.preventDefault();
    try {
      await apiRequest('/school/notices', {
        method: 'POST',
        token,
        body: noticeForm,
      });
      setNoticeForm({ title: '', audience: 'All', body: '' });
      await loadAllSchoolData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdateNotice(e) {
    e.preventDefault();
    if (!editingNotice) return;
    setNoticeEditError('');
    try {
      await apiRequest(`/school/notices/${editingNotice._id}`, {
        method: 'PATCH',
        token,
        body: {
          title: editingNotice.title,
          audience: editingNotice.audience,
          body: editingNotice.body,
        },
      });
      setEditingNotice(null);
      await loadAllSchoolData();
    } catch (err) {
      setNoticeEditError(err.message);
    }
  }

  async function handleDeleteNotice(id) {
    try {
      await apiRequest(`/school/notices/${id}`, { method: 'DELETE', token });
      await loadAllSchoolData();
    } catch (err) {
      setError(err.message);
    }
  }

  function openEditStudent(s) {
    setStudentEditError('');
    setEditingStudent({
      _id: s._id,
      name: s.name || '',
      classRoom: s.classRoom || '',
      guardianName: s.guardianName || '',
      guardianPhone: s.guardianPhone || '',
      studentId: s.studentId || '',
      username: s.username || '',
      status: s.status || 'Active',
      password: '',
    });
  }

  const inputClass =
    'w-full px-3.5 py-2.5 text-sm bg-[#f8fafc] dark:bg-[#0f172a] border border-slate-200 dark:border-slate-700 text-[#1e293b] dark:text-[#f1f5f9] rounded-xl focus:outline-none focus:border-slate-400';

  return (
    <DashboardShell
      user={user}
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={(tab) => {
        setError('');
        setAttendanceSaved('');
        setActiveTab(tab);
      }}
      onGoToWebsite={onGoToWebsite}
      onSignOut={onSignOut}
      searchValue={studentQuery}
      onSearchChange={(val) => {
        setStudentQuery(val);
        if (val && activeTab !== 'students') setActiveTab('students');
      }}
      searchPlaceholder="Search students..."
      headerAction={
        <button
          type="button"
          onClick={() => {
            setStudentFormError('');
            setShowAddStudent(true);
          }}
          style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white rounded-xl hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Add Student</span>
          <span className="sm:hidden">Student</span>
        </button>
      }
    >
      {error && (
        <div className="mb-5 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-xl">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white dark:bg-[#1e293b] rounded-[24px] p-8 text-sm text-[#64748b] dark:text-[#94a3b8]">
          Loading school workspace from MongoDB...
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Header Bar */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex items-center gap-2 bg-white dark:bg-[#1e293b] px-4 py-2 rounded-full shadow-xs border border-slate-200/70 dark:border-slate-700/40 text-sm font-medium text-[#1e293b] dark:text-[#f1f5f9]">
                  <Calendar className="w-4 h-4 text-[#64748b] dark:text-[#94a3b8]" />
                  <span>{user.schoolCode} · Active Session</span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('attendance')}
                    className="px-4 py-2.5 text-sm font-semibold text-[#1e293b] dark:text-[#f1f5f9] border border-slate-300 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Mark Attendance
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStudentFormError('');
                      setShowAddStudent(true);
                    }}
                    style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white rounded-xl hover:opacity-90 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add New Student
                  </button>
                </div>
              </div>

              {/* 4 Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                <KpiMetricCard
                  label="Total Students"
                  value={stats?.totalStudents ?? 0}
                  detail={`Code: ${user.schoolCode || 'SCH'}`}
                  trendType="positive"
                  icon={GraduationCap}
                />
                <KpiMetricCard
                  label="Today's Attendance"
                  value={`${stats?.todayAttendancePct ?? 0}%`}
                  detail={`${stats?.markedTodayCount ?? 0} marked today`}
                  trendType="positive"
                  icon={CalendarCheck}
                />
                <KpiMetricCard
                  label="Fees Collected"
                  value={`$${Number(stats?.collectedFees || 0).toLocaleString()}`}
                  detail={`${stats?.pendingFeeCount ?? 0} pending chalans`}
                  trendType={(stats?.pendingFeeCount ?? 0) > 0 ? 'neutral' : 'positive'}
                  icon={Receipt}
                />
                <KpiMetricCard
                  label="Published Notices"
                  value={notices.length}
                  detail="Student portal board"
                  trendType="positive"
                  icon={Bell}
                />
              </div>

              {/* 2:1 Charts Grid (Concept 01 style) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
                <div className="lg:col-span-2">
                  <BarChartCard
                    title={
                      chartMode === 'fees' && feeBarItems.length > 0
                        ? 'Real-Time Overview · Fee Flow'
                        : 'Real-Time Overview · Class Enrollment'
                    }
                    subtitle={
                      chartMode === 'fees' && feeBarItems.length > 0
                        ? 'Monthly collected revenue vs total billed chalans'
                        : 'Active student distribution across campus classes'
                    }
                    primaryLabel={
                      chartMode === 'fees' && feeBarItems.length > 0
                        ? 'Collected'
                        : 'Students'
                    }
                    secondaryLabel={
                      chartMode === 'fees' && feeBarItems.length > 0
                        ? 'Billed'
                        : undefined
                    }
                    valuePrefix={
                      chartMode === 'fees' && feeBarItems.length > 0 ? '$' : ''
                    }
                    headerRight={
                      feeBarItems.length > 0 && classCounts.length > 0 ? (
                        <div className="inline-flex rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-0.5 text-[11px]">
                          <button
                            type="button"
                            onClick={() => setChartMode('fees')}
                            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                              chartMode === 'fees'
                                ? 'bg-white dark:bg-slate-800 text-[#1e293b] dark:text-white shadow-xs'
                                : 'text-[#64748b] dark:text-[#94a3b8]'
                            }`}
                          >
                            Fees
                          </button>
                          <button
                            type="button"
                            onClick={() => setChartMode('classes')}
                            className={`px-2.5 py-1 rounded-md font-semibold cursor-pointer transition-colors ${
                              chartMode === 'classes'
                                ? 'bg-white dark:bg-slate-800 text-[#1e293b] dark:text-white shadow-xs'
                                : 'text-[#64748b] dark:text-[#94a3b8]'
                            }`}
                          >
                            Classes
                          </button>
                        </div>
                      ) : null
                    }
                    items={
                      chartMode === 'fees' && feeBarItems.length > 0
                        ? feeBarItems
                        : classCounts.slice(0, 7).map(([cls, cnt]) => ({
                            label: cls,
                            primary: cnt,
                          }))
                    }
                    emptyText="Generate fee chalans or add students to view campus charts."
                  />
                </div>
                <div>
                  <DonutChartCard
                    title="Fee Ledger"
                    centerLabel="Total Billed"
                    centerValue={`$${totalBilled.toLocaleString()}`}
                    segments={feeSegments}
                  />
                </div>
              </div>

              {/* 2:1 Bottom Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white dark:bg-[#1e293b] p-6 rounded-[24px] shadow-xs border border-slate-200/70 dark:border-slate-700/40">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9]">
                      Recent Students & Credentials
                    </h3>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveTab('fees')}
                        className="px-3 py-1.5 text-xs font-semibold text-[#1e293b] dark:text-[#f1f5f9] border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        Fee Ledger
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab('students')}
                        className="px-3 py-1.5 text-xs font-semibold text-[#1e293b] dark:text-[#f1f5f9] border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                      >
                        See all
                      </button>
                    </div>
                  </div>

                  {students.length === 0 ? (
                    <p className="text-sm text-[#64748b] dark:text-[#94a3b8] py-8 text-center">
                      No students created yet. Click "Add Student" to issue Student IDs.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[540px]">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-700/60 text-xs uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8]">
                            <th className="pb-3 font-medium">Student ID</th>
                            <th className="pb-3 font-medium">Name</th>
                            <th className="pb-3 font-medium">Username</th>
                            <th className="pb-3 font-medium">Class</th>
                            <th className="pb-3 font-medium text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                          {students.slice(0, 5).map((s) => (
                            <tr
                              key={s._id}
                              className="hover:bg-[#f8fafc] dark:hover:bg-[#0f172a]/50 transition-colors"
                            >
                              <td className="py-3.5 font-mono text-xs text-[#64748b] dark:text-[#94a3b8]">
                                {s.studentId}
                              </td>
                              <td className="py-3.5 font-semibold text-[#1e293b] dark:text-[#f1f5f9]">
                                {s.name}
                              </td>
                              <td
                                style={{ color: 'var(--erp-accent, #0d9488)' }}
                                className="py-3.5 font-mono text-xs font-semibold"
                              >
                                @{s.username}
                              </td>
                              <td className="py-3.5 text-[#64748b] dark:text-[#94a3b8]">
                                {s.classRoom}
                              </td>
                              <td className="py-3.5 text-right">
                                <div className="inline-flex justify-end">
                                  <StatusIndicator status={s.status} />
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>

                {/* Class Strength & Notices Progress Card */}
                <div className="bg-white dark:bg-[#1e293b] p-6 rounded-[24px] shadow-xs border border-slate-200/70 dark:border-slate-700/40 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9] mb-5">
                      Class Strength
                    </h3>
                    {classCounts.length === 0 ? (
                      <p className="text-sm text-[#64748b] dark:text-[#94a3b8]">
                        Class breakdown appears once students are enrolled.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {classCounts.slice(0, 3).map(([cls, count]) => {
                          const pct =
                            students.length > 0
                              ? Math.round((count / students.length) * 100)
                              : 0;
                          return (
                            <div key={cls} className="space-y-1.5">
                              <div className="flex items-center justify-between text-sm">
                                <span className="font-semibold text-[#1e293b] dark:text-[#f1f5f9]">
                                  {cls}
                                </span>
                                <span className="font-bold font-mono tabular-nums text-[#1e293b] dark:text-[#f1f5f9]">
                                  {count}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span
                                  style={{ color: 'var(--erp-accent, #0d9488)' }}
                                  className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-bold tabular-nums"
                                >
                                  {pct}%
                                </span>
                              </div>
                              <div className="h-2 w-full bg-[#f8fafc] dark:bg-[#0f172a] rounded-full overflow-hidden">
                                <div
                                  style={{
                                    width: `${pct}%`,
                                    backgroundColor: 'var(--erp-accent, #0d9488)',
                                  }}
                                  className="h-full rounded-full transition-all duration-300"
                                />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('notices')}
                    className="w-full mt-6 py-3 border-2 border-dashed border-[#64748b]/30 rounded-xl text-sm font-medium text-[#64748b] dark:text-[#94a3b8] hover:border-slate-500 hover:text-[#1e293b] dark:hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Publish School Notice
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'students' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-[#1e293b] rounded-[24px] p-4 shadow-xs border border-slate-200/70 dark:border-slate-700/40 flex flex-wrap items-center justify-between gap-4">
                <div className="relative flex-1 min-w-[220px] max-w-md">
                  <Search className="w-4 h-4 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={studentQuery}
                    onChange={(e) => setStudentQuery(e.target.value)}
                    placeholder="Search student name, ID, username, or class..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#f8fafc] dark:bg-[#0f172a] border border-slate-200 dark:border-slate-700 text-[#1e293b] dark:text-[#f1f5f9] rounded-full focus:outline-none"
                  />
                </div>
                <span className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                  Students sign in with their username or Student ID + password.
                </span>
              </div>

              <div className="bg-white dark:bg-[#1e293b] rounded-[24px] p-6 shadow-xs border border-slate-200/70 dark:border-slate-700/40 overflow-hidden">
                {filteredStudents.length === 0 ? (
                  <div className="py-10 text-center text-sm text-[#64748b] dark:text-[#94a3b8]">
                    No students found. Click "Add Student" to create a student account.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[680px]">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700/60 text-xs uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8]">
                          <th className="pb-3 font-medium">Student ID</th>
                          <th className="pb-3 font-medium">Student Name</th>
                          <th className="pb-3 font-medium">Login Username</th>
                          <th className="pb-3 font-medium">Class</th>
                          <th className="pb-3 font-medium">Guardian</th>
                          <th className="pb-3 font-medium">Status</th>
                          <th className="pb-3 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                        {filteredStudents.map((s) => (
                          <tr
                            key={s._id}
                            className="hover:bg-[#f8fafc] dark:hover:bg-[#0f172a]/50 transition-colors"
                          >
                            <td className="py-3.5 font-mono text-xs text-[#64748b] dark:text-[#94a3b8]">
                              {s.studentId}
                            </td>
                            <td className="py-3.5 font-semibold text-[#1e293b] dark:text-[#f1f5f9]">
                              {s.name}
                            </td>
                            <td
                              style={{ color: 'var(--erp-accent, #0d9488)' }}
                              className="py-3.5 font-mono text-xs font-semibold"
                            >
                              {s.username}
                            </td>
                            <td className="py-3.5 text-[#64748b] dark:text-[#94a3b8]">
                              {s.classRoom}
                            </td>
                            <td className="py-3.5 text-[#1e293b] dark:text-[#f1f5f9]">
                              {s.guardianName}
                              {s.guardianPhone && (
                                <span className="block font-mono text-xs text-[#64748b] dark:text-[#94a3b8]">
                                  {s.guardianPhone}
                                </span>
                              )}
                            </td>
                            <td className="py-3.5">
                              <StatusBadgeForStudent status={s.status || 'Active'} />
                            </td>
                            <td className="py-3.5 text-right">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                <button
                                  type="button"
                                  onClick={() => openEditStudent(s)}
                                  className="p-2 text-[#64748b] hover:text-[#1e293b] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                                  aria-label={`Edit ${s.name}`}
                                  title="Edit student"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmDeleteStudent(s)}
                                  className="p-2 text-[#64748b] hover:text-red-600 hover:bg-red-500/10 rounded-lg cursor-pointer"
                                  aria-label={`Delete ${s.name}`}
                                  title="Delete student"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-[#1e293b] rounded-[24px] p-4 shadow-xs border border-slate-200/70 dark:border-slate-700/40 flex flex-wrap items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-3">
                  <select
                    value={attendanceClass}
                    onChange={(e) => {
                      setAttendanceClass(e.target.value);
                      setAttendanceSaved('');
                    }}
                    className="px-4 py-2 text-sm font-medium bg-[#f8fafc] dark:bg-[#0f172a] border border-slate-200 dark:border-slate-700 text-[#1e293b] dark:text-[#f1f5f9] rounded-xl"
                  >
                    {classOptions.map((c) => (
                      <option key={c} value={c}>
                        {c === 'All' ? 'All Classes' : c}
                      </option>
                    ))}
                  </select>
                  <input
                    type="date"
                    value={attendanceDate}
                    onChange={(e) => {
                      setAttendanceDate(e.target.value);
                      setAttendanceSaved('');
                    }}
                    className="px-4 py-2 text-sm font-mono bg-[#f8fafc] dark:bg-[#0f172a] border border-slate-200 dark:border-slate-700 text-[#1e293b] dark:text-[#f1f5f9] rounded-xl"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleSaveAttendance}
                  disabled={attendanceRows.length === 0}
                  style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                  className="px-5 py-2.5 text-xs sm:text-sm font-semibold text-white rounded-xl hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  Save Attendance
                </button>
              </div>

              {attendanceSaved && (
                <div className="px-4 py-3 text-sm font-medium text-emerald-700 dark:text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                  {attendanceSaved}
                </div>
              )}

              <div className="bg-white dark:bg-[#1e293b] rounded-[24px] p-6 shadow-xs border border-slate-200/70 dark:border-slate-700/40 overflow-hidden">
                {attendanceRows.length === 0 ? (
                  <div className="py-10 text-center text-sm text-[#64748b] dark:text-[#94a3b8]">
                    Add students first to mark daily attendance.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[660px]">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700/60 text-xs uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8]">
                          <th className="pb-3 font-medium">Student ID</th>
                          <th className="pb-3 font-medium">Student</th>
                          <th className="pb-3 font-medium">Class</th>
                          <th className="pb-3 font-medium">Status</th>
                          <th className="pb-3 font-medium text-right">Mark</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                        {attendanceRows.map((row) => (
                          <tr key={row._id}>
                            <td className="py-3.5 font-mono text-xs text-[#64748b] dark:text-[#94a3b8]">
                              {row.studentId}
                            </td>
                            <td className="py-3.5 font-semibold text-[#1e293b] dark:text-[#f1f5f9]">
                              {row.name}
                            </td>
                            <td className="py-3.5 text-[#64748b] dark:text-[#94a3b8]">
                              {row.classRoom}
                            </td>
                            <td className="py-3.5">
                              <StatusIndicator status={row.attendanceStatus} />
                            </td>
                            <td className="py-3.5 text-right">
                              <div className="inline-flex p-1 bg-[#f8fafc] dark:bg-[#0f172a] rounded-xl gap-1">
                                {['Present', 'Late', 'Absent'].map((opt) => (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => {
                                      setAttendanceSaved('');
                                      setAttendanceRows((prev) =>
                                        prev.map((r) =>
                                          r._id === row._id
                                            ? { ...r, attendanceStatus: opt }
                                            : r
                                        )
                                      );
                                    }}
                                    className={`px-3 py-1 text-xs font-semibold rounded-lg cursor-pointer transition-colors ${
                                      row.attendanceStatus === opt
                                        ? 'bg-white dark:bg-[#1e293b] text-[#1e293b] dark:text-white shadow-xs'
                                        : 'text-[#64748b] dark:text-[#94a3b8]'
                                    }`}
                                  >
                                    {opt}
                                  </button>
                                ))}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'fees' && (
            <div className="space-y-4">
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => {
                    setChalanModalError('');
                    setShowAddChalan(true);
                  }}
                  disabled={students.length === 0}
                  style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white rounded-xl hover:opacity-90 disabled:opacity-50 cursor-pointer"
                >
                  <Plus className="w-4 h-4" />
                  Generate Fee Chalan
                </button>
              </div>

              <div className="bg-white dark:bg-[#1e293b] rounded-[24px] p-6 shadow-xs border border-slate-200/70 dark:border-slate-700/40 overflow-hidden">
                {chalans.length === 0 ? (
                  <div className="py-10 text-center text-sm text-[#64748b] dark:text-[#94a3b8]">
                    No fee chalans generated yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[660px]">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700/60 text-xs uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8]">
                          <th className="pb-3 font-medium">Chalan No</th>
                          <th className="pb-3 font-medium">Student</th>
                          <th className="pb-3 font-medium">Month</th>
                          <th className="pb-3 font-medium text-right">Amount</th>
                          <th className="pb-3 font-medium">Status</th>
                          <th className="pb-3 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                        {chalans.map((c) => (
                          <tr key={c._id}>
                            <td className="py-3.5 font-mono text-xs text-[#64748b] dark:text-[#94a3b8]">
                              {c.chalanNo}
                            </td>
                            <td className="py-3.5 font-semibold text-[#1e293b] dark:text-[#f1f5f9]">
                              {c.studentId?.name || 'Student'}
                              <span className="block font-mono text-xs font-normal text-[#64748b] dark:text-[#94a3b8]">
                                {c.studentId?.studentId} · {c.studentId?.classRoom}
                              </span>
                            </td>
                            <td className="py-3.5 text-[#64748b] dark:text-[#94a3b8]">
                              {c.month}
                            </td>
                            <td className="py-3.5 text-right font-mono font-bold tabular-nums">
                              ${c.total}
                            </td>
                            <td className="py-3.5">
                              <StatusIndicator status={c.status} />
                            </td>
                            <td className="py-3.5 text-right">
                              <div className="inline-flex items-center justify-end gap-1.5">
                                {c.status !== 'Paid' && (
                                  <button
                                    type="button"
                                    onClick={() => handlePayChalan(c._id)}
                                    style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                                    className="px-3 py-1.5 text-xs font-semibold text-white rounded-lg hover:opacity-90 cursor-pointer whitespace-nowrap"
                                  >
                                    Mark Paid
                                  </button>
                                )}
                                <button
                                  type="button"
                                  onClick={() => {
                                    setChalanModalError('');
                                    setEditingChalan({
                                      _id: c._id,
                                      chalanNo: c.chalanNo,
                                      month: c.month || '',
                                      total: String(c.total || ''),
                                      dueDate: c.dueDate || '',
                                      status: c.status || 'Pending',
                                    });
                                  }}
                                  className="p-2 text-[#64748b] hover:text-[#1e293b] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                                  aria-label={`Edit ${c.chalanNo}`}
                                  title="Edit chalan"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteChalan(c._id)}
                                  className="p-2 text-[#64748b] hover:text-red-600 hover:bg-red-500/10 rounded-lg cursor-pointer"
                                  aria-label={`Delete ${c.chalanNo}`}
                                  title="Delete chalan"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'marks' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-4 bg-white dark:bg-[#1e293b] rounded-[24px] p-6 shadow-xs border border-slate-200/70 dark:border-slate-700/40 h-fit">
                <h2 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9] mb-4">
                  Record Exam Marks
                </h2>
                <form onSubmit={handleAddMark} className="space-y-3">
                  <select
                    required
                    value={markForm.studentId}
                    onChange={(e) =>
                      setMarkForm({ ...markForm, studentId: e.target.value })
                    }
                    className={inputClass}
                  >
                    <option value="">Select student</option>
                    {students.map((s) => (
                      <option key={s._id} value={s._id}>
                        {s.name} ({s.studentId})
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    required
                    value={markForm.subject}
                    onChange={(e) =>
                      setMarkForm({ ...markForm, subject: e.target.value })
                    }
                    placeholder="Subject"
                    className={inputClass}
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="number"
                      required
                      min="0"
                      value={markForm.obtainedMarks}
                      onChange={(e) =>
                        setMarkForm({ ...markForm, obtainedMarks: e.target.value })
                      }
                      placeholder="Obtained"
                      className={inputClass}
                    />
                    <input
                      type="number"
                      required
                      min="1"
                      value={markForm.maxMarks}
                      onChange={(e) =>
                        setMarkForm({ ...markForm, maxMarks: e.target.value })
                      }
                      placeholder="Max Marks"
                      className={inputClass}
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={students.length === 0}
                    style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                    className="w-full py-2.5 text-xs font-semibold text-white rounded-xl hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  >
                    Save Mark
                  </button>
                </form>
              </div>

              <div className="lg:col-span-8 bg-white dark:bg-[#1e293b] rounded-[24px] p-6 shadow-xs border border-slate-200/70 dark:border-slate-700/40 overflow-hidden">
                {marks.length === 0 ? (
                  <div className="py-10 text-center text-sm text-[#64748b] dark:text-[#94a3b8]">
                    No exam marks recorded yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[520px]">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700/60 text-xs uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8]">
                          <th className="pb-3 font-medium">Student</th>
                          <th className="pb-3 font-medium">Subject</th>
                          <th className="pb-3 font-medium text-right">Marks</th>
                          <th className="pb-3 font-medium text-right">Grade</th>
                          <th className="pb-3 font-medium text-right">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                        {marks.map((m) => (
                          <tr key={m._id}>
                            <td className="py-3.5 font-semibold text-[#1e293b] dark:text-[#f1f5f9]">
                              {m.studentId?.name}
                              <span className="block font-mono text-xs font-normal text-[#64748b] dark:text-[#94a3b8]">
                                {m.studentId?.studentId}
                              </span>
                            </td>
                            <td className="py-3.5 text-[#64748b] dark:text-[#94a3b8]">
                              {m.subject}
                              <span className="block text-xs text-[#64748b]/80">
                                {m.examTitle}
                              </span>
                            </td>
                            <td className="py-3.5 text-right font-mono tabular-nums">
                              {m.obtainedMarks} / {m.maxMarks}
                            </td>
                            <td
                              style={{ color: 'var(--erp-accent, #0d9488)' }}
                              className="py-3.5 text-right font-mono font-bold"
                            >
                              {m.grade}
                            </td>
                            <td className="py-3.5 text-right">
                              <div className="inline-flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setMarkEditError('');
                                    setEditingMark({
                                      _id: m._id,
                                      subject: m.subject || '',
                                      examTitle: m.examTitle || '',
                                      maxMarks: String(m.maxMarks || 100),
                                      obtainedMarks: String(m.obtainedMarks ?? ''),
                                    });
                                  }}
                                  className="p-2 text-[#64748b] hover:text-[#1e293b] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                                  aria-label={`Edit ${m.subject}`}
                                  title="Edit mark"
                                >
                                  <Pencil className="w-4 h-4" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeleteMark(m._id)}
                                  className="p-2 text-[#64748b] hover:text-red-600 hover:bg-red-500/10 rounded-lg cursor-pointer"
                                  aria-label={`Delete ${m.subject}`}
                                  title="Delete mark"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}

          {activeTab === 'notices' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              <div className="lg:col-span-5 bg-white dark:bg-[#1e293b] rounded-[24px] p-6 shadow-xs border border-slate-200/70 dark:border-slate-700/40 h-fit">
                <h2 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9] mb-4">
                  Publish Notice
                </h2>
                <form onSubmit={handlePublishNotice} className="space-y-3">
                  <input
                    type="text"
                    required
                    value={noticeForm.title}
                    onChange={(e) =>
                      setNoticeForm({ ...noticeForm, title: e.target.value })
                    }
                    placeholder="Notice title"
                    className={inputClass}
                  />
                  <select
                    value={noticeForm.audience}
                    onChange={(e) =>
                      setNoticeForm({ ...noticeForm, audience: e.target.value })
                    }
                    className={inputClass}
                  >
                    <option value="All">All</option>
                    <option value="Students">Students</option>
                  </select>
                  <textarea
                    rows={4}
                    required
                    value={noticeForm.body}
                    onChange={(e) =>
                      setNoticeForm({ ...noticeForm, body: e.target.value })
                    }
                    placeholder="Notice message"
                    className={inputClass}
                  />
                  <button
                    type="submit"
                    style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                    className="w-full py-2.5 text-xs font-semibold text-white rounded-xl hover:opacity-90 cursor-pointer"
                  >
                    Publish Notice
                  </button>
                </form>
              </div>

              <div className="lg:col-span-7 space-y-4">
                {notices.length === 0 ? (
                  <div className="bg-white dark:bg-[#1e293b] rounded-[24px] p-10 text-center text-sm text-[#64748b] dark:text-[#94a3b8]">
                    No notices published yet.
                  </div>
                ) : (
                  notices.map((n) => (
                    <div
                      key={n._id}
                      className="bg-white dark:bg-[#1e293b] rounded-[24px] p-6 shadow-xs border border-slate-200/70 dark:border-slate-700/40"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-xs text-[#64748b] dark:text-[#94a3b8] mb-1">
                            {n.audience} · {new Date(n.createdAt).toLocaleDateString()}
                          </p>
                          <h3 className="font-display text-base font-bold text-[#1e293b] dark:text-[#f1f5f9]">
                            {n.title}
                          </h3>
                        </div>
                        <div className="inline-flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => {
                              setNoticeEditError('');
                              setEditingNotice({
                                _id: n._id,
                                title: n.title || '',
                                audience: n.audience || 'All',
                                body: n.body || '',
                              });
                            }}
                            className="p-2 text-[#64748b] hover:text-[#1e293b] dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg cursor-pointer"
                            aria-label={`Edit ${n.title}`}
                            title="Edit notice"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteNotice(n._id)}
                            className="p-2 text-[#64748b] hover:text-red-600 hover:bg-red-500/10 rounded-lg cursor-pointer"
                            aria-label={`Delete ${n.title}`}
                            title="Delete notice"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-[#64748b] dark:text-[#94a3b8] mt-1">
                        {n.body}
                      </p>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </>
      )}

      {/* Add Student Modal */}
      {showAddStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1e293b] border border-[#64748b]/20 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/60 pb-3 mb-4">
              <div>
                <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9]">
                  Create Student Account
                </h3>
                <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                  Issue Student ID, username, and password for Student Portal login.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAddStudent(false)}
                className="p-1 text-[#64748b] hover:text-[#1e293b] dark:hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateStudent} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newStudent.name}
                  onChange={(e) => setNewStudent({ ...newStudent, name: e.target.value })}
                  placeholder="Student full name"
                  className={inputClass}
                />
                <input
                  type="text"
                  required
                  value={newStudent.classRoom}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, classRoom: e.target.value })
                  }
                  placeholder="Class (e.g. Grade 10-A)"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newStudent.guardianName}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, guardianName: e.target.value })
                  }
                  placeholder="Guardian name"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={newStudent.guardianPhone}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, guardianPhone: e.target.value })
                  }
                  placeholder="Guardian phone"
                  className={inputClass}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="text"
                  value={newStudent.studentId}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, studentId: e.target.value })
                  }
                  placeholder="Student ID (auto)"
                  className={`${inputClass} font-mono`}
                />
                <input
                  type="text"
                  required
                  value={newStudent.username}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, username: e.target.value })
                  }
                  placeholder="Login username"
                  className={inputClass}
                />
                <input
                  type="password"
                  required
                  value={newStudent.password}
                  onChange={(e) =>
                    setNewStudent({ ...newStudent, password: e.target.value })
                  }
                  placeholder="Password (min 6)"
                  className={inputClass}
                />
              </div>

              {studentFormError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {studentFormError}
                </p>
              )}

              <div className="pt-2 flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddStudent(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#1e293b] dark:text-[#f1f5f9] bg-slate-100 dark:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingStudent}
                  style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                  className="px-4 py-2 text-xs font-semibold text-white rounded-xl hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {savingStudent ? 'Creating...' : 'Create Student'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Generate Fee Chalan Modal */}
      {showAddChalan && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1e293b] border border-[#64748b]/20 rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/60 pb-3 mb-4">
              <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9]">
                Generate Fee Chalan
              </h3>
              <button
                type="button"
                onClick={() => setShowAddChalan(false)}
                className="p-1 text-[#64748b] hover:text-[#1e293b] dark:hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateChalan} className="space-y-3">
              <select
                required
                value={chalanForm.studentId}
                onChange={(e) =>
                  setChalanForm({ ...chalanForm, studentId: e.target.value })
                }
                className={inputClass}
              >
                <option value="">Select student</option>
                {students.map((s) => (
                  <option key={s._id} value={s._id}>
                    {s.name} ({s.studentId})
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                value={chalanForm.month}
                onChange={(e) =>
                  setChalanForm({ ...chalanForm, month: e.target.value })
                }
                placeholder="Fee month (e.g. Dec 2026)"
                className={inputClass}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  min="1"
                  value={chalanForm.total}
                  onChange={(e) =>
                    setChalanForm({ ...chalanForm, total: e.target.value })
                  }
                  placeholder="Amount"
                  className={inputClass}
                />
                <input
                  type="text"
                  required
                  value={chalanForm.dueDate}
                  onChange={(e) =>
                    setChalanForm({ ...chalanForm, dueDate: e.target.value })
                  }
                  placeholder="Due date"
                  className={inputClass}
                />
              </div>
              {chalanModalError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {chalanModalError}
                </p>
              )}
              <div className="pt-2 flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowAddChalan(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#1e293b] dark:text-[#f1f5f9] bg-slate-100 dark:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                  className="px-4 py-2 text-xs font-semibold text-white rounded-xl hover:opacity-90 cursor-pointer"
                >
                  Create Chalan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Student Modal */}
      {editingStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1e293b] border border-[#64748b]/20 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/60 pb-3 mb-4">
              <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9]">
                Edit Student Profile
              </h3>
              <button
                type="button"
                onClick={() => setEditingStudent(null)}
                className="p-1 text-[#64748b] hover:text-[#1e293b] dark:hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateStudent} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={editingStudent.name}
                  onChange={(e) =>
                    setEditingStudent({ ...editingStudent, name: e.target.value })
                  }
                  placeholder="Student full name"
                  className={inputClass}
                />
                <input
                  type="text"
                  required
                  value={editingStudent.classRoom}
                  onChange={(e) =>
                    setEditingStudent({
                      ...editingStudent,
                      classRoom: e.target.value,
                    })
                  }
                  placeholder="Class (e.g. Grade 10-A)"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={editingStudent.guardianName}
                  onChange={(e) =>
                    setEditingStudent({
                      ...editingStudent,
                      guardianName: e.target.value,
                    })
                  }
                  placeholder="Guardian name"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={editingStudent.guardianPhone}
                  onChange={(e) =>
                    setEditingStudent({
                      ...editingStudent,
                      guardianPhone: e.target.value,
                    })
                  }
                  placeholder="Guardian phone"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={editingStudent.studentId}
                  onChange={(e) =>
                    setEditingStudent({
                      ...editingStudent,
                      studentId: e.target.value,
                    })
                  }
                  placeholder="Student ID"
                  className={`${inputClass} font-mono`}
                />
                <input
                  type="text"
                  required
                  value={editingStudent.username}
                  onChange={(e) =>
                    setEditingStudent({
                      ...editingStudent,
                      username: e.target.value,
                    })
                  }
                  placeholder="Login username"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={editingStudent.status}
                  onChange={(e) =>
                    setEditingStudent({
                      ...editingStudent,
                      status: e.target.value,
                    })
                  }
                  className={inputClass}
                >
                  <option value="Active">Active</option>
                  <option value="Inactive">Inactive</option>
                </select>
                <input
                  type="password"
                  value={editingStudent.password}
                  onChange={(e) =>
                    setEditingStudent({
                      ...editingStudent,
                      password: e.target.value,
                    })
                  }
                  placeholder="New password (optional)"
                  className={inputClass}
                />
              </div>

              {studentEditError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {studentEditError}
                </p>
              )}

              <div className="pt-2 flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingStudent(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#1e293b] dark:text-[#f1f5f9] bg-slate-100 dark:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingStudent}
                  style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                  className="px-4 py-2 text-xs font-semibold text-white rounded-xl hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {updatingStudent ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Confirm Delete Student Modal */}
      {confirmDeleteStudent && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1e293b] border border-[#64748b]/20 rounded-2xl shadow-2xl max-w-sm w-full p-6">
            <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9] mb-2">
              Remove Student?
            </h3>
            <p className="text-sm text-[#64748b] dark:text-[#94a3b8] mb-5">
              This will permanently remove{' '}
              <span className="font-semibold text-[#1e293b] dark:text-white">
                {confirmDeleteStudent.name}
              </span>{' '}
              and their attendance, marks, and fee records.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteStudent(null)}
                className="px-4 py-2 text-xs font-semibold text-[#1e293b] dark:text-[#f1f5f9] bg-slate-100 dark:bg-slate-800 rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => handleDeleteStudent(confirmDeleteStudent._id)}
                className="px-4 py-2 text-xs font-semibold text-white bg-red-600 rounded-xl hover:bg-red-700 cursor-pointer"
              >
                Remove Student
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Fee Chalan Modal */}
      {editingChalan && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1e293b] border border-[#64748b]/20 rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/60 pb-3 mb-4">
              <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9]">
                Edit Fee Chalan ({editingChalan.chalanNo})
              </h3>
              <button
                type="button"
                onClick={() => setEditingChalan(null)}
                className="p-1 text-[#64748b] hover:text-[#1e293b] dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateChalan} className="space-y-3">
              <input
                type="text"
                required
                value={editingChalan.month}
                onChange={(e) =>
                  setEditingChalan({ ...editingChalan, month: e.target.value })
                }
                placeholder="Fee month"
                className={inputClass}
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  min="1"
                  value={editingChalan.total}
                  onChange={(e) =>
                    setEditingChalan({ ...editingChalan, total: e.target.value })
                  }
                  placeholder="Amount"
                  className={inputClass}
                />
                <input
                  type="text"
                  required
                  value={editingChalan.dueDate}
                  onChange={(e) =>
                    setEditingChalan({ ...editingChalan, dueDate: e.target.value })
                  }
                  placeholder="Due date"
                  className={inputClass}
                />
              </div>
              <select
                value={editingChalan.status}
                onChange={(e) =>
                  setEditingChalan({ ...editingChalan, status: e.target.value })
                }
                className={inputClass}
              >
                <option value="Pending">Pending</option>
                <option value="Paid">Paid</option>
                <option value="Overdue">Overdue</option>
              </select>
              {chalanModalError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {chalanModalError}
                </p>
              )}
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingChalan(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#1e293b] dark:text-[#f1f5f9] bg-slate-100 dark:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                  className="px-4 py-2 text-xs font-semibold text-white rounded-xl hover:opacity-90 cursor-pointer"
                >
                  Save Changes
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Exam Mark Modal */}
      {editingMark && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1e293b] border border-[#64748b]/20 rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/60 pb-3 mb-4">
              <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9]">
                Edit Exam Mark
              </h3>
              <button
                type="button"
                onClick={() => setEditingMark(null)}
                className="p-1 text-[#64748b] hover:text-[#1e293b] dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateMark} className="space-y-3">
              <input
                type="text"
                required
                value={editingMark.subject}
                onChange={(e) =>
                  setEditingMark({ ...editingMark, subject: e.target.value })
                }
                placeholder="Subject"
                className={inputClass}
              />
              <input
                type="text"
                required
                value={editingMark.examTitle}
                onChange={(e) =>
                  setEditingMark({ ...editingMark, examTitle: e.target.value })
                }
                placeholder="Exam title"
                className={inputClass}
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="number"
                  required
                  min="0"
                  value={editingMark.obtainedMarks}
                  onChange={(e) =>
                    setEditingMark({
                      ...editingMark,
                      obtainedMarks: e.target.value,
                    })
                  }
                  placeholder="Obtained"
                  className={inputClass}
                />
                <input
                  type="number"
                  required
                  min="1"
                  value={editingMark.maxMarks}
                  onChange={(e) =>
                    setEditingMark({ ...editingMark, maxMarks: e.target.value })
                  }
                  placeholder="Max marks"
                  className={inputClass}
                />
              </div>
              {markEditError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {markEditError}
                </p>
              )}
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingMark(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#1e293b] dark:text-[#f1f5f9] bg-slate-100 dark:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                  className="px-4 py-2 text-xs font-semibold text-white rounded-xl hover:opacity-90 cursor-pointer"
                >
                  Save Mark
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Edit Notice Modal */}
      {editingNotice && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1e293b] border border-[#64748b]/20 rounded-2xl shadow-2xl max-w-md w-full p-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/60 pb-3 mb-4">
              <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9]">
                Edit Notice
              </h3>
              <button
                type="button"
                onClick={() => setEditingNotice(null)}
                className="p-1 text-[#64748b] hover:text-[#1e293b] dark:hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateNotice} className="space-y-3">
              <input
                type="text"
                required
                value={editingNotice.title}
                onChange={(e) =>
                  setEditingNotice({ ...editingNotice, title: e.target.value })
                }
                placeholder="Notice title"
                className={inputClass}
              />
              <select
                value={editingNotice.audience}
                onChange={(e) =>
                  setEditingNotice({ ...editingNotice, audience: e.target.value })
                }
                className={inputClass}
              >
                <option value="All">All</option>
                <option value="Students">Students</option>
              </select>
              <textarea
                rows={4}
                required
                value={editingNotice.body}
                onChange={(e) =>
                  setEditingNotice({ ...editingNotice, body: e.target.value })
                }
                placeholder="Notice message"
                className={inputClass}
              />
              {noticeEditError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {noticeEditError}
                </p>
              )}
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingNotice(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#1e293b] dark:text-[#f1f5f9] bg-slate-100 dark:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                  className="px-4 py-2 text-xs font-semibold text-white rounded-xl hover:opacity-90 cursor-pointer"
                >
                  Save Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

function StatusBadgeForStudent({ status }) {
  return <StatusIndicator status={status} />;
}
