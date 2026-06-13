import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatButtonToggleModule } from '@angular/material/button-toggle';
import { MatDialog } from '@angular/material/dialog';
import { MatDividerModule } from '@angular/material/divider';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSlideToggleModule } from '@angular/material/slide-toggle';
import { MatTableModule } from '@angular/material/table';
import Fuse from 'fuse.js';
import { MatSnackBar } from '@angular/material/snack-bar';
import { CATEGORIES, Category, MediaEntry, STATUSES, Status, statusSlug } from '../models';
import { ApiService } from '../services/api.service';
import { StarRatingComponent } from '../components/star-rating.component';
import { DetailResult, EntryDetailDialog } from '../dialogs/entry-detail.dialog';
import { EntryEditDialog } from '../dialogs/entry-edit.dialog';
import { ConfirmDialog } from '../dialogs/confirm.dialog';
import { EDIT_DIALOG_CONFIG } from '../dialogs/dialog-config';

type NumOperator = 'any' | 'gte' | 'lte' | 'eq';
type SortKey = 'title-asc' | 'title-desc' | 'year-desc' | 'year-asc' | 'score-desc' | 'score-asc';
type Combine = 'and' | 'or';

@Component({
  selector: 'app-browse',
  imports: [
    FormsModule,
    MatButtonModule,
    MatButtonToggleModule,
    MatDividerModule,
    MatIconModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSlideToggleModule,
    MatTableModule,
    StarRatingComponent,
  ],
  template: `
    <h1>Browse</h1>

    <div class="panel">
      <section class="block">
        <h3 class="block-title">Search</h3>
        <mat-form-field appearance="outline" class="search">
          <mat-label>Search by title</mat-label>
          <input matInput [ngModel]="query()" (ngModelChange)="query.set($event)" />
          <mat-icon matIconSuffix>search</mat-icon>
        </mat-form-field>
        <div class="fuzzy-row">
          <mat-slide-toggle [ngModel]="fuzzy()" (ngModelChange)="fuzzy.set($event)">
            Fuzzy search
          </mat-slide-toggle>
        </div>
      </section>

      <mat-divider />

      <section class="block">
        <h3 class="block-title">Sort &amp; scope</h3>
        <div class="grid">
          <div class="field">
            <span class="field-label">Sort by</span>
            <mat-form-field appearance="outline">
              <mat-select [ngModel]="sort()" (ngModelChange)="sort.set($event)">
                <mat-option value="title-asc">Title A–Z</mat-option>
                <mat-option value="title-desc">Title Z–A</mat-option>
                <mat-option value="year-desc">Year (newest)</mat-option>
                <mat-option value="year-asc">Year (oldest)</mat-option>
                <mat-option value="score-desc">Rating (high)</mat-option>
                <mat-option value="score-asc">Rating (low)</mat-option>
              </mat-select>
            </mat-form-field>
          </div>
          <div class="field">
            <span class="field-label">Type</span>
            <mat-form-field appearance="outline">
              <mat-select [ngModel]="type()" (ngModelChange)="setType($event)">
                <mat-option [value]="null">All</mat-option>
                @for (category of categories; track category) {
                  <mat-option [value]="category">{{ category }}</mat-option>
                }
              </mat-select>
            </mat-form-field>
          </div>
        </div>
      </section>

      <mat-divider />

      <section class="block">
        <div class="block-head">
          <h3 class="block-title">Filters</h3>
          <mat-button-toggle-group
            class="combine"
            [ngModel]="combine()"
            (ngModelChange)="combine.set($event)"
            hideSingleSelectionIndicator
          >
            <mat-button-toggle value="and">AND</mat-button-toggle>
            <mat-button-toggle value="or">OR</mat-button-toggle>
          </mat-button-toggle-group>
          <button mat-button (click)="reset()">
            <mat-icon>clear</mat-icon>
            Reset
          </button>
        </div>

        <div class="grid">
          <div class="field">
            <span class="field-label">Rating</span>
            <div class="op-val">
              <mat-form-field appearance="outline" class="op">
                <mat-select [ngModel]="ratingOp()" (ngModelChange)="ratingOp.set($event)">
                  <mat-option value="any">any</mat-option>
                  <mat-option value="gte">&ge;</mat-option>
                  <mat-option value="lte">&le;</mat-option>
                  <mat-option value="eq">=</mat-option>
                </mat-select>
              </mat-form-field>
              <mat-form-field appearance="outline" class="val">
                <input matInput type="number" min="1" max="10" [ngModel]="ratingVal()" (ngModelChange)="ratingVal.set($event)" [disabled]="ratingOp() === 'any'" />
              </mat-form-field>
            </div>
          </div>

          <div class="field">
            <span class="field-label">Year</span>
            <div class="op-val">
              <mat-form-field appearance="outline" class="op">
                <mat-select [ngModel]="yearOp()" (ngModelChange)="yearOp.set($event)">
                  <mat-option value="any">any</mat-option>
                  <mat-option value="gte">&ge;</mat-option>
                  <mat-option value="lte">&le;</mat-option>
                  <mat-option value="eq">=</mat-option>
                </mat-select>
              </mat-form-field>
              <mat-form-field appearance="outline" class="val">
                <input matInput type="number" [ngModel]="yearVal()" (ngModelChange)="yearVal.set($event)" [disabled]="yearOp() === 'any'" />
              </mat-form-field>
            </div>
          </div>

          @if (type() === 'Anime') {
            <div class="field">
              <span class="field-label">Status</span>
              <mat-form-field appearance="outline">
                <mat-select multiple [ngModel]="statusSel()" (ngModelChange)="statusSel.set($event)" placeholder="any">
                  @for (status of statuses; track status) {
                    <mat-option [value]="status">{{ status }}</mat-option>
                  }
                </mat-select>
              </mat-form-field>
            </div>
          }
        </div>
      </section>
    </div>

    <p class="result-count">{{ results().length }} result(s)</p>

    <table mat-table [dataSource]="results()" class="result-table">
      <ng-container matColumnDef="score">
        <th mat-header-cell *matHeaderCellDef>Rating</th>
        <td mat-cell *matCellDef="let entry"><app-star-rating [score]="entry.score" /></td>
      </ng-container>
      <ng-container matColumnDef="title">
        <th mat-header-cell *matHeaderCellDef>Title</th>
        <td mat-cell *matCellDef="let entry" class="title-cell">{{ entry.title }}</td>
      </ng-container>
      <ng-container matColumnDef="category">
        <th mat-header-cell *matHeaderCellDef>Type</th>
        <td mat-cell *matCellDef="let entry">{{ entry.category }}</td>
      </ng-container>
      <ng-container matColumnDef="listYear">
        <th mat-header-cell *matHeaderCellDef>Year</th>
        <td mat-cell *matCellDef="let entry">{{ entry.listYear }}</td>
      </ng-container>
      <ng-container matColumnDef="status">
        <th mat-header-cell *matHeaderCellDef>Status</th>
        <td mat-cell *matCellDef="let entry">
          @if (entry.status) {
            <span class="status status-{{ statusSlug(entry.status) }}">{{ entry.status }}</span>
          }
        </td>
      </ng-container>

      <tr mat-header-row *matHeaderRowDef="columns"></tr>
      <tr mat-row *matRowDef="let entry; columns: columns" class="entry-row" (click)="openDetail(entry)"></tr>
    </table>

    @if (results().length === 0) {
      <p class="empty-hint">No entries match these filters.</p>
    }
  `,
  styles: `
    h1 { font-weight: 400; letter-spacing: 1px; }
    .panel {
      background: rgba(255, 255, 255, 0.04);
      border-radius: 12px;
      padding: 8px 20px;
      margin-bottom: 16px;
    }
    .block {
      padding: 16px 0;
    }
    .block-title {
      margin: 0 0 12px;
      font-size: 0.8rem;
      font-weight: 600;
      text-transform: uppercase;
      letter-spacing: 1.2px;
      color: var(--mat-sys-primary, #80cbc4);
    }
    .block-head {
      display: flex;
      align-items: center;
      gap: 16px;
      margin-bottom: 12px;
      flex-wrap: wrap;
    }
    .block-head .block-title { margin: 0; }
    .combine { margin-left: auto; }
    .search { width: 100%; }
    .fuzzy-row { margin-top: 4px; }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 8px 20px;
      align-items: start;
    }
    .field {
      display: flex;
      flex-direction: column;
    }
    .field-label {
      font-size: 0.8rem;
      color: var(--mat-sys-on-surface-variant, #aaa);
      margin-bottom: 4px;
    }
    .field mat-form-field { width: 100%; }
    .op-val {
      display: flex;
      gap: 8px;
    }
    .op { width: 90px; flex: 0 0 90px; }
    .val { flex: 1 1 auto; }
    .result-count { color: var(--mat-sys-on-surface-variant, #aaa); }
    .result-table { width: 100%; }
    .title-cell { font-weight: 500; }
    .entry-row { cursor: pointer; }
    .entry-row:hover { background: rgba(255, 255, 255, 0.06); }
    .empty-hint {
      text-align: center;
      color: var(--mat-sys-on-surface-variant, #aaa);
      padding: 32px 0;
    }
    @media (max-width: 640px) {
      .mat-column-category,
      .mat-column-listYear { display: none; }
      tr.entry-row { height: auto; }
      td.mat-mdc-cell {
        padding-top: 14px;
        padding-bottom: 14px;
      }
    }
  `,
})
export class BrowseComponent implements OnInit {
  private api = inject(ApiService);
  private dialog = inject(MatDialog);
  private snackBar = inject(MatSnackBar);

  readonly categories = CATEGORIES;
  readonly statuses = STATUSES;
  readonly statusSlug = statusSlug;
  readonly columns = ['score', 'title', 'category', 'listYear', 'status'];

  readonly query = signal('');
  readonly fuzzy = signal(false);
  readonly sort = signal<SortKey>('title-asc');
  readonly type = signal<Category | null>(null);
  readonly ratingOp = signal<NumOperator>('any');
  readonly ratingVal = signal<number>(7);
  readonly yearOp = signal<NumOperator>('any');
  readonly yearVal = signal<number>(new Date().getFullYear());
  readonly statusSel = signal<Status[]>([]);
  readonly combine = signal<Combine>('and');

  ngOnInit(): void {
    if (this.api.entries().length === 0) this.api.reload();
  }

  readonly results = computed<MediaEntry[]>(() => {
    let items = this.api.entries();

    const type = this.type();
    if (type) items = items.filter((e) => e.category === type);

    const active = this.activeCriteria();
    if (active.length > 0) {
      const useAnd = this.combine() === 'and';
      items = items.filter((e) =>
        useAnd ? active.every((c) => c(e)) : active.some((c) => c(e))
      );
    }

    const query = this.query().trim();
    if (query) {
      if (this.fuzzy()) {
        const fuse = new Fuse(items, { keys: ['title'], threshold: 0.4, ignoreLocation: true });
        items = fuse.search(query).map((r) => r.item);
      } else {
        const lower = query.toLowerCase();
        items = items.filter((e) => e.title.toLowerCase().includes(lower));
      }
    }

    return this.sortItems(items);
  });

  private activeCriteria(): Array<(e: MediaEntry) => boolean> {
    const criteria: Array<(e: MediaEntry) => boolean> = [];

    const ratingOp = this.ratingOp();
    if (ratingOp !== 'any') {
      const v = Number(this.ratingVal());
      criteria.push((e) => compare(e.score, ratingOp, v));
    }
    const yearOp = this.yearOp();
    if (yearOp !== 'any') {
      const v = Number(this.yearVal());
      criteria.push((e) => compare(e.listYear, yearOp, v));
    }
    const statuses = this.statusSel();
    if (statuses.length > 0) {
      criteria.push((e) => e.status !== null && statuses.includes(e.status));
    }
    return criteria;
  }

  private sortItems(items: MediaEntry[]): MediaEntry[] {
    const copy = [...items];
    switch (this.sort()) {
      case 'title-asc':
        return copy.sort((a, b) => a.title.localeCompare(b.title));
      case 'title-desc':
        return copy.sort((a, b) => b.title.localeCompare(a.title));
      case 'year-desc':
        return copy.sort((a, b) => b.listYear - a.listYear || a.title.localeCompare(b.title));
      case 'year-asc':
        return copy.sort((a, b) => a.listYear - b.listYear || a.title.localeCompare(b.title));
      case 'score-desc':
        return copy.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
      case 'score-asc':
        return copy.sort((a, b) => a.score - b.score || a.title.localeCompare(b.title));
    }
  }

  openDetail(entry: MediaEntry): void {
    this.dialog
      .open<EntryDetailDialog, MediaEntry, DetailResult>(EntryDetailDialog, {
        data: entry,
        maxWidth: '720px',
      })
      .afterClosed()
      .subscribe((result) => {
        if (result === 'edit') this.openEdit(entry);
        if (result === 'delete') this.confirmDelete(entry);
      });
  }

  private openEdit(entry: MediaEntry): void {
    this.dialog
      .open(EntryEditDialog, { ...EDIT_DIALOG_CONFIG, data: entry })
      .afterClosed()
      .subscribe((saved) => {
        if (saved) this.snackBar.open(`"${entry.title}" updated.`, 'OK', { duration: 3000 });
      });
  }

  private confirmDelete(entry: MediaEntry): void {
    this.dialog
      .open(ConfirmDialog, {
        data: {
          title: 'Delete entry',
          message: `Delete "${entry.title}" (${entry.category}/${entry.listYear})?`,
          confirmLabel: 'Delete',
        },
      })
      .afterClosed()
      .subscribe(async (confirmed) => {
        if (!confirmed) return;
        try {
          await this.api.delete(entry.id);
          this.snackBar.open(`"${entry.title}" deleted.`, 'OK', { duration: 3000 });
        } catch {
          this.snackBar.open('Delete failed.', 'OK', { duration: 3000 });
        }
      });
  }

  setType(value: Category | null): void {
    this.type.set(value);
    if (value !== 'Anime') this.statusSel.set([]);
  }

  reset(): void {
    this.query.set('');
    this.fuzzy.set(false);
    this.sort.set('title-asc');
    this.type.set(null);
    this.ratingOp.set('any');
    this.yearOp.set('any');
    this.statusSel.set([]);
    this.combine.set('and');
  }
}

function compare(value: number, op: NumOperator, target: number): boolean {
  switch (op) {
    case 'gte':
      return value >= target;
    case 'lte':
      return value <= target;
    case 'eq':
      return value === target;
    default:
      return true;
  }
}
