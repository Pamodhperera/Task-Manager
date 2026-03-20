import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatChipsModule } from '@angular/material/chips';
import { MatSelectModule } from '@angular/material/select';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MatDialogModule, MatDialog } from '@angular/material/dialog';
import { MatTooltipModule } from '@angular/material/tooltip';
import { FormsModule } from '@angular/forms';
import { TaskService } from '../../services/task.service';
import { Task, TaskStatus } from '../../models/task.model';

@Component({
  selector: 'app-task-list',
  standalone: true,
  imports: [
    CommonModule, RouterLink, FormsModule,
    MatCardModule, MatButtonModule, MatIconModule,
    MatChipsModule, MatSelectModule, MatFormFieldModule,
    MatProgressSpinnerModule, MatSnackBarModule, MatDialogModule, MatTooltipModule
  ],
  template: `
    <div class="page-header">
      <h1><mat-icon>assignment</mat-icon> My Tasks</h1>
      <button mat-raised-button color="primary" routerLink="/tasks/new">
        <mat-icon>add</mat-icon> New Task
      </button>
    </div>

    <!-- Filter bar -->
    <div class="filter-bar">
      <mat-form-field appearance="outline">
        <mat-label>Filter by status</mat-label>
        <mat-select [(ngModel)]="selectedStatus" (ngModelChange)="onFilterChange()">
          <mat-option value="">All</mat-option>
          <mat-option value="TO_DO">To Do</mat-option>
          <mat-option value="IN_PROGRESS">In Progress</mat-option>
          <mat-option value="DONE">Done</mat-option>
        </mat-select>
      </mat-form-field>
      <span class="task-count">{{ tasks.length }} task(s)</span>
    </div>

    <!-- Loading -->
    <div class="spinner-container" *ngIf="loading">
      <mat-spinner></mat-spinner>
    </div>

    <!-- Empty state -->
    <div class="empty-state" *ngIf="!loading && tasks.length === 0">
      <mat-icon>inbox</mat-icon>
      <p>No tasks found. Create your first task!</p>
      <button mat-raised-button color="primary" routerLink="/tasks/new">
        <mat-icon>add</mat-icon> Create Task
      </button>
    </div>

    <!-- Task grid -->
    <div class="task-grid" *ngIf="!loading && tasks.length > 0">
      <mat-card class="task-card" *ngFor="let task of tasks" [class]="'status-' + task.status.toLowerCase().replace('_','-')">
        <mat-card-header>
          <mat-card-title>{{ task.title }}</mat-card-title>
          <mat-card-subtitle>
            <span [class]="'status-badge status-' + task.status">{{ formatStatus(task.status) }}</span>
          </mat-card-subtitle>
        </mat-card-header>

        <mat-card-content>
          <p class="description" *ngIf="task.description">{{ task.description }}</p>
          <p class="description muted" *ngIf="!task.description">No description</p>
          <small class="date">Created: {{ task.createdAt | date:'mediumDate' }}</small>
        </mat-card-content>

        <mat-card-actions>
          <button mat-icon-button color="primary" [routerLink]="['/tasks', task.id]" matTooltip="View details">
            <mat-icon>visibility</mat-icon>
          </button>
          <button mat-icon-button [routerLink]="['/tasks/edit', task.id]" matTooltip="Edit">
            <mat-icon>edit</mat-icon>
          </button>
          <button mat-icon-button color="warn" (click)="confirmDelete(task)" matTooltip="Delete">
            <mat-icon>delete</mat-icon>
          </button>
        </mat-card-actions>
      </mat-card>
    </div>
  `,
  styles: [`
    .page-header { display:flex; justify-content:space-between; align-items:center; margin-bottom:16px; }
    .page-header h1 { display:flex; align-items:center; gap:8px; margin:0; font-size:24px; }
    .filter-bar { display:flex; align-items:center; gap:16px; margin-bottom:20px; }
    .task-count { color:#666; font-size:14px; }
    .task-grid { display:grid; grid-template-columns:repeat(auto-fill, minmax(300px, 1fr)); gap:16px; }
    .task-card { border-left:4px solid #ccc; transition:box-shadow .2s; }
    .task-card:hover { box-shadow: 0 4px 16px rgba(0,0,0,0.12); }
    .task-card.status-to-do { border-left-color: #90a4ae; }
    .task-card.status-in-progress { border-left-color: #42a5f5; }
    .task-card.status-done { border-left-color: #66bb6a; }
    .description { font-size:14px; color:#555; margin:8px 0; min-height:20px;
                   overflow:hidden; text-overflow:ellipsis; display:-webkit-box;
                   -webkit-line-clamp:2; -webkit-box-orient:vertical; }
    .description.muted { color:#aaa; font-style:italic; }
    .date { color:#999; font-size:12px; }
    .status-badge { padding:3px 10px; border-radius:12px; font-size:12px; font-weight:500; }
    .status-badge.status-TO_DO { background:#eceff1; color:#546e7a; }
    .status-badge.status-IN_PROGRESS { background:#e3f2fd; color:#1565c0; }
    .status-badge.status-DONE { background:#e8f5e9; color:#2e7d32; }
    .spinner-container { display:flex; justify-content:center; padding:40px; }
    .empty-state { text-align:center; padding:60px 20px; color:#999; }
    .empty-state mat-icon { font-size:64px; width:64px; height:64px; }
    .empty-state p { font-size:16px; margin:16px 0; }
  `]
})
export class TaskListComponent implements OnInit {
  tasks: Task[] = [];
  loading = false;
  selectedStatus = '';

  constructor(
    private taskService: TaskService,
    private snackBar: MatSnackBar,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    this.loadTasks();
  }

  loadTasks(): void {
    this.loading = true;
    const status = this.selectedStatus as TaskStatus | undefined;
    this.taskService.getTasks(status || undefined).subscribe({
      next: (tasks) => { this.tasks = tasks; this.loading = false; },
      error: () => { this.loading = false; this.snackBar.open('Failed to load tasks', 'Close', { duration: 3000 }); }
    });
  }

  onFilterChange(): void {
    this.loadTasks();
  }

  formatStatus(status: TaskStatus): string {
    return status.replace('_', ' ');
  }

  confirmDelete(task: Task): void {
    if (confirm(`Delete "${task.title}"?`)) {
      this.taskService.deleteTask(task.id).subscribe({
        next: () => {
          this.tasks = this.tasks.filter(t => t.id !== task.id);
          this.snackBar.open('Task deleted', 'Close', { duration: 2000 });
        },
        error: () => this.snackBar.open('Failed to delete task', 'Close', { duration: 3000 })
      });
    }
  }
}
