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

@Component({
  selector: 'app-movie-detail',
  standalone: true,
  imports: [RouterLink, NgIf, NgFor, FormsModule, DatePipe],
  templateUrl: './movie-detail.html',
  styleUrl: './movie-detail.css',
})
export class MovieDetail {
  constructor(
    private route: ActivatedRoute,
    private moviesService: MoviesService,
    private toastr: ToastrService,
    public authService: AuthService,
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
        // IMPORTANT: carrega os comentários junto com o filme
        this.loadComments(id);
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

  // Selecionar estrelas
  setRating(value: number): void {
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

    // 1) Se tem rating, salva rating (MySQL)
    const saveRating = hasRating ? this.moviesService.rateMovie(movieId, rating) : null;

    // 2) Se tem comentário, salva comentário (Mongo)
    const saveComment = hasComment ? this.moviesService.addComment(movieId, comment) : null;

    // Executa rating primeiro (se existir), depois comment (se existir)
    const afterRating = () => {
      if (saveComment) {
        saveComment.subscribe({
          next: () => {
            this.toastr.success('Review saved!');
            this.userRating = 0;
            this.userComment = '';
            // opcional: recarregar dados/ comentários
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
          // opcional: atualizar média no card
          this.loadMovie(movieId);
          afterRating();
        },
        error: (err) => {
          console.error(err);
          if (err.status === 401) this.toastr.error('Please login.');
          else if (err.status === 403) this.toastr.error('Only users can review.');
          else this.toastr.error('Failed to save rating.');
        },
      });
    } else {
      afterRating();
    }
  }
}
