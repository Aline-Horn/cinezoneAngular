import { Component } from '@angular/core';
import { MoviesList } from '../movies-list/movies-list';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [MoviesList],
  templateUrl: './home.html',
  styleUrl: './home.css',
})
export class Home {}
