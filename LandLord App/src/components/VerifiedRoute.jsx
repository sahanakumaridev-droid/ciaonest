import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useVerificationGate } from '../contexts/VerificationGateContext';

/**
 * Redirects unverified landlords away from protected action routes.
 */
export function VerifiedRoute({ children }) {
  const { isVerified, showVerificationDialog } = useVerificationGate();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isVerified) {
      showVerificationDialog();
      navigate('/dashboard', { replace: true });
    }
  }, [isVerified, navigate, showVerificationDialog]);

  if (!isVerified) return null;

  return children;
}
