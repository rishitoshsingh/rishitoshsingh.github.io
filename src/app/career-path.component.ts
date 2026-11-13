import { Component } from '@angular/core';

const START = 2016;
const END = 2027;

type Span = { label: string; detail: string; from: number; to: number; kind: 'study' | 'work'; now?: boolean };

// Year + (month - 1) / 12.
const at = (year: number, month: number) => year + (month - 1) / 12;

const SPANS: Span[] = [
  { label: 'BTech, Computer Science', detail: 'AKTU · 2016 – 2020', from: at(2016, 8), to: at(2020, 9), kind: 'study' },
  { label: 'MS, CS · ASU', detail: 'Arizona State · Jan 2024 – 2026', from: at(2024, 1), to: at(2026, 5), kind: 'study' },
  { label: 'Applied ML', detail: 'Techlearn · Jul 2020 – Jun 2022', from: at(2020, 7), to: at(2022, 6), kind: 'work' },
  { label: 'ML Engineer', detail: 'Tiger Analytics · Jun 2022 – Dec 2023', from: at(2022, 6), to: at(2023, 12), kind: 'work' },
  { label: 'LLM research', detail: 'ASU labs · Feb 2025 – now', from: at(2025, 2), to: at(2026, 11), kind: 'work', now: true },
];

const PAPERS = [
  { year: at(2020, 6), title: 'Amplificatory neuron in complex domain · Arabian J. Sci. Eng. 2020' },
  { year: at(2023, 1), title: 'Quaternionic neuron model · Complex & Intelligent Systems 2023' },
  { year: at(2026, 3), title: 'VLMs and player engagement · EMNLP 2026' },
  { year: at(2026, 8), title: 'CAST · EMNLP 2026' },
  { year: at(2026, 10), title: 'τ-Emotion-Bench · NeurIPS 2026 Workshop' },
];

const pct = (year: number) => ((year - START) / (END - START)) * 100;

// Ten years on one axis: degrees, jobs and papers.
@Component({
  selector: 'app-career-path',
  standalone: true,
  template: `
    <div class="scroll">
      <div class="chart" role="img" [attr.aria-label]="summary">
        @for (lane of lanes; track lane.name) {
          <div class="lane">
            <span class="lane-name">{{ lane.name }}</span>
            <div class="plot">
              @for (span of lane.spans; track span.label) {
                <span
                  class="span"
                  [class.study]="span.kind === 'study'"
                  [class.now]="span.now"
                  [style.left.%]="pct(span.from)"
                  [style.width.%]="pct(span.to) - pct(span.from)"
                  [title]="span.label + ' · ' + span.detail"
                >
                  <b>{{ span.label }}</b>
                  <small>{{ span.detail }}</small>
                </span>
              }
            </div>
          </div>
        }
        <div class="lane">
          <span class="lane-name">Papers</span>
          <div class="plot papers">
            @for (paper of papers; track paper.title) {
              <span class="paper" tabindex="0" [style.left.%]="pct(paper.year)">
                <span class="tip">{{ paper.title }}</span>
              </span>
            }
          </div>
        </div>
        <div class="lane axis" aria-hidden="true">
          <span class="lane-name"></span>
          <div class="plot">
            @for (year of years; track year) {
              <span class="tick" [style.left.%]="pct(year)">{{ year }}</span>
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: `
    :host { display: block; }
    .scroll { overflow-x: auto; padding-bottom: 0.25rem; }
    .chart { min-width: 680px; }
    .lane { display: grid; grid-template-columns: 4.5rem 1fr; align-items: center; }
    .lane + .lane { margin-top: 6px; }
    .lane-name { font-size: 0.72rem; font-weight: 700; letter-spacing: 0.1em; text-transform: uppercase; color: var(--muted); }
    .plot {
      position: relative; height: 3.1rem; border-radius: 8px;
      background: repeating-linear-gradient(90deg, var(--border) 0 1px, transparent 1px calc(100% / 11));
    }
    .span {
      position: absolute; top: 0; bottom: 0; display: flex; flex-direction: column; justify-content: center;
      padding: 0 0.55rem; border-radius: 8px; overflow: hidden; white-space: nowrap;
      background: var(--accent-strong); color: var(--panel); box-shadow: inset 0 0 0 2px var(--bg);
    }
    .span.study { background: color-mix(in srgb, var(--accent-strong) 20%, var(--panel)); color: var(--ink-strong); }
    .span.now { border-radius: 8px 0 0 8px; -webkit-mask-image: linear-gradient(90deg, #000 85%, transparent); mask-image: linear-gradient(90deg, #000 85%, transparent); }
    .span b { font-size: 0.82rem; line-height: 1.2; overflow: hidden; text-overflow: ellipsis; }
    .span small { font-size: 0.68rem; opacity: 0.85; overflow: hidden; text-overflow: ellipsis; }
    .papers { height: 1.6rem; }
    .paper {
      position: absolute; top: 50%; width: 12px; height: 12px; margin: -6px 0 0 -6px; border-radius: 50%;
      background: var(--ink-strong); box-shadow: 0 0 0 2px var(--bg); outline: 0; cursor: default;
    }
    .paper:hover, .paper:focus-visible { transform: scale(1.35); background: var(--accent-strong); }
    .tip {
      display: none; position: absolute; right: -6px; bottom: calc(100% + 8px); padding: 0.4rem 0.6rem;
      border: 1px solid var(--border); border-radius: 8px; background: var(--panel); box-shadow: var(--shadow);
      font-size: 0.75rem; color: var(--ink); white-space: nowrap; pointer-events: none;
    }
    .paper:hover .tip, .paper:focus-visible .tip { display: block; }
    .axis .plot { height: 1.2rem; background: none; }
    .tick { position: absolute; top: 0; font-size: 0.72rem; color: var(--muted); transform: translateX(-50%); }
    .tick:first-child { transform: none; }
  `,
})
export class CareerPathComponent {
  protected readonly pct = pct;
  protected readonly papers = PAPERS;
  protected readonly years = Array.from({ length: END - START }, (_, i) => START + i);
  protected readonly lanes = [
    { name: 'Study', spans: SPANS.filter((s) => s.kind === 'study') },
    { name: 'Work', spans: SPANS.filter((s) => s.kind === 'work') },
  ];
  protected readonly summary =
    'Timeline from 2016 to 2026. ' + SPANS.map((s) => `${s.label}, ${s.detail}`).join('. ') + '. Five papers between 2020 and 2026.';
}
