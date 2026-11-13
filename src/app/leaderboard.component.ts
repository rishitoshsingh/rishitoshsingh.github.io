import { Component, computed, signal } from '@angular/core';
import { LEADERBOARD, LeaderboardEntry } from './data/leaderboard';

type Group = 'frontier' | 'small';
type Metric = 'pass1' | 'pass3';

type Row = LeaderboardEntry & { key: string; label: string; ours: boolean; value: number };

const SMALL = /-(1\.7|4|8)B$/;

// Interactive view of the τ-Emotion-Bench leaderboard snapshot: one bar per agent, switchable by
// user simulator, metric and model class.
@Component({
  selector: 'app-leaderboard',
  standalone: true,
  template: `
    <div class="controls">
      <div class="seg" role="group" aria-label="Model class">
        <button type="button" [attr.aria-pressed]="group() === 'frontier'" (click)="group.set('frontier')">
          Frontier models
        </button>
        <button type="button" [attr.aria-pressed]="group() === 'small'" (click)="group.set('small')">
          8B fine-tunes
        </button>
      </div>
      <div class="seg" role="group" aria-label="Metric">
        <button type="button" [attr.aria-pressed]="metric() === 'pass1'" (click)="metric.set('pass1')">
          Avg&#64;3
        </button>
        <button type="button" [attr.aria-pressed]="metric() === 'pass3'" (click)="metric.set('pass3')">
          Pass^3
        </button>
      </div>
      <div class="seg" role="group" aria-label="Simulated user">
        @for (agent of agents; track agent.id) {
          <button type="button" [attr.aria-pressed]="user() === agent.id" (click)="user.set(agent.id)">
            {{ agent.short }} user
          </button>
        }
      </div>
    </div>

    <p class="headline">{{ headline() }}</p>

    <ol class="bars">
      @for (row of rows(); track row.key) {
        <li [class.ours]="row.ours" tabindex="0">
          <span class="name">
            {{ row.label }}
            @if (row.ours) {
              <span class="tag">ours</span>
            }
          </span>
          <span class="track">
            <span class="bar" [style.width.%]="row.value"></span>
            <span class="value" [style.left.%]="row.value">{{ row.value.toFixed(1) }}</span>
          </span>
          <span class="tip" role="tooltip">
            <strong>{{ row.model }}</strong>
            <span>{{ row.provider }} · {{ row.thinking ? 'thinking' : 'non-thinking' }}</span>
            <span>Avg&#64;3 {{ row.pass1.toFixed(1) }}% · Pass^3 {{ row.pass3.toFixed(1) }}%</span>
            <span>Loses {{ (row.pass1 - row.pass3).toFixed(1) }} pts to inconsistency</span>
          </span>
        </li>
      }
    </ol>

    <div class="axis" aria-hidden="true">
      <span></span>
      <span class="ticks"><i>0</i><i>25</i><i>50</i><i>75</i><i>100%</i></span>
    </div>

    <p class="note">
      <span class="key"><i class="swatch ours"></i>Trained on our Tracer data</span>
      <span class="key"><i class="swatch"></i>Other models</span>
      <span>{{ metricNote() }} Snapshot {{ updated }}.</span>
      <a href="https://tau-emotion-bench.github.io/leaderboard.html" target="_blank" rel="noreferrer">
        Full leaderboard ↗
      </a>
    </p>
  `,
  styles: `
    :host { display: block; }
    .controls { display: flex; flex-wrap: wrap; gap: 0.5rem 0.75rem; }
    .seg {
      display: inline-flex; padding: 3px; border: 1px solid var(--border); border-radius: 999px;
      background: var(--bg-deep);
    }
    .seg button {
      padding: 0.3rem 0.8rem; border: 0; border-radius: 999px; background: transparent;
      color: var(--muted); font: inherit; font-size: 0.82rem; font-weight: 600; cursor: pointer;
    }
    .seg button[aria-pressed='true'] { background: var(--panel); color: var(--ink-strong); box-shadow: 0 1px 3px rgba(0,0,0,.15); }
    .headline { margin: 1rem 0 0.75rem; font-size: 1rem; color: var(--ink-strong); }
    .bars { list-style: none; margin: 0; padding: 0; }
    .bars li {
      position: relative; display: grid; grid-template-columns: minmax(8rem, 13.5rem) 1fr;
      align-items: center; gap: 0.75rem; padding: 3px 0; margin: 0; border-radius: 6px; outline: 0;
    }
    .name { font-size: 0.85rem; color: var(--ink); text-align: right; overflow-wrap: anywhere; line-height: 1.25; }
    .ours .name { color: var(--ink-strong); font-weight: 700; }
    .tag {
      margin-left: 0.3rem; padding: 0 0.4rem; border-radius: 999px; font-size: 0.65rem; font-weight: 700;
      letter-spacing: 0.06em; text-transform: uppercase; color: var(--panel); background: var(--accent-strong);
      vertical-align: 0.1em;
    }
    .track { position: relative; height: 16px; margin-right: 2.6rem; background: var(--viz-track); border-radius: 0 4px 4px 0; }
    .bar {
      position: absolute; inset: 0 auto 0 0; border-radius: 0 4px 4px 0; background: var(--viz-context);
      transition: width 0.45s cubic-bezier(.2,.7,.2,1);
    }
    .ours .bar {
      background-color: var(--accent-strong);
      background-image: repeating-linear-gradient(135deg, transparent 0 5px, rgba(255,255,255,.28) 5px 7px);
    }
    .value {
      position: absolute; top: 50%; transform: translateY(-50%); padding-left: 0.4rem;
      font-size: 0.8rem; font-variant-numeric: tabular-nums; color: var(--ink-strong);
      transition: left 0.45s cubic-bezier(.2,.7,.2,1);
    }
    .bars li:hover, .bars li:focus-visible { background: var(--viz-track); }
    .tip {
      display: none; position: absolute; z-index: 5; left: min(14.5rem, 40%); top: calc(100% + 2px);
      flex-direction: column; gap: 0.1rem; padding: 0.55rem 0.75rem; border: 1px solid var(--border);
      border-radius: 8px; background: var(--panel); box-shadow: var(--shadow); font-size: 0.8rem;
      color: var(--ink); pointer-events: none; white-space: nowrap;
    }
    .tip strong { color: var(--ink-strong); }
    .bars li:hover .tip, .bars li:focus-visible .tip { display: flex; }
    .axis { display: grid; grid-template-columns: minmax(8rem, 13.5rem) 1fr; gap: 0.75rem; margin-top: 0.3rem; }
    .ticks { display: flex; justify-content: space-between; margin-right: 2.6rem; border-top: 1px solid var(--border); padding-top: 0.2rem; }
    .ticks i { font-style: normal; font-size: 0.72rem; color: var(--muted); width: 0; display: flex; justify-content: center; white-space: nowrap; }
    .ticks i:first-child { justify-content: flex-start; }
    .ticks i:last-child { justify-content: flex-end; }
    .note { display: flex; flex-wrap: wrap; gap: 0.3rem 1rem; margin-top: 0.9rem; font-size: 0.8rem; color: var(--muted); }
    .note a { color: var(--accent-strong); }
    .key { display: inline-flex; align-items: center; gap: 0.35rem; color: var(--ink); }
    .swatch { width: 0.8rem; height: 0.8rem; border-radius: 3px; background: var(--viz-context); }
    .swatch.ours {
      background-color: var(--accent-strong);
      background-image: repeating-linear-gradient(135deg, transparent 0 3px, rgba(255,255,255,.3) 3px 5px);
    }
    @media (max-width: 600px) {
      .bars li, .axis { grid-template-columns: 6.5rem 1fr; gap: 0.5rem; }
      .name { font-size: 0.74rem; }
      .tip { left: 0; white-space: normal; }
      .ticks i:nth-child(even) { visibility: hidden; }
    }
    @media (prefers-reduced-motion: reduce) { .bar, .value { transition: none; } }
  `,
})
export class LeaderboardComponent {
  protected readonly updated = LEADERBOARD.updated;
  protected readonly agents = LEADERBOARD.userAgents.map((agent) => ({
    id: agent.id,
    short: agent.name.replace(/-235B.*/, ''),
  }));

  protected readonly group = signal<Group>('frontier');
  protected readonly metric = signal<Metric>('pass1');
  protected readonly user = signal(LEADERBOARD.userAgents[0].id);

  protected readonly rows = computed<Row[]>(() => {
    const agent = LEADERBOARD.userAgents.find((a) => a.id === this.user())!;
    const metric = this.metric();
    const small = this.group() === 'small';
    return agent.entries
      .filter((e) =>
        small
          ? e.model.endsWith('-8B')
          : !SMALL.test(e.model) || e.model === 'Tracer-High-8B',
      )
      .map((e) => ({
        ...e,
        key: `${e.model}|${e.thinking}`,
        label: this.label(e, agent.entries),
        ours: e.model.startsWith('Tracer-'),
        value: e[metric],
      }))
      .sort((a, b) => b.value - a.value);
  });

  protected readonly headline = computed(() => {
    const rows = this.rows();
    const best = rows[0];
    const metric = this.metric() === 'pass1' ? 'of tasks on average' : 'of tasks in all three tries';
    if (this.group() === 'frontier') {
      return `Even the best frontier agent, ${best.label}, solves only ${best.value.toFixed(1)}% ${metric} when the user is emotional.`;
    }
    const base = rows.find((r) => r.model === 'Qwen3-8B');
    const tracer = rows.find((r) => r.model === 'Tracer-High-8B');
    if (!base || !tracer) {
      return '';
    }
    const rivals = rows.filter((r) => !r.ours && r !== base);
    const lead =
      rivals.length && rivals.every((r) => r.value < tracer.value)
        ? ', ahead of every other training method at this size'
        : '';
    return `Fine-tuning Qwen3-8B on Tracer trajectories lifts it from ${base.value.toFixed(1)}% to ${tracer.value.toFixed(1)}%${lead}.`;
  });

  protected readonly metricNote = computed(() =>
    this.metric() === 'pass1'
      ? 'Avg@3: mean success rate over three trials.'
      : 'Pass^3: share of tasks solved in all three trials.',
  );

  // Two entries share a name when a model was run with and without thinking.
  private label(entry: LeaderboardEntry, all: LeaderboardEntry[]): string {
    const name = entry.model.replace(/-(Instruct|Thinking)-2507$/, '');
    const twin = all.some(
      (o) => o !== entry && o.model.replace(/-(Instruct|Thinking)-2507$/, '') === name,
    );
    return twin ? `${name} (${entry.thinking ? 'thinking' : 'no thinking'})` : name;
  }
}
