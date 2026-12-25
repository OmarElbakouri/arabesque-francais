import ribBcp from '@/assets/rib-bcp.png';
// Named after another bank, but this is the CIH account
import ribCih from '@/assets/rib-attijariwafa.png';

/** Accounts that receive the plans' bank transfers. RIB and IBAN check digits were verified. Codes match the backend. */
export const BANK_ACCOUNTS = [
  {
    code: 'BANQUE_POPULAIRE', name: 'البنك الشعبي', latin: 'Banque Populaire', holder: 'IBRAHIMI OUAZZANI ANAS',
    rib: '127 270 2111146485360005 35', iban: 'MA64 1272 7021 1114 6485 3600 0535', swift: 'BCPOMAMC', image: ribBcp,
  },
  {
    code: 'CIH', name: 'بنك CIH', latin: 'CIH Bank', holder: 'ANAS IBRAHIMI OUAZZANI',
    rib: '230 270 6048420211019000 28', iban: 'MA64 2302 7060 4842 0211 0190 0028', swift: undefined, image: ribCih,
  },
] as const;

/** Cash sent from an agency to the owner's name. The receipt carries the code needed to collect it. Codes match the backend. */
export const CASH_AGENCIES = [
  { code: 'CASHPLUS', name: 'كاش بلوس', latin: 'CashPlus', holder: 'ANAS IBRAHIMI OUAZZANI' },
  { code: 'WAFACASH', name: 'وفاكاش', latin: 'Wafacash', holder: 'ANAS IBRAHIMI OUAZZANI' },
] as const;

export const isCashAgency = (code?: string | null) => CASH_AGENCIES.some(a => a.code === code);

export const bankLabel = (code?: string | null) => [...BANK_ACCOUNTS, ...CASH_AGENCIES].find(b => b.code === code)?.latin ?? code ?? '-';
