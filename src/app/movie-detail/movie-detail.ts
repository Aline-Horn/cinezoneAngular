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
    private toastr: ToastrService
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
  submitReview(): void {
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
}
