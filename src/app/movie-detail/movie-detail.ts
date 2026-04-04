import { Component } from '@angular/core';
import { ActivatedRoute, ParamMap, RouterLink } from '@angular/router';
import { MoviesService } from '../common/movies-service';
import { ToastrService } from 'ngx-toastr';
import { Movie } from '../common/movie.interface';
import { NgIf, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../common/auth-service';
import { CommentDto } from '../common/movies-service';
import { DatePipe } from '@angular/common';
import { FavoritesService } from '../common/favorites.service';

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  imports: [RouterLink, NgIf, NgFor, FormsModule, DatePipe],
  templateUrl: './movie-detail.html',
  styleUrl: './movie-detail.css',
})
export class MovieDetail {
  isFavorite: boolean = false;
  favoriteLoading: boolean = false;
  constructor(
    private route: ActivatedRoute,
    private moviesService: MoviesService,
    private toastr: ToastrService,
    public authService: AuthService,
    private favoritesService: FavoritesService,
  ) {}

  loading = false;
  movie: Movie | null = null;

  // Comments list
  comments: CommentDto[] = [];
  loadingComments = false;

  // Categories example
  categories: { [id: number]: string } = {
    1: 'Romance',
    2: 'Drame',
    3: 'Comédie',
    4: 'Thriller',
    5: 'Science-Fiction',
  };

  // Review (usuário)
  stars: number[] = [1, 2, 3, 4, 5];
  userRating: number = 0;
  userComment: string = '';

  // Controle de unicité de la note
  hasRatedThisMovie: boolean = false;
  ratingLocked: boolean = false;

  ngOnInit(): void {
    this.route.paramMap.subscribe((params: ParamMap) => {
      const id = Number(params.get('id'));

      if (!id) {
        this.toastr.error('Invalid movie.');
        return;
      }

      this.loadMovie(id);
    });
  }

  private loadMovie(id: number): void {
    this.loading = true;

    this.moviesService.getMovie(id).subscribe({
      next: (movie) => {
        this.movie = movie;
        this.loading = false;
        // IMPORTANT: charge les commentaires avec le film
        this.loadComments(id);
        // Charge l’état de favori (uniquement pour l’utilisateur connecté)
        if (this.authService.user?.role === 'user') {
          this.loadFavoriteState();
        } else {
          this.isFavorite = false;
        }
      },

      error: () => {
        this.toastr.error('Unable to load the movie.');
        this.loading = false;
      },
    });
  }
  private loadComments(movieId: number): void {
    this.loadingComments = true;

    this.moviesService.getComments(movieId).subscribe({
      next: (res) => {
        this.comments = res.items ?? [];
        this.loadingComments = false;
      },
      error: (err) => {
        console.error(err);
        this.comments = [];
        this.loadingComments = false;
        // opcional:
        // this.toastr.error('Unable to load comments.');
      },
    });
  }

  private loadFavoriteState(): void {
    if (!this.movie) return;

    this.favoritesService.list().subscribe({
      next: (favs) => {
        this.isFavorite = favs.some((m) => m.id === this.movie!.id);
      },
      error: () => {
        // en cas d’échec, ne bloque pas la page
        this.isFavorite = false;
      },
    });
  }

  toggleFavorite(): void {
    if (!this.movie) return;

    this.favoriteLoading = true;

    const req$ = this.isFavorite
      ? this.favoritesService.remove(this.movie.id!)
      : this.favoritesService.add(this.movie.id!);

    req$.subscribe({
      next: () => {
        this.isFavorite = !this.isFavorite;
        this.favoriteLoading = false;
        this.toastr.success(this.isFavorite ? 'Added to favorites' : 'Removed from favorites');
      },
      error: () => {
        this.favoriteLoading = false;
        this.toastr.error('Unable to update favorites');
      },
    });
  }

  // Sélectionner des étoiles
  setRating(value: number): void {
    if (this.ratingLocked) return; // bloque une nouvelle évaluation
    this.userRating = value;
  }

  // Enviar comentário
  /*submitReview(): void {
    if (!this.movie) return;

    // Aqui futuramente você pode salvar no backend
    console.log('Review data:', {
      movieId: this.movie.id,
      rating: this.userRating,
      comment: this.userComment,
    });

    this.toastr.success('Review saved successfully!');

    // Limpar após envio (opcional)
    this.userRating = 0;
    this.userComment = '';
  }
} */
  submitReview(): void {
    if (!this.movie) return;

    const movieId = this.movie.id!;
    const rating = this.userRating;
    const comment = this.userComment.trim();

    const hasRating = Number.isInteger(rating) && rating >= 1 && rating <= 5;
    const hasComment = comment.length > 0;

    if (!hasRating && !hasComment) {
      this.toastr.error('Please add a rating or a comment.');
      return;
    }

    // S’il y a une note, enregistre la note (MySQL)
    const saveRating =
      hasRating && !this.ratingLocked ? this.moviesService.rateMovie(movieId, rating) : null;

    // S’il y a un commentaire, enregistre le commentaire (MongoDB)
    const saveComment = hasComment ? this.moviesService.addComment(movieId, comment) : null;

    // Submit seulement commentaire
    const submitOnlyComment = () => {
      if (!saveComment) return;

      saveComment.subscribe({
        next: () => {
          this.toastr.success('Comment saved!');
          this.userComment = '';
          this.loadComments(movieId);
        },
        error: (err) => {
          console.error(err);
          this.toastr.error('Comment failed to save.');
        },
      });
    };

    // Exécute d’abord la note (si elle existe), puis le commentaire (si présent)
    const afterRating = () => {
      if (saveComment) {
        saveComment.subscribe({
          next: () => {
            this.toastr.success(saveRating ? 'Review saved!' : 'Comment saved!');
            this.userRating = 0;
            this.userComment = '';
            this.loadComments(movieId);
          },
          error: (err) => {
            console.error(err);
            this.toastr.error('Comment failed to save.');
          },
        });
      } else {
        this.toastr.success('Rating saved!');
        this.userRating = 0;
        this.userComment = '';
      }
    };

    if (saveRating) {
      saveRating.subscribe({
        next: () => {
          this.moviesService.getMovie(movieId).subscribe({
            next: (updatedMovie) => (this.movie = updatedMovie),
            error: () => {},
          });
          afterRating();
        },
        error: (err) => {
          console.error(err);

          if (err.status === 401) {
            this.toastr.error('Please login.');
          } else if (err.status === 403) {
            this.toastr.error('Only users can review.');
          } else if (err.status === 409) {
            // Já avaliou esse filme
            this.hasRatedThisMovie = true;
            this.ratingLocked = true;

            // n’affiche que s’il a réellement tenté d’envoyer une note
            if (hasRating) this.toastr.info('You have already rated this movie.');

            submitOnlyComment();
            return;
          } else {
            this.toastr.error('Failed to save rating.');
          }
        },
      });
    } else {
      afterRating();
    }
  }
}
