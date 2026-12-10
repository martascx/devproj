import { Component, computed, input, signal } from '@angular/core';

type Key<T> = keyof T & string;

// Pesquisa, ordenação e paginação feitas no browser
export function tableState<T>(
  rows: () => T[],
  text: (row: T) => string,
  options: { pageSize?: number; sort?: Key<T>; desc?: boolean; thenBy?: Key<T> } = {},
) {
  const pageSize = options.pageSize ?? 10;
  const query = signal('');
  const sortKey = signal<Key<T> | null>(options.sort ?? null);
  const sortDir = signal(options.desc ? -1 : 1);
  const page = signal(1);

  const filtered = computed(() => {
    const q = query().trim().toLowerCase();
    const list = q ? rows().filter((r) => text(r).toLowerCase().includes(q)) : [...rows()];
    const key = sortKey();
    const thenBy = options.thenBy;
    return key
      ? list.sort((a, b) => compare(a[key], b[key]) * sortDir() || (thenBy ? compare(a[thenBy], b[thenBy]) : 0))
      : list;
  });
  const pages = computed(() => Math.max(1, Math.ceil(filtered().length / pageSize)));
  const current = computed(() => Math.min(page(), pages()));

  return {
    pageSize,
    all: filtered,
    query: query.asReadonly(),
    page: current,
    pages,
    total: computed(() => filtered().length),
    visible: computed(() => filtered().slice((current() - 1) * pageSize, current() * pageSize)),
    search(value: string) {
      query.set(value);
      page.set(1);
    },
    goTo(value: number) {
      page.set(value);
    },
    sort(key: string) {
      if (sortKey() === key) sortDir.update((d) => -d);
      else {
        sortKey.set(key as Key<T>);
        sortDir.set(1);
      }
    },
    direction(key: string) {
      return sortKey() === key ? (sortDir() === 1 ? 'ascending' : 'descending') : 'none';
    },
  };
}

export type TableState = ReturnType<typeof tableState<any>>;

function compare(a: unknown, b: unknown) {
  if (a == null || a === '') return b == null || b === '' ? 0 : 1;
  if (b == null || b === '') return -1;
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'pt', { numeric: true });
}

// Cabeçalho de coluna que ordena: <th sort="name" [table]="table">Nome</th>
@Component({
  selector: 'th[sort]',
  host: { '[attr.aria-sort]': 'table().direction(sort())' },
  template: `
    <button type="button" class="sort" (click)="table().sort(sort())">
      <ng-content />
      <span class="arrow" aria-hidden="true">{{ arrows[table().direction(sort())] }}</span>
    </button>
  `,
})
export class SortHeader {
  readonly sort = input.required<string>();
  readonly table = input.required<TableState>();
  protected readonly arrows: Record<string, string> = { ascending: '▲', descending: '▼', none: '↕' };
}

@Component({
  selector: 'app-search',
  template: `
    <input
      type="search"
      class="search"
      [placeholder]="placeholder()"
      [attr.aria-label]="placeholder()"
      [value]="table().query()"
      (input)="table().search($any($event.target).value)"
    />
  `,
  styles: `:host { flex: 1; min-width: 220px; max-width: 420px; }`,
})
export class Search {
  readonly table = input.required<TableState>();
  readonly placeholder = input('Pesquisar...');
}

@Component({
  selector: 'app-pager',
  template: `
    @if (table().total()) {
      <nav class="pager" aria-label="Paginação">
        <span class="muted">{{ from() }}–{{ to() }} de {{ table().total() }}</span>
        @if (table().pages() > 1) {
          <div class="actions">
            <button type="button" class="secondary small" [disabled]="table().page() === 1" (click)="table().goTo(table().page() - 1)">
              ‹ Anterior
            </button>
            <span class="page">{{ table().page() }} / {{ table().pages() }}</span>
            <button type="button" class="secondary small" [disabled]="table().page() === table().pages()" (click)="table().goTo(table().page() + 1)">
              Seguinte ›
            </button>
          </div>
        }
      </nav>
    }
  `,
  styles: `
    .pager { display: flex; align-items: center; justify-content: space-between; gap: 1rem; flex-wrap: wrap; margin-top: 0.75rem; font-size: 0.9rem; }
    .actions { align-items: center; }
    .page { min-width: 3.5rem; text-align: center; }
  `,
})
export class Pager {
  readonly table = input.required<TableState>();
  protected readonly from = computed(() => (this.table().page() - 1) * this.table().pageSize + 1);
  protected readonly to = computed(() => Math.min(this.table().page() * this.table().pageSize, this.table().total()));
}

// Linhas a piscar enquanto os dados carregam
@Component({
  selector: 'app-skeleton',
  template: `
    <div aria-busy="true" aria-label="A carregar">
      @for (r of list(); track $index) {
        <div class="bar"></div>
      }
    </div>
  `,
  styles: `
    .bar { height: 2.5rem; border-radius: 6px; margin-bottom: 0.5rem; background: linear-gradient(90deg, var(--surface) 25%, var(--surface-alt) 50%, var(--surface) 75%); background-size: 200% 100%; animation: shimmer 1.2s infinite; }
    .bar:first-child { height: 2rem; }
    @keyframes shimmer { to { background-position: -200% 0; } }
    @media (prefers-reduced-motion: reduce) { .bar { animation: none; } }
  `,
})
export class Skeleton {
  readonly rows = input(6);
  protected readonly list = computed(() => Array.from({ length: this.rows() }));
}
