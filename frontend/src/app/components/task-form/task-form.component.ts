import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute, RouterLink } from '@angular/router';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { TaskService } from '../../services/task.service';

@Component({
  selector: 'app-task-form',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    MatCardModule, MatFormFieldModule, MatInputModule,
    MatSelectModule, MatButtonModule, MatIconModule,
    MatProgressSpinnerModule, MatSnackBarModule
  ],
  template: `
    <div class="form-container">
      <mat-card>
        <mat-card-header>
          <mat-card-title>
            <mat-icon>{{ isEditMode ? 'edit' : 'add_task' }}</mat-icon>
            {{ isEditMode ? 'Edit Task' : 'Create New Task' }}
          </mat-card-title>
        </mat-card-header>

        <mat-card-content>
          <div class="spinner-container" *ngIf="fetchingTask">
            <mat-spinner diameter="40"></mat-spinner>
          </div>

          <form [formGroup]="taskForm" (ngSubmit)="onSubmit()" *ngIf="!fetchingTask">
            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Title *</mat-label>
              <input matInput formControlName="title" placeholder="Task title" maxlength="100">
              <mat-hint align="end">{{ taskForm.get('title')?.value?.length || 0 }}/100</mat-hint>
              <mat-error *ngIf="taskForm.get('title')?.hasError('required')">Title is required</mat-error>
              <mat-error *ngIf="taskForm.get('title')?.hasError('maxlength')">Max 100 characters</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Description</mat-label>
              <textarea matInput formControlName="description" placeholder="Describe the task..."
                        rows="4" maxlength="500"></textarea>
              <mat-hint align="end">{{ taskForm.get('description')?.value?.length || 0 }}/500</mat-hint>
              <mat-error *ngIf="taskForm.get('description')?.hasError('maxlength')">Max 500 characters</mat-error>
            </mat-form-field>

            <mat-form-field appearance="outline" class="full-width">
              <mat-label>Status</mat-label>
              <mat-select formControlName="status">
                <mat-option value="TO_DO">To Do</mat-option>
                <mat-option value="IN_PROGRESS">In Progress</mat-option>
                <mat-option value="DONE">Done</mat-option>
              </mat-select>
            </mat-form-field>

            <div class="error-message" *ngIf="errorMessage">
              <mat-icon>error_outline</mat-icon> {{ errorMessage }}
            </div>

            <div class="form-actions">
              <button mat-button type="button" routerLink="/tasks">
                <mat-icon>arrow_back</mat-icon> Cancel
              </button>
              <button mat-raised-button color="primary" type="submit" [disabled]="loading || taskForm.invalid">
                <mat-spinner diameter="18" *ngIf="loading" style="display:inline-block;margin-right:6px"></mat-spinner>
                <mat-icon *ngIf="!loading">{{ isEditMode ? 'save' : 'add' }}</mat-icon>
                {{ isEditMode ? 'Update Task' : 'Create Task' }}
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `,
  styles: [`
    .form-container { max-width:600px; margin:0 auto; }
    .full-width { width:100%; margin-bottom:16px; }
    .form-actions { display:flex; justify-content:flex-end; gap:12px; margin-top:8px; }
    .error-message { color:#f44336; display:flex; align-items:center; gap:6px;
                     font-size:14px; margin-bottom:12px; }
    .spinner-container { display:flex; justify-content:center; padding:40px; }
    mat-card-title { display:flex; align-items:center; gap:8px; }
  `]
})
export class TaskFormComponent implements OnInit {
  taskForm: FormGroup;
  isEditMode = false;
  taskId = '';
  loading = false;
  fetchingTask = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private taskService: TaskService,
    private router: Router,
    private route: ActivatedRoute,
    private snackBar: MatSnackBar
  ) {
    this.taskForm = this.fb.group({
      title: ['', [Validators.required, Validators.maxLength(100)]],
      description: ['', [Validators.maxLength(500)]],
      status: ['TO_DO', Validators.required]
    });
  }

  ngOnInit(): void {
    this.taskId = this.route.snapshot.paramMap.get('id') || '';
    if (this.taskId) {
      this.isEditMode = true;
      this.fetchingTask = true;
      this.taskService.getTaskById(this.taskId).subscribe({
        next: (task) => {
          this.taskForm.patchValue(task);
          this.fetchingTask = false;
        },
        error: () => {
          this.snackBar.open('Task not found', 'Close', { duration: 3000 });
          this.router.navigate(['/tasks']);
        }
      });
    }
  }

  onSubmit(): void {
    if (this.taskForm.invalid) return;
    this.loading = true;
    this.errorMessage = '';

    const request$ = this.isEditMode
      ? this.taskService.updateTask(this.taskId, this.taskForm.value)
      : this.taskService.createTask(this.taskForm.value);

    request$.subscribe({
      next: () => {
        const msg = this.isEditMode ? 'Task updated!' : 'Task created!';
        this.snackBar.open(msg, 'Close', { duration: 2500 });
        this.router.navigate(['/tasks']);
      },
      error: (err) => {
        this.errorMessage = err.error?.message || 'Failed to save task.';
        this.loading = false;
      }
    });
  }
}
