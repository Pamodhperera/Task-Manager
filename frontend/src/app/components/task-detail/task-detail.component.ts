import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatChipsModule } from '@angular/material/chips';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDividerModule } from '@angular/material/divider';
import { TaskService } from '../../services/task.service';
import { Task } from '../../models/task.model';

@Component({
  selector: 'app-task-detail',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    MatCardModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatChipsModule,
    MatSnackBarModule, MatDividerModule
  ],
  template: `
    <div class="detail-container">
      <div class="back-link">
        <button mat-button routerLink="/tasks">
          <mat-icon>arrow_back</mat-icon> Back to Tasks
        </button>
      </div>

      <div class="spinner-container" *ngIf="loading">
        <mat-spinner></mat-spinner>
      </div>

      <mat-card *ngIf="task && !loading" class="detail-card">
        <mat-card-header>
          <mat-card-title>{{ task.title }}</mat-card-title>
          <mat-card-subtitle>
            <span [class]="'status-badge status-' + task.status">
              <mat-icon style="font-size:14px;vertical-align:middle">
                {{ getStatusIcon(task.status) }}
              </mat-icon>
              {{ formatStatus(task.status) }}
            </span>
          </mat-card-subtitle>
        </mat-card-header>

        <mat-divider></mat-divider>

        <mat-card-content class="content">
          <div class="detail-section">
            <h3><mat-icon>description</mat-icon> Description</h3>
            <p *ngIf="task.description">{{ task.description }}</p>
            <p class="muted" *ngIf="!task.description">No description provided.</p>
          </div>

          <div class="detail-section dates">
            <div>
              <mat-icon>calendar_today</mat-icon>
              <strong>Created:</strong> {{ task.createdAt | date:'medium' }}
            </div>
            <div>
              <mat-icon>update</mat-icon>
              <strong>Updated:</strong> {{ task.updatedAt | date:'medium' }}
            </div>
          </div>
        </mat-card-content>

        <mat-divider></mat-divider>

        <mat-card-actions>
          <button mat-raised-button color="primary" [routerLink]="['/tasks/edit', task.id]">
            <mat-icon>edit</mat-icon> Edit Task
          </button>
          <button mat-raised-button color="warn" (click)="deleteTask()">
            <mat-icon>delete</mat-icon> Delete
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .detail-container { max-width:700px; margin:0 auto; }
    .back-link { margin-bottom:16px; }
    .detail-card { padding:8px; }
    .spinner-container { display:flex; justify-content:center; padding:60px; }
    .content { padding-top:16px; }
    .detail-section { margin-bottom:24px; }
    .detail-section h3 { display:flex; align-items:center; gap:6px; font-size:16px; color:#555; margin-bottom:8px; }
    .dates { display:flex; flex-direction:column; gap:8px; font-size:14px; color:#666; }
    .dates div { display:flex; align-items:center; gap:6px; }
    .muted { color:#aaa; font-style:italic; }
    .status-badge { padding:4px 12px; border-radius:12px; font-size:13px; font-weight:500; }
    .status-badge.status-TO_DO { background:#eceff1; color:#546e7a; }
    .status-badge.status-IN_PROGRESS { background:#e3f2fd; color:#1565c0; }
    .status-badge.status-DONE { background:#e8f5e9; color:#2e7d32; }
  `]
})
export class TaskDetailComponent implements OnInit {
  task: Task | null = null;
  loading = false;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private taskService: TaskService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id') || '';
    this.loading = true;
    this.taskService.getTaskById(id).subscribe({
      next: (task) => { this.task = task; this.loading = false; },
      error: () => {
        this.snackBar.open('Task not found', 'Close', { duration: 3000 });
        this.router.navigate(['/tasks']);
      }
    });
  }

  formatStatus(status: string): string {
    return status.replace('_', ' ');
  }

  getStatusIcon(status: string): string {
    const icons: Record<string, string> = {
      'TO_DO': 'radio_button_unchecked',
      'IN_PROGRESS': 'pending',
      'DONE': 'check_circle'
    };
    return icons[status] || 'help';
  }

  deleteTask(): void {
    if (!this.task) return;
    if (confirm(`Delete "${this.task.title}"?`)) {
      this.taskService.deleteTask(this.task.id).subscribe({
        next: () => {
          this.snackBar.open('Task deleted', 'Close', { duration: 2000 });
          this.router.navigate(['/tasks']);
        },
        error: () => this.snackBar.open('Failed to delete', 'Close', { duration: 3000 })
      });
    }
  }
}
