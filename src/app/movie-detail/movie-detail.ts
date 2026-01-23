import { Component } from '@angular/core';
import { ActivatedRoute, ParamMap, RouterLink } from '@angular/router';
import { MoviesService } from '../common/movies-service';
import { ToastrService } from 'ngx-toastr';
import { Movie } from '../common/movie.interface';
import { NgIf, NgFor } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  imports: [RouterLink, NgIf, NgFor, FormsModule],
  templateUrl: './movie-detail.html',
  styleUrl: './movie-detail.css',
})
export class MovieDetail {
  constructor(
    private route: ActivatedRoute,
    private moviesService: MoviesService,
    private toastr: ToastrService,
  ) {}

  loading = false;
  movie: Movie | null = null;

  // Categories example
  categories: { [id: number]: string } = {
    1: 'Romance',
    2: 'Drame',
    3: 'Comédie',
    4: 'Thriller',
    5: 'Science-fiction',
  };

  // Review (usuário)
  stars: number[] = [1, 2, 3, 4, 5];
  userRating: number = 0;
  userComment: string = '';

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
      },
      error: () => {
        this.toastr.error('Unable to load the movie.');
        this.loading = false;
      },
    });
  }

  // Selecionar estrelas
  setRating(value: number): void {
    this.userRating = value;
  }

  // 💬 Enviar comentário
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

    if (rating < 1 || rating > 5) {
      this.toastr.error('Please choose a rating between 1 and 5.');
      return;
    }

    // 1) Envia rating (MySQL)
    this.moviesService.rateMovie(movieId, rating).subscribe({
      next: () => {
        // 2) Se tiver comentário, envia comentário (Mongo)
        if (comment.length > 0) {
          this.moviesService.addComment(movieId, comment).subscribe({
            next: () => {
              this.toastr.success('Review saved successfully!');
              this.userRating = 0;
              this.userComment = '';

              // Recarrega o filme para atualizar média e contagem (se você mostrar isso)
              this.loadMovie(movieId);
              // (Opcional) recarregar comentários
              // this.loadComments(movieId);
            },
            error: (err) => {
              console.error(err);
              this.toastr.error('Rating saved, but comment failed.');
            },
          });
        } else {
          this.toastr.success('Rating saved successfully!');
          this.userRating = 0;
          this.userComment = '';
          this.loadMovie(movieId);
        }
      },
      error: (err) => {
        console.error(err);
        if (err.status === 401) this.toastr.error('Please login to rate.');
        else if (err.status === 403) this.toastr.error('Only users can rate movies.');
        else this.toastr.error('Failed to save rating.');
      },
    });
  }
}
