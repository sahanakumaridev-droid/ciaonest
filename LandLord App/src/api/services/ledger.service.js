import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';

export async function getMyLedger() {
  try {
    const response = await apiClient.get('/ledger/me');
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

export async function getMyLedgerPayments() {
  try {
    const response = await apiClient.get('/ledger/me/payments');
    return ResponseTraits.unwrap(response.data) ?? [];
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

export async function getLedgerBankDetails() {
  try {
    const response = await apiClient.get('/ledger/bank-details');
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

/**
 * @param {File} file
 */
export async function submitPaymentProof(file) {
  try {
    const formData = new FormData();
    formData.append('proof', file);
    const response = await apiClient.post('/ledger/me/payment-proof', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const ledgerService = {
  getMyLedger,
  getMyLedgerPayments,
  getLedgerBankDetails,
  submitPaymentProof,
};

export default ledgerService;
