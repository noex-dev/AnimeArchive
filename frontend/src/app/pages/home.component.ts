import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatInputModule } from '@angular/material/input';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatTabsModule } from '@angular/material/tabs';
import { CategoryViewComponent } from '../category-view.component';
import { CATEGORIES, MediaEntry } from '../models';
import { ApiService } from '../services/api.service';

@Component({
  selector: 'app-home',
  imports: [
    FormsModule,
    MatIconModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatProgressBarModule,
    CategoryViewComponent,
  ],
  template: `
    @if (api.loading()) {
      <mat-progress-bar mode="indeterminate" />
    }

    <div class="filters">
      <mat-form-field appearance="outline" class="search">
        <mat-label>Search entries…</mat-label>
        <input matInput [ngModel]="search()" (ngModelChange)="search.set($event)" />
        <mat-icon matIconSuffix>search</mat-icon>
      </mat-form-field>
    </div>

    <mat-tab-group dynamicHeight>
      @for (category of categories; track category) {
        <mat-tab label="{{ category }} ({{ countFor(category) }})">
          <app-category-view [entries]="entriesFor(category)" />
        </mat-tab>
      }
    </mat-tab-group>
  `,
  styles: `
    .filters {
      display: flex;
      gap: 12px;
      align-items: center;
      flex-wrap: wrap;
      margin-bottom: 8px;
    }
    .search {
      flex: 1 1 280px;
    }
  `,
})
export class HomeComponent implements OnInit {
  readonly api = inject(ApiService);
  private snackBar = inject(MatSnackBar);

  readonly categories = CATEGORIES;
  readonly search = signal('');

  private readonly filtered = computed<MediaEntry[]>(() => {
    const query = this.search().toLowerCase().trim();
    if (!query) return this.api.entries();
    return this.api.entries().filter((entry) => entry.title.toLowerCase().includes(query));
  });

  ngOnInit(): void {
    if (this.api.entries().length === 0) {
      this.api.reload().catch(() => {
        this.snackBar.open('Could not load data.', 'OK', { duration: 5000 });
      });
    }
  }

  entriesFor(category: string): MediaEntry[] {
    return this.filtered().filter((entry) => entry.category === category);
  }

  countFor(category: string): number {
    return this.entriesFor(category).length;
  }
}
