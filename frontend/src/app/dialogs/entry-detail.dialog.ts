import { Component, inject } from '@angular/core';
import { DatePipe } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MediaEntry, coverUrl, statusSlug } from '../models';
import { AuthService } from '../services/auth.service';
import { StarRatingComponent } from '../components/star-rating.component';

export type DetailResult = 'edit' | 'delete' | undefined;

@Component({
  selector: 'app-entry-detail-dialog',
  imports: [DatePipe, MatDialogModule, MatButtonModule, MatIconModule, StarRatingComponent],
  template: `
    <h2 mat-dialog-title>{{ entry.title }}</h2>
    <mat-dialog-content>
      <div class="detail-layout">
        <img
          class="cover"
          [src]="coverUrl(entry.imageUrl)"
          [alt]="entry.title"
          referrerpolicy="no-referrer"
          loading="lazy"
        />
        <div class="facts">
          <div class="fact"><span>Category</span>{{ entry.category }}</div>
          <div class="fact"><span>Year</span>{{ entry.listYear }}</div>
          <div class="fact">
            <span>Rating</span>
            <app-star-rating [score]="entry.score" [showValue]="true" [wrap]="false" />
          </div>
          <div class="fact"><span>No. {{ entry.listYear }}</span>{{ entry.yearNumber }}</div>
          <div class="fact"><span>Overall</span>{{ entry.overallNumber }}</div>
          <div class="fact"><span>Added</span>{{ entry.entryDate | date: 'dd MMM yyyy' }}</div>
          @if (entry.episodes !== null) {
            <div class="fact"><span>Episodes</span>{{ entry.episodes }}</div>
          }
          @if (entry.seasons !== null) {
            <div class="fact"><span>Seasons</span>{{ entry.seasons }}</div>
          }
          @if (entry.status) {
            <div class="fact">
              <span>Status</span>
              <span class="status status-{{ statusSlug(entry.status) }}">{{ entry.status }}</span>
            </div>
          }
          @if (entry.continuationNote) {
            <div class="fact"><span>Note</span>{{ entry.continuationNote }}</div>
          }
        </div>
      </div>
      <p class="description">{{ entry.description }}</p>
    </mat-dialog-content>
    <mat-dialog-actions align="end">
      @if (auth.isLoggedIn()) {
        <button mat-button (click)="dialogRef.close('delete')">
          <mat-icon>delete</mat-icon>
          Delete
        </button>
        <button mat-button (click)="dialogRef.close('edit')">
          <mat-icon>edit</mat-icon>
          Edit
        </button>
      }
      <button mat-flat-button mat-dialog-close>Close</button>
    </mat-dialog-actions>
  `,
  styles: `
    .detail-layout {
      display: flex;
      gap: 24px;
      align-items: flex-start;
    }
    .cover {
      width: 180px;
      border-radius: 8px;
      flex-shrink: 0;
      box-shadow: 0 4px 16px rgba(0, 0, 0, 0.5);
    }
    .facts {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .fact {
      display: flex;
      align-items: center;
    }
    .fact span:first-child {
      display: inline-block;
      width: 120px;
      color: var(--mat-sys-on-surface-variant, #aaa);
      font-size: 0.85rem;
    }
    .description {
      margin-top: 20px;
      line-height: 1.6;
      white-space: pre-line;
    }
    @media (max-width: 600px) {
      .detail-layout {
        flex-direction: column;
        align-items: center;
      }
    }
  `,
})
export class EntryDetailDialog {
  readonly entry = inject<MediaEntry>(MAT_DIALOG_DATA);
  readonly auth = inject(AuthService);
  readonly dialogRef = inject(MatDialogRef<EntryDetailDialog, DetailResult>);
  readonly coverUrl = coverUrl;
  readonly statusSlug = statusSlug;
}
