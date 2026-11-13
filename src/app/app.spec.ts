import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { App } from './app';
import { LeaderboardComponent } from './leaderboard.component';
import { PortfolioHomeComponent } from './portfolio-home.component';

describe('App', () => {
  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([])]
    }).compileComponents();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(App);
    expect(fixture.componentInstance).toBeTruthy();
  });

  it('should render the home page', async () => {
    const fixture = TestBed.createComponent(PortfolioHomeComponent);
    await fixture.whenStable();
    const compiled = fixture.nativeElement as HTMLElement;
    expect(compiled.querySelector('h1')?.textContent).toContain('Rishitosh Kumar Singh');
    expect(compiled.querySelectorAll('.project').length).toBe(3);
  });

  it('should rank the leaderboard and mark Tracer models', async () => {
    const fixture = TestBed.createComponent(LeaderboardComponent);
    await fixture.whenStable();
    const rows = Array.from((fixture.nativeElement as HTMLElement).querySelectorAll('.bars li'));
    const values = rows.map((row) => Number(row.querySelector('.value')?.textContent));
    expect(values[0]).toBe(55.9);
    expect(values).toEqual([...values].sort((a, b) => b - a));
    expect(rows.filter((row) => row.classList.contains('ours')).length).toBe(1);
  });
});
