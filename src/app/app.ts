import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly activePage = signal<'login' | 'register'>('login');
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
    this.message.set('Connexion en cours...');
  }

  protected submitRegister(): void {
    if (this.register.password !== this.register.confirmPassword) {
      this.message.set('Les mots de passe ne correspondent pas.');
      return;
    }

    this.message.set('Inscription reussie !');
  }
}
