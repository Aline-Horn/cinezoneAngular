import { Component } from '@angular/core';
import { ActivatedRoute, ParamMap, RouterLink } from '@angular/router';
import { MoviesService } from '../common/movies-service';
import { ToastrService } from 'ngx-toastr';
import { Movie } from '../common/movie.interface';

@Component({
  selector: 'app-movie-detail',
  imports: [RouterLink],
  templateUrl: './movie-detail.html',
  styleUrl: './movie-detail.css'
})
export class MovieDetail {
  constructor(
    private route: ActivatedRoute,
    private moviesService: MoviesService,
    private toastr: ToastrService
  ) {}

   categoryId: number | null = null; //La variable categoryId peut stocker un nombre (l'identifiant d'une catégorie) ou la valeur null;
  categories: { [id: number]: string } = {
    1: 'Romance',
    2: 'Drame',
    3: 'Comédie',
    4: 'Thriller',
    5: 'Science-fiction',
  };

  loading = false;
  movie: Movie | null = null;

  ngOnInit(): void {
    console.log('init movie details');
    this.route.paramMap.subscribe((params: ParamMap) => {
      const id = Number(params.get('id'));
      if (!id) {
        this.toastr.error('Invalid user.');
        this.movie = null;
        return;
      }
      this.fetchMovie(id);
     });
  }

  private fetchMovie(id: number): void {
    this.loading = true;
    this.movie = null;
    this.moviesService.getMovie(id).subscribe({
      next: (p) => {
        this.movie = p;
        this.loading = false;
      },
      error: () => {
        this.toastr.error('Unable to load the article.');
        this.loading = false;
      },
    });
  }
}
