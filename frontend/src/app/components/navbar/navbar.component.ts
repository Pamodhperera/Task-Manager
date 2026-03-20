import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-navbar',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, MatToolbarModule, MatButtonModule, MatIconModule],
  template: `
    <mat-toolbar color="primary">
      <mat-icon>task_alt</mat-icon>
      <span style="margin-left:8px; font-weight:500">Task Manager</span>
      <span class="spacer"></span>

      <ng-container *ngIf="authService.isLoggedIn$ | async; else guestLinks">
        <span class="username">
          <mat-icon style="font-size:18px;vertical-align:middle">person</mat-icon>
          {{ authService.getUser()?.username }}
        </span>
        <button mat-button routerLink="/tasks">
          <mat-icon>list</mat-icon> Tasks
        </button>
        <button mat-button routerLink="/tasks/new">
          <mat-icon>add</mat-icon> New Task
        </button>
        <button mat-button (click)="authService.logout()">
          <mat-icon>logout</mat-icon> Logout
        </button>
      </ng-container>

      <ng-template #guestLinks>
        <button mat-button routerLink="/login">Login</button>
        <button mat-raised-button routerLink="/register">Register</button>
      </ng-template>
    </mat-toolbar>
  `,
  styles: [`
    .spacer { flex: 1 1 auto; }
    .username { font-size: 14px; margin-right: 16px; opacity: 0.85; }
    mat-icon { vertical-align: middle; }
  `]
})
export class NavbarComponent {
  constructor(public authService: AuthService) {}
}
