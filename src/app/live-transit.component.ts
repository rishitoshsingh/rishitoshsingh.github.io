import {
  Component,
  DestroyRef,
  ElementRef,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';

const API = 'https://suntransit.live/api';
const POLL_MS = 20_000;
const HIT_RADIUS = 16;

const CITIES = [
  { id: 'Phoenix', agency: 'Valley Metro' },
  { id: 'Boston', agency: 'MBTA' },
] as const;

type CityId = (typeof CITIES)[number]['id'];

type Vehicle = {
  vehicle_id: string;
  lat: number;
  lon: number;
  trail: [number, number][];
  speed_mph: number | null;
  speed_class: string;
  route_short_name: string | null;
  trip_headsign: string | null;
  route_id: string;
};

type Hour = { hour: number; mean_delay: number; total_trips: number };
type Day = { date: string; mean_delay: number; total_trips: number };
type Plotted = { v: Vehicle; x: number; y: number };

function clock(hour: number): string {
  const h = hour % 12 || 12;
  return `${h} ${hour < 12 ? 'am' : 'pm'}`;
}

// Seconds of schedule deviation as "1.4 min late" / "20 s early".
function delay(seconds: number): string {
  const abs = Math.abs(seconds);
  const size = abs >= 60 ? `${(abs / 60).toFixed(1)} min` : `${Math.round(abs)} s`;
  return `${size} ${seconds >= 0 ? 'late' : 'early'}`;
}

// Live view of the SunTransit pipeline: vehicle positions polled from the public API and drawn on
// a canvas, plus the agency's delay profile by hour and by day.
@Component({
  selector: 'app-live-transit',
  standalone: true,
  template: `
    <div class="head">
      <div class="seg" role="group" aria-label="City">
        @for (c of cities; track c.id) {
          <button type="button" [attr.aria-pressed]="city() === c.id" (click)="pick(c.id)">
            {{ c.id }}
          </button>
        }
      </div>
      <span class="status" [class.down]="failed()" aria-live="polite">
        <i></i>
        @if (failed()) {
          Live feed unreachable right now
        } @else if (vehicles().length) {
          Live · {{ agency() }} · updated {{ updatedAt() }}
        } @else {
          Connecting to the live feed…
        }
      </span>
    </div>

    <div class="grid">
      <div class="map" #map>
        <canvas #canvas (pointermove)="hover($event)" (pointerleave)="hovered.set(null)"></canvas>
        @if (hovered(); as hit) {
          <div class="tip" [style.left.px]="hit.x" [style.top.px]="hit.y">
            <strong>Route {{ hit.v.route_short_name || hit.v.route_id }}</strong>
            @if (hit.v.trip_headsign) {
              <span>to {{ hit.v.trip_headsign }}</span>
            }
            <span>
              {{ hit.v.speed_mph !== null ? hit.v.speed_mph.toFixed(0) + ' mph' : hit.v.speed_class }}
            </span>
          </div>
        }
        <p class="legend">
          <span><i class="dot"></i>moving</span>
          <span><i class="dot idle"></i>stopped or unknown</span>
          <span class="hint">every dot is a real vehicle · hover one</span>
        </p>
      </div>

      <div class="tiles">
        <div class="tile">
          <span class="num">{{ vehicles().length ? vehicles().length.toLocaleString() : '–' }}</span>
          <span class="lbl">vehicles tracked right now</span>
        </div>
        <div class="tile">
          <span class="num">{{ routes() || '–' }}</span>
          <span class="lbl">routes in service</span>
        </div>
        <div class="tile wide">
          @if (lastDay(); as day) {
            <span class="num sm">{{ format(day.mean_delay) }}</span>
            <span class="lbl">
              average on {{ day.date }}, across {{ day.total_trips.toLocaleString() }} trips
            </span>
            <svg class="spark" viewBox="0 0 100 30" preserveAspectRatio="none" aria-hidden="true">
              <line x1="0" x2="100" [attr.y1]="spark().zero" [attr.y2]="spark().zero" class="zero" />
              <polyline [attr.points]="spark().points" />
            </svg>
            <span class="lbl">daily average, last {{ days().length }} days (line above the rule = late)</span>
          } @else {
            <span class="num sm">–</span>
            <span class="lbl">daily average delay</span>
          }
        </div>
      </div>
    </div>

    @if (hours().length) {
      <div class="hourly">
        <p class="chart-title">
          Average delay by hour of day
          <span>{{ extremes() }}</span>
        </p>
        <div class="cols">
          <span class="rule" [style.top.%]="zero()"></span>
          @for (slot of slots(); track slot.hour) {
            <span class="col" tabindex="0">
              @if (slot.data; as h) {
                <i
                  [class.late]="h.mean_delay >= 0"
                  [style.height.%]="slot.height"
                  [style.bottom.%]="h.mean_delay >= 0 ? 100 - zero() : null"
                  [style.top.%]="h.mean_delay < 0 ? zero() : null"
                ></i>
                <span class="tip">
                  <strong>{{ time(slot.hour) }}</strong>
                  <span>{{ format(h.mean_delay) }}</span>
                  <span>{{ h.total_trips.toLocaleString() }} trips</span>
                </span>
              }
            </span>
          }
        </div>
        <div class="xaxis" aria-hidden="true">
          <span>12 am</span><span>6 am</span><span>12 pm</span><span>6 pm</span><span>11 pm</span>
        </div>
        <p class="legend">
          <span><i class="sq late"></i>behind schedule</span>
          <span><i class="sq"></i>ahead of schedule</span>
          <span class="hint">rule = on time · tallest bar = {{ format(peak()) }}</span>
        </p>
      </div>
    }
  `,
  styles: `
    :host { display: block; }
    .head { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 0.6rem; }
    .seg { display: inline-flex; padding: 3px; border: 1px solid var(--border); border-radius: 999px; background: var(--bg-deep); }
    .seg button {
      padding: 0.3rem 0.9rem; border: 0; border-radius: 999px; background: transparent; color: var(--muted);
      font: inherit; font-size: 0.82rem; font-weight: 600; cursor: pointer;
    }
    .seg button[aria-pressed='true'] { background: var(--panel); color: var(--ink-strong); box-shadow: 0 1px 3px rgba(0,0,0,.15); }
    .status { display: inline-flex; align-items: center; gap: 0.45rem; font-size: 0.82rem; color: var(--muted); }
    .status i { width: 0.55rem; height: 0.55rem; border-radius: 50%; background: #0ca30c; animation: live 1.8s infinite; }
    .status.down i { background: var(--muted); animation: none; }
    @keyframes live { 0% { box-shadow: 0 0 0 0 rgba(12,163,12,.6); } 100% { box-shadow: 0 0 0 8px rgba(12,163,12,0); } }

    .grid { display: grid; grid-template-columns: 1.7fr 1fr; gap: 0.9rem; margin-top: 0.9rem; }
    .map { position: relative; min-width: 0; }
    canvas {
      display: block; width: 100%; aspect-ratio: 4 / 3; border: 1px solid var(--border); border-radius: 10px;
      background: var(--bg-deep); cursor: crosshair; touch-action: pan-y;
    }
    .tip {
      position: absolute; z-index: 5; display: flex; flex-direction: column; gap: 0.1rem; padding: 0.45rem 0.65rem;
      border: 1px solid var(--border); border-radius: 8px; background: var(--panel); box-shadow: var(--shadow);
      font-size: 0.78rem; color: var(--ink); pointer-events: none; white-space: nowrap;
      transform: translate(-50%, calc(-100% - 10px));
    }
    .tip strong { color: var(--ink-strong); }
    .legend { display: flex; flex-wrap: wrap; gap: 0.2rem 1rem; margin-top: 0.45rem; font-size: 0.78rem; color: var(--ink); }
    .legend span { display: inline-flex; align-items: center; gap: 0.35rem; }
    .legend .hint { color: var(--muted); }
    .dot { width: 0.55rem; height: 0.55rem; border-radius: 50%; background: var(--accent-strong); }
    .dot.idle { background: var(--viz-context); }
    .sq { width: 0.7rem; height: 0.7rem; border-radius: 2px; background: var(--viz-early); }
    .sq.late { background: var(--viz-late); }

    .tiles { display: grid; grid-template-columns: 1fr 1fr; gap: 0.6rem; align-content: start; min-width: 0; }
    .tile { display: flex; flex-direction: column; gap: 0.15rem; padding: 0.8rem 0.9rem; border: 1px solid var(--border); border-radius: 10px; background: var(--bg); }
    .tile.wide { grid-column: 1 / -1; }
    .num { font-family: var(--font-display); font-size: 2rem; line-height: 1.05; color: var(--ink-strong); font-variant-numeric: tabular-nums; }
    .num.sm { font-size: 1.5rem; }
    .lbl { font-size: 0.78rem; line-height: 1.35; color: var(--muted); }
    .spark { width: 100%; height: 44px; margin-top: 0.5rem; overflow: visible; }
    .spark polyline { fill: none; stroke: var(--accent-strong); stroke-width: 2; vector-effect: non-scaling-stroke; stroke-linejoin: round; }
    .spark .zero { stroke: var(--muted); stroke-width: 1; stroke-dasharray: 3 3; vector-effect: non-scaling-stroke; }

    .hourly { margin-top: 1.1rem; }
    .chart-title { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 0.2rem 1rem; font-size: 0.9rem; font-weight: 600; color: var(--ink-strong); }
    .chart-title span { font-weight: 400; font-size: 0.82rem; color: var(--muted); }
    .cols { position: relative; display: grid; grid-template-columns: repeat(24, 1fr); gap: 2px; height: 120px; margin-top: 0.5rem; }
    .rule { position: absolute; left: 0; right: 0; border-top: 1px solid var(--muted); opacity: 0.5; }
    .col { position: relative; outline: 0; border-radius: 3px; }
    .col:hover, .col:focus-visible { background: var(--viz-track); }
    .col i { position: absolute; left: 12%; right: 12%; min-height: 2px; background: var(--viz-early); border-radius: 0 0 4px 4px; transition: height .4s; }
    .col i.late { background: var(--viz-late); border-radius: 4px 4px 0 0; }
    .col .tip { display: none; left: 50%; top: 0; transform: translate(-50%, calc(-100% - 4px)); }
    .col:hover .tip, .col:focus-visible .tip { display: flex; }
    .xaxis { display: flex; justify-content: space-between; margin-top: 0.25rem; font-size: 0.72rem; color: var(--muted); }

    @media (max-width: 700px) {
      .grid { grid-template-columns: 1fr; }
      .cols { height: 96px; gap: 1px; }
    }
    @media (prefers-reduced-motion: reduce) { .status i { animation: none; } }
  `,
})
export class LiveTransitComponent {
  protected readonly cities = CITIES;
  protected readonly city = signal<CityId>('Phoenix');
  protected readonly agency = computed(() => CITIES.find((c) => c.id === this.city())!.agency);

  protected readonly vehicles = signal<Vehicle[]>([]);
  protected readonly hours = signal<Hour[]>([]);
  protected readonly days = signal<Day[]>([]);
  protected readonly failed = signal(false);
  protected readonly updatedAt = signal('');
  protected readonly hovered = signal<Plotted | null>(null);

  protected readonly routes = computed(() => new Set(this.vehicles().map((v) => v.route_id)).size);
  protected readonly lastDay = computed(() => this.days().at(-1));

  protected readonly spark = computed(() => {
    const series = this.days().map((d) => d.mean_delay);
    const top = Math.max(0, ...series);
    const bottom = Math.min(0, ...series);
    const y = (v: number) => 28 - ((v - bottom) / (top - bottom || 1)) * 26;
    const step = 100 / Math.max(1, series.length - 1);
    return {
      zero: y(0),
      points: series.map((v, i) => `${(i * step).toFixed(2)},${y(v).toFixed(2)}`).join(' '),
    };
  });

  // Hours with too few trips to mean much are left out of the scale and the callouts.
  private readonly busy = computed(() => {
    const most = Math.max(0, ...this.hours().map((h) => h.total_trips));
    return this.hours().filter((h) => h.total_trips >= most * 0.1);
  });
  protected readonly peak = computed(() =>
    this.busy().reduce((a, h) => (Math.abs(h.mean_delay) > Math.abs(a) ? h.mean_delay : a), 0),
  );
  // The plot spans from the latest hour down to the earliest; `zero` is where on-time sits, in % from the top.
  private readonly span = computed(() => {
    const values = this.busy().map((h) => h.mean_delay);
    const top = Math.max(0, ...values);
    return { top, size: top - Math.min(0, ...values) || 1 };
  });
  protected readonly zero = computed(() => (this.span().top / this.span().size) * 100);
  protected readonly slots = computed(() => {
    const size = this.span().size;
    const busy = new Map(this.busy().map((h) => [h.hour, h]));
    return Array.from({ length: 24 }, (_, hour) => {
      const data = busy.get(hour);
      return { hour, data, height: data ? (Math.abs(data.mean_delay) / size) * 100 : 0 };
    });
  });
  protected readonly extremes = computed(() => {
    const busy = this.busy();
    if (!busy.length) {
      return '';
    }
    const latest = busy.reduce((a, h) => (h.mean_delay > a.mean_delay ? h : a));
    const earliest = busy.reduce((a, h) => (h.mean_delay < a.mean_delay ? h : a));
    return `most behind: ${clock(latest.hour)} (${delay(latest.mean_delay)}) · most ahead: ${clock(earliest.hour)} (${delay(earliest.mean_delay)})`;
  });

  protected readonly format = delay;
  protected readonly time = clock;

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private plotted: Plotted[] = [];
  private visible = false;
  private request = 0;

  constructor() {
    const destroyRef = inject(DestroyRef);
    const host = inject<ElementRef<HTMLElement>>(ElementRef);

    // Browser-only: skipped during prerender.
    afterNextRender(() => {
      const poll = () => {
        if (this.visible && !document.hidden) {
          this.loadPositions();
        }
      };
      const timer = window.setInterval(poll, POLL_MS);

      const inView = new IntersectionObserver(
        ([entry]) => {
          const first = !this.visible && entry.isIntersecting && !this.vehicles().length;
          this.visible = entry.isIntersecting;
          if (first) {
            this.loadAll();
          }
        },
        { rootMargin: '300px' },
      );
      inView.observe(host.nativeElement);

      const redraw = () => this.draw();
      const resize = new ResizeObserver(redraw);
      resize.observe(this.canvas().nativeElement);
      const theme = new MutationObserver(redraw);
      theme.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      const scheme = matchMedia('(prefers-color-scheme: dark)');
      scheme.addEventListener('change', redraw);

      destroyRef.onDestroy(() => {
        clearInterval(timer);
        inView.disconnect();
        resize.disconnect();
        theme.disconnect();
        scheme.removeEventListener('change', redraw);
      });
    });
  }

  protected pick(city: CityId) {
    if (city === this.city()) {
      return;
    }
    this.city.set(city);
    this.vehicles.set([]);
    this.hours.set([]);
    this.days.set([]);
    this.hovered.set(null);
    this.draw();
    this.loadAll();
  }

  protected hover(event: PointerEvent) {
    const box = this.canvas().nativeElement.getBoundingClientRect();
    const x = event.clientX - box.left;
    const y = event.clientY - box.top;
    let best: Plotted | null = null;
    let bestDistance = HIT_RADIUS;
    for (const p of this.plotted) {
      const distance = Math.hypot(p.x - x, p.y - y);
      if (distance < bestDistance) {
        best = p;
        bestDistance = distance;
      }
    }
    if (best !== this.hovered()) {
      this.hovered.set(best);
      this.draw();
    }
  }

  private loadAll() {
    const city = this.city();
    this.loadPositions();
    this.get<{ hours?: Hour[] }>(`hourly/agency/${city}`).then((d) => {
      if (d && city === this.city()) {
        this.hours.set(d.hours ?? []);
      }
    });
    this.get<{ series?: Day[] }>(`trends/agency/${city}`).then((d) => {
      if (d && city === this.city()) {
        this.days.set(d.series ?? []);
      }
    });
  }

  private loadPositions() {
    const city = this.city();
    const request = ++this.request;
    this.get<{ vehicles?: Vehicle[] }>(`positions/${city}`).then((d) => {
      if (request !== this.request) {
        return;
      }
      this.failed.set(!d);
      if (d) {
        this.vehicles.set(d.vehicles ?? []);
        this.updatedAt.set(
          new Date().toLocaleTimeString([], { hour: 'numeric', minute: '2-digit', second: '2-digit' }),
        );
        this.draw();
      }
    });
  }

  private async get<T>(path: string): Promise<T | null> {
    try {
      const response = await fetch(`${API}/${path}`);
      return response.ok ? ((await response.json()) as T) : null;
    } catch {
      return null;
    }
  }

  private draw() {
    const canvas = this.canvas().nativeElement;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    const ratio = window.devicePixelRatio || 1;
    if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const vehicles = this.vehicles();
    this.plotted = [];
    if (!vehicles.length) {
      return;
    }

    // Frame the middle 96% of vehicles so one stray bus cannot shrink the whole city.
    const lats = vehicles.map((v) => v.lat).sort((a, b) => a - b);
    const lons = vehicles.map((v) => v.lon).sort((a, b) => a - b);
    const cut = (sorted: number[], q: number) => sorted[Math.floor((sorted.length - 1) * q)];
    const south = cut(lats, 0.02);
    const north = cut(lats, 0.98);
    const west = cut(lons, 0.02);
    const east = cut(lons, 0.98);
    const squash = Math.cos((((south + north) / 2) * Math.PI) / 180);
    const pad = 18;
    const scale = Math.min(
      (width - pad * 2) / ((east - west) * squash || 1),
      (height - pad * 2) / (north - south || 1),
    );
    const offsetX = (width - (east - west) * squash * scale) / 2;
    const offsetY = (height - (north - south) * scale) / 2;
    const px = (lon: number) => offsetX + (lon - west) * squash * scale;
    const py = (lat: number) => offsetY + (north - lat) * scale;

    const css = getComputedStyle(canvas);
    const moving = css.getPropertyValue('--accent-strong').trim();
    const idle = css.getPropertyValue('--viz-context').trim();
    const ring = css.getPropertyValue('--bg-deep').trim();
    const hovered = this.hovered()?.v.vehicle_id;

    ctx.lineWidth = 1.5;
    ctx.lineJoin = 'round';
    ctx.globalAlpha = 0.35;
    ctx.strokeStyle = moving;
    for (const v of vehicles) {
      if (v.trail.length < 2) {
        continue;
      }
      ctx.beginPath();
      v.trail.forEach(([lat, lon], i) => (i ? ctx.lineTo(px(lon), py(lat)) : ctx.moveTo(px(lon), py(lat))));
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    for (const v of vehicles) {
      const x = px(v.lon);
      const y = py(v.lat);
      if (x < 0 || x > width || y < 0 || y > height) {
        continue;
      }
      this.plotted.push({ v, x, y });
      const active = v.vehicle_id === hovered;
      ctx.beginPath();
      ctx.arc(x, y, active ? 6 : 3, 0, Math.PI * 2);
      ctx.fillStyle = v.speed_class === 'moving' || v.speed_class === 'slow' ? moving : idle;
      ctx.fill();
      ctx.lineWidth = active ? 2 : 1;
      ctx.strokeStyle = ring;
      ctx.stroke();
    }
  }
}
