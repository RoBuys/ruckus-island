import { VERBS, type Item, type Verb } from './types';

function el<K extends keyof HTMLElementTagNameMap>(tag: K, className: string, parent?: HTMLElement): HTMLElementTagNameMap[K] {
  const e = document.createElement(tag);
  e.className = className;
  parent?.appendChild(e);
  return e;
}

/** The HTML layer over the 3D view: sentence line, verbs, inventory, dialogue, speech and captions. */
export class UI {
  readonly viewport: HTMLElement;
  private sentence: HTMLElement;
  private verbBox: HTMLElement;
  private verbButtons = new Map<Verb, HTMLButtonElement>();
  private inventory: HTMLElement;
  private dialogue: HTMLElement;
  private speech: HTMLElement;
  private narration: HTMLElement;
  private fade: HTMLElement;
  private loading: HTMLElement;
  private iconCache = new Map<string, string>();

  constructor(root: HTMLElement, onVerb: (v: Verb | 'menu') => void) {
    root.innerHTML = '';
    this.viewport = el('div', 'viewport', root);
    this.speech = el('div', 'speech', this.viewport);
    this.narration = el('div', 'narration hidden', this.viewport);
    this.fade = el('div', 'fade', this.viewport);
    this.loading = el('div', 'loading', this.viewport);
    this.loading.innerHTML = '<div class="title">Escape from Ruckus Island</div><div class="bar"><span></span></div>';

    const panel = el('div', 'panel', root);
    this.sentence = el('div', 'sentence', panel);
    const bottom = el('div', 'bottom', panel);
    this.verbBox = el('div', 'verbs', bottom);
    for (const v of VERBS) {
      const b = el('button', 'verb', this.verbBox);
      b.textContent = v.label;
      b.addEventListener('click', () => onVerb(v.id));
      this.verbButtons.set(v.id, b);
    }
    const menu = el('button', 'verb menu-verb', this.verbBox);
    menu.textContent = '☰ Save / Load';
    menu.title = 'Save or load a game (Esc)';
    menu.addEventListener('click', () => onVerb('menu'));
    this.inventory = el('div', 'inventory', bottom);
    this.dialogue = el('div', 'dialogue hidden', bottom);
  }

  setLoading(fraction: number | null) {
    if (fraction === null) {
      this.loading.classList.add('done');
      return;
    }
    (this.loading.querySelector('.bar span') as HTMLElement).style.width = `${Math.round(fraction * 100)}%`;
  }

  setSentence(text: string) {
    if (this.sentence.textContent !== text) this.sentence.textContent = text;
  }

  setVerb(verb: Verb) {
    for (const [id, b] of this.verbButtons) b.classList.toggle('selected', id === verb);
  }

  setBusy(busy: boolean) {
    this.verbBox.classList.toggle('busy', busy);
    this.inventory.classList.toggle('busy', busy);
  }

  renderInventory(
    items: Item[],
    pending: string | null,
    onClick: (id: string, right: boolean) => void,
    onHover: (id: string | null) => void,
  ) {
    const key = items.map((i) => i.id).join(',') + '|' + pending;
    if (this.inventory.dataset.key === key) return;
    this.inventory.dataset.key = key;
    this.inventory.innerHTML = '';
    for (let i = 0; i < 8; i++) {
      const item = items[i];
      const slot = el('button', 'slot', this.inventory);
      if (!item) {
        slot.disabled = true;
        continue;
      }
      if (item.id === pending) slot.classList.add('selected');
      const img = el('img', '', slot);
      img.src = this.icon(item);
      img.alt = item.name;
      slot.title = item.name;
      slot.addEventListener('click', () => onClick(item.id, false));
      slot.addEventListener('contextmenu', (e) => {
        e.preventDefault();
        onClick(item.id, true);
      });
      slot.addEventListener('mouseenter', () => onHover(item.id));
      slot.addEventListener('mouseleave', () => onHover(null));
    }
  }

  private icon(item: Item): string {
    let url = this.iconCache.get(item.id);
    if (!url) {
      const c = document.createElement('canvas');
      c.width = 120;
      c.height = 80;
      item.icon(c.getContext('2d')!);
      url = c.toDataURL();
      this.iconCache.set(item.id, url);
    }
    return url;
  }

  showDialogue(options: string[], onPick: (i: number) => void) {
    this.verbBox.classList.add('hidden');
    this.inventory.classList.add('hidden');
    this.dialogue.classList.remove('hidden');
    this.dialogue.innerHTML = '';
    options.forEach((text, i) => {
      const b = el('button', 'option', this.dialogue);
      b.textContent = text;
      b.addEventListener('click', (e) => {
        e.stopPropagation();
        onPick(i);
      });
    });
  }

  hideDialogue() {
    this.dialogue.classList.add('hidden');
    this.verbBox.classList.remove('hidden');
    this.inventory.classList.remove('hidden');
  }

  /** Shows a spoken line at a screen position (bottom-centre of the text). */
  showSpeech(text: string, color: string) {
    this.speech.textContent = text;
    this.speech.style.color = color;
    this.speech.classList.add('visible');
  }

  placeSpeech(x: number, y: number) {
    const vw = this.viewport.clientWidth;
    const w = this.speech.offsetWidth;
    const cx = Math.max(w / 2 + 8, Math.min(vw - w / 2 - 8, x));
    const cy = Math.max(this.speech.offsetHeight + 8, y);
    this.speech.style.transform = `translate(${cx - w / 2}px, ${cy - this.speech.offsetHeight}px)`;
  }

  hideSpeech() {
    this.speech.classList.remove('visible');
  }

  showNarration(text: string) {
    this.narration.innerHTML = '';
    for (const para of text.split('\n\n')) el('p', '', this.narration).textContent = para;
    el('div', 'more', this.narration).textContent = 'click to continue';
    this.narration.classList.remove('hidden');
  }

  hideNarration() {
    this.narration.classList.add('hidden');
  }

  /** Fades the view to black (1) or back (0). */
  setFade(opacity: number, ms: number) {
    this.fade.style.transitionDuration = `${ms}ms`;
    this.fade.style.opacity = String(opacity);
  }
}
