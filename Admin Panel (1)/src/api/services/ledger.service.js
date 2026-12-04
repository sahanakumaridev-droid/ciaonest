import apiClient from '../axios.config.js';
import ResponseTraits from '../../lib/traits/response.traits.js';
import ErrorTraits from '../../lib/traits/error.traits.js';

export async function listLedger(params = {}) {
  try {
    const response = await apiClient.get('/ledger', { params });
    return ResponseTraits.unwrap(response.data) ?? [];
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

export async function listEligibleLandlords() {
  try {
    const response = await apiClient.get('/ledger/eligible-landlords');
    return ResponseTraits.unwrap(response.data) ?? [];
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

export async function createLedgerEntry(payload) {
  try {
    const response = await apiClient.post('/ledger', payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

export async function recordLedgerPayment(id, payload = {}) {
  try {
    const response = await apiClient.post(`/ledger/${id}/payment-received`, payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

export async function listLedgerPayments(id) {
  try {
    const response = await apiClient.get(`/ledger/${id}/payments`);
    return ResponseTraits.unwrap(response.data) ?? [];
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

export async function deactivateLedgerEntry(id) {
  try {
    const response = await apiClient.delete(`/ledger/${id}`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

export async function listPendingPaymentProofs() {
  try {
    const response = await apiClient.get('/ledger/payment-proofs/pending');
    return ResponseTraits.unwrap(response.data) ?? [];
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

export async function approvePaymentProof(proofId) {
  try {
    const response = await apiClient.post(`/ledger/payment-proofs/${proofId}/approve`);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

export async function rejectPaymentProof(proofId, payload = {}) {
  try {
    const response = await apiClient.post(`/ledger/payment-proofs/${proofId}/reject`, payload);
    return ResponseTraits.unwrap(response.data);
  } catch (error) {
    throw ErrorTraits.fromAxios(error);
  }
}

const ledgerService = {
  listLedger,
  listEligibleLandlords,
  createLedgerEntry,
  recordLedgerPayment,
  listLedgerPayments,
  deactivateLedgerEntry,
  listPendingPaymentProofs,
  approvePaymentProof,
  rejectPaymentProof,
};

export default ledgerService;
