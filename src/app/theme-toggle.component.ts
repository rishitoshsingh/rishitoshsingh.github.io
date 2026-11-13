import { Component } from '@angular/core';

@Component({
  selector: 'app-theme-toggle',
  standalone: true,
  template: `
    <button type="button" (click)="toggle()" aria-label="Toggle dark mode">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <path fill="currentColor" d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Zm0 2v16a8 8 0 0 1 0-16Z" />
      </svg>
    </button>
  `,
  styles: `
    button {
      display: grid; place-items: center; width: 2.25rem; height: 2.25rem; padding: 0;
      border: 1px solid var(--border); border-radius: 50%; background: var(--panel);
      color: var(--ink-strong); cursor: pointer;
    }
    svg { width: 1.15rem; height: 1.15rem; }
  `,
})
export class ThemeToggleComponent {
  protected toggle(): void {
    const root = document.documentElement;
    const dark = root.dataset['theme']
      ? root.dataset['theme'] === 'dark'
      : matchMedia('(prefers-color-scheme: dark)').matches;
    root.dataset['theme'] = dark ? 'light' : 'dark';
    try {
      localStorage.setItem('theme', root.dataset['theme']);
    } catch {}
  }
}
