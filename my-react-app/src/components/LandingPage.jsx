import { useState } from 'react';
import {
  ArrowRight,
  Award,
  BarChart3,
  Bell,
  Building2,
  CalendarCheck,
  CheckCircle2,
  GraduationCap,
  Layers,
  Lock,
  Menu,
  Receipt,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { MEDIA_ASSETS } from '../data/mediaAssets';
import BrandLogo from './BrandLogo';
import ImageWithFallback from './ImageWithFallback';
import Reveal from './Reveal';

const HERO_PREVIEW_TABS = {
  school: {
    id: 'school',
    tabLabel: 'School Operations',
    panelTitle: 'School Admin Dashboard',
    sidebarItems: ['Dashboard', 'Students', 'Attendance', 'Fee Ledger', 'Exam Marks', 'Notices'],
    kpis: [
      { label: 'Total Students', value: '1,420', badge: '+6.4%' },
      { label: 'Fee Collection', value: '92%', badge: 'On Track' },
      { label: 'Daily Attendance', value: '96%', badge: 'Today' },
    ],
    chartTitle: 'Fee Flow & Revenue',
    bars: [
      { label: 'Jul', primary: 68, secondary: 82 },
      { label: 'Aug', primary: 76, secondary: 88 },
      { label: 'Sep', primary: 84, secondary: 94 },
      { label: 'Oct', primary: 72, secondary: 90 },
      { label: 'Nov', primary: 89, secondary: 96 },
      { label: 'Dec', primary: 94, secondary: 100 },
    ],
    donutPct: 92,
    donutLabel: 'Cleared',
    rowsTitle: 'Recent Fee Chalans',
    rows: [
      { col1: 'CHL-101 · Grade 10-A', col2: '$220', status: 'Paid' },
      { col1: 'CHL-102 · Grade 9-B', col2: '$195', status: 'Paid' },
      { col1: 'CHL-103 · Grade 8-A', col2: '$180', status: 'Pending' },
    ],
  },
  admin: {
    id: 'admin',
    tabLabel: 'Admin Panel',
    panelTitle: 'Super Admin Network',
    sidebarItems: ['Overview', 'Schools', 'Enrollments', 'Fee Volume', 'Access Control'],
    kpis: [
      { label: 'Partner Schools', value: '38', badge: 'Active' },
      { label: 'Network Students', value: '18,640', badge: '+12%' },
      { label: 'Paid Chalans', value: '14,290', badge: 'Verified' },
    ],
    chartTitle: 'Campus Enrollment Growth',
    bars: [
      { label: 'SCH-01', primary: 82, secondary: 90 },
      { label: 'SCH-02', primary: 64, secondary: 74 },
      { label: 'SCH-03', primary: 91, secondary: 98 },
      { label: 'SCH-04', primary: 58, secondary: 70 },
      { label: 'SCH-05', primary: 77, secondary: 86 },
      { label: 'SCH-06', primary: 88, secondary: 95 },
    ],
    donutPct: 95,
    donutLabel: 'Active Rate',
    rowsTitle: 'Registered Campuses',
    rows: [
      { col1: 'Crescent Academy · SCH-1001', col2: '640 Std', status: 'Active' },
      { col1: 'Oakridge High · SCH-1002', col2: '510 Std', status: 'Active' },
      { col1: 'Summit Scholars · SCH-1003', col2: '425 Std', status: 'Active' },
    ],
  },
  student: {
    id: 'student',
    tabLabel: 'Student Portal',
    panelTitle: 'Student Workspace',
    sidebarItems: ['Dashboard', 'Attendance', 'Exam Marks', 'Fee Chalans', 'Notices'],
    kpis: [
      { label: 'Attendance Rate', value: '97%', badge: 'Present' },
      { label: 'Exam Average', value: '89%', badge: 'Grade A' },
      { label: 'Pending Chalans', value: '0', badge: 'Cleared' },
    ],
    chartTitle: 'Subject Exam Performance',
    bars: [
      { label: 'Math', primary: 92, secondary: 100 },
      { label: 'Phys', primary: 86, secondary: 100 },
      { label: 'Chem', primary: 84, secondary: 100 },
      { label: 'Eng', primary: 90, secondary: 100 },
      { label: 'CS', primary: 95, secondary: 100 },
      { label: 'Bio', primary: 81, secondary: 100 },
    ],
    donutPct: 97,
    donutLabel: 'Attendance',
    rowsTitle: 'Published Exam Grades',
    rows: [
      { col1: 'Computer Science · Mid-Term', col2: '95 / 100', status: 'A+' },
      { col1: 'Mathematics · Mid-Term', col2: '92 / 100', status: 'A+' },
      { col1: 'Physics · Mid-Term', col2: '86 / 100', status: 'A' },
    ],
  },
};

const HERO_FEATURE_CARDS = [
  {
    title: 'Multi-Tenant Security',
    description:
      'Strict campus isolation, encrypted passwords, and school-controlled student credentials.',
    icon: ShieldCheck,
  },
  {
    title: 'Billing & Fee Chalans',
    description:
      'Issue monthly fee vouchers per student, record payments in real time, and track dues.',
    icon: Receipt,
  },
  {
    title: 'Instant Academic Reports',
    description:
      'Live attendance ratios, exam gradebooks, and school notices synced across web and mobile.',
    icon: BarChart3,
  },
];

const CAMPUS_FACILITIES = [
  {
    title: 'Smart Academic Classrooms',
    kicker: 'Attendance & Class Registers',
    description:
      'Mark Present, Absent, or Late across every grade section in seconds with automatic daily summaries.',
    image: MEDIA_ASSETS.classroomHall,
    alt: 'Modern sunlit school classroom with clean oak desks',
  },
  {
    title: 'Science & Practical Labs',
    kicker: 'Term Marks & Gradebooks',
    description:
      'Record subject examination scores and publish grades directly to each student report card.',
    image: MEDIA_ASSETS.scienceLab,
    alt: 'Modern school science laboratory with clean benches and equipment',
  },
  {
    title: 'Computer & Portal Centers',
    kicker: 'Student Self-Service Access',
    description:
      'Students sign in safely using credentials issued by their school to view marks, notices, and fees.',
    image: MEDIA_ASSETS.computerLab,
    alt: 'Modern school computer lab with rows of workstations',
  },
];

const WORKFLOW_STEPS = [
  {
    index: '01.',
    title: 'School Onboarding & Central Control',
    description:
      'Super Admin creates or oversees partner schools with unique school codes, plans, and active/suspended controls.',
  },
  {
    index: '02.',
    title: 'School-Issued Student Credentials',
    description:
      'Students never self-register. Principals create student records and issue an official Student ID, username, and password.',
  },
  {
    index: '03.',
    title: 'Daily Attendance & Fee Chalans',
    description:
      'Track daily class attendance registers, generate monthly fee chalans, and reconcile paid vouchers instantly.',
  },
  {
    index: '04.',
    title: 'Academic Records & Notice Board',
    description:
      'Upload term marks with automatic A+ to F grading and broadcast campus announcements straight to student portals.',
  },
];

const ROLE_PORTALS = [
  {
    role: 'platform',
    kicker: 'Central Network',
    title: 'Super Admin Panel',
    description:
      'Manage every registered campus, inspect live student and fee metrics, create new schools, and toggle account access.',
    highlights: ['Create & edit schools', 'Network enrollment analytics', 'Instant status control'],
    actionLabel: 'Super Admin Sign In',
    mode: 'signin',
    icon: ShieldCheck,
  },
  {
    role: 'school',
    kicker: 'Campus Management',
    title: 'School Admin Panel',
    description:
      'Register your school or sign in to issue student accounts, track attendance, generate fee chalans, and upload marks.',
    highlights: ['Student ID & password issuance', 'Monthly chalan billing & edits', 'Attendance & notices'],
    actionLabel: 'Register or Sign In',
    mode: 'signup',
    icon: Building2,
  },
  {
    role: 'student',
    kicker: 'Student Access',
    title: 'Student Portal',
    description:
      'Log in with your school-issued Student ID or username to review attendance history, report cards, notices, and fee status.',
    highlights: ['Live attendance breakdown', 'Subject exam gradebooks', 'Fee chalan status tracking'],
    actionLabel: 'Student Sign In',
    mode: 'signin',
    icon: GraduationCap,
  },
];

export default function LandingPage({
  currentUser = null,
  onOpenAuth,
  onOpenPortal,
  onSignOut,
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewTab, setPreviewTab] = useState('school');
  const isLoggedIn = Boolean(currentUser);

  const openTargetPortal = (mode = 'signin', role = 'school') => {
    if (isLoggedIn && onOpenPortal) {
      onOpenPortal();
      return;
    }
    onOpenAuth(mode, role);
  };

  const activePreview = HERO_PREVIEW_TABS[previewTab];
  const radius = 26;
  const circumference = 2 * Math.PI * radius;
  const dashLength = (activePreview.donutPct / 100) * circumference;

  return (
    <div className="min-h-screen bg-white text-slate-900 overflow-x-hidden">
      {/* 3-Zone Sticky Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-sm border-b border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          <a href="#top" aria-label="ScholarGrid Home" className="shrink-0">
            <BrandLogo />
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#features"
              className="hover:text-[#0D9488] transition-colors whitespace-nowrap shrink-0"
            >
              Features
            </a>
            <a
              href="#campus"
              className="hover:text-[#0D9488] transition-colors whitespace-nowrap shrink-0"
            >
              Campus
            </a>
            <a
              href="#workflow"
              className="hover:text-[#0D9488] transition-colors whitespace-nowrap shrink-0"
            >
              Workflow
            </a>
            <a
              href="#portals"
              className="hover:text-[#0D9488] transition-colors whitespace-nowrap shrink-0"
            >
              Portals
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            {isLoggedIn ? (
              <>
                <button
                  type="button"
                  onClick={onSignOut}
                  className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 text-sm font-semibold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Log out
                </button>
                <button
                  type="button"
                  onClick={() => openTargetPortal('signin')}
                  className="hidden sm:inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-[#0D9488] rounded-lg hover:bg-[#0F766E] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Open Portal
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signin', 'school')}
                  className="hidden sm:inline-flex items-center justify-center px-3.5 py-2 text-sm font-semibold text-slate-700 border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                >
                  Login
                </button>
                <button
                  type="button"
                  onClick={() => onOpenAuth('signup', 'school')}
                  className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#0D9488] rounded-lg hover:bg-[#0F766E] transition-colors cursor-pointer whitespace-nowrap"
                >
                  Register School
                </button>
              </>
            )}
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-4 space-y-2">
            <a
              href="#features"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700"
            >
              Features
            </a>
            <a
              href="#campus"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700"
            >
              Campus
            </a>
            <a
              href="#workflow"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700"
            >
              Workflow
            </a>
            <a
              href="#portals"
              onClick={() => setMobileMenuOpen(false)}
              className="block py-2 text-sm font-medium text-slate-700"
            >
              Portals
            </a>
            <div className="pt-2 grid grid-cols-2 gap-2">
              {isLoggedIn ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onSignOut();
                    }}
                    className="py-2.5 px-4 text-sm font-semibold text-slate-800 border border-slate-200 rounded-lg cursor-pointer"
                  >
                    Log out
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openTargetPortal('signin');
                    }}
                    className="py-2.5 px-4 text-sm font-semibold text-white bg-[#0D9488] rounded-lg cursor-pointer"
                  >
                    Open Portal
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth('signin', 'school');
                    }}
                    className="py-2.5 px-4 text-sm font-semibold text-slate-800 border border-slate-200 rounded-lg cursor-pointer"
                  >
                    Login
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenAuth('signup', 'school');
                    }}
                    className="py-2.5 px-4 text-sm font-semibold text-white bg-[#0D9488] rounded-lg cursor-pointer"
                  >
                    Register School
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main id="top">
        {/* Concept 01: Split Hero & Live Interactive Portal Preview */}
        <section className="bg-gradient-to-b from-[#F0FDFA] via-[#F4FBF9] to-white border-b border-slate-200/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12 sm:pt-14 sm:pb-16">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
              {/* Hero Left Copy */}
              <div className="lg:col-span-5">
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#0D9488] mb-3">
                  Multi-Campus School ERP
                </p>
                <h1 className="font-display text-3xl sm:text-4xl lg:text-[46px] font-extrabold tracking-tight text-slate-900 leading-[1.1] [text-wrap:balance] mb-4">
                  The All-in-One School Operating System
                </h1>
                <p className="text-base sm:text-lg text-slate-600 leading-relaxed mb-7 max-w-lg">
                  Manage admissions, daily attendance, student portals, fee chalans, and
                  academic reports on one unified real-time platform.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  {isLoggedIn ? (
                    <button
                      type="button"
                      onClick={() => openTargetPortal('signin')}
                      className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0D9488] rounded-lg hover:bg-[#0F766E] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Go to {currentUser.roleLabel || 'Portal'}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onOpenAuth('signup', 'school')}
                        className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0D9488] rounded-lg hover:bg-[#0F766E] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Get Started Free
                        <ArrowRight className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenAuth('signin', 'school')}
                        className="inline-flex items-center px-5 py-3 text-sm font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Portal Login
                      </button>
                    </>
                  )}
                </div>

                <div className="mt-8 pt-6 border-t border-teal-900/10 grid grid-cols-3 gap-4 max-w-md">
                  <div>
                    <p className="font-display text-xl font-bold text-slate-900 tabular-nums">
                      3 Roles
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">Admin, School, Student</p>
                  </div>
                  <div>
                    <p className="font-display text-xl font-bold text-slate-900 tabular-nums">
                      MongoDB
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">Live Cloud Sync</p>
                  </div>
                  <div>
                    <p className="font-display text-xl font-bold text-slate-900 tabular-nums">
                      100%
                    </p>
                    <p className="text-xs text-slate-600 mt-0.5">Web & Mobile Ready</p>
                  </div>
                </div>
              </div>

              {/* Hero Right Interactive Portal Preview Frame (Concept 01) */}
              <div className="lg:col-span-7">
                <div className="bg-white rounded-2xl border border-slate-200/90 shadow-md overflow-hidden">
                  {/* Top Window Chrome */}
                  <div className="px-4 py-2.5 bg-slate-50/90 border-b border-slate-200/80 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                    </div>
                    <span className="font-mono text-[11px] text-slate-500 truncate">
                      {activePreview.panelTitle} · Real-Time Workspace
                    </span>
                    <button
                      type="button"
                      onClick={() => openTargetPortal('signin', previewTab)}
                      className="text-[11px] font-semibold text-[#0D9488] hover:underline cursor-pointer whitespace-nowrap"
                    >
                      Open Portal
                    </button>
                  </div>

                  {/* Interactive Dashboard Body */}
                  <div className="grid grid-cols-1 sm:grid-cols-12">
                    {/* Preview Mini Sidebar */}
                    <div className="hidden sm:flex sm:col-span-3 flex-col justify-between bg-slate-50/60 border-r border-slate-100 p-3.5">
                      <div>
                        <div className="mb-4 px-1">
                          <BrandLogo compact />
                        </div>
                        <ul className="space-y-1">
                          {activePreview.sidebarItems.map((item, idx) => (
                            <li
                              key={item}
                              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-medium truncate ${
                                idx === 0
                                  ? 'bg-[#0D9488] text-white'
                                  : 'text-slate-600'
                              }`}
                            >
                              {item}
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="pt-3 border-t border-slate-200/70">
                        <p className="text-[10px] font-medium text-slate-500 truncate">
                          Synced Session
                        </p>
                      </div>
                    </div>

                    {/* Preview Main Area */}
                    <div className="sm:col-span-9 p-4 sm:p-5 space-y-4">
                      {/* KPI Mini Row */}
                      <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                        {activePreview.kpis.map((kpi) => (
                          <div
                            key={kpi.label}
                            className="p-2.5 sm:p-3 rounded-xl border border-slate-200/80 bg-slate-50/40"
                          >
                            <p className="text-[10px] sm:text-[11px] text-slate-500 truncate">
                              {kpi.label}
                            </p>
                            <div className="mt-1 flex items-baseline justify-between gap-1">
                              <span className="font-display text-base sm:text-xl font-bold text-slate-900 tabular-nums">
                                {kpi.value}
                              </span>
                              <span className="hidden md:inline-block text-[10px] font-semibold text-[#0D9488] bg-teal-50 px-1.5 py-0.5 rounded">
                                {kpi.badge}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>

                      {/* Bar Chart + Donut Chart Row */}
                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
                        {/* Interactive Bar Chart */}
                        <div className="md:col-span-8 p-3.5 rounded-xl border border-slate-200/80 bg-white">
                          <div className="flex items-center justify-between gap-2 mb-3">
                            <span className="text-xs font-bold text-slate-800">
                              {activePreview.chartTitle}
                            </span>
                            <div className="flex items-center gap-2.5 text-[10px] text-slate-500">
                              <span className="inline-flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-[#0D9488]" />
                                Actual
                              </span>
                              <span className="inline-flex items-center gap-1">
                                <span className="w-2 h-2 rounded-full bg-teal-200" />
                                Target
                              </span>
                            </div>
                          </div>

                          <div className="relative h-28 flex items-end gap-2 sm:gap-3 pt-2 border-b border-slate-200/80 pb-1">
                            {activePreview.bars.map((bar) => (
                              <div
                                key={bar.label}
                                className="flex-1 h-full flex flex-col items-center justify-end gap-1"
                              >
                                <div className="w-full flex-1 flex items-end justify-center gap-1">
                                  <div
                                    style={{ height: `${bar.primary}%` }}
                                    className="w-2 sm:w-2.5 bg-[#0D9488] rounded-t transition-all duration-500"
                                  />
                                  <div
                                    style={{ height: `${bar.secondary}%` }}
                                    className="w-2 sm:w-2.5 bg-teal-200 rounded-t transition-all duration-500"
                                  />
                                </div>
                                <span className="text-[9px] font-medium text-slate-500">
                                  {bar.label}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Donut Ring Summary */}
                        <div className="md:col-span-4 p-3.5 rounded-xl border border-slate-200/80 bg-white flex flex-col items-center justify-center">
                          <div className="relative w-16 h-16 flex items-center justify-center">
                            <svg viewBox="0 0 64 64" className="w-full h-full -rotate-90">
                              <circle
                                cx="32"
                                cy="32"
                                r={radius}
                                fill="none"
                                stroke="#E2E8F0"
                                strokeWidth="7"
                              />
                              <circle
                                cx="32"
                                cy="32"
                                r={radius}
                                fill="none"
                                stroke="#0D9488"
                                strokeWidth="7"
                                strokeDasharray={`${dashLength} ${circumference - dashLength}`}
                                strokeLinecap="round"
                                className="transition-all duration-500"
                              />
                            </svg>
                            <span className="absolute font-mono text-xs font-bold text-slate-900 tabular-nums">
                              {activePreview.donutPct}%
                            </span>
                          </div>
                          <p className="text-[11px] font-semibold text-slate-700 mt-1.5">
                            {activePreview.donutLabel}
                          </p>
                          <p className="text-[10px] text-slate-500">Live Metric</p>
                        </div>
                      </div>

                      {/* Ledger Preview Table */}
                      <div className="rounded-xl border border-slate-200/80 bg-white overflow-hidden">
                        <div className="px-3.5 py-2 bg-slate-50/70 border-b border-slate-100 flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-700">
                            {activePreview.rowsTitle}
                          </span>
                          <span className="text-[10px] text-slate-500">MongoDB Sync</span>
                        </div>
                        <div className="divide-y divide-slate-100">
                          {activePreview.rows.map((r) => (
                            <div
                              key={r.col1}
                              className="px-3.5 py-2 flex items-center justify-between gap-2 text-[11px]"
                            >
                              <span className="font-medium text-slate-800 truncate">
                                {r.col1}
                              </span>
                              <div className="flex items-center gap-3 shrink-0">
                                <span className="font-mono font-semibold text-slate-700 tabular-nums">
                                  {r.col2}
                                </span>
                                <span
                                  className={`px-2 py-0.5 rounded text-[10px] font-semibold ${
                                    r.status === 'Pending'
                                      ? 'bg-amber-50 text-amber-700'
                                      : 'bg-teal-50 text-[#0D9488]'
                                  }`}
                                >
                                  {r.status}
                                </span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Interactive Bottom Switcher Tabs (Concept 01) */}
                  <div className="grid grid-cols-3 border-t border-slate-200 bg-slate-50/90">
                    {Object.values(HERO_PREVIEW_TABS).map((tab) => {
                      const active = previewTab === tab.id;
                      return (
                        <button
                          key={tab.id}
                          type="button"
                          onClick={() => setPreviewTab(tab.id)}
                          className={`py-3 px-2 sm:px-4 text-xs sm:text-sm font-semibold border-b-2 transition-colors cursor-pointer whitespace-nowrap ${
                            active
                              ? 'border-[#0D9488] bg-white text-[#0D9488]'
                              : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/60'
                          }`}
                        >
                          {tab.tabLabel}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Concept 01: 3-Column Feature Cards Strip inside Hero Bottom */}
            <div id="features" className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-5">
              {HERO_FEATURE_CARDS.map((card, idx) => {
                const Icon = card.icon;
                return (
                  <Reveal key={card.title} delay={idx * 70}>
                    <div className="h-full bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 shadow-xs flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-100 text-[#0D9488] flex items-center justify-center shrink-0">
                        <Icon className="w-5 h-5" />
                      </div>
                      <div>
                        <h2 className="font-display text-base font-bold text-slate-900 mb-1">
                          {card.title}
                        </h2>
                        <p className="text-sm text-slate-600 leading-relaxed">
                          {card.description}
                        </p>
                      </div>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Campus Environments & Architecture Showcase (Asymmetric Bento + Photos) */}
        <section id="campus" className="py-16 lg:py-20 bg-slate-50 border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="max-w-2xl mb-10">
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#0D9488] mb-2">
                  Built for Real Schools
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 [text-wrap:balance]">
                  Designed around physical campuses, classrooms, and administrative rigor.
                </h2>
              </div>
            </Reveal>

            {/* Top Asymmetric Bento Pair */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mb-6">
              <Reveal className="lg:col-span-7">
                <div className="relative h-full min-h-[260px] sm:min-h-[340px] rounded-2xl overflow-hidden border border-slate-200 bg-white">
                  <ImageWithFallback
                    src={MEDIA_ASSETS.campusExterior}
                    alt="Modern architectural school building exterior and landscaped courtyard"
                    fallbackTitle="ScholarGrid Campus"
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.02]"
                  />
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-slate-950/80 via-slate-950/35 to-transparent p-6 text-white">
                    <p className="text-xs font-semibold text-teal-300 uppercase tracking-wider mb-1">
                      Unified Campus Hub
                    </p>
                    <h3 className="font-display text-xl font-bold">
                      Every grade, guardian contact, and fee ledger in one structured workspace.
                    </h3>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={90} className="lg:col-span-5">
                <div className="h-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="w-11 h-11 rounded-xl bg-teal-50 border border-teal-100 text-[#0D9488] flex items-center justify-center mb-5">
                      <Layers className="w-5 h-5" />
                    </div>
                    <h3 className="font-display text-xl font-bold text-slate-900 mb-3">
                      Synchronized Across Web, Mobile & Desktop
                    </h3>
                    <p className="text-sm text-slate-600 leading-relaxed mb-6">
                      Whether a principal marks attendance from a laptop, an administrator issues
                      chalans on desktop, or a student checks marks on mobile, every screen talks
                      to the same live MongoDB API.
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3 pt-5 border-t border-slate-200">
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                      <p className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                        Zero Self-Signup
                      </p>
                      <p className="text-xs text-slate-600 mt-1">
                        Only schools issue student logins
                      </p>
                    </div>
                    <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-200/80">
                      <p className="font-mono text-lg font-bold text-slate-900 tabular-nums">
                        Real-Time CRUD
                      </p>
                      <p className="text-xs text-slate-600 mt-1">
                        Edit students, fees & marks anytime
                      </p>
                    </div>
                  </div>
                </div>
              </Reveal>
            </div>

            {/* 3 Campus Facility Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {CAMPUS_FACILITIES.map((item, idx) => (
                <Reveal key={item.title} delay={idx * 90}>
                  <article className="bg-white border border-slate-200 rounded-2xl overflow-hidden h-full flex flex-col">
                    <div className="aspect-[16/10] bg-slate-100 overflow-hidden border-b border-slate-200">
                      <ImageWithFallback
                        src={item.image}
                        alt={item.alt}
                        fallbackTitle={item.title}
                        className="w-full h-full object-cover transition-transform duration-500 hover:scale-[1.03]"
                      />
                    </div>
                    <div className="p-6 flex-1 flex flex-col">
                      <p className="text-xs font-semibold text-[#0D9488] mb-1.5">
                        {item.kicker}
                      </p>
                      <h3 className="font-display text-lg font-bold text-slate-900 mb-2">
                        {item.title}
                      </h3>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {item.description}
                      </p>
                    </div>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* Concept 04 Inspired: 01-04 Numbered Workflow + Layered Operational Snapshots */}
        <section id="workflow" className="py-16 lg:py-20 bg-white border-b border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
              {/* Left 01-04 Numbered Breakdown */}
              <div className="lg:col-span-5">
                <Reveal>
                  <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#0D9488] mb-2">
                    How It Works
                  </p>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 mb-8 [text-wrap:balance]">
                    Clear role separation from Super Admin down to every classroom.
                  </h2>
                </Reveal>

                <div className="space-y-6">
                  {WORKFLOW_STEPS.map((step, idx) => (
                    <Reveal key={step.index} delay={idx * 70}>
                      <div className="flex items-start gap-4">
                        <span className="w-9 h-9 rounded-full bg-teal-50 border border-teal-200 text-[#0D9488] font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                          {step.index}
                        </span>
                        <div>
                          <h3 className="font-display text-base font-bold text-slate-900 mb-1">
                            {step.title}
                          </h3>
                          <p className="text-sm text-slate-600 leading-relaxed">
                            {step.description}
                          </p>
                        </div>
                      </div>
                    </Reveal>
                  ))}
                </div>

                <div className="mt-8">
                  <button
                    type="button"
                    onClick={() => openTargetPortal('signup', 'school')}
                    className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#0D9488] rounded-lg hover:bg-[#0F766E] transition-colors cursor-pointer"
                  >
                    {isLoggedIn ? 'Return to Dashboard' : 'Launch Your School Workspace'}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Right Layered Operational Module Cards */}
              <div className="lg:col-span-7">
                <Reveal delay={120}>
                  <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 sm:p-7 space-y-5">
                    {/* Module Card 1: Daily Attendance + Notice Summary */}
                    <div className="bg-white border border-slate-200 rounded-xl p-5">
                      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
                        <div className="flex items-center gap-2.5">
                          <CalendarCheck className="w-5 h-5 text-[#0D9488]" />
                          <h4 className="font-display text-sm font-bold text-slate-900">
                            Daily Attendance & Notice Dispatch
                          </h4>
                        </div>
                        <span className="font-mono text-xs text-slate-500">
                          Grade 10-A · Live Register
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-3 text-center">
                        <div className="p-3 rounded-lg bg-teal-50/70 border border-teal-100">
                          <p className="font-mono text-lg font-bold text-[#0D9488] tabular-nums">
                            96%
                          </p>
                          <p className="text-[11px] text-slate-600 mt-0.5">Present</p>
                        </div>
                        <div className="p-3 rounded-lg bg-amber-50/70 border border-amber-100">
                          <p className="font-mono text-lg font-bold text-amber-700 tabular-nums">
                            3%
                          </p>
                          <p className="text-[11px] text-slate-600 mt-0.5">Late</p>
                        </div>
                        <div className="p-3 rounded-lg bg-slate-100 border border-slate-200">
                          <p className="font-mono text-lg font-bold text-slate-700 tabular-nums">
                            1%
                          </p>
                          <p className="text-[11px] text-slate-600 mt-0.5">Absent</p>
                        </div>
                      </div>
                    </div>

                    {/* Bottom 2-Col Split: Fees & Billing + Digital Report Card */}
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-5">
                      <div className="sm:col-span-7 bg-white border border-slate-200 rounded-xl p-5">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-display text-sm font-bold text-slate-900">
                            Fees & Billing Ledger
                          </h4>
                          <Receipt className="w-4 h-4 text-[#0D9488]" />
                        </div>
                        <div className="space-y-2.5 text-xs">
                          <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                            <span className="text-slate-700 font-medium">Tuition · Dec 2026</span>
                            <span className="font-mono font-semibold text-slate-900 tabular-nums">
                              $220.00
                            </span>
                            <span className="text-[#0D9488] font-semibold">Paid</span>
                          </div>
                          <div className="flex items-center justify-between py-1.5 border-b border-slate-100">
                            <span className="text-slate-700 font-medium">Lab & Library Fee</span>
                            <span className="font-mono font-semibold text-slate-900 tabular-nums">
                              $45.00
                            </span>
                            <span className="text-[#0D9488] font-semibold">Paid</span>
                          </div>
                          <div className="flex items-center justify-between py-1.5">
                            <span className="text-slate-700 font-medium">Exam Registration</span>
                            <span className="font-mono font-semibold text-slate-900 tabular-nums">
                              $60.00
                            </span>
                            <span className="text-amber-600 font-semibold">Pending</span>
                          </div>
                        </div>
                      </div>

                      <div className="sm:col-span-5 bg-white border border-slate-200 rounded-xl p-5">
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-display text-sm font-bold text-slate-900">
                            Digital Report Card
                          </h4>
                          <Award className="w-4 h-4 text-[#0D9488]" />
                        </div>
                        <div className="space-y-3">
                          {[
                            { sub: 'Mathematics', score: 94 },
                            { sub: 'Physics', score: 88 },
                            { sub: 'Computer Sci', score: 96 },
                          ].map((item) => (
                            <div key={item.sub} className="space-y-1">
                              <div className="flex items-center justify-between text-xs">
                                <span className="text-slate-700 font-medium">{item.sub}</span>
                                <span className="font-mono font-bold text-slate-900 tabular-nums">
                                  {item.score}%
                                </span>
                              </div>
                              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                                <div
                                  style={{ width: `${item.score}%` }}
                                  className="h-full bg-[#0D9488] rounded-full"
                                />
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </Reveal>
              </div>
            </div>
          </div>
        </section>

        {/* Dedicated Role Portals */}
        <section id="portals" className="py-16 lg:py-20 bg-slate-50">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="max-w-2xl mb-10">
                <p className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-[#0D9488] mb-2">
                  Role Workspaces
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                  One login screen that automatically routes every user to the right portal.
                </h2>
              </div>
            </Reveal>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {ROLE_PORTALS.map((portal, idx) => {
                const Icon = portal.icon;
                return (
                  <Reveal key={portal.role} delay={idx * 90}>
                    <div className="h-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-7 flex flex-col justify-between">
                      <div>
                        <div className="flex items-center justify-between gap-3 mb-5">
                          <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                            {portal.kicker}
                          </span>
                          <div className="w-9 h-9 rounded-lg bg-teal-50 text-[#0D9488] flex items-center justify-center">
                            <Icon className="w-4 h-4" />
                          </div>
                        </div>
                        <h3 className="font-display text-xl font-bold text-slate-900 mb-2">
                          {portal.title}
                        </h3>
                        <p className="text-sm text-slate-600 leading-relaxed mb-5">
                          {portal.description}
                        </p>
                        <ul className="space-y-2 mb-6">
                          {portal.highlights.map((h) => (
                            <li
                              key={h}
                              className="flex items-center gap-2 text-xs font-medium text-slate-700"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5 text-[#0D9488] shrink-0" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <button
                        type="button"
                        onClick={() => openTargetPortal(portal.mode, portal.role)}
                        className="w-full py-2.5 px-4 text-sm font-semibold text-white bg-[#0D9488] rounded-lg hover:bg-[#0F766E] transition-colors cursor-pointer"
                      >
                        {isLoggedIn ? 'Open My Portal' : portal.actionLabel}
                      </button>
                    </div>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </section>

        {/* Bottom Action Banner */}
        <section className="py-14 bg-white border-t border-slate-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <Reveal>
              <div className="bg-[#F0FDFA] border border-teal-200/80 rounded-2xl p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-8">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0D9488] mb-2">
                    <Lock className="w-4 h-4" />
                    <span>Ready for Live Operations</span>
                  </div>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900 mb-2">
                    Start managing your school with real-time database persistence.
                  </h2>
                  <p className="text-sm sm:text-base text-slate-600 max-w-2xl">
                    Register a school campus in under a minute or sign in with your Super Admin,
                    School Admin, or school-issued Student ID credentials.
                  </p>
                </div>
                <div className="lg:col-span-4 flex flex-wrap lg:justify-end gap-3">
                  {isLoggedIn ? (
                    <button
                      type="button"
                      onClick={() => openTargetPortal('signin')}
                      className="px-5 py-3 text-sm font-semibold text-white bg-[#0D9488] rounded-lg hover:bg-[#0F766E] transition-colors cursor-pointer whitespace-nowrap"
                    >
                      Open My Portal
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onOpenAuth('signup', 'school')}
                        className="px-5 py-3 text-sm font-semibold text-white bg-[#0D9488] rounded-lg hover:bg-[#0F766E] transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Register School
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenAuth('signin', 'student')}
                        className="px-5 py-3 text-sm font-semibold text-slate-800 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors cursor-pointer whitespace-nowrap"
                      >
                        Portal Sign In
                      </button>
                    </>
                  )}
                </div>
              </div>
            </Reveal>
          </div>
        </section>
      </main>

      {/* Structured Multi-Column Footer */}
      <footer className="bg-slate-900 text-slate-300 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-8 pb-10 border-b border-slate-800">
            <div className="lg:col-span-5">
              <BrandLogo inverted />
              <p className="text-sm text-slate-400 mt-3 max-w-sm leading-relaxed">
                Complete School Management ERP connecting Super Admins, School Principals, and
                Students with a unified Node.js REST API and MongoDB Atlas.
              </p>
            </div>
            <div className="lg:col-span-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                Navigation
              </p>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href="#features" className="hover:text-white transition-colors">
                    Features
                  </a>
                </li>
                <li>
                  <a href="#campus" className="hover:text-white transition-colors">
                    Campus Facilities
                  </a>
                </li>
                <li>
                  <a href="#workflow" className="hover:text-white transition-colors">
                    Operational Workflow
                  </a>
                </li>
                <li>
                  <a href="#portals" className="hover:text-white transition-colors">
                    Role Portals
                  </a>
                </li>
              </ul>
            </div>
            <div className="lg:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                Quick Portal Access
              </p>
              <div className="flex flex-wrap gap-2.5">
                {isLoggedIn ? (
                  <button
                    type="button"
                    onClick={() => openTargetPortal('signin')}
                    className="px-4 py-2 text-xs font-semibold text-white bg-[#0D9488] rounded-lg hover:bg-[#0F766E] transition-colors cursor-pointer"
                  >
                    Open My Portal
                  </button>
                ) : (
                  <>
                    <button
                      type="button"
                      onClick={() => onOpenAuth('signin', 'school')}
                      className="px-4 py-2 text-xs font-semibold text-white bg-[#0D9488] rounded-lg hover:bg-[#0F766E] transition-colors cursor-pointer"
                    >
                      Portal Login
                    </button>
                    <button
                      type="button"
                      onClick={() => onOpenAuth('signup', 'school')}
                      className="px-4 py-2 text-xs font-semibold text-slate-200 bg-slate-800 rounded-lg hover:bg-slate-700 transition-colors cursor-pointer"
                    >
                      Register School
                    </button>
                  </>
                )}
              </div>
              <div className="mt-5 flex items-center gap-4 text-xs text-slate-400">
                <span className="inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5 text-[#0D9488]" />
                  Multi-Campus
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Bell className="w-3.5 h-3.5 text-[#0D9488]" />
                  Live Notices
                </span>
              </div>
            </div>
          </div>

          <div className="pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
            <p>ScholarGrid School Management System · Built for Phone, Tablet, Laptop & PC</p>
            <p>REST API · MongoDB Persistence</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
