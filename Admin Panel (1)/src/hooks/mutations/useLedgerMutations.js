import { useMutation, useQueryClient } from '@tanstack/react-query';
import ledgerService from '../../api/services/ledger.service.js';
import queryKeys from '../../lib/queryKeys.js';

function invalidateLedgerQueries(queryClient, ledgerId) {
  queryClient.invalidateQueries({ queryKey: queryKeys.ledger.all });
  queryClient.invalidateQueries({ queryKey: queryKeys.ledger.pendingProofs });
  queryClient.invalidateQueries({ queryKey: queryKeys.admin.dashboard });
  if (ledgerId) {
    queryClient.invalidateQueries({ queryKey: queryKeys.ledger.payments(ledgerId) });
  }
}

export function useCreateLedgerEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (payload) => ledgerService.createLedgerEntry(payload),
    onSuccess: () => {
      invalidateLedgerQueries(queryClient);
    },
  });
}

export function useRecordLedgerPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...payload }) => ledgerService.recordLedgerPayment(id, payload),
    onSuccess: (_data, variables) => {
      invalidateLedgerQueries(queryClient, variables?.id);
    },
  });
}

export function useDeactivateLedgerEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id) => ledgerService.deactivateLedgerEntry(id),
    onSuccess: () => {
      invalidateLedgerQueries(queryClient);
    },
  });
}

export function useApproveLedgerPaymentProof() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (proofId) => ledgerService.approvePaymentProof(proofId),
    onSuccess: (data) => {
      invalidateLedgerQueries(queryClient, data?.ledger?.id);
    },
  });
}

export function useRejectLedgerPaymentProof() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ proofId, reviewNotes }) => ledgerService.rejectPaymentProof(proofId, { reviewNotes }),
    onSuccess: () => {
      invalidateLedgerQueries(queryClient);
    },
  });
}
