import { useEffect, useState } from 'react';
import {
  Award,
  Bell,
  Calendar,
  CalendarCheck,
  LayoutDashboard,
  Receipt,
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
  { id: 'attendance', label: 'Attendance', icon: CalendarCheck },
  { id: 'marks', label: 'Exam Marks', icon: Award },
  { id: 'fees', label: 'Fee Chalans', icon: Receipt },
];

export default function StudentPortal({
  user,
  token,
  onGoToWebsite,
  onSignOut,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [data, setData] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    apiRequest('/student/dashboard', { token })
      .then((res) => {
        if (active) setData(res);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token]);

  const student = data?.student;
  const school = data?.school;
  const stats = data?.stats || {
    attendancePct: 100,
    totalMarkedDays: 0,
    avgMarksPct: 0,
    pendingFeeCount: 0,
  };
  const attendance = data?.attendance || [];
  const marks = data?.marks || [];
  const chalans = data?.chalans || [];
  const notices = data?.notices || [];

  const markBars = marks.slice(0, 7).map((m) => ({
    label: m.subject,
    primary: m.obtainedMarks,
    secondary: m.maxMarks,
  }));

  const attendanceSegments = [
    {
      name: 'Present',
      value: attendance.filter((a) => a.status === 'Present').length,
      color: 'var(--erp-accent, #0d9488)',
      opacity: 1,
    },
    {
      name: 'Late',
      value: attendance.filter((a) => a.status === 'Late').length,
      color: 'var(--erp-accent, #0d9488)',
      opacity: 0.5,
    },
    {
      name: 'Absent',
      value: attendance.filter((a) => a.status === 'Absent').length,
      color: '#64748b',
      opacity: 1,
    },
  ];

  return (
    <DashboardShell
      user={user}
      navItems={NAV_ITEMS}
      activeTab={activeTab}
      onTabChange={setActiveTab}
      onGoToWebsite={onGoToWebsite}
      onSignOut={onSignOut}
    >
      {error && (
        <div className="mb-5 px-4 py-3 text-sm font-medium text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/50 border border-red-200 dark:border-red-900 rounded-xl">
          {error}
        </div>
      )}

      {loading ? (
        <div className="bg-white dark:bg-[#1e293b] rounded-[24px] p-8 text-sm text-[#64748b] dark:text-[#94a3b8]">
          Loading student records from MongoDB...
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex items-center gap-2 bg-white dark:bg-[#1e293b] px-4 py-2 rounded-full shadow-xs border border-slate-200/70 dark:border-slate-700/40 text-sm font-medium text-[#1e293b] dark:text-[#f1f5f9]">
                  <Calendar className="w-4 h-4 text-[#64748b] dark:text-[#94a3b8]" />
                  <span>
                    {student?.classRoom || user.classRoom} · ID:{' '}
                    {student?.studentId || user.studentId}
                  </span>
                </div>
                <span className="text-xs font-mono text-[#64748b] dark:text-[#94a3b8]">
                  {school?.name || user.schoolName} ({school?.schoolCode || user.schoolCode})
                </span>
              </div>

              {/* 4 Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                <KpiMetricCard
                  label="Attendance Rate"
                  value={`${stats.attendancePct}%`}
                  detail={`${stats.totalMarkedDays} days recorded`}
                  trendType="positive"
                  icon={CalendarCheck}
                />
                <KpiMetricCard
                  label="Exam Average"
                  value={`${stats.avgMarksPct}%`}
                  detail={`${marks.length} graded exams`}
                  trendType="positive"
                  icon={Award}
                />
                <KpiMetricCard
                  label="Pending Chalans"
                  value={stats.pendingFeeCount}
                  detail={stats.pendingFeeCount === 0 ? 'All cleared' : 'Payment due'}
                  trendType={stats.pendingFeeCount > 0 ? 'negative' : 'positive'}
                  icon={Receipt}
                />
                <KpiMetricCard
                  label="School Notices"
                  value={notices.length}
                  detail="Active announcements"
                  trendType="positive"
                  icon={Bell}
                />
              </div>

              {/* 2:1 Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <BarChartCard
                    title="Subject Exam Scores"
                    primaryLabel="Obtained"
                    secondaryLabel="Max Marks"
                    items={markBars}
                    emptyText="No exam marks uploaded yet."
                  />
                </div>
                <div>
                  <DonutChartCard
                    title="Attendance Split"
                    centerLabel="Overall"
                    centerValue={`${stats.attendancePct}%`}
                    segments={attendanceSegments}
                  />
                </div>
              </div>

              {/* 2:1 Bottom Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white dark:bg-[#1e293b] p-6 rounded-[24px] shadow-xs border border-slate-200/70 dark:border-slate-700/40">
                  <div className="flex items-center justify-between mb-5">
                    <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9]">
                      School Notices
                    </h3>
                  </div>
                  {notices.length === 0 ? (
                    <p className="text-sm text-[#64748b] dark:text-[#94a3b8] py-8 text-center">
                      No school notices right now.
                    </p>
                  ) : (
                    <div className="space-y-3">
                      {notices.map((n) => (
                        <div
                          key={n._id}
                          className="border border-slate-200/70 dark:border-slate-700/60 rounded-2xl p-4 bg-[#f8fafc] dark:bg-[#0f172a]"
                        >
                          <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                            {new Date(n.createdAt).toLocaleDateString()} · {n.authorName}
                          </p>
                          <p className="text-sm font-bold text-[#1e293b] dark:text-[#f1f5f9] mt-0.5">
                            {n.title}
                          </p>
                          <p className="text-xs text-[#64748b] dark:text-[#94a3b8] mt-1">
                            {n.body}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Subject Progress Card */}
                <div className="bg-white dark:bg-[#1e293b] p-6 rounded-[24px] shadow-xs border border-slate-200/70 dark:border-slate-700/40 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9] mb-5">
                      Recent Subject Grades
                    </h3>
                    {marks.length === 0 ? (
                      <p className="text-sm text-[#64748b] dark:text-[#94a3b8]">
                        Your subject grades will appear here once published.
                      </p>
                    ) : (
                      <div className="space-y-4">
                        {marks.slice(0, 3).map((m) => {
                          const pct =
                            m.maxMarks > 0
                              ? Math.round((m.obtainedMarks / m.maxMarks) * 100)
                              : 0;
                          return (
                            <div key={m._id} className="space-y-1.5">
                              <div className="flex items-center justify-between text-sm">
                                <span className="font-semibold text-[#1e293b] dark:text-[#f1f5f9] truncate pr-2">
                                  {m.subject}
                                </span>
                                <span className="font-bold font-mono tabular-nums text-[#1e293b] dark:text-[#f1f5f9] shrink-0">
                                  {m.obtainedMarks}/{m.maxMarks}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span
                                  style={{ color: 'var(--erp-accent, #0d9488)' }}
                                  className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-bold tabular-nums"
                                >
                                  {pct}% ({m.grade})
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
                    onClick={() => setActiveTab('marks')}
                    className="w-full mt-6 py-3 border-2 border-dashed border-[#64748b]/30 rounded-xl text-sm font-medium text-[#64748b] dark:text-[#94a3b8] hover:border-slate-500 hover:text-[#1e293b] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    View All Exam Results
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'attendance' && (
            <div className="bg-white dark:bg-[#1e293b] rounded-[24px] p-6 shadow-xs border border-slate-200/70 dark:border-slate-700/40 overflow-hidden">
              <h2 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9] mb-5">
                My Attendance History
              </h2>
              {attendance.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#64748b] dark:text-[#94a3b8]">
                  No attendance has been marked yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[440px]">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700/60 text-xs uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8]">
                        <th className="pb-3 font-medium">Date</th>
                        <th className="pb-3 font-medium">Class</th>
                        <th className="pb-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                      {attendance.map((entry) => (
                        <tr key={entry._id}>
                          <td className="py-3.5 font-mono text-xs tabular-nums text-[#64748b] dark:text-[#94a3b8]">
                            {entry.date}
                          </td>
                          <td className="py-3.5 text-[#1e293b] dark:text-[#f1f5f9]">
                            {entry.classRoom}
                          </td>
                          <td className="py-3.5">
                            <StatusIndicator status={entry.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'marks' && (
            <div className="bg-white dark:bg-[#1e293b] rounded-[24px] p-6 shadow-xs border border-slate-200/70 dark:border-slate-700/40 overflow-hidden">
              <h2 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9] mb-5">
                Exam Results
              </h2>
              {marks.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#64748b] dark:text-[#94a3b8]">
                  No exam marks have been uploaded yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[480px]">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700/60 text-xs uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8]">
                        <th className="pb-3 font-medium">Subject</th>
                        <th className="pb-3 font-medium">Exam</th>
                        <th className="pb-3 font-medium text-right">Marks</th>
                        <th className="pb-3 font-medium text-right">Grade</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                      {marks.map((m) => (
                        <tr key={m._id}>
                          <td className="py-3.5 font-semibold text-[#1e293b] dark:text-[#f1f5f9]">
                            {m.subject}
                          </td>
                          <td className="py-3.5 text-[#64748b] dark:text-[#94a3b8]">
                            {m.examTitle}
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
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}

          {activeTab === 'fees' && (
            <div className="bg-white dark:bg-[#1e293b] rounded-[24px] p-6 shadow-xs border border-slate-200/70 dark:border-slate-700/40 overflow-hidden">
              <h2 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9] mb-5">
                Fee Chalans
              </h2>
              {chalans.length === 0 ? (
                <div className="py-10 text-center text-sm text-[#64748b] dark:text-[#94a3b8]">
                  No fee chalans issued yet.
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[540px]">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-700/60 text-xs uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8]">
                        <th className="pb-3 font-medium">Chalan No</th>
                        <th className="pb-3 font-medium">Month</th>
                        <th className="pb-3 font-medium">Due Date</th>
                        <th className="pb-3 font-medium text-right">Amount</th>
                        <th className="pb-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                      {chalans.map((c) => (
                        <tr key={c._id}>
                          <td className="py-3.5 font-mono text-xs text-[#64748b] dark:text-[#94a3b8]">
                            {c.chalanNo}
                          </td>
                          <td className="py-3.5 text-[#1e293b] dark:text-[#f1f5f9]">
                            {c.month}
                          </td>
                          <td className="py-3.5 text-[#64748b] dark:text-[#94a3b8] tabular-nums">
                            {c.dueDate}
                          </td>
                          <td className="py-3.5 text-right font-mono font-bold tabular-nums">
                            ${c.total}
                          </td>
                          <td className="py-3.5">
                            <StatusIndicator status={c.status} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          )}
        </>
      )}
    </DashboardShell>
  );
}
