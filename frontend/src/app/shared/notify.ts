import { Component, Injectable, inject, signal } from '@angular/core';

interface Toast {
  id: number;
  type: 'success' | 'error';
  text: string;
}

// Avisos curtos no canto do ecrã (sucesso ou erro)
@Injectable({ providedIn: 'root' })
export class NotifyService {
  private nextId = 0;
  readonly toasts = signal<Toast[]>([]);

  success(text: string) {
    this.show('success', text);
  }

  error(text: string) {
    this.show('error', text);
  }

  dismiss(id: number) {
    this.toasts.update((list) => list.filter((t) => t.id !== id));
  }

  private show(type: Toast['type'], text: string) {
    const id = ++this.nextId;
    this.toasts.update((list) => [...list, { id, type, text }]);
    setTimeout(() => this.dismiss(id), type === 'error' ? 7000 : 4000);
  }
}

@Component({
  selector: 'app-toasts',
  template: `
    <div class="toasts" aria-live="polite">
      @for (t of notify.toasts(); track t.id) {
        <div class="toast {{ t.type }}" role="status">
          <span>{{ t.text }}</span>
          <button type="button" class="close" aria-label="Fechar aviso" (click)="notify.dismiss(t.id)">×</button>
        </div>
      }
    </div>
  `,
  styles: `
    .toasts { position: fixed; right: 1rem; bottom: 1rem; z-index: 100; display: flex; flex-direction: column; gap: 0.5rem; max-width: min(380px, calc(100vw - 2rem)); }
    .toast { display: flex; align-items: flex-start; gap: 0.75rem; padding: 0.75rem 0.9rem; border-radius: 8px; border: 1px solid var(--border); border-left: 4px solid; background: var(--surface); color: var(--text); box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25); animation: enter 0.2s ease-out; }
    .toast.success { border-left-color: var(--success); }
    .toast.error { border-left-color: var(--danger); }
    .toast span { flex: 1; }
    .close { padding: 0 0.3rem; background: transparent; border: none; color: var(--muted); font-size: 1.2rem; line-height: 1; }
    .close:hover:not(:disabled) { background: transparent; color: var(--text); }
    @keyframes enter { from { opacity: 0; transform: translateY(8px); } }
    @media (prefers-reduced-motion: reduce) { .toast { animation: none; } }
  `,
})
export class Toasts {
  protected readonly notify = inject(NotifyService);
}
