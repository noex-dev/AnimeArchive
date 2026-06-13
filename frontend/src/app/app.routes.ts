import { Routes } from '@angular/router';
import { HomeComponent } from './pages/home.component';
import { BrowseComponent } from './pages/browse.component';

export const routes: Routes = [
  { path: '', component: HomeComponent, title: 'AnimeArchive' },
  { path: 'browse', component: BrowseComponent, title: 'AnimeArchive · Browse' },
  { path: '**', redirectTo: '' },
];
