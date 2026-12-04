import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Sun, Moon, Monitor, Maximize2, Minimize2,
  ChevronDown, LogOut, Settings, Bell, Menu,
  CheckCheck, Globe, Loader2,
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { useTheme } from '../../contexts/ThemeContext';
import { useNotificationsList, useNotificationsUnreadCount } from '../../hooks/queries/useNotifications';
import { useMarkNotificationRead, useMarkAllNotificationsRead } from '../../hooks/mutations/useNotificationMutations';
import { cn } from '../../lib/utils';

function NotificationDropdown() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  const enabled = Boolean(user);
  const { data: notifications = [], isLoading } = useNotificationsList({ enabled, limit: 20 });
  const { data: unreadCount = 0 } = useNotificationsUnreadCount({ enabled });
  const markReadMutation = useMarkNotificationRead();
  const markAllReadMutation = useMarkAllNotificationsRead();

  useEffect(() => {
    const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false); };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const markAllRead = () => {
    if (unreadCount > 0) markAllReadMutation.mutate();
  };

  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markReadMutation.mutate(notification.id);
    }
    if (notification.href) {
      setOpen(false);
      navigate(notification.href);
    }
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
                disabled={markAllReadMutation.isPending}
                className="flex items-center gap-1 text-[11px] font-semibold text-theme-500 hover:text-theme-500/80 transition-colors disabled:opacity-50"
              >
                <CheckCheck className="w-3.5 h-3.5" />
                Mark all read
              </button>
            )}
          </div>

          {/* List */}
          <div className="max-h-[360px] overflow-y-auto divide-y divide-[var(--border)]">
            {isLoading ? (
              <div className="flex items-center justify-center py-10 gap-2 text-[var(--muted-foreground)]">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span className="text-sm">Loading…</span>
              </div>
            ) : notifications.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-10 gap-2">
                <Bell className="w-8 h-8 text-[var(--muted-foreground)] opacity-40" />
                <p className="text-sm text-[var(--muted-foreground)]">No notifications</p>
              </div>
            ) : (
              notifications.map(({ id, icon: Icon, iconColor, iconBg, title, body, time, read, href }) => (
                <div
                  key={id}
                  onClick={() => handleNotificationClick({ id, read, href })}
                  className={cn(
                    'relative flex items-start gap-3 px-4 py-3 cursor-pointer transition-colors',
                    read ? 'hover:bg-[var(--muted)]' : 'bg-theme-500/5 hover:bg-theme-500/10'
                  )}
                >
                  {!read && (
                    <span className="absolute left-1.5 top-1/2 -translate-y-1/2 w-1.5 h-1.5 rounded-full bg-theme-500" />
                  )}

                  <div className={cn('w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-0.5', iconBg)}>
                    <Icon className={cn('w-4 h-4', iconColor)} />
                  </div>

                  <div className="flex-1 min-w-0">
                    <p className={cn('text-xs leading-snug truncate', read ? 'font-medium text-[var(--foreground)]' : 'font-bold text-[var(--foreground)]')}>
                      {title}
                    </p>
                    <p className="text-[11px] text-[var(--muted-foreground)] mt-0.5 line-clamp-2 leading-snug">
                      {body}
                    </p>
                    <p className="text-[10px] text-[var(--muted-foreground)] mt-1 font-medium">{time}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}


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

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/signin', { replace: true });
  };

  const goSettings = () => {
    setOpen(false);
    navigate('/settings');
  };

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen(v => !v)}
        className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-[var(--muted)] transition-colors"
      >
        {user?.avatar ? (
          <img src={user.avatar} alt="" className="w-8 h-8 rounded-full object-cover border border-[var(--border)]" />
        ) : (
          <div className="w-8 h-8 rounded-full bg-theme-500 flex items-center justify-center text-white text-xs font-black">
            {initials}
          </div>
        )}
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
              {user?.avatar ? (
                <img src={user.avatar} alt="" className="w-10 h-10 rounded-full object-cover border border-[var(--border)] flex-shrink-0" />
              ) : (
                <div className="w-10 h-10 rounded-full bg-theme-500 flex items-center justify-center text-white text-sm font-black flex-shrink-0">
                  {initials}
                </div>
              )}
              <div className="min-w-0">
                <div className="text-sm font-bold text-[var(--foreground)] truncate">{user?.name}</div>
                <div className="text-xs text-[var(--muted-foreground)] truncate">{user?.email}</div>
              </div>
            </div>
          </div>
          {/* Menu items */}
          <div className="p-1">
            <DropdownItem icon={Settings} label="Account settings" onClick={goSettings} />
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

export function MainHeader({ onMobileMenuOpen }) {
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
    <header className="sticky top-0 z-30 bg-[var(--card)] border-b border-[var(--border)] shadow-sm font-sans">
      <div className="px-4 h-14 flex items-center justify-between gap-4">
        {onMobileMenuOpen && (
          <button
            type="button"
            onClick={onMobileMenuOpen}
            className="md:hidden w-9 h-9 rounded-lg flex items-center justify-center text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
            aria-label="Open menu"
          >
            <Menu className="w-5 h-5" />
          </button>
        )}

        <div className="flex items-center gap-2 ml-auto">
          <a
            href="http://localhost:3000"
            target="_blank"
            rel="noopener noreferrer"
            title="Back to website"
            className="hidden md:flex items-center gap-1.5 h-9 px-3 rounded-lg text-xs font-semibold text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          >
            <Globe className="w-4 h-4" />
            Website
          </a>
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
    </header>
  );
}
