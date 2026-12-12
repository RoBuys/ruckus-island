import type { SaveSlot } from './saves';

export interface MenuHandlers {
  /** Whether saving and loading are allowed right now (not in the middle of a scene). */
  canSave: () => boolean;
  slots: () => (SaveSlot | null)[];
  autosave: () => { place: string } | null;
  save: (index: number) => void;
  load: (index: number) => void;
  loadAutosave: () => void;
  remove: (index: number) => void;
  exportFile: () => void;
  importFile: (file: File) => Promise<string>;
  newGame: () => void;
  onClose: () => void;
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, parent?: HTMLElement, text?: string) {
  const e = document.createElement(tag);
  e.className = className;
  if (text !== undefined) e.textContent = text;
  parent?.appendChild(e);
  return e;
}

function button(parent: HTMLElement, label: string, onClick: () => void, className = 'menu-button') {
  const b = el('button', className, parent, label);
  b.addEventListener('click', (e) => {
    e.stopPropagation();
    onClick();
  });
  return b;
}

const DATE = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' });

/** The Save / Load window, drawn over the 3D view. */
export class Menu {
  private root: HTMLElement;
  private list: HTMLElement;
  private status: HTMLElement;
  private file: HTMLInputElement;
  private confirming: { key: string; until: number } | null = null;
  open = false;

  constructor(
    parent: HTMLElement,
    private h: MenuHandlers,
  ) {
    this.root = el('div', 'menu hidden', parent);
    this.root.addEventListener('pointerdown', (e) => e.stopPropagation());
    this.root.addEventListener('click', (e) => {
      if (e.target === this.root) this.close();
    });
    const box = el('div', 'menu-box', this.root);
    const head = el('div', 'menu-head', box);
    el('div', 'menu-title', head, 'Save / Load');
    button(head, '✕', () => this.close(), 'menu-close');
    this.list = el('div', 'menu-list', box);
    this.status = el('div', 'menu-status', box);
    const foot = el('div', 'menu-foot', box);
    button(foot, 'Export saves to a file', () => this.h.exportFile());
    button(foot, 'Import saves from a file', () => this.file.click());
    el('span', 'menu-spacer', foot);
    button(foot, 'New game', () => this.confirm('new', 'Click again to start over', () => this.h.newGame()));
    this.file = el('input', 'hidden', box);
    this.file.type = 'file';
    this.file.accept = '.json,application/json';
    this.file.addEventListener('change', async () => {
      const f = this.file.files?.[0];
      this.file.value = '';
      if (!f) return;
      try {
        this.setStatus(await this.h.importFile(f));
      } catch (err) {
        this.setStatus(err instanceof Error ? err.message : 'Could not read that file.', true);
      }
      this.render();
    });
  }

  toggle() {
    if (this.open) this.close();
    else this.show();
  }

  show() {
    this.open = true;
    this.confirming = null;
    this.setStatus(this.h.canSave() ? '' : 'Saving and loading are paused until this scene finishes.');
    this.render();
    this.root.classList.remove('hidden');
  }

  close() {
    if (!this.open) return;
    this.open = false;
    this.root.classList.add('hidden');
    this.h.onClose();
  }

  setStatus(text: string, error = false) {
    this.status.textContent = text;
    this.status.classList.toggle('error', error);
  }

  /** Runs an action only on a second click within a few seconds, showing why in the status line. */
  private confirm(key: string, message: string, action: () => void) {
    if (this.confirming && this.confirming.key === key && performance.now() < this.confirming.until) {
      this.confirming = null;
      action();
      return;
    }
    this.confirming = { key, until: performance.now() + 4000 };
    this.setStatus(message);
    this.render();
  }

  private armed(key: string) {
    return !!this.confirming && this.confirming.key === key && performance.now() < this.confirming.until;
  }

  render() {
    this.list.replaceChildren();
    const canSave = this.h.canSave();

    const auto = this.h.autosave();
    const autoRow = el('div', 'menu-row auto', this.list);
    el('div', 'menu-thumb empty', autoRow, '⟳');
    const autoInfo = el('div', 'menu-info', autoRow);
    el('div', 'menu-name', autoInfo, 'Autosave');
    el('div', 'menu-date', autoInfo, auto ? `${auto.place} · saved after every action` : 'Nothing yet');
    const autoActions = el('div', 'menu-actions', autoRow);
    if (auto) button(autoActions, 'Load', () => this.h.loadAutosave()).disabled = !canSave;

    this.h.slots().forEach((slot, i) => {
      const row = el('div', 'menu-row', this.list);
      if (slot?.thumb) {
        const img = el('img', 'menu-thumb', row);
        img.src = slot.thumb;
        img.alt = '';
      } else {
        el('div', 'menu-thumb empty', row, String(i + 1));
      }
      const info = el('div', 'menu-info', row);
      el('div', 'menu-name', info, slot ? `${i + 1}. ${slot.place}` : `${i + 1}. Empty slot`);
      el('div', 'menu-date', info, slot ? DATE.format(slot.savedAt) : '');
      const actions = el('div', 'menu-actions', row);
      const save = button(
        actions,
        this.armed(`save${i}`) ? 'Overwrite?' : 'Save',
        () => (slot ? this.confirm(`save${i}`, `Click "Overwrite?" to replace slot ${i + 1}`, () => this.h.save(i)) : this.h.save(i)),
      );
      save.disabled = !canSave;
      if (slot) {
        button(actions, 'Load', () => this.h.load(i)).disabled = !canSave;
        button(
          actions,
          this.armed(`del${i}`) ? 'Sure?' : 'Delete',
          () =>
            this.confirm(`del${i}`, `Click "Sure?" to delete slot ${i + 1}`, () => {
              this.h.remove(i);
              this.setStatus(`Slot ${i + 1} deleted.`);
              this.render();
            }),
          'menu-button danger',
        );
      }
    });
  }
}
