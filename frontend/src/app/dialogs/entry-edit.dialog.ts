import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HttpErrorResponse } from '@angular/common/http';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatSelectModule } from '@angular/material/select';
import {
  CATEGORIES,
  STATUSES,
  Category,
  MediaEntry,
  MediaEntryRequest,
  Status,
} from '../models';
import { ApiService } from '../services/api.service';
import { StarRatingComponent } from '../components/star-rating.component';

@Component({
  selector: 'app-entry-edit-dialog',
  imports: [
    ReactiveFormsModule,
    MatDialogModule,
    MatButtonModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatIconModule,
    MatProgressSpinnerModule,
    StarRatingComponent,
  ],
  template: `
    <h2 mat-dialog-title>{{ entry ? 'Edit entry' : 'Add entry' }}</h2>
    <form [formGroup]="form" (ngSubmit)="submit()">
      <mat-dialog-content class="edit-content">
        <div class="row">
          <mat-form-field appearance="outline">
            <mat-label>Category</mat-label>
            <mat-select formControlName="category">
              @for (category of categories; track category) {
                <mat-option [value]="category">{{ category }}</mat-option>
              }
            </mat-select>
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Year</mat-label>
            <input matInput type="number" formControlName="listYear" />
          </mat-form-field>
          <mat-form-field appearance="outline">
            <mat-label>Date added</mat-label>
            <input matInput [value]="entryDateLabel()" readonly disabled />
            <mat-icon matIconSuffix>event</mat-icon>
          </mat-form-field>
        </div>

        <mat-form-field appearance="outline" class="full">
          <mat-label>Title</mat-label>
          <input matInput formControlName="title" />
        </mat-form-field>

        <div class="row align">
          <div class="rating-field">
            <label>Rating</label>
            <app-star-rating
              [readonly]="false"
              [showValue]="true"
              [score]="scoreValue()"
              (scoreChange)="scoreValue.set($event)"
            />
          </div>
          <mat-form-field appearance="outline" class="grow">
            <mat-label>Cover URL</mat-label>
            <input matInput formControlName="imageUrl" />
          </mat-form-field>
        </div>

        @if (isSeries()) {
          <div class="row">
            <mat-form-field appearance="outline">
              <mat-label>Episodes</mat-label>
              <input matInput type="number" min="0" formControlName="episodes" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Seasons</mat-label>
              <input matInput type="number" min="0" formControlName="seasons" />
            </mat-form-field>
            <mat-form-field appearance="outline">
              <mat-label>Status</mat-label>
              <mat-select formControlName="status">
                @for (status of statuses; track status) {
                  <mat-option [value]="status">{{ status }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
          </div>
          @if (showNote()) {
            <mat-form-field appearance="outline" class="full">
              <mat-label>Continuation note (optional)</mat-label>
              <input matInput formControlName="continuationNote" placeholder="e.g. Season 4 released!" />
            </mat-form-field>
          }
        }

        <mat-form-field appearance="outline" class="full">
          <mat-label>Description</mat-label>
          <textarea matInput rows="6" formControlName="description"></textarea>
        </mat-form-field>

        @if (error()) {
          <p class="form-error">{{ error() }}</p>
        }
      </mat-dialog-content>
      <mat-dialog-actions align="end">
        <button mat-button type="button" mat-dialog-close>Cancel</button>
        <button mat-flat-button type="submit" [disabled]="form.invalid || scoreValue() < 1 || busy()">
          @if (busy()) {
            <mat-spinner diameter="20" />
          } @else {
            Save
          }
        </button>
      </mat-dialog-actions>
    </form>
  `,
  styles: `
    .edit-content {
      display: flex;
      flex-direction: column;
      padding-top: 8px;
    }
    .row {
      display: flex;
      gap: 12px;
      flex-wrap: wrap;
    }
    .row > mat-form-field {
      flex: 1 1 160px;
      min-width: 0;
    }
    .row.align {
      align-items: center;
    }
    .grow {
      flex: 3 1 260px;
    }
    .full {
      width: 100%;
    }
    .rating-field {
      display: flex;
      flex-direction: column;
      gap: 4px;
      padding-bottom: 20px;
    }
    .rating-field label {
      font-size: 0.75rem;
      color: var(--mat-sys-on-surface-variant, #aaa);
    }
    .form-error {
      color: var(--mat-sys-error, #f2b8b5);
      margin: 0;
    }
  `,
})
export class EntryEditDialog {
  private api = inject(ApiService);
  private dialogRef = inject(MatDialogRef<EntryEditDialog, boolean>);
  private fb = inject(FormBuilder);

  readonly entry = inject<MediaEntry | null>(MAT_DIALOG_DATA);
  readonly categories = CATEGORIES;
  readonly statuses = STATUSES;

  readonly busy = signal(false);
  readonly error = signal<string | null>(null);
  readonly scoreValue = signal<number>(this.entry?.score ?? 0);

  readonly form = this.fb.nonNullable.group({
    category: [(this.entry?.category ?? 'Anime') as Category, Validators.required],
    title: [this.entry?.title ?? '', Validators.required],
    listYear: [this.entry?.listYear ?? new Date().getFullYear(), Validators.required],
    entryDate: [{ value: this.entry ? parseIsoDate(this.entry.entryDate) : new Date(), disabled: true }, Validators.required],
    imageUrl: [this.entry?.imageUrl ?? ''],
    description: [this.entry?.description ?? '', Validators.required],
    episodes: [this.entry?.episodes ?? 0, Validators.min(0)],
    seasons: [this.entry?.seasons ?? 0, Validators.min(0)],
    status: [(this.entry?.status ?? 'Unknown') as Status],
    continuationNote: [this.entry?.continuationNote ?? ''],
  });

  private categoryValue = signal<Category>(this.form.controls.category.value);
  private statusValue = signal<Status>(this.form.controls.status.value);

  constructor() {
    this.form.controls.category.valueChanges.subscribe((value) => this.categoryValue.set(value));
    this.form.controls.status.valueChanges.subscribe((value) => this.statusValue.set(value));
  }

  isSeries(): boolean {
    return this.categoryValue() === 'Anime';
  }

  showNote(): boolean {
    return this.isSeries() && this.statusValue() !== 'Finished' && this.statusValue() !== 'Cancelled';
  }

  entryDateLabel(): string {
    return this.form.controls.entryDate.value.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  }

  async submit(): Promise<void> {
    if (this.form.invalid || this.scoreValue() < 1) return;
    this.busy.set(true);
    this.error.set(null);

    const value = this.form.getRawValue();
    const series = this.isSeries();
    const request: MediaEntryRequest = {
      category: value.category,
      title: value.title.trim(),
      listYear: Number(value.listYear),
      entryDate: toIsoDate(value.entryDate),
      score: this.scoreValue(),
      imageUrl: value.imageUrl.trim(),
      description: value.description,
      episodes: series ? Number(value.episodes) || 0 : null,
      seasons: series ? Number(value.seasons) || 0 : null,
      status: series ? value.status : null,
      continuationNote: series && this.showNote() ? value.continuationNote.trim() || null : null,
    };

    try {
      if (this.entry) {
        await this.api.update(this.entry.id, request);
      } else {
        await this.api.create(request);
      }
      this.dialogRef.close(true);
    } catch (e) {
      const httpError = e as HttpErrorResponse;
      this.error.set(httpError.error?.message ?? 'Saving failed.');
    } finally {
      this.busy.set(false);
    }
  }
}

function toIsoDate(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

function parseIsoDate(iso: string): Date {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}
