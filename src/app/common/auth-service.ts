import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, switchMap, tap } from 'rxjs';
import { User } from './user.interface';
import { Signup } from './signup.interface';
import { LoginUser } from './loginUser.interface';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  //
  private baseUrl = 'http://localhost:3000'; //url de base pour récupérer les données de mySql.

  user: User | null = null; //quand l'AuthService est créé, l'utilisateur démarre comme nul (personne n'est connecté). Après la déconnexion, il revient à this.user = null.

  constructor(private http: HttpClient) {} //Angular voit que j´ai demandé un HttpClient (service Angular qui effectue des appels HTTP (get, post, put etc); pour ça il faut enregistrer le provideHttpClient dans app.config.

  // SIGNUP (POST /users ou /register) - interface signup (name, email et password)
  register(data: Signup): Observable<User> {
    // methode pour registrer les utilisateurs; observable trasmettre les données; il fault avoir le 'subscrible´ dans le fichier composants.ts.

    return this.http.post<User>(`${this.baseUrl}/users`, data, {
      //data (objet avec des données de l´utilisateur) de type register (envoie name, email et password)
      withCredentials: true, //withCredentials autorise Angular à envoyer/accepter les cookies dans les requêtes
    });
  }

  /*login(data: { email: string; password: string }): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/login`, data, { withCredentials: true }).pipe(
      tap({
        next: () => this.refreshProfile(), // chama /profile e preenche this.user
        error: () => (this.user = null),
      }),
    );
  } */
  // LOGIN (POST /login); return l´utilisateur et fait l´autentification cookie httpOnly
  login(data: LoginUser): Observable<User> {
    //interface LoginUser (email et password)
    return this.http
      .post<User>(`${this.baseUrl}/login`, data, {
        //data de type login (envoie email et password)
        withCredentials: true,
      })

      .pipe(
        // Depois do login OK, chama /profile
        switchMap(() =>
          this.http.get<User>(`${this.baseUrl}/profile`, {
            withCredentials: true,
          }),
        ),
        // Salva o user (com role) no service
        tap({
          next: (user) => (this.user = user),
          error: () => (this.user = null),
        }),
      );
  }

  // PROFIL - demande au back si l´user est connecté et fait un retour du profil.
  profile(): Observable<User> {
    return this.http.get<User>(`${this.baseUrl}/profile`, {
      withCredentials: true,
    });
  }

  // Mettre à jour le cache local en utilisant /profile
  refreshProfile(): void {
    this.http.get<User>(`${this.baseUrl}/profile`, { withCredentials: true }).subscribe({
      next: (user) => (this.user = user),
      error: () => (this.user = null),
    });
  }

  // LOGOUT (avec get comme il est indiqué dans le back)
  logout(): Observable<void> {
    return this.http.get<void>(`${this.baseUrl}/logout`, { withCredentials: true }).pipe(
      tap(() => {
        this.user = null;
        console.log('Logout done');
      }),
    );
  }
}
