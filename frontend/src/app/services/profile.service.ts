import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';

export interface Profile {
  displayName: string;
  avatarDataUrl: string | null;
}

@Injectable({ providedIn: 'root' })
export class ProfileService {
  private http = inject(HttpClient);

  readonly profile = signal<Profile>({ displayName: 'Admin', avatarDataUrl: null });

  async load(): Promise<void> {
    try {
      this.profile.set(await firstValueFrom(this.http.get<Profile>('/api/profile')));
    } catch {
      this.profile.set({ displayName: 'Admin', avatarDataUrl: null });
    }
  }

  async save(profile: Profile): Promise<void> {
    const saved = await firstValueFrom(this.http.put<Profile>('/api/profile', profile));
    this.profile.set(saved);
  }
}
