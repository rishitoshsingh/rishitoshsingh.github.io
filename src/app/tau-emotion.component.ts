import { DOCUMENT } from '@angular/common';
import { Component, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterLink } from '@angular/router';
import { LEADERBOARD } from './data/leaderboard';
import { LeaderboardComponent } from './leaderboard.component';
import { ThemeToggleComponent } from './theme-toggle.component';

// Benchmark statistics per domain, from Table 2 of the paper.
const DOMAINS = [
  { name: 'Airline', read: 8, write: 6, tasks: 70 },
  { name: 'Retail', read: 9, write: 7, tasks: 70 },
  { name: 'Telecom', read: 12, write: 6, tasks: 70 },
  { name: 'Telehealth', read: 18, write: 5, tasks: 70 },
  { name: 'School', read: 9, write: 4, tasks: 50 },
  { name: 'Basketball', read: 17, write: 3, tasks: 50 },
  { name: 'Restaurant', read: 9, write: 6, tasks: 50 },
  { name: 'Travel', read: 9, write: 7, tasks: 50 },
  { name: 'Movie', read: 13, write: 3, tasks: 50 },
  { name: 'Bank', read: 13, write: 9, tasks: 50 },
];

const HEAT_MODELS = [
  'DeepSeek-V4.1-Flash',
  'GLM-5.3',
  'Qwen3.8-27B',
  'Kimi-K2.7-Code',
  'Gemma-4-31B-it',
  'Tracer-High-8B',
  'Qwen3-8B',
];

@Component({
  selector: 'app-tau-emotion',
  standalone: true,
  imports: [RouterLink, LeaderboardComponent, ThemeToggleComponent],
  templateUrl: './tau-emotion.component.html',
  styleUrl: './tau-emotion.component.css'
})
export class TauEmotionComponent {
  protected readonly title =
    'τ-Emotion-Bench: Exposing the Interaction Fragility of LLM Agents through Real-World User Emotions';
  protected readonly authors = [
    { name: 'Rishitosh Kumar Singh', me: true, mark: '*' },
    { name: 'Amir Saeidi', me: false, mark: '*†' },
    { name: 'Shamanthak Hegde', me: false, mark: '*' },
    { name: 'Shrinidhi Kumbhar', me: false, mark: '' },
    { name: 'Chitta Baral', me: false, mark: '' }
  ];

  protected readonly links = [
    { label: 'Paper', href: 'https://arxiv.org/abs/2610.19560' },
    { label: 'Leaderboard', href: 'https://tau-emotion-bench.github.io/leaderboard.html' },
    { label: 'Dataset', href: 'https://huggingface.co/tau-emotion-bench/datasets' },
    { label: 'Models', href: 'https://huggingface.co/tau-emotion-bench/models' },
    { label: 'Code', href: 'https://github.com/sahsaeedi/tau-emotion-bench' },
    { label: 'Project site', href: 'https://tau-emotion-bench.github.io/' }
  ];

  protected readonly statistics = [
    { value: '580', label: 'verified tasks' },
    { value: '10', label: 'domains' },
    { value: '173', label: 'tools' },
    { value: '22', label: 'emotions' },
    { value: '594', label: 'emotion conditions' },
    { value: '1,958', label: 'training trajectories' }
  ];

  protected readonly stages = [
    { name: 'Dependency graphs', text: 'Valid tool transitions per domain, manually verified.' },
    { name: 'Trace sampling', text: 'Executable multi-step workflows, including multi-intent tasks.' },
    { name: 'Reverse refinement', text: 'Each trace becomes a natural user instruction with goals and preferences.' },
    { name: 'Emotion mixing', text: 'A task-specific feeling is mapped to one of 594 emotion conditions.' },
    { name: 'Verification', text: 'Executability and policy checks, plus manual review of all 580 tasks.' }
  ];

  protected readonly emotions = ['Anger', 'Disgust', 'Enjoyment', 'Fear', 'Sadness'];

  protected readonly domains = DOMAINS;
  protected readonly maxTools = Math.max(...DOMAINS.map((d) => d.read + d.write));

  // Pass^3 per domain with the Qwen3 user simulator, for a spread of agents.
  protected readonly heatDomains = LEADERBOARD.domains;
  protected readonly heat = HEAT_MODELS.map((model) => {
    const entry = LEADERBOARD.userAgents[0].entries.find((e) => e.model === model)!;
    return { model, ours: model.startsWith('Tracer-'), cells: entry.domains, avg: entry.pass3 };
  });

  protected readonly findings = [
    {
      title: 'Policy violations persist',
      text: 'Violations drop with capability and Tracer tuning, but reach about 67% in Telehealth and 91% in Telecom even for stronger models.',
      src: '/images/tau-emotion/policy_violation.webp',
      alt: 'Dot plots of policy violation rate per emotion family in each domain, for Qwen3, Tracer-Low, Tracer-High, stronger models and weaker models',
      wide: true
    },
    {
      title: 'Balance tool use and follow-up',
      text: 'Higher Avg@3 goes with a moderate tool-call to follow-up ratio; more aggressive tool use does not help.',
      src: '/images/tau-emotion/tool_followup.webp',
      alt: 'Five scatter panels, one per emotion family, of Avg@3 against the tool-call to follow-up ratio',
      wide: true
    },
    {
      title: 'Empathy adds follow-up',
      text: 'Empathetic replies come with more follow-up questions and often lower success, especially under Enjoyment.',
      src: '/images/tau-emotion/empathy.webp',
      alt: 'Heatmap of change in success with empathy by emotion and model group, and share of follow-up questions with and without empathy',
      wide: false
    },
    {
      title: 'The user simulator is reliable',
      text: 'Of 6,961 failed trajectories, only 124 user turns are confirmed user errors (1.1% of failed trials), at most 1.4% per emotion family.',
      src: '/images/tau-emotion/hallucination.webp',
      alt: 'Heatmap of user hallucination rates by sub-emotion and domain, mostly empty',
      wide: false
    },
    {
      title: 'Why Tracer generalizes',
      text: 'Tool calls outnumber follow-up actions in 76–79% of Tracer trajectories, versus 56% for AReaL and 22% for Simia.',
      src: '/images/tau-emotion/training_patterns.webp',
      alt: 'Scatter plots of tool calls against follow-up actions in AReaL, Simia, Tracer-Low and Tracer-High training trajectories',
      wide: true
    }
  ];

  constructor() {
    // Runs at prerender too, so the static page carries its own preview and canonical URL.
    const url = 'https://rishitoshsingh.is-a.dev/tau-emotion/';
    const description =
      'Case study: τ-Emotion-Bench, 580 tool-calling tasks in 10 domains that test LLM agents against emotional users, and the Tracer pipeline behind it.';
    const meta = inject(Meta);
    meta.updateTag({ name: 'description', content: description });
    meta.updateTag({ property: 'og:description', content: description });
    meta.updateTag({ property: 'og:title', content: 'τ-Emotion-Bench case study' });
    meta.updateTag({ property: 'og:url', content: url });
    inject(DOCUMENT).querySelector('link[rel="canonical"]')?.setAttribute('href', url);
  }

  // Sequential single-hue fill: stronger accent = higher Pass^3. Text switches ink past the midpoint.
  protected shade(value: number): string {
    return `color-mix(in srgb, var(--accent-strong) ${Math.round(8 + (value / 64) * 82)}%, var(--panel))`;
  }
}
