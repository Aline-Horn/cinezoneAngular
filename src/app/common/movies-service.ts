import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { Movie } from './movie.interface';

export interface CommentDto {
  _id: string;
  movieId: number;
  userId: number;
  comment: string;
  authorName?: string;
  createdAt?: string;
  updatedAt?: string;
}

@Injectable({
  providedIn: 'root',
})
export class MoviesService {
  private baseUrl = 'http://localhost:3000'; //url de base pour récupérer les données de mySql

  constructor(private http: HttpClient) {} //Angular voit que j´ai demandé un HttpClient (service Angular qui effectue des appels HTTP (get, post, put etc); pour ça il faut enregistrer le provideHttpClient dans app.config.

  //Liste movies
  getMovies(): Observable<Movie[]> {
    //méthode getMovies() - stocke et renvoie la liste; observable est comme une boîte 'magique' qui trasmettre des données ; il se produit seulement quand il y a um "subscribe" dans le fichiers composant.ts.
    return this.http.get<Movie[]>(`${this.baseUrl}/movies`);
  }

  //Movie.id
  getMovie(id: number): Observable<Movie> {
    //il fait get pour trouver l'id d'un movie; http://localhost:3000/movies/123
    return this.http.get<Movie>(`${this.baseUrl}/movies/${id}`);
  }
  //Add movies (ADMIN)
  createMovie(movie: Movie): Observable<Movie> {
    //création d´un nouveau movie; http://localhost:3000/movie
    return this.http.post<Movie>(`${this.baseUrl}/movies`, movie, {
      withCredentials: true,
    });
  }
  //Modifier movie (ADMIN)
  updateMovie(id: number, movie: Movie): Observable<Movie> {
    //modification d'un movie; http://localhost:3000/movies/123
    return this.http.put<Movie>(`${this.baseUrl}/movies/${id}`, movie, {
      withCredentials: true,
    });
  }
  //Supprimer movie (ADMIN)
  deleteMovie(id: number): Observable<void> {
    //suppression d´un movie; http://localhost:3000/movies/123
    return this.http.delete<void>(`${this.baseUrl}/movies/${id}`, {
      withCredentials: true,
    });
  }
  rateMovie(movieId: number, rating: number) {
    return this.http.post(
      `${this.baseUrl}/movies/${movieId}/rating`,
      { rating },
      { withCredentials: true },
    );
  }
  // Comments (MongoDB) - user
  addComment(movieId: number, comment: string) {
    return this.http.post(
      `${this.baseUrl}/movies/${movieId}/comments`,
      { comment },
      { withCredentials: true },
    );
  }

  // Comments list (public)
  getComments(movieId: number) {
    return this.http.get<{ items: CommentDto[] }>(`${this.baseUrl}/movies/${movieId}/comments`);
  }

  // Rating summary (public)
  getRatingSummary(movieId: number) {
    return this.http.get<{ avgRating: number; ratingsCount: number }>(
      `${this.baseUrl}/movies/${movieId}/ratings-summary`,
    );
  }
}
