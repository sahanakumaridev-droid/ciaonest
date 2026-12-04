import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { AppSidebar } from '../../components/navigation-items/AppSidebar';
import { MainHeader } from '../../components/navigation-items/MainHeader';
import { MessageRealtimeProvider } from '../../contexts/MessageRealtimeProvider';
import { cn } from '../../lib/utils';

export default function MainLayout() {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <MessageRealtimeProvider>
      <div
        className="min-h-screen bg-[var(--background)] font-sans relative"
        style={{
          backgroundImage:
            'radial-gradient(circle at 20px 20px, rgba(0,0,0,0.03) 1px, transparent 0)',
          backgroundSize: '40px 40px',
        }}
      >
        <AppSidebar
          collapsed={collapsed}
          onToggle={() => setCollapsed((v) => !v)}
          mobileOpen={mobileOpen}
          onMobileToggle={() => setMobileOpen((v) => !v)}
        />

        <div
          className={cn(
            'flex flex-col min-h-screen transition-[margin-left] duration-300',
            collapsed ? 'md:ml-16' : 'md:ml-60',
          )}
        >
          <MainHeader onMobileMenuOpen={() => setMobileOpen(true)} />
          <main className="flex-1 px-4 py-6 max-w-[1600px] w-full mx-auto">
            <Outlet />
          </main>
        </div>
      </div>
    </MessageRealtimeProvider>
  );
}
