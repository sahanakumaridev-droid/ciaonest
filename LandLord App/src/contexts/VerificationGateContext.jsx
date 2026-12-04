import { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from './AuthContext';
import { VerificationRequiredDialog } from '../components/VerificationRequiredDialog';
import { isVerifiedOnlyPath } from '../lib/verification-gate';

const VerificationGateContext = createContext(null);

export function VerificationGateProvider({ children }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [dialogOpen, setDialogOpen] = useState(false);

  const isVerified = user?.verified === true;

  const showVerificationDialog = useCallback(() => {
    setDialogOpen(true);
  }, []);

  const guardAction = useCallback(() => {
    if (isVerified) return true;
    showVerificationDialog();
    return false;
  }, [isVerified, showVerificationDialog]);

  const guardNavigation = useCallback((path, event) => {
    if (!isVerifiedOnlyPath(path) || isVerified) return true;
    event?.preventDefault();
    showVerificationDialog();
    return false;
  }, [isVerified, showVerificationDialog]);

  const navigateIfVerified = useCallback((path) => {
    if (!isVerifiedOnlyPath(path) || isVerified) {
      navigate(path);
      return true;
    }
    showVerificationDialog();
    return false;
  }, [isVerified, navigate, showVerificationDialog]);

  const value = useMemo(() => ({
    isVerified,
    guardAction,
    guardNavigation,
    navigateIfVerified,
    showVerificationDialog,
  }), [isVerified, guardAction, guardNavigation, navigateIfVerified, showVerificationDialog]);

  return (
    <VerificationGateContext.Provider value={value}>
      {children}
      <VerificationRequiredDialog open={dialogOpen} onClose={() => setDialogOpen(false)} />
    </VerificationGateContext.Provider>
  );
}

export function useVerificationGate() {
  const ctx = useContext(VerificationGateContext);
  if (!ctx) throw new Error('useVerificationGate must be used inside VerificationGateProvider');
  return ctx;
}
