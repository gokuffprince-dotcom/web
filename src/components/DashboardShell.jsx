import { useEffect, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Check,
  CheckCircle2,
  Clock,
  Globe,
  LogOut,
  Menu,
  Moon,
  Palette,
  Search,
  Sun,
  X,
} from 'lucide-react';
import BrandLogo from './BrandLogo';

const THEME_ACCENTS = [
  { name: 'Emerald', hex: '#0d9488' },
  { name: 'Blue', hex: '#3b82f6' },
  { name: 'Purple', hex: '#8b5cf6' },
  { name: 'Orange', hex: '#f97316' },
  { name: 'Pink', hex: '#ec4899' },
  { name: 'Red', hex: '#ef4444' },
];

export function StatusIndicator({ status }) {
  const normalized = (status || '').toLowerCase();

  if (
    normalized === 'active' ||
    normalized === 'paid' ||
    normalized === 'present'
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400 whitespace-nowrap">
        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
        <span>{status}</span>
      </span>
    );
  }

  if (
    normalized === 'overdue' ||
    normalized === 'suspended' ||
    normalized === 'absent' ||
    normalized === 'inactive'
  ) {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-600 dark:text-red-400 whitespace-nowrap">
        <AlertCircle className="w-3.5 h-3.5 shrink-0" />
        <span>{status}</span>
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-amber-600 dark:text-amber-400 whitespace-nowrap">
      <Clock className="w-3.5 h-3.5 shrink-0" />
      <span>{status}</span>
    </span>
  );
}

/* Matches .stat-card from user's admin style.css */
export function KpiMetricCard({
  label,
  value,
  detail,
  trendType = 'neutral',
  icon: Icon = ArrowUpRight,
}) {
  const badgeClasses =
    trendType === 'positive'
      ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400'
      : trendType === 'negative'
      ? 'bg-red-500/10 text-red-600 dark:text-red-400'
      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300';

  return (
    <div className="bg-white dark:bg-[#1e293b] p-6 rounded-[24px] shadow-xs border border-slate-200/70 dark:border-slate-700/40 flex flex-col justify-between h-40 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <span className="font-semibold text-[#1e293b] dark:text-[#f1f5f9] text-sm sm:text-base truncate">
          {label}
        </span>
        <span className="p-2 rounded-full border border-slate-200 dark:border-slate-700 text-[#64748b] dark:text-[#94a3b8] shrink-0">
          <Icon className="w-4 h-4" />
        </span>
      </div>

      <div>
        <div className="font-display text-2xl sm:text-3xl font-bold text-[#1e293b] dark:text-[#f1f5f9] tabular-nums mb-1.5">
          {value}
        </div>
        {detail && (
          <div className="flex items-center gap-2 min-w-0">
            <span
              className={`px-2 py-0.5 rounded-full text-[11px] font-bold shrink-0 ${badgeClasses}`}
            >
              Live
            </span>
            <span className="text-xs text-[#64748b] dark:text-[#94a3b8] truncate">
              {detail}
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

/* Concept 01 style Bar Chart with horizontal gridlines, scale ticks, & hover tooltips */
export function BarChartCard({
  title,
  subtitle,
  primaryLabel,
  secondaryLabel,
  items = [],
  emptyText = 'No records available yet.',
  valuePrefix = '',
  headerRight,
}) {
  const maxVal = Math.max(
    1,
    ...items.flatMap((d) => [Number(d.primary || 0), Number(d.secondary || 0)])
  );

  const midTick = Math.round(maxVal / 2);

  return (
    <div className="h-full bg-white dark:bg-[#1e293b] p-6 rounded-[24px] shadow-xs border border-slate-200/80 dark:border-slate-700/50 flex flex-col justify-between">
      <div className="flex flex-wrap items-start justify-between gap-3 mb-5">
        <div>
          <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9]">
            {title}
          </h3>
          {subtitle && (
            <p className="text-xs text-[#64748b] dark:text-[#94a3b8] mt-0.5">
              {subtitle}
            </p>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#64748b] dark:text-[#94a3b8]">
          {headerRight}
          {primaryLabel && (
            <div className="flex items-center gap-2">
              <span
                style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                className="w-2.5 h-2.5 rounded-full shrink-0"
              />
              <span>{primaryLabel}</span>
            </div>
          )}
          {secondaryLabel && (
            <div className="flex items-center gap-2">
              <span
                style={{
                  backgroundColor: 'var(--erp-accent, #0d9488)',
                  opacity: 0.35,
                }}
                className="w-2.5 h-2.5 rounded-full shrink-0"
              />
              <span>{secondaryLabel}</span>
            </div>
          )}
        </div>
      </div>

      {items.length === 0 ? (
        <div className="h-56 flex items-center justify-center text-sm text-[#64748b] dark:text-[#94a3b8] border border-dashed border-slate-200 dark:border-slate-700/60 rounded-2xl">
          {emptyText}
        </div>
      ) : (
        <div className="flex gap-3 items-stretch">
          {/* Y-Axis Ticks */}
          <div className="hidden sm:flex flex-col justify-between text-[10px] font-mono text-[#64748b] dark:text-[#94a3b8] pb-7 pt-2 text-right min-w-[38px] tabular-nums select-none">
            <span>
              {valuePrefix}
              {maxVal.toLocaleString()}
            </span>
            <span>
              {valuePrefix}
              {midTick.toLocaleString()}
            </span>
            <span>{valuePrefix}0</span>
          </div>

          {/* Chart Plot Area with Horizontal Gridlines */}
          <div className="relative flex-1 min-w-0">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-0 top-2 bottom-7 flex flex-col justify-between"
            >
              <div className="border-t border-dashed border-slate-200/80 dark:border-slate-700/50" />
              <div className="border-t border-dashed border-slate-200/80 dark:border-slate-700/50" />
              <div className="border-t border-dashed border-slate-200/80 dark:border-slate-700/50" />
              <div className="border-t border-slate-200 dark:border-slate-700/70" />
            </div>

            <div className="relative h-56 flex items-end gap-2.5 sm:gap-4 pt-2 pb-1 overflow-x-auto">
              {items.map((item) => {
                const pVal = Number(item.primary || 0);
                const sVal =
                  item.secondary !== undefined ? Number(item.secondary || 0) : null;
                const pHeight = pVal > 0 ? Math.max(8, Math.round((pVal / maxVal) * 100)) : 4;
                const sHeight =
                  sVal !== null
                    ? sVal > 0
                      ? Math.max(8, Math.round((sVal / maxVal) * 100))
                      : 4
                    : null;

                return (
                  <div
                    key={item.label}
                    className="group relative flex-1 min-w-[44px] h-full flex flex-col items-center justify-end gap-2"
                  >
                    <div className="opacity-0 group-hover:opacity-100 pointer-events-none transition-opacity absolute -top-1 left-1/2 -translate-x-1/2 z-10 px-2 py-0.5 rounded-md bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-[10px] font-mono font-semibold whitespace-nowrap shadow-xs tabular-nums">
                      {valuePrefix}
                      {pVal.toLocaleString()}
                      {sVal !== null ? ` / ${valuePrefix}${sVal.toLocaleString()}` : ''}
                    </div>
                    <div className="w-full flex-1 flex items-end justify-center gap-1.5 pt-4">
                      <div
                        title={`${primaryLabel || 'Value'}: ${valuePrefix}${pVal.toLocaleString()}`}
                        style={{
                          height: `${pHeight}%`,
                          backgroundColor: 'var(--erp-accent, #0d9488)',
                        }}
                        className="w-3 sm:w-4 rounded-t-md transition-all duration-300 group-hover:brightness-110"
                      />
                      {sHeight !== null && (
                        <div
                          title={`${secondaryLabel || 'Target'}: ${valuePrefix}${sVal.toLocaleString()}`}
                          style={{
                            height: `${sHeight}%`,
                            backgroundColor: 'var(--erp-accent, #0d9488)',
                            opacity: 0.35,
                          }}
                          className="w-3 sm:w-4 rounded-t-md transition-all duration-300 group-hover:opacity-55"
                        />
                      )}
                    </div>
                    <span className="text-[11px] font-medium text-[#64748b] dark:text-[#94a3b8] truncate max-w-[74px] text-center">
                      {item.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* Concept 01 style Donut Summary Card */
export function DonutChartCard({
  title,
  centerLabel,
  centerValue,
  segments = [],
}) {
  const total = segments.reduce((acc, seg) => acc + Number(seg.value || 0), 0);
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  let runningOffset = 0;

  return (
    <div className="h-full bg-white dark:bg-[#1e293b] p-6 rounded-[24px] shadow-xs border border-slate-200/80 dark:border-slate-700/50 flex flex-col justify-between">
      <div className="flex items-center justify-between mb-4">
        <h3 className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9]">
          {title}
        </h3>
        <span className="p-2 rounded-full border border-slate-200 dark:border-slate-700 text-[#64748b] dark:text-[#94a3b8]">
          <ArrowUpRight className="w-4 h-4" />
        </span>
      </div>

      <div className="flex flex-col items-center justify-center my-2">
        <div className="relative w-36 h-36 flex items-center justify-center">
          <svg viewBox="0 0 140 140" className="w-full h-full -rotate-90">
            <circle
              cx="70"
              cy="70"
              r={radius}
              fill="none"
              strokeWidth="16"
              className="stroke-slate-100 dark:stroke-slate-800"
            />
            {total > 0 &&
              segments.map((seg) => {
                const val = Number(seg.value || 0);
                if (val <= 0) return null;
                const segLength = (val / total) * circumference;
                const dashOffset = -runningOffset;
                runningOffset += segLength;
                return (
                  <circle
                    key={seg.name}
                    cx="70"
                    cy="70"
                    r={radius}
                    fill="none"
                    stroke={seg.color}
                    strokeOpacity={seg.opacity ?? 1}
                    strokeWidth="16"
                    strokeDasharray={`${segLength} ${circumference - segLength}`}
                    strokeDashoffset={dashOffset}
                    className="transition-all duration-500"
                  />
                );
              })}
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
            <span className="text-[11px] text-[#64748b] dark:text-[#94a3b8]">
              {centerLabel}
            </span>
            <span className="font-display text-lg font-bold text-[#1e293b] dark:text-[#f1f5f9] tabular-nums">
              {centerValue}
            </span>
          </div>
        </div>
      </div>

      <div className="mt-4 space-y-2.5">
        {segments.map((seg) => {
          const pct = total > 0 ? Math.round((Number(seg.value || 0) / total) * 100) : 0;
          return (
            <div
              key={seg.name}
              className="flex items-center justify-between text-xs sm:text-sm"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span
                  style={{ backgroundColor: seg.color, opacity: seg.opacity ?? 1 }}
                  className="w-2.5 h-2.5 rounded-full shrink-0"
                />
                <span className="font-medium text-[#1e293b] dark:text-[#f1f5f9] truncate">
                  {seg.name}
                </span>
              </div>
              <span className="font-mono text-xs text-[#64748b] dark:text-[#94a3b8] tabular-nums shrink-0">
                {seg.value} ({pct}%)
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function DashboardShell({
  user,
  navItems,
  activeTab,
  onTabChange,
  onGoToWebsite,
  onSignOut,
  searchValue,
  onSearchChange,
  searchPlaceholder = 'Search...',
  headerAction,
  children,
}) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('scholargrid_dark_mode') === 'true';
    } catch {
      return false;
    }
  });
  const [showThemeModal, setShowThemeModal] = useState(false);
  const [accentHex, setAccentHex] = useState(() => {
    try {
      return localStorage.getItem('scholargrid_accent') || THEME_ACCENTS[0].hex;
    } catch {
      return THEME_ACCENTS[0].hex;
    }
  });

  useEffect(() => {
    document.documentElement.style.setProperty('--erp-accent', accentHex);
  }, [accentHex]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    try {
      localStorage.setItem('scholargrid_dark_mode', String(darkMode));
    } catch {
      // Ignore
    }
    return () => {
      document.documentElement.classList.remove('dark');
    };
  }, [darkMode]);

  function applyAccent(color) {
    setAccentHex(color.hex);
    document.documentElement.style.setProperty('--erp-accent', color.hex);
    try {
      localStorage.setItem('scholargrid_accent', color.hex);
    } catch {
      // Ignore
    }
  }

  const activeNav = navItems.find((item) => item.id === activeTab) || navItems[0];
  const subtitle =
    user.role === 'platform'
      ? `Central Network · @${user.username}`
      : user.role === 'school'
      ? `${user.schoolName} · ${user.schoolCode}`
      : `${user.schoolName} · ${user.studentId}`;

  const initials = (user.name || 'SG')
    .split(' ')
    .map((p) => p[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const SidebarContent = ({ isMobile = false }) => {
    const collapsed = !isMobile && sidebarCollapsed;
    return (
      <div className="flex flex-col h-full bg-white dark:bg-[#1e293b] shadow-lg transition-colors">
        {/* Logo Area */}
        <div
          className={`h-16 sm:h-20 px-6 flex items-center ${
            collapsed ? 'justify-center px-0' : 'justify-between'
          } gap-3 shrink-0`}
        >
          <BrandLogo compact={collapsed} />
          {isMobile && (
            <button
              type="button"
              onClick={() => setDrawerOpen(false)}
              className="p-1.5 rounded-lg text-[#64748b] hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto px-4 py-2 flex flex-col gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = item.id === activeTab;
            return (
              <button
                key={item.id}
                type="button"
                title={collapsed ? item.label : undefined}
                onClick={() => {
                  onTabChange(item.id);
                  setDrawerOpen(false);
                }}
                style={
                  active
                    ? { backgroundColor: 'var(--erp-accent, #0d9488)', color: '#ffffff' }
                    : undefined
                }
                className={`w-full flex items-center ${
                  collapsed ? 'justify-center px-0' : 'gap-3 px-4'
                } py-2.5 text-sm font-medium rounded-xl transition-colors cursor-pointer text-left ${
                  active
                    ? 'text-white'
                    : 'text-[#64748b] dark:text-[#94a3b8] hover:bg-[#f8fafc] dark:hover:bg-[#0f172a] hover:text-[#1e293b] dark:hover:text-[#f1f5f9]'
                }`}
              >
                <Icon className="w-[20px] h-[20px] shrink-0" />
                {!collapsed && <span className="truncate">{item.label}</span>}
              </button>
            );
          })}

          <div className="h-px bg-[#64748b]/20 my-2.5 mx-2" />

          <button
            type="button"
            title={collapsed ? 'Customize Theme' : undefined}
            onClick={() => {
              setShowThemeModal(true);
              setDrawerOpen(false);
            }}
            className={`w-full flex items-center ${
              collapsed ? 'justify-center px-0' : 'gap-3 px-4'
            } py-2.5 text-sm font-medium rounded-xl text-[#64748b] dark:text-[#94a3b8] hover:bg-[#f8fafc] dark:hover:bg-[#0f172a] hover:text-[#1e293b] dark:hover:text-[#f1f5f9] transition-colors cursor-pointer`}
          >
            <Palette className="w-[20px] h-[20px] shrink-0" />
            {!collapsed && <span className="truncate">Customize Theme</span>}
          </button>

          <button
            type="button"
            title={collapsed ? (darkMode ? 'Light Mode' : 'Dark Mode') : undefined}
            onClick={() => setDarkMode((prev) => !prev)}
            className={`w-full flex items-center ${
              collapsed ? 'justify-center px-0' : 'gap-3 px-4'
            } py-2.5 text-sm font-medium rounded-xl text-[#64748b] dark:text-[#94a3b8] hover:bg-[#f8fafc] dark:hover:bg-[#0f172a] hover:text-[#1e293b] dark:hover:text-[#f1f5f9] transition-colors cursor-pointer`}
          >
            {darkMode ? (
              <Sun className="w-[20px] h-[20px] shrink-0" />
            ) : (
              <Moon className="w-[20px] h-[20px] shrink-0" />
            )}
            {!collapsed && (
              <span className="truncate">{darkMode ? 'Light Mode' : 'Dark Mode'}</span>
            )}
          </button>
        </nav>

        {/* Sidebar Footer */}
        <div className="px-4 pb-4 pt-1 space-y-1 shrink-0">
          <button
            type="button"
            title={collapsed ? 'Website' : undefined}
            onClick={onGoToWebsite}
            className={`w-full flex items-center ${
              collapsed ? 'justify-center px-0' : 'gap-3 px-4'
            } py-2.5 text-sm font-medium rounded-xl text-[#64748b] dark:text-[#94a3b8] hover:bg-[#f8fafc] dark:hover:bg-[#0f172a] hover:text-[#1e293b] dark:hover:text-[#f1f5f9] transition-colors cursor-pointer`}
          >
            <Globe className="w-[20px] h-[20px] shrink-0" />
            {!collapsed && <span>Website</span>}
          </button>
          <button
            type="button"
            title={collapsed ? 'Log out' : undefined}
            onClick={onSignOut}
            className={`w-full flex items-center ${
              collapsed ? 'justify-center px-0' : 'gap-3 px-4'
            } py-2.5 text-sm font-medium rounded-xl text-[#64748b] dark:text-[#94a3b8] hover:text-red-500 hover:bg-red-500/10 transition-colors cursor-pointer`}
          >
            <LogOut className="w-[20px] h-[20px] shrink-0" />
            {!collapsed && <span>Log out</span>}
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] dark:bg-[#0f172a] text-[#1e293b] dark:text-[#f1f5f9] flex transition-colors">
      {/* Desktop Sidebar (256px / 88px collapsed) */}
      <aside
        className={`hidden md:block shrink-0 sticky top-0 h-screen z-30 transition-[width] duration-300 ${
          sidebarCollapsed ? 'w-[88px]' : 'w-64'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {drawerOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-slate-950/50"
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative z-10 w-64 max-w-[85vw] h-full">
            <SidebarContent isMobile />
          </div>
        </div>
      )}

      {/* Main Content Wrapper */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navbar (h-20 = 80px matching reference) */}
        <header className="sticky top-0 z-20 h-20 bg-white dark:bg-[#1e293b] shadow-xs px-4 sm:px-6 flex items-center justify-between gap-4 transition-colors">
          <div className="flex items-center gap-4 min-w-0">
            <button
              type="button"
              onClick={() => {
                if (window.innerWidth < 768) {
                  setDrawerOpen(true);
                } else {
                  setSidebarCollapsed((prev) => !prev);
                }
              }}
              className="p-2 rounded-lg text-[#64748b] dark:text-[#94a3b8] hover:bg-[#f8fafc] dark:hover:bg-[#0f172a] cursor-pointer shrink-0"
              aria-label="Toggle sidebar"
            >
              <Menu className="w-6 h-6" />
            </button>

            <div className="min-w-0">
              <h1 className="font-display text-base sm:text-xl lg:text-2xl font-bold text-[#1e293b] dark:text-[#f1f5f9] truncate">
                Welcome back, {user.name}!
              </h1>
              <p className="text-xs sm:text-sm text-[#64748b] dark:text-[#94a3b8] truncate hidden sm:block">
                {subtitle} · {activeNav?.label}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3 sm:gap-5 shrink-0">
            {onSearchChange && (
              <div className="hidden lg:flex items-center bg-[#f8fafc] dark:bg-[#0f172a] px-4 py-2.5 rounded-full gap-2">
                <Search className="w-4 h-4 text-[#64748b] dark:text-[#94a3b8] shrink-0" />
                <input
                  type="text"
                  value={searchValue || ''}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={searchPlaceholder}
                  className="bg-transparent border-none outline-none text-sm text-[#1e293b] dark:text-[#f1f5f9] placeholder:text-[#64748b] dark:placeholder:text-[#94a3b8] w-44"
                />
              </div>
            )}

            {headerAction}

            <div className="flex items-center gap-3 pl-3 border-l border-[#64748b]/20">
              <div
                style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                className="w-10 h-10 rounded-full border-2 border-white dark:border-slate-700 shadow-xs text-white text-xs font-bold flex items-center justify-center shrink-0"
              >
                {initials}
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-semibold text-[#1e293b] dark:text-[#f1f5f9] leading-tight">
                  {user.name}
                </p>
                <p className="text-xs text-[#64748b] dark:text-[#94a3b8]">
                  @{user.username}
                </p>
              </div>
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>

      {/* Theme Customizer Modal (matching user's admin.html modal) */}
      {showThemeModal && (
        <div
          className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={(e) => {
            if (e.target === e.currentTarget) setShowThemeModal(false);
          }}
        >
          <div className="bg-white dark:bg-[#1e293b] border border-[#64748b]/20 rounded-2xl shadow-2xl w-80 max-w-full p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="font-display text-xl font-bold text-[#1e293b] dark:text-[#f1f5f9]">
                Customize Theme
              </h3>
              <button
                type="button"
                onClick={() => setShowThemeModal(false)}
                className="text-[#64748b] dark:text-[#94a3b8] hover:text-[#1e293b] dark:hover:text-white cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-sm text-[#64748b] dark:text-[#94a3b8] mb-6">
              Pick a primary color for your dashboard.
            </p>

            <div className="grid grid-cols-3 gap-4 mb-6">
              {THEME_ACCENTS.map((color) => {
                const selected = accentHex === color.hex;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => applyAccent(color)}
                    className="flex flex-col items-center gap-2 cursor-pointer transition-transform hover:scale-105"
                  >
                    <span
                      style={{ backgroundColor: color.hex }}
                      className="w-12 h-12 rounded-full flex items-center justify-center text-white shadow-xs"
                    >
                      {selected && <Check className="w-5 h-5 stroke-[2.5]" />}
                    </span>
                    <span className="text-xs font-medium text-[#64748b] dark:text-[#94a3b8]">
                      {color.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="pt-4 border-t border-[#64748b]/20">
              <button
                type="button"
                onClick={() => setShowThemeModal(false)}
                style={{ backgroundColor: 'var(--erp-accent, #0d9488)' }}
                className="w-full py-2.5 text-sm font-medium text-white rounded-lg hover:opacity-90 transition-opacity cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
