import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TransactionDashboardComponent } from './components/transaction-dashboard/transaction-dashboard';

@Component({
  selector: 'app-root',
  imports: [FormsModule, TransactionDashboardComponent],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly activePage = signal<'login' | 'register'>('login');
  protected readonly isLoggedIn = signal(false);
  protected readonly message = signal('');

  protected login = {
    username: '',
    password: ''
  };

  protected register = {
    username: '',
    password: '',
    confirmPassword: ''
  };

  protected showLogin(): void {
    this.activePage.set('login');
    this.message.set('');
  }

  protected showRegister(): void {
    this.activePage.set('register');
    this.message.set('');
  }

  protected submitLogin(): void {
    this.message.set('');
    this.isLoggedIn.set(true);
  }

  protected submitRegister(): void {
    if (this.register.password !== this.register.confirmPassword) {
      this.message.set('Les mots de passe ne correspondent pas.');
      return;
    }

    this.message.set('Inscription reussie !');
  }

  protected logout(): void {
    this.isLoggedIn.set(false);
    this.showLogin();
    this.login.password = '';
  }
}
