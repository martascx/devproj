import { Component, ElementRef, afterNextRender, inject, input, output } from '@angular/core';

// Janela por cima da página; fecha com Esc, com o × ou clicando fora
@Component({
  selector: 'app-modal',
  host: { '(document:keydown.escape)': 'close.emit()' },
  template: `
    <div class="backdrop" (click)="close.emit()"></div>
    <div class="dialog" role="dialog" aria-modal="true" aria-labelledby="modal-title">
      <header>
        <h2 id="modal-title">{{ title() }}</h2>
        <button type="button" class="close" aria-label="Fechar" (click)="close.emit()">×</button>
      </header>
      <ng-content />
    </div>
  `,
  styles: `
    :host { position: fixed; inset: 0; z-index: 50; display: grid; place-items: center; padding: 1rem; }
    .backdrop { position: absolute; inset: 0; background: rgba(5, 4, 7, 0.6); }
    .dialog { position: relative; width: min(560px, 100%); max-height: calc(100vh - 2rem); overflow-y: auto; background: var(--surface); border: 1px solid var(--border); border-radius: 12px; padding: 1.25rem 1.5rem; box-shadow: 0 20px 50px rgba(0, 0, 0, 0.4); animation: enter 0.15s ease-out; }
    header { display: flex; align-items: flex-start; justify-content: space-between; gap: 1rem; margin-bottom: 1rem; }
    h2 { margin: 0; }
    .close { padding: 0 0.4rem; background: transparent; border: none; color: var(--muted); font-size: 1.5rem; line-height: 1; }
    .close:hover:not(:disabled) { background: transparent; color: var(--text); }
    @keyframes enter { from { opacity: 0; transform: scale(0.97); } }
    @media (prefers-reduced-motion: reduce) { .dialog { animation: none; } }
  `,
})
export class Modal {
  readonly title = input.required<string>();
  readonly close = output<void>();

  constructor() {
    // Põe o foco no primeiro campo da janela
    const host = inject(ElementRef<HTMLElement>);
    afterNextRender(() => {
      const field = host.nativeElement.querySelector(
        '.dialog form input, .dialog form select, .dialog form textarea, .dialog form button',
      ) as HTMLElement | null;
      field?.focus();
    });
  }
}
