import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../common/auth-service';
import { Router, RouterLink } from '@angular/router';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-login',
  imports: [FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrl: './login.css',
})
export class Login {
  credentials = { email: '', password: '' };

  constructor(
    //reçois des services prêts
    private auth: AuthService, //se communique avec le backend
    private router: Router, //utilisé pour directionner la route
    private toastr: ToastrService, //ngx-toastr, affiche des notifications de réussite ou d'erreur.
  ) {}

  login() {
    this.auth.login(this.credentials).subscribe({
      next: () => {
        this.toastr.success('Logged in!');
        this.router.navigate(['/movies']);
      },
      error: () => {
        this.toastr.error('Login failed');
      },
    });
  }
}
