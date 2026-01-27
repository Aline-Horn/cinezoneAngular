import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Movie } from './movie.interface';

@Injectable({
  providedIn: 'root',
})
export class FavoritesService {
  private baseUrl = 'http://localhost:3000';

  constructor(private http: HttpClient) {}

  /**
   * Add a movie to favorites (current logged user)
   * POST /favorites/:movieId
   */
  add(movieId: number): Observable<{ message: string }> {
    return this.http.post<{ message: string }>(
      `${this.baseUrl}/favorites/${movieId}`,
      {},
      { withCredentials: true },
    );
  }

  /**
   * Remove a movie from favorites (current logged user)
   * DELETE /favorites/:movieId
   */
  remove(movieId: number): Observable<{ message: string }> {
    return this.http.delete<{ message: string }>(`${this.baseUrl}/favorites/${movieId}`, {
      withCredentials: true,
    });
  }

  /**
   * List favorites for current logged user
   * GET /favorites
   */
  list(): Observable<Movie[]> {
    return this.http.get<Movie[]>(`${this.baseUrl}/favorites`, {
      withCredentials: true,
    });
  }
}
