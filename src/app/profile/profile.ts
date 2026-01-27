import { Component } from '@angular/core';
import { User } from '../common/user.interface';
import { AuthService } from '../common/auth-service';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../common/favorites.service';
import { Movie } from '../common/movie.interface';

@Component({
  selector: 'app-profile',
  imports: [RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  user!: User;

  favorites: Movie[] = [];
  favoritesLoading = false;

  constructor(
    private authService: AuthService,
    private favoritesService: FavoritesService,
  ) {}

  ngOnInit() {
    this.authService.profile().subscribe({
      next: (profileUser) => {
        this.user = profileUser;
        if (this.user.role === 'user') {
          this.loadFavorites();
        }
      },
      error: () => {
        alert('Enter your login');
      },
    });
  }

  loadFavorites(): void {
    this.favoritesLoading = true;

    this.favoritesService.list().subscribe({
      next: (movies) => {
        this.favorites = movies;
        this.favoritesLoading = false;
      },
      error: () => {
        this.favorites = [];
        this.favoritesLoading = false;
      },
    });
  }

  removeFavorite(movieId: number): void {
    this.favoritesService.remove(movieId).subscribe({
      next: () => {
        this.favorites = this.favorites.filter((m) => m.id !== movieId);
      },
      error: () => {},
    });
  }
}
