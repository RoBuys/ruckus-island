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
  private caption: HTMLElement;
  private narration: HTMLElement;
  private fade: HTMLElement;
  private loading: HTMLElement;
  private iconCache = new Map<string, string>();
  private switchButton: HTMLButtonElement;
  private reader: HTMLElement;
  private invPage = 0;

  constructor(root: HTMLElement, onVerb: (v: Verb | 'menu' | 'switch' | 'sound') => void) {
    root.innerHTML = '';
    this.viewport = el('div', 'viewport', root);
    this.speech = el('div', 'speech', this.viewport);
    this.narration = el('div', 'narration hidden', this.viewport);
    this.caption = el('div', 'caption hidden', this.viewport);
    this.fade = el('div', 'fade', this.viewport);
    this.loading = el('div', 'loading', this.viewport);
    this.reader = el('div', 'reader hidden', this.viewport);
    this.reader.addEventListener('pointerdown', (e) => e.stopPropagation());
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
    this.switchButton = el('button', 'verb switch-verb hidden', this.verbBox);
    this.switchButton.addEventListener('click', () => onVerb('switch'));
    this.inventory = el('div', 'inventory', bottom);
    this.dialogue = el('div', 'dialogue hidden', bottom);
    document.getElementById('sound')?.addEventListener('click', () => onVerb('sound'));
  }

  showCaption(text: string) {
    this.caption.textContent = text;
    this.caption.classList.remove('hidden');
  }

  hideCaption() {
    this.caption.classList.add('hidden');
  }

  setSound(mode: 'on' | 'sfx' | 'off') {
    const b = document.getElementById('sound');
    if (b) b.textContent = { on: '♪ Sound on', sfx: '♪ Music off', off: '♪ Silent' }[mode];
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

  /** Shows the "switch character" button (with the other character's name) or hides it. */
  setSwitch(other: string | null) {
    const label = other ? `⇄ ${other[0].toUpperCase()}${other.slice(1)}` : '';
    this.switchButton.classList.toggle('hidden', !other);
    this.verbBox.classList.toggle('with-switch', !!other);
    if (this.switchButton.textContent !== label) this.switchButton.textContent = label;
  }

  /** Shows a long document one page at a time. */
  showReader(title: string, pages: string[], done: (finished: boolean) => void) {
    let page = 0;
    let furthest = 0;
    const close = () => {
      this.reader.classList.add('hidden');
      window.removeEventListener('keydown', onKey, true);
      done(furthest >= pages.length - 1);
    };
    const render = () => {
      furthest = Math.max(furthest, page);
      this.reader.replaceChildren();
      const box = el('div', 'reader-box', this.reader);
      el('div', 'reader-title', box).textContent = title;
      const body = el('div', 'reader-page', box);
      for (const para of pages[page].split('\n\n')) el('p', '', body).textContent = para;
      const foot = el('div', 'reader-foot', box);
      const prev = el('button', 'menu-button', foot);
      prev.textContent = '◀ Previous';
      prev.disabled = page === 0;
      prev.addEventListener('click', () => {
        page--;
        render();
      });
      el('span', 'reader-count', foot).textContent = `Page ${page + 1} of ${pages.length}`;
      const next = el('button', 'menu-button', foot);
      next.textContent = page < pages.length - 1 ? 'Next ▶' : 'Close';
      next.addEventListener('click', () => {
        if (page < pages.length - 1) {
          page++;
          render();
        } else close();
      });
      if (page < pages.length - 1) {
        const stop = el('button', 'menu-button danger', foot);
        stop.textContent = 'Stop reading';
        stop.addEventListener('click', close);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' && page < pages.length - 1) page++;
      else if (e.key === 'ArrowLeft' && page > 0) page--;
      else if (e.key === 'Escape') {
        e.stopPropagation();
        close();
        return;
      } else return;
      e.stopPropagation();
      render();
    };
    window.addEventListener('keydown', onKey, true);
    render();
    this.reader.classList.remove('hidden');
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
    // Eight slots; with more items, seven per page and the last slot turns the page.
    const perPage = items.length > 8 ? 7 : 8;
    const pages = Math.max(1, Math.ceil(items.length / perPage));
    this.invPage = Math.min(this.invPage, pages - 1);
    const key = items.map((i) => i.id).join(',') + '|' + pending + '|' + this.invPage;
    if (this.inventory.dataset.key === key) return;
    this.inventory.dataset.key = key;
    this.inventory.replaceChildren();
    const shown = items.slice(this.invPage * perPage, this.invPage * perPage + perPage);
    for (let i = 0; i < perPage; i++) {
      const item = shown[i];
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
    if (pages > 1) {
      const more = el('button', 'slot more', this.inventory);
      more.textContent = `▸ ${this.invPage + 1}/${pages}`;
      more.title = 'More items';
      more.addEventListener('click', () => {
        this.invPage = (this.invPage + 1) % pages;
        this.inventory.dataset.key = '';
        this.renderInventory(items, pending, onClick, onHover);
      });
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
