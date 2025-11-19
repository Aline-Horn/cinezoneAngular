import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../common/auth-service';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-navbar',
  imports: [RouterLink, FormsModule],
  templateUrl: './navbar.html',
  styleUrl: './navbar.css',
})
export class Navbar {
  searchTerm: string = '';
  constructor(public authService: AuthService, private router: Router) {}
  onLoggout(event: Event): void {
    // bloque le changement de page du lien
    event.preventDefault();
    this.authService.logout().subscribe({
      next: () => this.router.navigate(['']),
      error: () => alert('Error during disconnection'),
    });
  }


 onSearch(): void {
    const term = this.searchTerm.trim();
    if (!term) {
      return; // não faz nada se o campo estiver vazio
    }

    // aqui você decide pra onde ir com o termo de busca
    this.router.navigate(['/search'], { queryParams: { q: term } });

    // se quiser limpar o campo depois:
    // this.searchTerm = '';
  }
}
