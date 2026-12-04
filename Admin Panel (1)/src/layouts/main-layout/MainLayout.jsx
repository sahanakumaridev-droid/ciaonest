import { Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import ErrorBoundary from '../../components/ErrorBoundary';
import TablePageSkeleton from '../../components/ui/TablePageSkeleton';
import { Toaster } from 'sonner';
import { MainHeader } from '../../components/navigation-items/MainHeader';

export default function MainLayout() {
  return (
    <div
      className="min-h-screen bg-[var(--background)] font-sans relative"
      style={{
        backgroundImage:
          'radial-gradient(circle at 20px 20px, rgba(0,0,0,0.03) 1px, transparent 0)',
        backgroundSize: '40px 40px',
      }}
    >
      <MainHeader />

      <main className="max-w-[1600px] mx-auto px-4 py-6">
        <ErrorBoundary>
          <Suspense fallback={<TablePageSkeleton showAddButton={false} />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </main>

      <Toaster position="bottom-right" richColors />
    </div>
  );
}
