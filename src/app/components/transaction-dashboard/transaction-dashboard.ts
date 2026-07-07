import { Component, computed, input, output, signal } from '@angular/core';
import { CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Transaction, TransactionStatus } from '../../models/transaction.model';

@Component({
  selector: 'app-transaction-dashboard',
  imports: [CurrencyPipe, FormsModule],
  templateUrl: './transaction-dashboard.html',
  styleUrl: './transaction-dashboard.css'
})
export class TransactionDashboardComponent {
  readonly username = input('');
  readonly logoutRequested = output<void>();

  protected readonly startDate = signal('');
  protected readonly endDate = signal('');
  protected readonly emitterAccount = signal('');
  protected readonly currencyFilter = signal<Transaction['currency'] | 'all'>('all');
  protected readonly agencyFilter = signal('all');
  protected readonly detailMessage = signal('');

  protected readonly appliedFilters = signal({
    startDate: '',
    endDate: '',
    emitterAccount: '',
    currency: 'all' as Transaction['currency'] | 'all',
    agency: 'all'
  });

  protected readonly transactions = signal<Transaction[]>([
    {
      id: 'TRX-2401',
      accountHolder: 'Amina Benali',
      emitterAccount: '00124578963',
      iban: 'FR76 3000 6000 0112 3456 7890 189',
      type: 'Virement',
      amount: 2450,
      currency: 'EUR',
      agency: 'Agence Paris Opera',
      requestedDate: '2026-07-07',
      requestedAt: '2026-07-07 09:14',
      reference: 'SWF-20260707-001',
      riskLevel: 'Moyen',
      status: 'pending'
    },
    {
      id: 'TRX-2402',
      accountHolder: 'Yanis Martin',
      emitterAccount: '00124578110',
      iban: 'FR14 2004 1010 0505 0001 3M02 606',
      type: 'Paiement',
      amount: 680.5,
      currency: 'EUR',
      agency: 'Agence Lyon Centre',
      requestedDate: '2026-07-07',
      requestedAt: '2026-07-07 10:02',
      reference: 'SWF-20260707-002',
      riskLevel: 'Faible',
      status: 'approved'
    },
    {
      id: 'TRX-2403',
      accountHolder: 'Sofia Laurent',
      emitterAccount: '00987456321',
      iban: 'FR76 1027 8000 0101 3000 2020 133',
      type: 'Retrait',
      amount: 9200,
      currency: 'USD',
      agency: 'Agence Marseille Prado',
      requestedDate: '2026-07-07',
      requestedAt: '2026-07-07 10:48',
      reference: 'SWF-20260707-003',
      riskLevel: 'Eleve',
      status: 'pending'
    },
    {
      id: 'TRX-2404',
      accountHolder: 'Nour Services',
      emitterAccount: '00777123456',
      iban: 'FR40 1009 6000 0712 3456 7890 137',
      type: 'Depot',
      amount: 1320,
      currency: 'EUR',
      agency: 'Agence Paris Opera',
      requestedDate: '2026-07-06',
      requestedAt: '2026-07-06 16:31',
      reference: 'SWF-20260706-004',
      riskLevel: 'Faible',
      status: 'rejected'
    },
    {
      id: 'TRX-2405',
      accountHolder: 'Karim Dubois',
      emitterAccount: '00555222444',
      iban: 'FR88 3000 4000 0312 3456 7890 143',
      type: 'Virement',
      amount: 5100,
      currency: 'EUR',
      agency: 'Agence Lille Europe',
      requestedDate: '2026-07-06',
      requestedAt: '2026-07-06 14:20',
      reference: 'SWF-20260706-005',
      riskLevel: 'Moyen',
      status: 'pending'
    }
  ]);

  protected readonly agencies = computed(() =>
    Array.from(new Set(this.transactions().map((transaction) => transaction.agency)))
  );

  protected readonly filteredTransactions = computed(() => {
    const filters = this.appliedFilters();
    const account = filters.emitterAccount.trim().toLowerCase();

    return this.transactions().filter((transaction) => {
      const matchesStartDate = !filters.startDate || transaction.requestedDate >= filters.startDate;
      const matchesEndDate = !filters.endDate || transaction.requestedDate <= filters.endDate;
      const matchesAccount = !account || transaction.emitterAccount.toLowerCase().includes(account);
      const matchesCurrency = filters.currency === 'all' || transaction.currency === filters.currency;
      const matchesAgency = filters.agency === 'all' || transaction.agency === filters.agency;

      return matchesStartDate && matchesEndDate && matchesAccount && matchesCurrency && matchesAgency;
    });
  });

  protected readonly filteredPendingCount = computed(
    () => this.filteredTransactions().filter((transaction) => transaction.status === 'pending').length
  );

  protected readonly pendingCount = computed(
    () => this.transactions().filter((transaction) => transaction.status === 'pending').length
  );

  protected readonly approvedCount = computed(
    () => this.transactions().filter((transaction) => transaction.status === 'approved').length
  );

  protected readonly rejectedCount = computed(
    () => this.transactions().filter((transaction) => transaction.status === 'rejected').length
  );

  protected readonly totalPendingAmount = computed(() =>
    this.transactions()
      .filter((transaction) => transaction.status === 'pending')
      .reduce((total, transaction) => total + transaction.amount, 0)
  );

  protected updateStartDate(value: string): void {
    this.startDate.set(value);
  }

  protected updateEndDate(value: string): void {
    this.endDate.set(value);
  }

  protected updateEmitterAccount(value: string): void {
    this.emitterAccount.set(value);
  }

  protected updateCurrencyFilter(value: Transaction['currency'] | 'all'): void {
    this.currencyFilter.set(value);
  }

  protected updateAgencyFilter(value: string): void {
    this.agencyFilter.set(value);
  }

  protected applyFilters(): void {
    this.detailMessage.set('');
    this.appliedFilters.set({
      startDate: this.startDate(),
      endDate: this.endDate(),
      emitterAccount: this.emitterAccount(),
      currency: this.currencyFilter(),
      agency: this.agencyFilter()
    });
  }

  protected approveTransaction(id: string): void {
    const transaction = this.findTransaction(id);

    if (!transaction || !confirm(`Valider definitivement l'emission ${transaction.reference} ?`)) {
      return;
    }

    this.updateTransactionStatus(id, 'approved');
    this.detailMessage.set(`Emission ${transaction.reference} validee avec succes.`);
  }

  protected rejectTransaction(id: string): void {
    const transaction = this.findTransaction(id);

    if (!transaction || !confirm(`Rejeter definitivement l'emission ${transaction.reference} ?`)) {
      return;
    }

    this.updateTransactionStatus(id, 'rejected');
    this.detailMessage.set(`Emission ${transaction.reference} rejetee definitivement.`);
  }

  protected resetFilters(): void {
    this.startDate.set('');
    this.endDate.set('');
    this.emitterAccount.set('');
    this.currencyFilter.set('all');
    this.agencyFilter.set('all');
    this.applyFilters();
  }

  protected handleAction(id: string, action: string): void {
    if (action === 'detail') {
      const transaction = this.findTransaction(id);
      this.detailMessage.set(
        transaction
          ? `Detail ${transaction.reference}: ${transaction.accountHolder}, ${transaction.amount} ${transaction.currency}.`
          : ''
      );
      return;
    }

    if (action === 'approve') {
      this.approveTransaction(id);
      return;
    }

    if (action === 'reject') {
      this.rejectTransaction(id);
      return;
    }

    if (action === 'return') {
      this.returnTransaction(id);
    }
  }

  protected trackByTransactionId(_index: number, transaction: Transaction): string {
    return transaction.id;
  }

  private updateTransactionStatus(id: string, status: TransactionStatus): void {
    this.transactions.update((transactions) =>
      transactions.map((transaction) =>
        transaction.id === id ? { ...transaction, status } : transaction
      )
    );
  }

  private returnTransaction(id: string): void {
    const transaction = this.findTransaction(id);

    if (!transaction || !confirm(`Retourner l'emission ${transaction.reference} en saisie ?`)) {
      return;
    }

    this.updateTransactionStatus(id, 'pending');
    this.detailMessage.set(`Emission ${transaction.reference} retournee en saisie.`);
  }

  private findTransaction(id: string): Transaction | undefined {
    return this.transactions().find((transaction) => transaction.id === id);
  }
}
