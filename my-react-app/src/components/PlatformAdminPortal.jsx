import { useCallback, useEffect, useState } from 'react';
import {
  Building2,
  Calendar,
  CheckCircle2,
  GraduationCap,
  LayoutDashboard,
  Pencil,
  Plus,
  Receipt,
  Search,
  ShieldAlert,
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
  { id: 'schools', label: 'Schools', icon: Building2 },
];

export default function PlatformAdminPortal({
  user,
  token,
  onGoToWebsite,
  onSignOut,
}) {
  const [activeTab, setActiveTab] = useState('overview');
  const [stats, setStats] = useState({
    totalSchools: 0,
    activeSchools: 0,
    totalStudents: 0,
    paidChalans: 0,
  });
  const [schools, setSchools] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

  const [showCreateModal, setShowCreateModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [createError, setCreateError] = useState('');
  const [newSchool, setNewSchool] = useState({
    name: '',
    city: '',
    principalName: '',
    email: '',
    username: '',
    password: '',
    plan: 'Growth',
  });

  const [editingSchool, setEditingSchool] = useState(null);
  const [updatingSchool, setUpdatingSchool] = useState(false);
  const [editSchoolError, setEditSchoolError] = useState('');

  const loadData = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const data = await apiRequest('/platform/overview', { token });
      setStats(data.stats);
      setSchools(data.schools || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const filteredSchools = schools.filter((s) => {
    const q = search.toLowerCase();
    return (
      (s.name || '').toLowerCase().includes(q) ||
      (s.schoolCode || '').toLowerCase().includes(q) ||
      (s.city || '').toLowerCase().includes(q) ||
      (s.principalName || '').toLowerCase().includes(q) ||
      (s.username || '').toLowerCase().includes(q)
    );
  });

  const suspendedCount = schools.filter((s) => s.status === 'Suspended').length;
  const activeRate =
    schools.length > 0 ? Math.round(((stats?.activeSchools ?? 0) / schools.length) * 100) : 0;

  const enrollmentBars = schools.slice(0, 7).map((s) => ({
    label: s.schoolCode,
    primary: s.studentCount || 0,
  }));

  const planSegments = [
    {
      name: 'Growth Plan',
      value: schools.filter((s) => s.plan === 'Growth').length,
      color: 'var(--erp-accent, #0d9488)',
      opacity: 1,
    },
    {
      name: 'Starter Plan',
      value: schools.filter((s) => s.plan === 'Starter').length,
      color: 'var(--erp-accent, #0d9488)',
      opacity: 0.65,
    },
    {
      name: 'District Plan',
      value: schools.filter((s) => s.plan === 'District').length,
      color: '#64748b',
      opacity: 1,
    },
  ];

  async function handleCreateSchool(e) {
    e.preventDefault();
    setCreateError('');
    setCreating(true);
    try {
      await apiRequest('/platform/schools', {
        method: 'POST',
        token,
        body: newSchool,
      });
      setShowCreateModal(false);
      setNewSchool({
        name: '',
        city: '',
        principalName: '',
        email: '',
        username: '',
        password: '',
        plan: 'Growth',
      });
      await loadData();
      setActiveTab('schools');
    } catch (err) {
      setCreateError(err.message);
    } finally {
      setCreating(false);
    }
  }

  async function handleToggleStatus(school) {
    const nextStatus = school.status === 'Active' ? 'Suspended' : 'Active';
    try {
      await apiRequest(`/platform/schools/${school._id}/status`, {
        method: 'PATCH',
        token,
        body: { status: nextStatus },
      });
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleUpdateSchool(e) {
    e.preventDefault();
    if (!editingSchool) return;
    setEditSchoolError('');
    setUpdatingSchool(true);
    try {
      await apiRequest(`/platform/schools/${editingSchool._id}`, {
        method: 'PATCH',
        token,
        body: {
          name: editingSchool.name,
          city: editingSchool.city,
          principalName: editingSchool.principalName,
          email: editingSchool.email,
          username: editingSchool.username,
          plan: editingSchool.plan,
          status: editingSchool.status,
          password: editingSchool.password || '',
        },
      });
      setEditingSchool(null);
      await loadData();
    } catch (err) {
      setEditSchoolError(err.message);
    } finally {
      setUpdatingSchool(false);
    }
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
        setActiveTab(tab);
      }}
      onGoToWebsite={onGoToWebsite}
      onSignOut={onSignOut}
      searchValue={search}
      onSearchChange={(val) => {
        setSearch(val);
        if (val && activeTab !== 'schools') setActiveTab('schools');
      }}
      searchPlaceholder="Search schools..."
      headerAction={
        <button
          type="button"
          onClick={() => {
            setCreateError('');
            setShowCreateModal(true);
          }}
          style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
          className="inline-flex items-center gap-1.5 px-4 py-2.5 text-xs sm:text-sm font-semibold text-white rounded-xl hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap"
        >
          <Plus className="w-4 h-4" />
          <span className="hidden sm:inline">Create School</span>
          <span className="sm:hidden">New</span>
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
          Loading platform records from database...
        </div>
      ) : (
        <>
          {activeTab === 'overview' && (
            <div className="space-y-6">
              {/* Top Action Row matching .dashboard-header */}
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="inline-flex items-center gap-2 bg-white dark:bg-[#1e293b] px-4 py-2 rounded-full shadow-xs border border-slate-200/70 dark:border-slate-700/40 text-sm font-medium text-[#1e293b] dark:text-[#f1f5f9]">
                  <Calendar className="w-4 h-4 text-[#64748b] dark:text-[#94a3b8]" />
                  <span>Network Overview</span>
                </div>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setActiveTab('schools')}
                    className="px-4 py-2.5 text-sm font-semibold text-[#1e293b] dark:text-[#f1f5f9] border border-slate-300 dark:border-slate-700 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                  >
                    Manage Schools
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCreateError('');
                      setShowCreateModal(true);
                    }}
                    style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold text-white rounded-xl hover:opacity-90 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    Add New School
                  </button>
                </div>
              </div>

              {/* 4 Stat Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-6">
                <KpiMetricCard
                  label="Registered Schools"
                  value={stats.totalSchools}
                  detail={`${stats.activeSchools} active campuses`}
                  trendType="positive"
                  icon={Building2}
                />
                <KpiMetricCard
                  label="Total Students"
                  value={stats.totalStudents}
                  detail="Enrolled across network"
                  trendType="positive"
                  icon={GraduationCap}
                />
                <KpiMetricCard
                  label="Paid Chalans"
                  value={stats.paidChalans}
                  detail="Cleared fee vouchers"
                  trendType="positive"
                  icon={Receipt}
                />
                <KpiMetricCard
                  label="Suspended Schools"
                  value={suspendedCount}
                  detail={suspendedCount === 0 ? 'All accounts active' : 'Paused accounts'}
                  trendType={suspendedCount > 0 ? 'negative' : 'positive'}
                  icon={suspendedCount > 0 ? ShieldAlert : CheckCircle2}
                />
              </div>

              {/* 2:1 Charts Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2">
                  <BarChartCard
                    title="Student Enrollment by School"
                    primaryLabel="Students"
                    items={enrollmentBars}
                    emptyText="No schools registered yet to chart enrollment."
                  />
                </div>
                <div>
                  <DonutChartCard
                    title="Campus Plans"
                    centerLabel="Active Rate"
                    centerValue={`${activeRate}%`}
                    segments={planSegments}
                  />
                </div>
              </div>

              {/* 2:1 Bottom Grid (Recent Schools Table + Network Health Progress) */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 bg-white dark:bg-[#1e293b] p-6 rounded-[24px] shadow-xs border border-slate-200/70 dark:border-slate-700/40">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9]">
                      Recent Schools
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveTab('schools')}
                      className="px-3.5 py-1.5 text-xs font-semibold text-[#1e293b] dark:text-[#f1f5f9] border border-slate-200 dark:border-slate-700 rounded-xl hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
                    >
                      See all
                    </button>
                  </div>

                  {schools.length === 0 ? (
                    <p className="text-sm text-[#64748b] dark:text-[#94a3b8] py-8 text-center">
                      No schools registered yet.
                    </p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse min-w-[560px]">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-700/60 text-xs uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8]">
                            <th className="pb-3 font-medium">Code</th>
                            <th className="pb-3 font-medium">School</th>
                            <th className="pb-3 font-medium">Principal</th>
                            <th className="pb-3 font-medium text-right">Students</th>
                            <th className="pb-3 font-medium text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                          {schools.slice(0, 5).map((s) => (
                            <tr
                              key={s._id}
                              className="hover:bg-[#f8fafc] dark:hover:bg-[#0f172a]/50 transition-colors"
                            >
                              <td className="py-3.5 font-mono text-xs text-[#64748b] dark:text-[#94a3b8]">
                                {s.schoolCode}
                              </td>
                              <td className="py-3.5 font-semibold text-[#1e293b] dark:text-[#f1f5f9]">
                                {s.name}
                                <span className="block text-xs font-normal text-[#64748b] dark:text-[#94a3b8]">
                                  {s.city}
                                </span>
                              </td>
                              <td className="py-3.5 text-[#1e293b] dark:text-[#f1f5f9]">
                                {s.principalName}
                              </td>
                              <td className="py-3.5 text-right font-mono font-bold tabular-nums">
                                {s.studentCount || 0}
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

                {/* Progress Card matching .goals-card */}
                <div className="bg-white dark:bg-[#1e293b] p-6 rounded-[24px] shadow-xs border border-slate-200/70 dark:border-slate-700/40 flex flex-col justify-between">
                  <div>
                    <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9] mb-5">
                      Top Campus Share
                    </h3>
                    {schools.length === 0 ? (
                      <p className="text-sm text-[#64748b] dark:text-[#94a3b8]">
                        Add schools to view student distribution.
                      </p>
                    ) : (
                      <div className="space-y-5">
                        {schools.slice(0, 3).map((s) => {
                          const share =
                            stats.totalStudents > 0
                              ? Math.round(((s.studentCount || 0) / stats.totalStudents) * 100)
                              : 0;
                          return (
                            <div key={s._id} className="space-y-1.5">
                              <div className="flex items-center justify-between text-sm">
                                <span className="font-semibold text-[#1e293b] dark:text-[#f1f5f9] truncate pr-2">
                                  {s.name}
                                </span>
                                <span className="font-bold font-mono tabular-nums text-[#1e293b] dark:text-[#f1f5f9] shrink-0">
                                  {s.studentCount || 0}
                                </span>
                              </div>
                              <div className="flex items-center justify-between">
                                <span
                                  style={{ color: 'var(--erp-accent, #0d9488)' }}
                                  className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-xs font-bold tabular-nums"
                                >
                                  {share}%
                                </span>
                              </div>
                              <div className="h-2 w-full bg-[#f8fafc] dark:bg-[#0f172a] rounded-full overflow-hidden">
                                <div
                                  style={{
                                    width: `${share}%`,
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
                    onClick={() => {
                      setCreateError('');
                      setShowCreateModal(true);
                    }}
                    className="w-full mt-6 py-3 border-2 border-dashed border-[#64748b]/30 rounded-xl text-sm font-medium text-[#64748b] dark:text-[#94a3b8] hover:border-slate-500 hover:text-[#1e293b] dark:hover:text-white transition-colors cursor-pointer flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Add New School
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'schools' && (
            <div className="space-y-4">
              <div className="bg-white dark:bg-[#1e293b] rounded-[24px] p-4 shadow-xs border border-slate-200/70 dark:border-slate-700/40">
                <div className="relative max-w-md">
                  <Search className="w-4 h-4 text-[#64748b] absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search school name, code, city, or username..."
                    className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#f8fafc] dark:bg-[#0f172a] border border-slate-200 dark:border-slate-700 text-[#1e293b] dark:text-[#f1f5f9] rounded-full focus:outline-none"
                  />
                </div>
              </div>

              <div className="bg-white dark:bg-[#1e293b] rounded-[24px] p-6 shadow-xs border border-slate-200/70 dark:border-slate-700/40 overflow-hidden">
                {filteredSchools.length === 0 ? (
                  <div className="py-10 text-center text-sm text-[#64748b] dark:text-[#94a3b8]">
                    No schools found.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[760px]">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700/60 text-xs uppercase tracking-wider text-[#64748b] dark:text-[#94a3b8]">
                          <th className="pb-3 font-medium">Code</th>
                          <th className="pb-3 font-medium">School & City</th>
                          <th className="pb-3 font-medium">Principal & Email</th>
                          <th className="pb-3 font-medium">Username</th>
                          <th className="pb-3 font-medium">Plan</th>
                          <th className="pb-3 font-medium text-right">Students</th>
                          <th className="pb-3 font-medium">Status</th>
                          <th className="pb-3 font-medium text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-sm">
                        {filteredSchools.map((s) => (
                          <tr
                            key={s._id}
                            className="hover:bg-[#f8fafc] dark:hover:bg-[#0f172a]/50 transition-colors"
                          >
                            <td className="py-3.5 font-mono text-xs text-[#64748b] dark:text-[#94a3b8]">
                              {s.schoolCode}
                            </td>
                            <td className="py-3.5">
                              <p className="font-semibold text-[#1e293b] dark:text-[#f1f5f9]">
                                {s.name}
                              </p>
                              <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                                {s.city}
                              </p>
                            </td>
                            <td className="py-3.5">
                              <p className="text-[#1e293b] dark:text-[#f1f5f9]">
                                {s.principalName}
                              </p>
                              <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                                {s.email}
                              </p>
                            </td>
                            <td className="py-3.5 font-mono text-xs text-[#1e293b] dark:text-[#f1f5f9]">
                              {s.username}
                            </td>
                            <td className="py-3.5 text-[#64748b] dark:text-[#94a3b8]">
                              {s.plan}
                            </td>
                            <td className="py-3.5 text-right font-mono font-bold tabular-nums">
                              {s.studentCount || 0}
                            </td>
                            <td className="py-3.5">
                              <StatusIndicator status={s.status} />
                            </td>
                            <td className="py-3.5 text-right">
                              <div className="inline-flex items-center justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditSchoolError('');
                                    setEditingSchool({
                                      _id: s._id,
                                      name: s.name || '',
                                      city: s.city || '',
                                      principalName: s.principalName || '',
                                      email: s.email || '',
                                      username: s.username || '',
                                      plan: s.plan || 'Growth',
                                      status: s.status || 'Active',
                                      password: '',
                                    });
                                  }}
                                  className="p-2 text-[#64748b] hover:text-[#1e293b] dark:hover:text-white bg-[#f8fafc] dark:bg-[#0f172a] border border-slate-200 dark:border-slate-700 rounded-lg cursor-pointer"
                                  aria-label={`Edit ${s.name}`}
                                  title="Edit school"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleToggleStatus(s)}
                                  className="px-3 py-1.5 text-xs font-semibold text-[#1e293b] dark:text-[#f1f5f9] bg-[#f8fafc] dark:bg-[#0f172a] border border-slate-200 dark:border-slate-700 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer whitespace-nowrap"
                                >
                                  {s.status === 'Active' ? 'Suspend' : 'Activate'}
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
        </>
      )}

      {showCreateModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1e293b] border border-[#64748b]/20 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/60 pb-3 mb-4">
              <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9]">
                Create School & Admin Account
              </h3>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="p-1 text-[#64748b] hover:text-[#1e293b] dark:hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleCreateSchool} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newSchool.name}
                  onChange={(e) => setNewSchool({ ...newSchool, name: e.target.value })}
                  placeholder="School name"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={newSchool.city}
                  onChange={(e) => setNewSchool({ ...newSchool, city: e.target.value })}
                  placeholder="City"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newSchool.principalName}
                  onChange={(e) =>
                    setNewSchool({ ...newSchool, principalName: e.target.value })
                  }
                  placeholder="Principal name"
                  className={inputClass}
                />
                <input
                  type="email"
                  required
                  value={newSchool.email}
                  onChange={(e) => setNewSchool({ ...newSchool, email: e.target.value })}
                  placeholder="School email"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={newSchool.username}
                  onChange={(e) =>
                    setNewSchool({ ...newSchool, username: e.target.value })
                  }
                  placeholder="Login username"
                  className={inputClass}
                />
                <input
                  type="password"
                  required
                  value={newSchool.password}
                  onChange={(e) =>
                    setNewSchool({ ...newSchool, password: e.target.value })
                  }
                  placeholder="Password (min 6 chars)"
                  className={inputClass}
                />
              </div>
              <select
                value={newSchool.plan}
                onChange={(e) => setNewSchool({ ...newSchool, plan: e.target.value })}
                className={inputClass}
              >
                <option value="Starter">Starter Plan</option>
                <option value="Growth">Growth Plan</option>
                <option value="District">District Plan</option>
              </select>

              {createError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {createError}
                </p>
              )}

              <div className="pt-2 flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-4 py-2 text-xs font-semibold text-[#1e293b] dark:text-[#f1f5f9] bg-slate-100 dark:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                  className="px-4 py-2 text-xs font-semibold text-white rounded-xl hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {creating ? 'Creating...' : 'Create School'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {editingSchool && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-[#1e293b] border border-[#64748b]/20 rounded-2xl shadow-2xl max-w-lg w-full max-h-[90vh] overflow-y-auto p-6">
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700/60 pb-3 mb-4">
              <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9]">
                Edit School Details
              </h3>
              <button
                type="button"
                onClick={() => setEditingSchool(null)}
                className="p-1 text-[#64748b] hover:text-[#1e293b] dark:hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <form onSubmit={handleUpdateSchool} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={editingSchool.name}
                  onChange={(e) =>
                    setEditingSchool({ ...editingSchool, name: e.target.value })
                  }
                  placeholder="School name"
                  className={inputClass}
                />
                <input
                  type="text"
                  value={editingSchool.city}
                  onChange={(e) =>
                    setEditingSchool({ ...editingSchool, city: e.target.value })
                  }
                  placeholder="City"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={editingSchool.principalName}
                  onChange={(e) =>
                    setEditingSchool({
                      ...editingSchool,
                      principalName: e.target.value,
                    })
                  }
                  placeholder="Principal name"
                  className={inputClass}
                />
                <input
                  type="email"
                  required
                  value={editingSchool.email}
                  onChange={(e) =>
                    setEditingSchool({ ...editingSchool, email: e.target.value })
                  }
                  placeholder="School email"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  required
                  value={editingSchool.username}
                  onChange={(e) =>
                    setEditingSchool({ ...editingSchool, username: e.target.value })
                  }
                  placeholder="Login username"
                  className={inputClass}
                />
                <input
                  type="password"
                  value={editingSchool.password}
                  onChange={(e) =>
                    setEditingSchool({ ...editingSchool, password: e.target.value })
                  }
                  placeholder="New password (optional)"
                  className={inputClass}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <select
                  value={editingSchool.plan}
                  onChange={(e) =>
                    setEditingSchool({ ...editingSchool, plan: e.target.value })
                  }
                  className={inputClass}
                >
                  <option value="Starter">Starter Plan</option>
                  <option value="Growth">Growth Plan</option>
                  <option value="District">District Plan</option>
                </select>
                <select
                  value={editingSchool.status}
                  onChange={(e) =>
                    setEditingSchool({ ...editingSchool, status: e.target.value })
                  }
                  className={inputClass}
                >
                  <option value="Active">Active</option>
                  <option value="Trial">Trial</option>
                  <option value="Suspended">Suspended</option>
                </select>
              </div>

              {editSchoolError && (
                <p className="text-xs font-medium text-red-600 dark:text-red-400">
                  {editSchoolError}
                </p>
              )}

              <div className="pt-2 flex flex-wrap justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setEditingSchool(null)}
                  className="px-4 py-2 text-xs font-semibold text-[#1e293b] dark:text-[#f1f5f9] bg-slate-100 dark:bg-slate-800 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingSchool}
                  style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                  className="px-4 py-2 text-xs font-semibold text-white rounded-xl hover:opacity-90 disabled:opacity-60 cursor-pointer"
                >
                  {updatingSchool ? 'Saving...' : 'Save Changes'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </DashboardShell>
  );
}
