import { Component, signal } from '@angular/core';

const QUESTIONS = [
  'What did Rishitosh build at Tiger Analytics?',
  'How does τ-Emotion-Bench test an agent?',
  'Which of his projects use Spark and Kafka?',
];

// Richie runs as a Streamlit app, so the chat is its embed view, loaded only when asked for.
@Component({
  selector: 'app-richie-chat',
  standalone: true,
  template: `
    @if (open()) {
      <iframe
        src="https://richie.streamlit.app/?embed=true"
        title="Chat with Richie"
        allow="clipboard-write"
      ></iframe>
      <p class="note">
        @if (copied()) {
          <strong>Question copied. Paste it into the chat box.</strong>
        }
        The app sleeps when idle; if it shows a wake-up button, press it and give it about a minute.
        <a href="https://richie.streamlit.app/" target="_blank" rel="noreferrer">Open in a new tab ↗</a>
      </p>
    } @else {
      <div class="closed">
        <div class="bubble">
          <span class="avatar" aria-hidden="true"></span>
          <p>
            Hi, I'm Richie. I've read Rishitosh's resume and 50+ of his GitHub repos. Ask me anything
            about his work.
          </p>
        </div>
        <ul>
          @for (q of questions; track q) {
            <li><button type="button" class="ask" (click)="start(q)">{{ q }}</button></li>
          }
        </ul>
        <button type="button" class="go" (click)="start()">Start chatting</button>
      </div>
    }
  `,
  styles: `
    :host { display: block; }
    iframe { display: block; width: 100%; height: 560px; border: 1px solid var(--border); border-radius: 10px; background: #fff; }
    .note { margin-top: 0.5rem; font-size: 0.8rem; color: var(--muted); }
    .note strong { color: var(--ink-strong); }
    .note a { color: var(--accent-strong); white-space: nowrap; }
    .closed { display: flex; flex-direction: column; align-items: flex-start; gap: 0.8rem; padding: 1.1rem; border: 1px dashed var(--border); border-radius: 10px; background: var(--bg-deep); }
    .bubble { display: flex; align-items: flex-end; gap: 0.6rem; }
    .avatar {
      flex-shrink: 0; width: 3.2rem; height: 3.2rem; border-radius: 50%; border: 1px solid var(--border);
      background: var(--panel) url('/mascots/rishitosh-directions.webp') 50% 50% / 300% 300% no-repeat;
    }
    .bubble p { padding: 0.65rem 0.9rem; border-radius: 14px 14px 14px 4px; background: var(--panel); border: 1px solid var(--border); font-size: 0.95rem; max-width: 46ch; }
    ul { display: flex; flex-wrap: wrap; gap: 0.5rem; margin: 0; padding: 0; list-style: none; }
    li { margin: 0; }
    .ask {
      padding: 0.4rem 0.8rem; border: 1px solid var(--border); border-radius: 999px; background: var(--panel);
      color: var(--ink); font: inherit; font-size: 0.85rem; text-align: left; cursor: pointer;
    }
    .ask:hover { border-color: var(--accent-strong); color: var(--accent-strong); }
    .go {
      padding: 0.55rem 1.2rem; border: 0; border-radius: 999px; background: var(--accent-strong); color: var(--panel);
      font: inherit; font-size: 0.9rem; font-weight: 700; cursor: pointer;
    }
    .go:hover { filter: brightness(1.1); }
  `,
})
export class RichieChatComponent {
  protected readonly questions = QUESTIONS;
  protected readonly open = signal(false);
  protected readonly copied = signal(false);

  protected start(question?: string) {
    this.open.set(true);
    if (question) {
      navigator.clipboard?.writeText(question).then(
        () => this.copied.set(true),
        () => {},
      );
    }
  }
}
