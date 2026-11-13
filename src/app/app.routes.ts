import { Routes } from '@angular/router';
import { PortfolioHomeComponent } from './portfolio-home.component';
import { TauEmotionComponent } from './tau-emotion.component';

export const routes: Routes = [
  { path: '', component: PortfolioHomeComponent, title: 'Rishitosh Kumar Singh · ML engineer' },
  {
    path: 'tau-emotion',
    component: TauEmotionComponent,
    title: 'τ-Emotion-Bench case study · Rishitosh Kumar Singh'
  },
  { path: '**', redirectTo: '' }
];
