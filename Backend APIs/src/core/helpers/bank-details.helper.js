'use strict';

/**
 * Platform bank details for landlord ledger payments (from env).
 */
function getLedgerBankDetails() {
  const accountTitle = process.env.LEDGER_BANK_ACCOUNT_TITLE?.trim() ?? '';
  const bankName = process.env.LEDGER_BANK_NAME?.trim() ?? '';
  const accountNumber = process.env.LEDGER_BANK_ACCOUNT_NUMBER?.trim() ?? '';
  const iban = process.env.LEDGER_BANK_IBAN?.trim() ?? '';
  const branch = process.env.LEDGER_BANK_BRANCH?.trim() ?? '';
  const swift = process.env.LEDGER_BANK_SWIFT?.trim() ?? '';
  const instructions = process.env.LEDGER_BANK_INSTRUCTIONS?.trim()
    ?? 'Use your registered email or landlord ID as the transfer reference.';

  const fields = [
    { label: 'Account title', value: accountTitle },
    { label: 'Bank name', value: bankName },
    { label: 'Account number', value: accountNumber },
    { label: 'IBAN', value: iban },
    { label: 'Branch', value: branch },
    { label: 'SWIFT / BIC', value: swift },
  ].filter((f) => f.value);

  return {
    accountTitle,
    bankName,
    accountNumber,
    iban,
    branch,
    swift,
    instructions,
    fields,
    isConfigured: fields.length > 0,
  };
}

module.exports = { getLedgerBankDetails };
