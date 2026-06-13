import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../services/auth.service';
import { ProfileService } from '../services/profile.service';

@Component({
  selector: 'app-login-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <h2 mat-dialog-title>Sign in</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content class="login-content">
        <mat-form-field appearance="outline">
          <mat-label>Username</mat-label>
          <input matInput formControlName="username" autocomplete="username" />
        </mat-form-field>
        <mat-form-field appearance="outline">
          <mat-label>Password</mat-label>
          <input matInput type="password" formControlName="password" autocomplete="current-password" />
        </mat-form-field>
        @if (error()) {
          <p class="login-error">{{ error() }}</p>
        }
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancel</button>
        <button mat-flat-button type="submit" [disabled]="form.invalid || busy()">
          @if (busy()) {
            <mat-spinner diameter="20" />
          } @else {
            Sign in
          }
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: `
    .login-content {
      display: flex;
      flex-direction: column;
      gap: 4px;
      min-width: 300px;
      padding-top: 8px;
    }
    .login-error {
      color: var(--mat-sys-error, #f2b8b5);
      margin: 0;
    }
  `,
})
export class LoginDialog {
  private auth = inject(AuthService);
  private profile = inject(ProfileService);
  private dialogRef = inject(MatDialogRef<LoginDialog>);
  private fb = inject(FormBuilder);

  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  readonly form = this.fb.nonNullable.group({
    username: ['', Validators.required],
    password: ['', Validators.required],
  });

  async submit(): Promise<void> {
    if (this.form.invalid) return;
    this.busy.set(true);
    this.error.set(null);
    try {
      const { username, password } = this.form.getRawValue();
      await this.auth.login(username, password);
      await this.profile.load();
      this.dialogRef.close(true);
    } catch {
      this.error.set('Incorrect username or password.');
    } finally {
      this.busy.set(false);
    }
  }
}
