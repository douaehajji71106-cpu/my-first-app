export type TransactionStatus = 'pending' | 'approved' | 'rejected';

export interface Transaction {
  id: string;
  accountHolder: string;
  emitterAccount: string;
  iban: string;
  type: 'Virement' | 'Retrait' | 'Depot' | 'Paiement';
  amount: number;
  currency: 'EUR' | 'USD';
  agency: string;
  requestedDate: string;
  requestedAt: string;
  reference: string;
  riskLevel: 'Faible' | 'Moyen' | 'Eleve';
  status: TransactionStatus;
}
