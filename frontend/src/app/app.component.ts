import { Component, OnInit, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatToolbarModule } from '@angular/material/toolbar';
import { MatTooltipModule } from '@angular/material/tooltip';
import { ApiService } from './services/api.service';
import { AuthService } from './services/auth.service';
import { ProfileService } from './services/profile.service';
import { LoginDialog } from './dialogs/login.dialog';
import { ProfileDialog, ProfileResult } from './dialogs/profile.dialog';
import { EntryEditDialog } from './dialogs/entry-edit.dialog';
import { ConfirmDialog } from './dialogs/confirm.dialog';
import { EDIT_DIALOG_CONFIG } from './dialogs/dialog-config';

@Component({
  selector: 'app-root',
  imports: [
    RouterOutlet,
    RouterLink,
    MatToolbarModule,
    MatButtonModule,
    MatIconModule,
    MatMenuModule,
    MatTooltipModule,
  ],
  template: `
    <mat-toolbar class="toolbar">
      <a class="brand" routerLink="/">AnimeArchive</a>
      <span class="spacer"></span>

      <div class="desktop-actions">
        <a mat-button routerLink="/browse">
          <mat-icon>tune</mat-icon>
          Browse
        </a>
        @if (auth.isLoggedIn()) {
          <button mat-flat-button (click)="openAdd()">
            <mat-icon>add</mat-icon>
            Add entry
          </button>
        }
        <button mat-icon-button [matMenuTriggerFor]="backupMenu" matTooltip="Backup">
          <mat-icon>backup</mat-icon>
        </button>
        @if (auth.isLoggedIn()) {
          <button mat-icon-button class="avatar-btn" (click)="openProfile()" matTooltip="Profile">
            @if (profile.profile().avatarDataUrl) {
              <img class="avatar" [src]="profile.profile().avatarDataUrl" alt="Profile" />
            } @else {
              <mat-icon>account_circle</mat-icon>
            }
          </button>
        } @else {
          <button mat-icon-button (click)="openLogin()" matTooltip="Sign in">
            <mat-icon>login</mat-icon>
          </button>
        }
      </div>

      <button mat-icon-button class="burger" [matMenuTriggerFor]="mobileMenu" aria-label="Menu">
        <mat-icon>menu</mat-icon>
      </button>
    </mat-toolbar>

    <mat-menu #backupMenu="matMenu">
      <button mat-menu-item (click)="downloadBackup()">
        <mat-icon>download</mat-icon>
        Download backup
      </button>
      @if (auth.isLoggedIn()) {
        <button mat-menu-item (click)="restoreInput.click()">
          <mat-icon>restore</mat-icon>
          Restore from file…
        </button>
      }
    </mat-menu>

    <mat-menu #mobileMenu="matMenu">
      <a mat-menu-item routerLink="/browse">
        <mat-icon>tune</mat-icon>
        Browse
      </a>
      @if (auth.isLoggedIn()) {
        <button mat-menu-item (click)="openAdd()">
          <mat-icon>add</mat-icon>
          Add entry
        </button>
      }
      <button mat-menu-item (click)="downloadBackup()">
        <mat-icon>download</mat-icon>
        Download backup
      </button>
      @if (auth.isLoggedIn()) {
        <button mat-menu-item (click)="restoreInput.click()">
          <mat-icon>restore</mat-icon>
          Restore from file…
        </button>
        <button mat-menu-item (click)="openProfile()">
          <mat-icon>account_circle</mat-icon>
          Profile
        </button>
      } @else {
        <button mat-menu-item (click)="openLogin()">
          <mat-icon>login</mat-icon>
          Sign in
        </button>
      }
    </mat-menu>

    <input #restoreInput type="file" accept="application/json,.json" hidden (change)="onRestoreFile($event)" />

    <main>
      <router-outlet />
    </main>

    <footer>© 2026 AnimeArchive. No rights reserved.</footer>
  `,
  styles: `
    .toolbar {
      position: sticky;
      top: 0;
      z-index: 10;
      gap: 8px;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.4);
    }
    .brand {
      font-weight: 700;
      letter-spacing: 2px;
      color: inherit;
      text-decoration: none;
    }
    .spacer {
      flex: 1;
    }
    .desktop-actions {
      display: flex;
      align-items: center;
      gap: 4px;
    }
    .avatar,
    .avatar-btn .avatar {
      width: 32px;
      height: 32px;
      border-radius: 50%;
      object-fit: cover;
    }
    .burger {
      display: none;
    }
    main {
      max-width: 1100px;
      margin: 0 auto;
      padding: 24px 16px 48px;
    }
    footer {
      text-align: center;
      padding: 16px;
      color: var(--mat-sys-on-surface-variant, #888);
      font-size: 0.85rem;
    }
    @media (max-width: 640px) {
      .desktop-actions {
        display: none;
      }
      .burger {
        display: inline-flex;
      }
    }
  `,
})
export class AppComponent implements OnInit {
  readonly api = inject(ApiService);
  readonly auth = inject(AuthService);
  readonly profile = inject(ProfileService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  ngOnInit(): void {
    this.profile.load();
  }

  openAdd(): void {
    this.dialog
      .open(EntryEditDialog, { ...EDIT_DIALOG_CONFIG, data: null })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) this.snackBar.open('Entry created.', 'OK', { duration: 3000 });
      });
  }

  openLogin(): void {
    this.dialog
      .open(LoginDialog)
      .afterClosed()
      .subscribe((loggedIn) => {
        if (loggedIn) {
          this.snackBar.open(`Signed in as ${this.profile.profile().displayName}.`, 'OK', { duration: 3000 });
        }
      });
  }

  openProfile(): void {
    this.dialog
      .open<ProfileDialog, void, ProfileResult>(ProfileDialog)
      .afterClosed()
      .subscribe((result) => {
        if (result === 'saved') this.snackBar.open('Profile saved.', 'OK', { duration: 3000 });
        if (result === 'logout') this.snackBar.open('Signed out — read-only.', 'OK', { duration: 3000 });
      });
  }

  downloadBackup(): void {
    this.api.downloadBackup().catch(() => {
      this.snackBar.open('Download failed.', 'OK', { duration: 3000 });
    });
  }

  onRestoreFile(event: Event): void {
    const input = event.target as HTMLInputElement;
    const file = input.files?.[0];
    input.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      let parsed: unknown;
      try {
        parsed = JSON.parse(reader.result as string);
      } catch {
        this.snackBar.open('That file is not valid JSON.', 'OK', { duration: 4000 });
        return;
      }
      this.confirmRestore(parsed);
    };
    reader.readAsText(file);
  }

  private confirmRestore(backup: unknown): void {
    this.dialog
      .open(ConfirmDialog, {
        data: {
          title: 'Restore from backup',
          message: 'This replaces the entire current dataset with the uploaded backup. Continue?',
          confirmLabel: 'Restore',
        },
      })
      .afterClosed()
      .subscribe(async (confirmed) => {
        if (!confirmed) return;
        try {
          const count = await this.api.restore(backup);
          this.snackBar.open(`Restored ${count} entries.`, 'OK', { duration: 4000 });
        } catch {
          this.snackBar.open('Restore failed — backup rejected.', 'OK', { duration: 4000 });
        }
      });
  }
}
