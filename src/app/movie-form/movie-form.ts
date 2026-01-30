import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, ParamMap, Router, RouterLink } from '@angular/router';
import { Movie } from '../common/movie.interface';
import { MoviesService } from '../common/movies-service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../common/auth-service';

@Component({
  selector: 'app-movie-form',
  imports: [FormsModule, RouterLink],
  templateUrl: './movie-form.html',
  styleUrl: './movie-form.css',
})
export class MovieForm {
  movie: Movie = {
    title: '',
    director: '',
    release_year: 0,
    rating: 0,
    category_id: 0,
  };

  categories = [
    { id: 1, label: 'Romance' },
    { id: 2, label: 'Drame' },
    { id: 3, label: 'Comédie' },
    { id: 4, label: 'Thriller' },
    { id: 5, label: 'Science fiction' },
  ];

  // ======== POSTER (UI ONLY) ========
  posterPreview: string = '/assets/posters/placeholder.jpg';
  selectedPosterFile: File | null = null;
  selectedPosterName = '';

  isEditing: boolean = false; //indique si le formulaire est en mode édition (vrai) ou en mode création (faux).
  stars: number[] = [1, 2, 3, 4, 5];

  constructor(
    private movieService: MoviesService,
    private toastr: ToastrService,
    private routeur: Router,
    private activatedRoute: ActivatedRoute,
    public authService: AuthService,
  ) {}

  ngOnInit(): void {
    // on récupère le service qui donne accès au param de l'url
    this.activatedRoute.paramMap.subscribe((params: ParamMap) => {
      // dans la liste de mes param, il faut récupèrer l'id et je le convertir en number (de base, c'est un string)
      const id = Number(params.get('id'));
      // Si l'id existe
      if (id) {
        this.isEditing = true;
        // récupérer un movie
        this.movieService.getMovie(id).subscribe({
          next: (movie) => {
            this.movie = movie;
          },
          error: () => {
            this.toastr.error('Movie impossible to recover');
            // rediriger vers la liste des movies
            this.routeur.navigate(['/']);
          },
        });
      }
    });
  }
  // ======== POSTER HANDLERS ========
  onPosterSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0] ?? null;

    this.selectedPosterFile = file;
    this.selectedPosterName = file?.name ?? '';

    if (!file) {
      this.posterPreview = '/assets/posters/placeholder.jpg';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => (this.posterPreview = reader.result as string);
    reader.readAsDataURL(file);
  }

  resetPoster(): void {
    this.selectedPosterFile = null;
    this.selectedPosterName = '';
    this.posterPreview = '/assets/posters/placeholder.jpg';
  }

  /*setRating(star: number): void {
    this.movie.rating = star;
  }*/

  onSubmit(): void {
    // s'il ya un identifiant, je suis en update
    if (this.movie.id) {
      this.updateMovie();
    } else {
      this.createMovie();
    }
  }

  createMovie(): void {
    this.movieService.createMovie(this.movie).subscribe({
      next: () => {
        // On prévient l'utilisateur
        this.toastr.success('Movie added !');
        // on redirige vers la liste des articles
        this.routeur.navigate(['/movies']);
      },
      error: (err) => {
        console.error(err);
        // TODO : gérer les différentes erreurs
        // Si erreur de backend (500), on a juste à dire à l'utilisateur qu'il ya un pépin, on ne peut pas accéder à sa demande.
        // On peut avoir un problème de validation des données cotés serveur
        this.toastr.error('Error creating the movie.');
        this.routeur.navigate(['/']);
      },
    });
  }

  updateMovie(): void {
    this.movieService.updateMovie(this.movie.id!, this.movie).subscribe({
      next: () => {
        // On prévient l'utilisateur
        this.toastr.success('Movie edited with success !');
        // on redirige vers la liste des movies
        this.routeur.navigate(['/']);
      },
      error: (err) => {
        console.error(err);
        // TODO : gérer les différentes erreurs
        // Si erreur de backend (500), on a juste à dire à l'utilisateur qu'il ya un pépin, on ne peut pas accéder à sa demande.
        // On peut avoir un problème de validation des données cotés serveur
        this.toastr.error('Error while editing the movie');
        this.routeur.navigate(['/']);
      },
    });
  }
}
