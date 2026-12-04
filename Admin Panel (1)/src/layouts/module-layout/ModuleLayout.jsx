import { useMemo, useState } from 'react';
import { Menu } from 'lucide-react';
import { Outlet } from 'react-router-dom';
import { ModuleSidebar } from '../../components/navigation-items/ModuleSidebar';
import { useAdminOverview } from '../../contexts/AdminOverviewContext.jsx';

/**
 * ModuleLayout
 * Wraps every module (Students, Landlords, etc.) with a collapsible sidebar.
 *
 * Props:
 *  - sidebarItems: array from sidebarConfig.js
 */
export default function ModuleLayout({ sidebarItems }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { navBadges } = useAdminOverview();

  const itemsWithBadges = useMemo(
    () =>
      sidebarItems.map((item) => ({
        ...item,
        badge: navBadges[item.to] ?? item.badge,
      })),
    [sidebarItems, navBadges],
  );

  return (
    <div className="flex items-start gap-6 animate-fade-in">
      <ModuleSidebar
        items={itemsWithBadges}
        collapsed={collapsed}
        onToggle={() => setCollapsed(v => !v)}
        mobileOpen={mobileOpen}
        onMobileToggle={() => setMobileOpen(v => !v)}
      />

      <div className="flex-1 min-w-0">
        {/* Mobile menu button — shown only below md breakpoint */}
        <div className="flex items-center gap-2 mb-4 md:hidden">
          <button
            onClick={() => setMobileOpen(true)}
            className="flex items-center gap-2 px-3 py-2 rounded-xl bg-[var(--card)] border border-[var(--border)] text-sm font-semibold text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors"
          >
            <Menu className="w-4 h-4" />
            <span>Menu</span>
          </button>
        </div>

        <Outlet />
      </div>
    </div>
  );
}
