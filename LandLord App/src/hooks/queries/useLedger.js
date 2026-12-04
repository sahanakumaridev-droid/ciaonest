import { useQuery } from '@tanstack/react-query';
import ledgerService from '../../api/services/ledger.service.js';
import queryKeys from '../../lib/queryKeys.js';

export function useMyLedger({ enabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.ledger.me,
    queryFn: () => ledgerService.getMyLedger(),
    enabled,
  });
}

export function useMyLedgerPayments({ enabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.ledger.myPayments,
    queryFn: () => ledgerService.getMyLedgerPayments(),
    enabled,
  });
}

export function useLedgerBankDetails({ enabled = true } = {}) {
  return useQuery({
    queryKey: queryKeys.ledger.bankDetails,
    queryFn: () => ledgerService.getLedgerBankDetails(),
    enabled,
    staleTime: 5 * 60 * 1000,
  });
}
