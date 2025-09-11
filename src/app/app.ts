import { Component, signal } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { Navbar } from './navbar/navbar';
import { AuthService } from './common/auth-service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Navbar], //navbar est là parce qu'elle apparaît sur chaque page; formsmodule, verifier c´est je le dois mettre ici.
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('cinezoneAngular');
   constructor(private authService: AuthService) {}
  ngOnInit() {
    this.authService.refreshProfile();
  }
}
