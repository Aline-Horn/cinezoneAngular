import { Routes } from '@angular/router';
import { Home } from './home/home';
import { MoviesList } from './movies-list/movies-list';
import { MovieDetail } from './movie-detail/movie-detail';
import { MovieForm } from './movie-form/movie-form'; //login, profile, register
import { Login } from './login/login';
import { Register } from './register/register';

export const routes: Routes = [
  { path: '', component: Home }, //commencer pour le routes plus spécifiques (fixes : création, connexion, profil, etc.); ensuite, routes avec paramètres (:id, :slug, etc.); le dernier mettre le caractère générique **.
  { path: 'movies', component: MoviesList },
  { path: 'movies/create', component: MovieForm },
  { path: 'register', component: Register },
  { path: 'login', component: Login },
  { path: 'movies/:id', component: MovieDetail },
  { path: 'movies/:id/edit', component: MovieForm },
  { path: '**', redirectTo: '' }, //redirige vers la route d'origine (route vide).
];



