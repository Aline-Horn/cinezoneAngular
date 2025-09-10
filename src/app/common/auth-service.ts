import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Register } from '../register/register';
import { Observable } from 'rxjs';
import { User } from './user.interface';
import { Login } from '../login/login';
import { Signup } from './signup.interface';

@Injectable({
  providedIn: 'root'
})
export class AuthService { //
  private baseUrl = 'http://localhost:3000'; //url de base pour récupérer les données de mySql; il faut mettre users a la fin?
constructor(private http: HttpClient) {} //Angular voit que j´ai demandé un HttpClient (service Angular qui effectue des appels HTTP (get, post, put etc); pour ça il faut enregistrer le provideHttpClient dans app.config.


 // SIGNUP (POST /users ou /register)
  register(data: User): Observable<User> { // methode pour registrer les utilisateurs; observable trasmettre les données; il fault avoir le 'subscrible´ dans le fichier composants.ts.
   
    return this.http.post<User>(`${this.baseUrl}/users`,data, { //data (objet avec des données de l´utilisateur) de type register (envoie name, email et password)
      withCredentials: true, //withCredentials autorise Angular à envoyer/accepter les cookies dans les requêtes
    }); 
 
  }

  // LOGIN (POST /login); return l´utilisateur et fait l´autentification cookie httpOnly
  login(data: Signup): Observable<User> {
    return this.http.post<User>(`${this.baseUrl}/login`,data, { //data de type login (envoie email et password)
      withCredentials: true,
    });
  }

// Demander au backend si l’utilisateur est connecté et récupérer son profil.
profile(): Observable<User> { //On appelle le backend : /profile.
    return this.http.get<User>(`${this.baseUrl}/profile`, { //retourne infos user connecté.
      withCredentials: true //cookie httpOnly; pour assurer la sécurité, protège contre les attaques
    });
  }

  logout(): Observable<void> {
    return this.http.post<void>(`${this.baseUrl}/logout`, null, {
      withCredentials: true
    });
  }
}
