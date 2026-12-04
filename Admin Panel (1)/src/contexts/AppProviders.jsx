import { QueryClientProvider } from '@tanstack/react-query';
import { queryClient } from '../api/queryClient.js';
import { AuthProvider } from './AuthContext.jsx';
import { ThemeProvider } from './ThemeContext.jsx';
import { AdminOverviewProvider } from './AdminOverviewContext.jsx';

export function AppProviders({ children }) {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <AdminOverviewProvider>{children}</AdminOverviewProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default AppProviders;
