import { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import {
  Sun, Moon, Monitor, Maximize2, Minimize2,
  ChevronDown, LogOut, Settings, Bell,
  CheckCheck, X
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useAdminOverview } from '../../contexts/AdminOverviewContext.jsx';
import { cn } from '../../lib/utils';

function NotificationDropdown() {
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const { notifications, unreadCount, markRead, markAllRead, dismiss } = useAdminOverview();
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleOpen = (n) => {
    markRead(n.id);
    setOpen(false);
    if (n.href) navigate(n.href);
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className={cn(
          'w-9 h-9 rounded-lg flex items-center justify-center transition-colors relative',
          open
            ? 'bg-[var(--muted)] text-[var(--foreground)]'
            : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]'
        )}
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-theme-500 text-white text-[9px] font-black rounded-full flex items-center justify-center leading-none">
            {unreadCount > 9 ? '9+' : unreadCount}
          </span>
        )}
      </button>

      {open && (
        <div className="fixed sm:absolute inset-x-3 sm:inset-x-auto top-14 sm:top-full sm:mt-2 sm:right-0 sm:w-[360px] bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-xl z-50 overflow-hidden animate-fade-in">
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border)]">
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold text-[var(--foreground)]">Notifications</span>
              {unreadCount > 0 && (
                <span className="px-1.5 py-0.5 rounded-full bg-theme-500 text-white text-[10px] font-black leading-none">
                  {unreadCount}
                </span>
              )}
            </div>
            {unreadCount > 0 && (
              <button
                onClick={markAllRead}
                className="flex items-center gap-1 text-[11px] font-semibold text-theme-500 hover:text-theme-500/80 transition-colors"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[360px] overflow-y-auto divide-y divide-[var(--border)]">
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 gap-2">
                <Bell className="w-8 h-8 text-[var(--muted-foreground)] opacity-40" />
                <p className="text-sm text-[var(--muted-foreground)]">No notifications</p>
              </div>
            ) : (
              notifications.map(({ id, icon: Icon, iconColor, iconBg, title, body, time, read, href }) => (
                <div
                  key={id}
                  onClick={() => handleOpen({ id, href })}
                  className={cn(
                    'group relative flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors',
                    read ? 'hover:bg-[var(--muted)]' : 'bg-theme-500/5 hover:bg-theme-500/10'
                  )}
                >
                  {/* Unread dot */}
                  {!read && (
                    <span className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-theme-500" />
                  )}

                  {/* Icon */}
                  <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5', iconBg)}>
                    <Icon className={cn('w-4 h-4', iconColor)} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <p className={cn('text-xs leading-snug truncate', read ? 'font-medium text-[var(--foreground)]' : 'font-bold text-[var(--foreground)]')}>
                      {title}
                    </p>
                    <p className="text-[11px] text-[var(--muted-foreground)] mt-0.5 line-clamp-2 leading-snug">
                      {body}
                    </p>
                    <p className="text-[10px] text-[var(--muted-foreground)] mt-1 font-medium">{time}</p>
                  </div>

                  {/* Dismiss */}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      dismiss(id);
                    }}
                    className="opacity-0 group-hover:opacity-100 flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-[var(--muted-foreground)] hover:bg-[var(--border)] transition-all mt-0.5"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          {notifications.length > 0 && unreadCount > 0 && (
            <div className="border-t border-[var(--border)] px-4 py-2.5">
              <p className="text-[10px] text-[var(--muted-foreground)]">
                Dismiss marks notifications as read.
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}


const NAV_LINKS = [
  { to: '/dashboard',   label: 'Dashboard'   },
  { to: '/messages',    label: 'Messages'    },
  { to: '/inquiries',   label: 'Inquiries'   },
  { to: '/students',    label: 'Students'     },
  { to: '/landlords',   label: 'Landlords'    },
  { to: '/ledger',      label: 'Ledger'       },
  { to: '/properties',  label: 'Properties'   },
  { to: '/complaints',  label: 'Complaints'   },
  { to: '/jobs',            label: 'Jobs'            },
  { to: '/opportunities',   label: 'Opportunities'   },
  { to: '/blogs',           label: 'Blogs'           },
  { to: '/referrals',   label: 'Referrals'    },
  { to: '/reference/cities', label: 'Reference' },
  { to: '/seo',            label: 'Website SEO' },
];

function ThemePill() {
  const { theme, setTheme } = useTheme();
  const options = [
    { value: 'light',  icon: Sun,     label: 'Light'  },
    { value: 'dark',   icon: Moon,    label: 'Dark'   },
    { value: 'system', icon: Monitor, label: 'System' },
  ];
  return (
    <div className="flex items-center bg-[var(--muted)] rounded-lg p-0.5 gap-0.5">
      {options.map(({ value, icon: Icon, label }) => (
        <button
          key={value}
          title={label}
          onClick={() => setTheme(value)}
          className={cn(
            'w-7 h-7 rounded-md flex items-center justify-center transition-all duration-200',
            theme === value
              ? 'bg-theme-500 text-white shadow-sm'
              : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
          )}
        >
          <Icon className="w-3.5 h-3.5" />
        </button>
      ))}
    </div>
  );
}

function AvatarDropdown() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const initials = user?.name
    ? user.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase()
    : 'CA';

  const handleLogout = () => {
    setOpen(false);
    logout();
    navigate('/signin', { replace: true });
  };

  const goAccount = () => {
    setOpen(false);
    navigate('/settings');
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--muted)] transition-colors"
      >
        <div className="w-8 h-8 rounded-full bg-theme-500 flex items-center justify-center text-white text-xs font-black">
          {initials}
        </div>
        <div className="hidden sm:block text-left">
          <div className="text-xs font-bold text-[var(--foreground)] leading-none">{user?.name}</div>
          <div className="text-[10px] text-[var(--muted-foreground)] leading-none mt-0.5">{user?.role?.replace('_', ' ')}</div>
        </div>
        <ChevronDown className={cn('w-3.5 h-3.5 text-[var(--muted-foreground)] transition-transform duration-200', open && 'rotate-180')} />
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-2 w-56 bg-[var(--card)] border border-[var(--border)] rounded-xl shadow-xl z-50 overflow-hidden animate-fade-in">
          {/* Profile card */}
          <div className="px-4 py-3 border-b border-[var(--border)]">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-theme-500 flex items-center justify-center text-white text-sm font-black flex-shrink-0">
                {initials}
              </div>
              <div className="min-w-0">
                <div className="text-sm font-bold text-[var(--foreground)] truncate">{user?.name}</div>
                <div className="text-xs text-[var(--muted-foreground)] truncate">{user?.email}</div>
              </div>
            </div>
          </div>
          {/* Menu items */}
          <div className="p-1">
            <DropdownItem icon={Settings} label="Account settings" onClick={goAccount} />
            <div className="my-1 border-t border-[var(--border)]" />
            <DropdownItem icon={LogOut} label="Sign Out" onClick={handleLogout} danger />
          </div>
        </div>
      )}
    </div>
  );
}

function DropdownItem({ icon: Icon, label, onClick, danger }) {
  return (
    <button
      onClick={onClick}
      className={cn(
        'w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-colors',
        danger
          ? 'text-destructive hover:bg-destructive/10'
          : 'text-[var(--foreground)] hover:bg-[var(--muted)]'
      )}
    >
      <Icon className="w-4 h-4 flex-shrink-0" />
      <span className="font-medium">{label}</span>
    </button>
  );
}

const TOP_NAV_BADGES = {
  '/students': ['/students/pending'],
  '/landlords': ['/landlords/verification'],
  '/properties': ['/properties/pending', '/properties/reported', '/properties/reviews/flagged'],
  '/complaints': ['/complaints/pending', '/complaints/awaiting'],
  '/jobs': ['/jobs/applications'],
  '/ledger': ['/ledger'],
};

function MainNavLinks() {
  const { navBadges } = useAdminOverview();

  const badgeFor = (to) => {
    const keys = TOP_NAV_BADGES[to] ?? [];
    return keys.reduce((sum, key) => sum + (navBadges[key] ?? 0), 0);
  };

  return (
    <nav className="flex items-center gap-0.5 overflow-x-auto scrollbar-none py-0.5">
      {NAV_LINKS.map(({ to, label }) => {
        const badge = badgeFor(to);
        return (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              cn(
                'relative flex-shrink-0 px-4 py-2 text-xs font-bold uppercase tracking-wider rounded-[2px] transition-all duration-150',
                isActive
                  ? 'bg-theme-500/10 text-theme-500'
                  : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]',
              )
            }
          >
            {label}
            {badge > 0 && (
              <span className="ml-1.5 inline-flex min-w-[16px] h-4 px-1 rounded-full bg-theme-500 text-white text-[9px] font-black items-center justify-center leading-none">
                {badge > 99 ? '9+' : badge}
              </span>
            )}
          </NavLink>
        );
      })}
    </nav>
  );
}

export function MainHeader() {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().then(() => setIsFullscreen(true));
    } else {
      document.exitFullscreen().then(() => setIsFullscreen(false));
    }
  };

  useEffect(() => {
    const handler = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handler);
    return () => document.removeEventListener('fullscreenchange', handler);
  }, []);

  return (
    <header className="sticky top-0 z-40 bg-[var(--card)] border-b border-[var(--border)] shadow-sm font-sans">
      {/* Row 1 — Logo + Actions */}
      <div className="max-w-[1600px] mx-auto px-4 h-14 flex items-center justify-between gap-4">
        {/* Logo */}
        <div className="flex items-center gap-2.5 flex-shrink-0">
          <img
            src="/icon.png"
            alt=""
            className="w-9 h-9 rounded-xl object-contain shadow-sm"
          />
          <div>
            <span className="text-base font-black text-[var(--foreground)] tracking-tight">CiaoNest</span>
            <span className="ml-1.5 text-[10px] font-bold uppercase tracking-widest text-[var(--muted-foreground)] hidden sm:inline">Admin</span>
          </div>
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-2">
          {/* Notifications */}
          <NotificationDropdown />

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
            className="w-9 h-9 rounded-lg hidden sm:flex items-center justify-center text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          {/* Theme pill */}
          <ThemePill />

          {/* Separator */}
          <div className="w-px h-6 bg-[var(--border)]" />

          {/* Avatar */}
          <AvatarDropdown />
        </div>
      </div>

      {/* Row 2 — Nav links */}
      <div className="border-t border-[var(--border)] bg-[var(--card)]">
        <div className="max-w-[1600px] mx-auto px-4">
          <MainNavLinks />
        </div>
      </div>
    </header>
  );
}
