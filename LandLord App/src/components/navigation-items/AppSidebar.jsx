import { createPortal } from 'react-dom';
import { useEffect, useMemo, useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, ChevronLeft, ChevronRight, X } from 'lucide-react';
import { APP_SIDEBAR } from '../../config/sidebarConfig';
import { useAuth } from '../../contexts/AuthContext';
import { useVerificationGate } from '../../contexts/VerificationGateContext';
import { useLandlordNavBadges } from '../../hooks/queries/useLandlordNavBadges';
import { useMessageThreads } from '../../hooks/queries/useMessages';
import { isVerifiedOnlyPath } from '../../lib/verification-gate';
import { cn } from '../../lib/utils';

const SIDEBAR_WIDTH = 240;
const SIDEBAR_COLLAPSED_WIDTH = 64;

function isPathInGroup(pathname, children) {
  return children.some(
    (child) => pathname === child.to || pathname.startsWith(`${child.to}/`),
  );
}

/** Pick the single best-matching sub-route among siblings (longest prefix wins). */
function resolveActiveSubLink(pathname, children) {
  let best = null;

  for (const child of children) {
    const route = child.to;
    const matches = pathname === route || pathname.startsWith(`${route}/`);
    if (matches && (!best || route.length > best.length)) {
      best = route;
    }
  }

  return best;
}

function isGroupActive(pathname, item) {
  if (item.key === 'listings' && pathname.startsWith('/listings')) {
    return true;
  }
  return isPathInGroup(pathname, item.children);
}

function SidebarLink({
  to,
  icon: Icon,
  label,
  badge,
  collapsed,
  indent = false,
  exact = false,
  siblingRoutes,
  onNavigate,
}) {
  const location = useLocation();
  const { isVerified, showVerificationDialog } = useVerificationGate();

  const manualActive = siblingRoutes
    ? resolveActiveSubLink(location.pathname, siblingRoutes) === to
    : null;

  const handleClick = (event) => {
    if (!isVerified && isVerifiedOnlyPath(to)) {
      event.preventDefault();
      showVerificationDialog();
      return;
    }
    onNavigate?.();
  };

  const linkActive = (navActive) => (manualActive !== null ? manualActive : navActive);

  return (
    <NavLink
      to={to}
      end={exact || Boolean(siblingRoutes)}
      onClick={handleClick}
      className={({ isActive }) =>
        cn(
          'group relative flex items-center gap-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150 select-none',
          collapsed ? 'justify-center px-0 mx-2' : indent ? 'pl-9 pr-3 mx-2' : 'px-3 mx-2',
          linkActive(isActive)
            ? 'bg-theme-500/10 text-theme-500'
            : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]',
        )
      }
    >
      {({ isActive }) => {
        const active = linkActive(isActive);
        return (
        <>
          {active && !collapsed && (
            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-theme-500 rounded-r-full" />
          )}
          <Icon
            className={cn(
              'flex-shrink-0 transition-colors duration-150',
              collapsed ? 'w-5 h-5' : 'w-4 h-4',
              active ? 'text-theme-500' : 'text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]',
            )}
          />
          {!collapsed && (
            <>
              <span className="flex-1 truncate">{label}</span>
              {badge != null && badge > 0 && (
                <span className="ml-auto flex-shrink-0 min-w-[18px] h-[18px] px-1 rounded-full bg-theme-500 text-white text-[10px] font-bold flex items-center justify-center leading-none">
                  {badge > 99 ? '99+' : badge}
                </span>
              )}
            </>
          )}
          {collapsed && (
            <span className="pointer-events-none absolute left-full ml-2 z-50 whitespace-nowrap rounded-md bg-[var(--foreground)] text-[var(--background)] text-xs font-medium px-2 py-1 opacity-0 group-hover:opacity-100 transition-opacity duration-150 shadow-lg">
              {label}
              {badge != null && badge > 0 && (
                <span className="ml-1.5 px-1 rounded-full bg-theme-500 text-white text-[9px]">{badge}</span>
              )}
            </span>
          )}
        </>
        );
      }}
    </NavLink>
  );
}

function SidebarGroup({ item, collapsed, expanded, onToggle, navBadges, messageUnread, onNavigate }) {
  const location = useLocation();
  const groupActive = isGroupActive(location.pathname, item);
  const parentBadge = item.badgeKey ? navBadges[item.badgeKey] ?? 0 : 0;

  if (collapsed) {
    const activeChild = item.children.find((c) => c.to === resolveActiveSubLink(location.pathname, item.children));
    const target = activeChild ?? item.children[0];
    return (
      <SidebarLink
        to={target.to}
        icon={item.icon}
        label={item.label}
        badge={parentBadge}
        collapsed
        siblingRoutes={item.children}
        onNavigate={onNavigate}
      />
    );
  }

  return (
    <div className="mb-0.5">
      <button
        type="button"
        onClick={onToggle}
        className={cn(
          'group relative w-full flex items-center gap-3 px-3 py-2.5 mx-2 rounded-lg text-sm font-medium transition-all duration-150 select-none',
          groupActive
            ? 'bg-theme-500/10 text-theme-500'
            : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]',
        )}
        style={{ width: 'calc(100% - 1rem)' }}
      >
        {groupActive && (
          <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-theme-500 rounded-r-full" />
        )}
        <item.icon
          className={cn(
            'w-4 h-4 flex-shrink-0 transition-colors duration-150',
            groupActive
              ? 'text-theme-500'
              : 'text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]',
          )}
        />
        <span className="flex-1 truncate text-left">{item.label}</span>
        {parentBadge > 0 && (
          <span className="min-w-[18px] h-[18px] px-1 rounded-full bg-theme-500 text-white text-[10px] font-bold flex items-center justify-center leading-none">
            {parentBadge > 99 ? '99+' : parentBadge}
          </span>
        )}
        <ChevronDown
          className={cn(
            'w-4 h-4 flex-shrink-0 text-[var(--muted-foreground)] transition-transform duration-200',
            expanded && 'rotate-180',
          )}
        />
      </button>

      {expanded && (
        <div className="mt-0.5 space-y-0.5">
          {item.children.map((child) => {
            const childBadge = child.to === '/messages'
              ? messageUnread
              : navBadges[child.to] ?? undefined;

            return (
              <SidebarLink
                key={child.to}
                to={child.to}
                icon={child.icon}
                label={child.label}
                badge={childBadge}
                indent
                siblingRoutes={item.children}
                onNavigate={onNavigate}
              />
            );
          })}
        </div>
      )}
    </div>
  );
}

function SidebarNav({ collapsed, onNavigate }) {
  const location = useLocation();
  const { user } = useAuth();
  const { data: navBadges = {} } = useLandlordNavBadges({ enabled: Boolean(user) });
  const { data: messageThreads = [] } = useMessageThreads({
    enabled: Boolean(user),
    currentUserId: user?.id,
  });
  const messageUnread = messageThreads.reduce((sum, t) => sum + (t.unreadCount ?? 0), 0);

  const initialExpanded = useMemo(() => {
    const keys = {};
    for (const item of APP_SIDEBAR) {
      if (item.type === 'group' && isGroupActive(location.pathname, item)) {
        keys[item.key] = true;
      }
    }
    return keys;
  }, [location.pathname]);

  const [expandedGroups, setExpandedGroups] = useState(initialExpanded);

  useEffect(() => {
    setExpandedGroups((prev) => {
      const next = { ...prev };
      for (const item of APP_SIDEBAR) {
        if (item.type === 'group' && isGroupActive(location.pathname, item)) {
          next[item.key] = true;
        }
      }
      return next;
    });
  }, [location.pathname]);

  const toggleGroup = (key) => {
    setExpandedGroups((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden">
      {APP_SIDEBAR.map((item) => {
        if (item.type === 'link') {
          const badge = item.badgeKey === 'messages'
            ? messageUnread
            : item.badgeKey
              ? navBadges[item.badgeKey] ?? 0
              : undefined;

          return (
            <SidebarLink
              key={item.to}
              to={item.to}
              icon={item.icon}
              label={item.label}
              badge={badge}
              exact={item.exact}
              collapsed={collapsed}
              onNavigate={onNavigate}
            />
          );
        }

        return (
          <SidebarGroup
            key={item.key}
            item={item}
            collapsed={collapsed}
            expanded={expandedGroups[item.key] ?? false}
            onToggle={() => toggleGroup(item.key)}
            navBadges={navBadges}
            messageUnread={messageUnread}
            onNavigate={onNavigate}
          />
        );
      })}
    </nav>
  );
}

function SidebarPanel({ collapsed, onToggle, onNavigate, className }) {
  return (
    <aside className={cn('flex flex-col h-full bg-[var(--card)] border-r border-[var(--border)]', className)}>
      <div className="h-[3px] w-full bg-theme-500 flex-shrink-0" />

      <div className={cn('flex items-center gap-2.5 flex-shrink-0 border-b border-[var(--border)]', collapsed ? 'justify-center px-2 py-3' : 'px-4 py-3.5')}>
        <img src="/icon.png" alt="" className="w-8 h-8 rounded-lg object-contain shadow-sm flex-shrink-0" />
        {!collapsed && (
          <div className="min-w-0">
            <div className="text-sm font-black text-[var(--foreground)] tracking-tight leading-none">CiaoNest</div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-[var(--muted-foreground)] mt-0.5">Landlord</div>
          </div>
        )}
      </div>

      <SidebarNav collapsed={collapsed} onNavigate={onNavigate} />

      <div className="border-t border-[var(--border)] p-2 flex-shrink-0">
        <button
          type="button"
          onClick={onToggle}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)] transition-colors"
          title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4" />
          ) : (
            <>
              <ChevronLeft className="w-4 h-4" />
              <span>Collapse</span>
            </>
          )}
        </button>
      </div>
    </aside>
  );
}

export function AppSidebar({ collapsed, onToggle, mobileOpen, onMobileToggle }) {
  const sidebarWidth = collapsed ? SIDEBAR_COLLAPSED_WIDTH : SIDEBAR_WIDTH;

  return (
    <>
      <div
        className="hidden md:block fixed inset-y-0 left-0 z-40 transition-[width] duration-300"
        style={{ width: sidebarWidth }}
      >
        <SidebarPanel collapsed={collapsed} onToggle={onToggle} />
      </div>

      {createPortal(
        <div
          className={cn(
            'fixed inset-0 z-[9999] md:hidden',
            'transition-[visibility] duration-300',
            mobileOpen ? 'visible' : 'invisible',
          )}
        >
          <div
            className={cn(
              'absolute inset-0 bg-black/50 transition-opacity duration-300 ease-in-out',
              mobileOpen ? 'opacity-100' : 'opacity-0',
            )}
            onClick={onMobileToggle}
          />
          <div
            className={cn(
              'absolute inset-y-0 left-0 w-[260px] transition-transform duration-300 ease-in-out',
              mobileOpen ? 'translate-x-0' : '-translate-x-full',
            )}
          >
            <SidebarPanel
              collapsed={false}
              onToggle={onMobileToggle}
              onNavigate={onMobileToggle}
              className="shadow-2xl"
            />
            <button
              type="button"
              onClick={onMobileToggle}
              className="absolute top-3 right-3 w-8 h-8 rounded-lg flex items-center justify-center text-[var(--muted-foreground)] hover:bg-[var(--muted)] bg-[var(--card)] border border-[var(--border)]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

export const APP_SIDEBAR_WIDTH = SIDEBAR_WIDTH;
export const APP_SIDEBAR_COLLAPSED_WIDTH = SIDEBAR_COLLAPSED_WIDTH;
