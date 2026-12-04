import { useMutation, useQueryClient } from '@tanstack/react-query';
import ledgerService from '../../api/services/ledger.service.js';
import queryKeys from '../../lib/queryKeys.js';

export function useSubmitLedgerPaymentProof() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (file) => ledgerService.submitPaymentProof(file),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.ledger.me });
    },
  });
}
