import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../api/queryClient.js';
import { AuthProvider } from './AuthContext.jsx';
import { ThemeProvider } from './ThemeContext.jsx';

/**
 * Root providers: TanStack Query → Theme → Auth.
 * QueryClient must wrap AuthProvider so auth can invalidate cache.
 */
export function AppProviders({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>{children}</AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default AppProviders;
