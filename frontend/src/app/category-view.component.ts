import { Component, computed, inject, input } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatIconModule } from '@angular/material/icon';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { MediaEntry } from './models';
import { ApiService } from './services/api.service';
import { ConfirmDialog } from './dialogs/confirm.dialog';
import { DetailResult, EntryDetailDialog } from './dialogs/entry-detail.dialog';
import { EntryEditDialog } from './dialogs/entry-edit.dialog';
import { EDIT_DIALOG_CONFIG } from './dialogs/dialog-config';
import { StarRatingComponent } from './components/star-rating.component';

interface YearGroup {
  year: number;
  entries: MediaEntry[];
}

@Component({
  selector: 'app-category-view',
  imports: [MatTableModule, MatIconModule, StarRatingComponent],
  template: `
    @for (group of yearGroups(); track group.year) {
      <section class="year-section">
        <h2>{{ group.year }}</h2>
        <table mat-table [dataSource]="group.entries">
          <ng-container matColumnDef="yearNumber">
            <th mat-header-cell *matHeaderCellDef class="num-col">No. {{ group.year }}</th>
            <td mat-cell *matCellDef="let entry" class="num-col">{{ entry.yearNumber }}</td>
          </ng-container>

          <ng-container matColumnDef="title">
            <th mat-header-cell *matHeaderCellDef>Title</th>
            <td mat-cell *matCellDef="let entry" class="title-cell">{{ entry.title }}</td>
          </ng-container>

          <ng-container matColumnDef="overallNumber">
            <th mat-header-cell *matHeaderCellDef class="num-col">Overall</th>
            <td mat-cell *matCellDef="let entry" class="num-col">{{ entry.overallNumber }}</td>
          </ng-container>

          <ng-container matColumnDef="score">
            <th mat-header-cell *matHeaderCellDef>Rating</th>
            <td mat-cell *matCellDef="let entry">
              <app-star-rating [score]="entry.score" />
            </td>
          </ng-container>

          <tr mat-header-row *matHeaderRowDef="columns"></tr>
          <tr
            mat-row
            *matRowDef="let entry; columns: columns"
            class="entry-row"
            (click)="openDetail(entry)"
          ></tr>
        </table>
      </section>
    } @empty {
      <p class="empty-hint">No entries found.</p>
    }
  `,
  styles: `
    .year-section {
      margin-bottom: 32px;
    }
    h2 {
      font-weight: 400;
      letter-spacing: 1px;
      border-bottom: 1px solid var(--mat-sys-outline-variant, #444);
      padding-bottom: 6px;
    }
    table {
      width: 100%;
      border-radius: 8px;
      overflow: hidden;
    }
    .num-col {
      width: 100px;
      text-align: center;
    }
    .title-cell {
      font-weight: 500;
    }
    .entry-row {
      cursor: pointer;
    }
    .entry-row:hover {
      background: rgba(255, 255, 255, 0.06);
    }
    .empty-hint {
      text-align: center;
      color: var(--mat-sys-on-surface-variant, #aaa);
      padding: 48px 0;
    }
    @media (max-width: 640px) {
      tr.entry-row { height: auto; }
      td.mat-mdc-cell {
        padding-top: 14px;
        padding-bottom: 14px;
      }
      .year-section { margin-bottom: 44px; }
    }
  `,
})
export class CategoryViewComponent {
  private dialog = inject(MatDialog);
  private api = inject(ApiService);
  private snackBar = inject(MatSnackBar);

  readonly entries = input.required<MediaEntry[]>();
  readonly columns = ['yearNumber', 'title', 'overallNumber', 'score'];

  readonly yearGroups = computed<YearGroup[]>(() => {
    const byYear = new Map<number, MediaEntry[]>();
    for (const entry of this.entries()) {
      const group = byYear.get(entry.listYear) ?? [];
      group.push(entry);
      byYear.set(entry.listYear, group);
    }
    return [...byYear.entries()]
      .sort(([a], [b]) => b - a)
      .map(([year, entries]) => ({
        year,
        entries: entries.sort((a, b) => a.yearNumber - b.yearNumber),
      }));
  });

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
}
