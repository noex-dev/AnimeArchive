import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { MediaEntry, MediaEntryRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);

  readonly entries = signal<MediaEntry[]>([]);
  readonly loading = signal(false);

  async reload(): Promise<void> {
    this.loading.set(true);
    try {
      this.entries.set(await firstValueFrom(this.http.get<MediaEntry[]>('/api/entries')));
    } finally {
      this.loading.set(false);
    }
  }

  async create(request: MediaEntryRequest): Promise<MediaEntry> {
    const entry = await firstValueFrom(this.http.post<MediaEntry>('/api/entries', request));
    await this.reload();
    return entry;
  }

  async update(id: number, request: MediaEntryRequest): Promise<MediaEntry> {
    const entry = await firstValueFrom(this.http.put<MediaEntry>(`/api/entries/${id}`, request));
    await this.reload();
    return entry;
  }

  async delete(id: number): Promise<void> {
    await firstValueFrom(this.http.delete<void>(`/api/entries/${id}`));
    await this.reload();
  }

  async downloadBackup(): Promise<void> {
    const blob = await firstValueFrom(this.http.get('/api/export', { responseType: 'blob' }));
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'animearchive-backup.json';
    anchor.click();
    URL.revokeObjectURL(url);
  }

  async restore(backup: unknown): Promise<number> {
    const result = await firstValueFrom(
      this.http.post<{ restored: number }>('/api/restore', backup)
    );
    await this.reload();
    return result.restored;
  }
}
