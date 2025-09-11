import { Component } from '@angular/core';
import { User } from '../common/user.interface';
import { AuthService } from '../common/auth-service';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-profile',
  imports: [RouterLink],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile {
  user!: User;
  constructor(private authService: AuthService) {}

  ngOnInit() {
    this.authService.profile().subscribe({
      next: (profileUser) => {
        this.user = profileUser;
      },
      error: () => {
        alert ('Enter your login');
      },
    });
  }
}
