import { createPortal } from 'react-dom';
import { NavLink } from 'react-router-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { cn } from '../../lib/utils';

// ─── Shared nav items renderer ────────────────────────────────────────────────
function NavItems({ items, collapsed = false, onNavClick }) {
  return (
    <nav className="flex-1 py-3 overflow-y-auto overflow-x-hidden">
      {items.map(({ to, icon: Icon, label, badge }) => (
        <NavLink
          key={to}
          to={to}
          end
          onClick={onNavClick}
          className={({ isActive }) =>
            cn(
              'group relative flex items-center gap-3 px-3 py-2.5 mx-2 mb-0.5 rounded-lg text-sm font-medium transition-all duration-150 select-none',
              isActive
                ? 'bg-theme-500/10 text-theme-500'
                : 'text-[var(--muted-foreground)] hover:bg-[var(--muted)] hover:text-[var(--foreground)]'
            )
          }
        >
          {({ isActive }) => (
            <>
              {isActive && (
                <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 bg-theme-500 rounded-r-full" />
              )}
              <Icon
                className={cn(
                  'flex-shrink-0 transition-colors duration-150',
                  collapsed ? 'w-5 h-5' : 'w-4 h-4',
                  isActive ? 'text-theme-500' : 'text-[var(--muted-foreground)] group-hover:text-[var(--foreground)]'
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
          )}
        </NavLink>
      ))}
    </nav>
  );
}

// ─── Main export ──────────────────────────────────────────────────────────────
export function ModuleSidebar({ items = [], collapsed, onToggle, mobileOpen, onMobileToggle, accentColor = 'bg-theme-500' }) {
  return (
    <>
      {/* ── Desktop sidebar (hidden on mobile) ──────────────────────── */}
      <aside
        className={cn(
          'hidden md:flex flex-col flex-shrink-0',
          'bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden',
          'sticky top-[calc(112px+1.5rem)] self-start transition-all duration-300',
          collapsed ? 'w-14' : 'w-[220px]',
        )}
      >
        <div className={cn('h-[3px] w-full', accentColor)} />
        <NavItems items={items} collapsed={collapsed} />
        <div className="border-t border-[var(--border)] p-2">
          <button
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

      {/* ── Mobile drawer (portal, always mounted, animated in/out) ─── */}
      {createPortal(
        // Outer shell: visibility controls whether it intercepts events/renders
        // Trick: visibility:hidden suppresses all painting (no shadow bleed)
        // but opacity/transform transitions still run before it hides.
        <div
          className={cn(
            'fixed inset-0 z-[9999] md:hidden',
            'transition-[visibility] duration-300',
            mobileOpen ? 'visible' : 'invisible',
          )}
        >
          {/* Backdrop — fades in/out */}
          <div
            className={cn(
              'absolute inset-0 bg-black/50 transition-opacity duration-300 ease-in-out',
              mobileOpen ? 'opacity-100' : 'opacity-0',
            )}
            onClick={onMobileToggle}
          />
          {/* Drawer panel — slides in from left */}
          <aside
            className={cn(
              'absolute inset-y-0 left-0 w-[260px] flex flex-col',
              'bg-[var(--card)] border-r border-[var(--border)] shadow-2xl',
              'transition-transform duration-300 ease-in-out',
              mobileOpen ? 'translate-x-0' : '-translate-x-full',
            )}
          >
            <div className="flex items-center justify-between px-3 py-2.5 border-b border-[var(--border)]">
              <span className="text-sm font-bold text-[var(--foreground)] pl-1">Navigation</span>
              <button
                onClick={onMobileToggle}
                className="w-8 h-8 rounded-lg flex items-center justify-center text-[var(--muted-foreground)] hover:bg-[var(--muted)] transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className={cn('h-[3px] w-full', accentColor)} />
            <NavItems items={items} onNavClick={onMobileToggle} />
          </aside>
        </div>,
        document.body
      )}
    </>
  );
}
