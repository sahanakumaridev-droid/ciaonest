import { useQuery } from '@tanstack/react-query';
import ledgerService from '../../api/services/ledger.service.js';
import queryKeys from '../../lib/queryKeys.js';

export function useLedgerList(filters = {}) {
  return useQuery({
    queryKey: queryKeys.ledger.list(filters),
    queryFn: () => ledgerService.listLedger(filters),
  });
}

export function useEligibleLandlordsForLedger({ enabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.ledger.eligible,
    queryFn: () => ledgerService.listEligibleLandlords(),
    enabled,
  });
}

export function useLedgerPayments(ledgerId, { enabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.ledger.payments(ledgerId),
    queryFn: () => ledgerService.listLedgerPayments(ledgerId),
    enabled: Boolean(ledgerId) && enabled,
  });
}

export function usePendingLedgerProofs({ enabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.ledger.pendingProofs,
    queryFn: () => ledgerService.listPendingPaymentProofs(),
    enabled,
  });
}
