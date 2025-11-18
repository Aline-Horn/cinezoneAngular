import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../common/auth-service';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  constructor(public authService: AuthService, private router: Router) {}
  onLoggout(event: Event): void {
    // bloque le changement de page du lien
    event.preventDefault();
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['']),
      error: () => alert('Error during disconnection'),
    });
  }
}
