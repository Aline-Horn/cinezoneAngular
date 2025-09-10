import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../common/auth-service';
import { ToastrService } from 'ngx-toastr';

@Component({
  selector: 'app-register',
  imports: [FormsModule, RouterLink],
  templateUrl: './register.html',
  styleUrl: './register.css'
})
export class Register {
credentials = { name: '', email: '', password: ''}; //objet qui stocke les valeurs insérées dans le formulaire (lié via [(ngModel)]).
confirmPassword = ''; //champ de formulaire supplémentaire

  constructor( //reçois des services prêts
    private auth: AuthService, //se communique avec le backend
    private router: Router, //utilisé pour directionner la route
    private toastr: ToastrService //ngx-toastr, affiche des notifications de réussite ou d'erreur.
  ) {}

  register() {
    if (this.credentials.password !== this.confirmPassword) { //valide si le mot de passe et la confirmation du mot de passe sont identiques.
      this.toastr.error('Passwords do not match'); //Sinon, il affiche une erreur toastr et fait un retour.
      return;
    }

    this.auth.register(this.credentials).subscribe({
      next: () => {
        this.toastr.success('Account created! Please login.');
        this.router.navigate(['/login']);
      },
      error: (err) => {
        console.error(err);
        this.toastr.error('Unable to create account');
      }
    });
  } }

    //{if(passwords correspond){on appel le service}else{toast erreur }