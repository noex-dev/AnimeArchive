import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { AuthService } from '../services/auth.service';
import { ProfileService } from '../services/profile.service';

export type ProfileResult = 'saved' | 'logout' | undefined;

@Component({
  selector: 'app-profile-dialog',
  imports: [
    FormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatIconModule,
    MatProgressSpinnerModule,
  ],
  template: `
    <h2 mat-dialog-title>Profile</h2>
    <mat-dialog-content class="profile-content">
      <div class="avatar-row">
        <div class="avatar-preview">
          @if (avatar()) {
            <img [src]="avatar()" alt="Avatar" />
          } @else {
            <mat-icon>account_circle</mat-icon>
          }
        </div>
        <div class="avatar-actions">
          <button mat-stroked-button type="button" (click)="fileInput.click()">
            <mat-icon>upload</mat-icon>
            Upload image
          </button>
          @if (avatar()) {
            <button mat-button type="button" (click)="avatar.set(null)">Remove</button>
          }
          <input
            #fileInput
            type="file"
            accept="image/*"
            hidden
            (change)="onFile($event)"
          />
        </div>
      </div>

      <mat-form-field appearance="outline" class="full">
        <mat-label>Display name</mat-label>
        <input matInput [(ngModel)]="name" />
      </mat-form-field>

      @if (error()) {
        <p class="form-error">{{ error() }}</p>
      }
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      <button mat-button class="logout" type="button" (click)="logout()">
        <mat-icon>logout</mat-icon>
        Log out
      </button>
      <span class="spacer"></span>
      <button mat-button type="button" mat-dialog-close>Cancel</button>
      <button mat-flat-button type="button" (click)="save()" [disabled]="busy() || !name().trim()">
        @if (busy()) {
          <mat-spinner diameter="20" />
        } @else {
          Save
        }
      </button>
    </mat-dialog-actions>
  `,
  styles: `
    .profile-content {
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-width: min(360px, 80vw);
      padding-top: 8px;
    }
    .avatar-row {
      display: flex;
      align-items: center;
      gap: 16px;
    }
    .avatar-preview {
      width: 72px;
      height: 72px;
      border-radius: 50%;
      overflow: hidden;
      background: rgba(255, 255, 255, 0.08);
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
    }
    .avatar-preview img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
    .avatar-preview mat-icon {
      font-size: 48px;
      width: 48px;
      height: 48px;
      color: var(--mat-sys-on-surface-variant, #999);
    }
    .avatar-actions {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 4px;
    }
    .full {
      width: 100%;
    }
    .spacer {
      flex: 1;
    }
    .logout {
      color: #e57373;
    }
    .form-error {
      color: var(--mat-sys-error, #f2b8b5);
      margin: 0;
    }
  `,
})
export class ProfileDialog {
  private auth = inject(AuthService);
  private profileService = inject(ProfileService);
  private dialogRef = inject(MatDialogRef<ProfileDialog, ProfileResult>);

  readonly name = signal(this.profileService.profile().displayName);
  readonly avatar = signal<string | null>(this.profileService.profile().avatarDataUrl);
  readonly busy = signal(false);
  readonly error = signal<string | null>(null);

  onFile(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => this.downscale(reader.result as string);
    reader.readAsDataURL(file);
  }

  private downscale(dataUrl: string): void {
    const img = new Image();
    img.onload = () => {
      const max = 256;
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(img.width * scale);
      canvas.height = Math.round(img.height * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        this.avatar.set(dataUrl);
        return;
      }
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      this.avatar.set(canvas.toDataURL('image/jpeg', 0.85));
    };
    img.onerror = () => this.error.set('Could not read that image.');
    img.src = dataUrl;
  }

  async save(): Promise<void> {
    if (!this.name().trim()) return;
    this.busy.set(true);
    this.error.set(null);
    try {
      await this.profileService.save({ displayName: this.name().trim(), avatarDataUrl: this.avatar() });
      this.dialogRef.close('saved');
    } catch {
      this.error.set('Saving failed.');
    } finally {
      this.busy.set(false);
    }
  }

  logout(): void {
    this.auth.logout();
    this.dialogRef.close('logout');
  }
}
