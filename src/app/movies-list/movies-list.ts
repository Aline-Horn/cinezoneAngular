import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Movie } from '../common/movie.interface';
import { MoviesService } from '../common/movies-service';
import { ToastrService } from 'ngx-toastr';
import { AuthService } from '../common/auth-service';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-movies-list',
  imports: [RouterLink], //RouterLink est la directive Angular Router utilisée dans le modèle pour créer des liens de navigation sans recharger la page.
  templateUrl: './movies-list.html',
  styleUrl: './movies-list.css',
})
export class MoviesList {
  movies!: Movie[]; //Il s'agit une variable appelée « movies », qui sera un tableau de films; « ! » (non nulle) signifie que l'initialisation commencera ultérieurement. En d'autres termes, il n'est pas nécessaire d'attribuer une valeur au moment de la déclaration, mais cela garantit que la variable sera renseignée ultérieurement (ngOnInit).
  errorMessage = '';
  deletedMovies: number[] = []; //stocke les identifiants des films déjà supprimés; ce qui permet de masquer ces éléments à l'écran (en utilisant @if (!deletedMovies.includes(movie.id!)) dans le movies.list.html.

  // Barre de pages suivqnt en
  // t precedent
  currentPage = 1;
  pageSize = 8; // quantite des films par page
  searchTerm = '';

  stars: number[] = [1, 2, 3, 4, 5];

  isStarFilled(star: number, rating: number): boolean {
    return star <= Math.round(rating); // ex: 2.3 -> 2
  }

  constructor(
    private moviesService: MoviesService,
    private toastr: ToastrService, //messages rapides (toasts) à l'utilisateur (succès ou l'erreur); il faut faire dans le terminal npm install ngx-toastr; npm install @angular/animations
    public authService: AuthService,
    private route: ActivatedRoute,
  ) {} //Angular injecte le service MoviesService à l'intérieur du composant.

  categoryId: number | null = null; //La variable categoryId peut stocker un nombre (l'identifiant d'une catégorie) ou la valeur null;
  categories: { [id: number]: string } = {
    1: 'Romance',
    2: 'Drame',
    3: 'Comédie',
    4: 'Thriller',
    5: 'Science-Fiction',
  };

  ngOnInit(): void {
    // Les données sont chargées (appel d'API, préparation de listes, etc.). Angular appelle automatiquement cette méthode a partir de la création et de l'initialisation du composant.
    this.moviesService.getMovies().subscribe({
      //getMovies() renvoie un Observable<Movie[]> qui émet la liste des films provenant du backend; 'subscribe' signifie : « lorsque la réponse arrive, exécutez cette fonction ici ».
      next: (data) => (this.movies = data), //au moment que la réponse de l'API arrive, le tableau de films du composant reçoit les films;
      error: () => {
        this.toastr.error('Error server'); //s'il y a une erreur (API ne marche pas), un toast d'erreur apparaît.
      },
    });

    this.route.queryParamMap.subscribe((params) => {
      this.searchTerm = (params.get('q') ?? '').trim();
      this.currentPage = 1;
    });
  }

  // Films visibles (sem os deletados)
  get visibleMovies(): Movie[] {
    if (!this.movies) return [];

    const term = this.searchTerm.toLowerCase();

    return this.movies
      .filter((m) => m.id != null && !this.deletedMovies.includes(m.id))
      .filter((m) => {
        if (!term) return true;
        return (m.title ?? '').toLowerCase().includes(term);
      });
  }

  // Total de pages
  get totalPages(): number {
    const total = Math.ceil(this.visibleMovies.length / this.pageSize);
    return total > 0 ? total : 1;
  }

  // Films page actuel
  get paginatedMovies(): Movie[] {
    const startIndex = (this.currentPage - 1) * this.pageSize;
    return this.visibleMovies.slice(startIndex, startIndex + this.pageSize);
  }

  // Page suivante
  nextPage(): void {
    if (this.currentPage < this.totalPages) {
      this.currentPage++;
    }
  }

  // Page precedent
  prevPage(): void {
    if (this.currentPage > 1) {
      this.currentPage--;
    }
  }

  // Changer quantite de pages
  changePageSize(size: number): void {
    this.pageSize = size;
    this.currentPage = 1; // return page initial
  }

  //fonction delete
  deleteMovie(id: number): void {
    //reçoit l'ID du film que l'utilisateur a cliqué pour la supprimer.
    if (confirm())
      this.moviesService.deleteMovie(id).subscribe({
        //appelle l'API backend pour supprimer le film avec cet identifiant.
        next: () => {
          //on ajoute l´identifiant movie à la liste des movies supprimés
          this.deletedMovies.push(id);
          this.toastr.success('The movie was deleted');
        },
        error: () => {
          this.toastr.error('Error deleting movie.');
        },
      });
  }
}
