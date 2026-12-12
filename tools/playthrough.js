// Automated playthrough of the whole scenario, for the dev server only.
// In the browser console on `npm run dev`: start a new game, then
//   const { playthrough } = await import('/tools/playthrough.js'); await playthrough();
// It drives the game through its own scripting API (no mouse), skipping speech and narration.

import { COMEBACKS, NEW_ATTACKS } from '/src/content/quests.ts';

export function harness(g) {
  const sleep = () => new Promise((r) => setTimeout(r, 0));
  const T = { answers: [], lines: [] };
  T.step = async () => {
    g.tick(0.05);
    if (g.narration) {
      T.lines.push('N: ' + document.querySelector('.narration')?.textContent.slice(0, 140));
      const n = g.narration;
      g.narration = null;
      n();
    }
    if (g.speech) {
      T.lines.push(g.speech.speaker.id + ': ' + document.querySelector('.speech')?.textContent);
      g.endSpeech();
    }
    const opts = [...document.querySelectorAll('.dialogue:not(.hidden) .option')];
    if (opts.length && !opts.some((o) => o.dataset.done)) {
      const want = T.answers.shift();
      const texts = opts.map((o) => o.textContent).join(' | ');
      if (want === undefined) throw new Error('No answer for: ' + texts);
      const o = typeof want === 'function' ? want(opts, T.lines) : opts.find((x) => x.textContent.includes(want));
      if (!o) throw new Error('Option "' + want + '" not in: ' + texts);
      o.dataset.done = '1';
      T.lines.push('> ' + o.textContent);
      o.click();
    }
    if (g.skip) g.skip();
    const reader = document.querySelector('.reader:not(.hidden)');
    if (reader) [...reader.querySelectorAll('button')].find((b) => /Next|Close/.test(b.textContent) && !b.disabled)?.click();
    await sleep();
  };
  T.until = async (p) => {
    let done = false;
    let err;
    p.then(
      () => (done = true),
      (e) => ((err = e), (done = true)),
    );
    for (let n = 0; !done; n++) {
      await T.step();
      if (n > 40000) throw new Error('timeout in ' + g.state.scene);
    }
    if (err) throw err;
    for (let i = 0; i < 3; i++) await T.step();
  };
  T.idle = async () => {
    for (let n = 0; g.busy && n < 40000; n++) await T.step();
  };
  T.spot = (id) => {
    const h = id === 'self' ? g.config.self : g.rt.def.hotspots.find((x) => x.id === id);
    if (!h) throw new Error('No hotspot ' + id + ' in ' + g.state.scene);
    if (h.visible && !h.visible(g)) throw new Error('Hidden hotspot ' + id + ' in ' + g.state.scene);
    return h;
  };
  T.act = async (verb, id, item, answers = []) => {
    T.answers.push(...answers);
    const h = T.spot(id);
    g.verb = verb;
    g.pendingItem = item || null;
    await T.until(g.run(() => g.perform(h)));
    if (T.answers.length) {
      const a = T.answers.join(',');
      T.answers = [];
      throw new Error('Unused answers ' + a + ' after ' + verb + ' ' + id);
    }
  };
  T.combine = async (a, b) => {
    const act = g.items.get(a).combine?.[b] ?? g.items.get(b).combine?.[a];
    if (!act) throw new Error('No combo ' + a + '+' + b);
    await T.until(g.run(act));
  };
  T.open = (id) => T.until(g.run(g.items.get(id).open));
  T.swap = () => T.until(g.run(() => g.switchHero()));
  T.sail = (to) => T.act('use', 'chart', null, [to]);
  T.expect = (cond, msg) => {
    if (!cond) throw new Error('Expected: ' + msg + ' (scene ' + g.state.scene + ', inv ' + g.state.inventory.join(',') + ')');
  };
  T.has = (i) => g.state.inventory.includes(i);
  T.crumbs = async (...ids) => {
    for (const id of ids) await T.act('pickup', id);
  };
  return T;
}

/** Picks the comeback that answers Smarm's last line. */
function duelAnswer(opts, lines) {
  const said = [...lines].reverse().find((l) => l.startsWith('smarm: '))?.slice(7);
  const right = COMEBACKS.find((c) => c.attack === said)?.comeback ?? NEW_ATTACKS.find((a) => a.attack === said)?.right;
  return opts.find((o) => o.textContent === right);
}

export function acts(g, T) {
  const f = g.state.flags;
  return {
    'Act I': [
      () => T.idle(),
      () => T.act('pickup', 'stand'),
      () => T.act('give', 'goat', 'brochure'),
      () => T.act('pickup', 'goat'),
      () => T.act('talk', 'sailor', null, ['Can I borrow', 'Goodbye.']),
      () => T.act('walk', 'toSquare'),
      () => T.act('walk', 'tavernDoor'),
      () => T.act('pickup', 'chair'),
      () => T.act('talk', 'meg', null, ['A bowl of chili', 'What if I told you', 'Goodbye.']),
      () => T.act('walk', 'door'),
      () => T.act('walk', 'toQuay'),
      () => T.act('give', 'sailor', 'chairleg'),
      () => T.act('walk', 'toSquare'),
      () => T.act('use', 'constable', 'spyglass'),
      () => T.act('walk', 'bureauDoor'),
      () => T.act('talk', 'clerk', null, ["I'd like to report", "I'll bite this counter", 'Goodbye.']),
      () => T.act('walk', 'door'),
      () => T.act('use', 'spot', 'goat'),
      () => T.act('give', 'constable', 'soup'),
      () => T.act('walk', 'bureauDoor'),
      () => T.act('give', 'clerk', 'fine'),
      () => T.expect(f.actOneDone && T.has('certificate'), 'Act I done'),
    ],
    Interlude: [
      () => T.act('talk', 'clerk', null, ['Any advice', 'Goodbye.']),
      () => T.crumbs('crumbB1', 'crumbB2'),
      () => T.act('walk', 'door'),
      () => T.crumbs('crumbS1', 'crumbS2'),
      () => T.act('walk', 'hallDoor'),
      () => T.act('talk', 'ursula'),
      () => T.act('talk', 'ursula', null, ['file on Smarm', 'help with your archive', 'Goodbye, Aunt']),
      () => T.act('pickup', 'fileGrumpy'),
      () => T.act('pickup', 'fileWistful'),
      () => T.act('pickup', 'fileGiddy'),
      () => T.act('use', 'cab_wistful', 'fileGrumpy'),
      () => T.act('use', 'cab_grumpy', 'fileGrumpy'),
      () => T.act('use', 'cab_wistful', 'fileWistful'),
      () => T.act('use', 'cab_giddy', 'fileGiddy'),
      () => T.expect(f.ursulaSorted, 'archive sorted'),
      () => T.crumbs('crumbH1', 'crumbH2'),
      () => T.act('walk', 'door'),
      () => T.act('walk', 'toQuay'),
      () => T.act('look', 'statue'),
      () => T.act('pickup', 'stand'),
      () => T.act('talk', 'sailor', null, ["statue's chin", 'Goodbye.']),
      () => T.act('pickup', 'fishBucket'),
      () => T.act('talk', 'aldo', null, ['Aldo! Join', 'See you']),
      () => T.act('talk', 'mopsy', null, ['Fancy a voyage', 'Bye, Mopsy.']),
      () => T.act('talk', 'gustave', null, ['Who are you?', 'Goodbye, Gustave.']),
      () => T.crumbs('crumbQ1', 'crumbQ2'),
      () => T.act('walk', 'toSquare'),
      () => T.act('pickup', 'looseBrick'),
      () => T.act('talk', 'constable', null, ["statue's chin", 'Carry on.']),
      () => T.act('walk', 'bureauDoor'),
      () => T.act('talk', 'clerk', null, ["statue's chin", 'Goodbye.']),
      () => T.act('walk', 'door'),
      () => T.act('walk', 'tavernDoor'),
      () => T.act('give', 'meg', 'bucketFish'),
      () => T.act('talk', 'meg', null, ['scissors', "statue's chin", 'Goodbye.']),
      () => T.act('give', 'doc', 'brick'),
      () => T.act('talk', 'doc', null, ['allergic to parrots', "statue's chin", 'Goodbye, Doc.']),
      () => T.act('talk', 'quill'),
      () => T.act('give', 'quill', 'keyring'),
      () => T.act('give', 'quill', 'spyglass'),
      () => T.act('give', 'quill', 'keyring'),
      () => T.act('give', 'quill', 'herring'),
      () => T.expect(f.crewQuill, 'Quill recruited'),
      () => T.crumbs('crumbT1', 'crumbT2'),
      () => T.act('walk', 'door'),
      () => T.act('give', 'constable', 'herring'),
      () => T.act('walk', 'hallDoor'),
      () => T.act('pickup', 'palm'),
      () => T.act('walk', 'door'),
      () => T.act('walk', 'toQuay'),
      () => T.act('give', 'aldo', 'wallNote'),
      () => T.act('use', 'sandHeap', 'bucket'),
      () => T.act('use', 'ship', 'sandBucket'),
      () => T.act('use', 'ship', 'palm'),
      () => T.act('talk', 'mopsy', null, ['Come and see']),
      () => T.expect(f.crewReady, 'crew ready'),
      () => T.act('walk', 'ship'),
      () => T.expect(g.state.scene === 'deck', 'on deck'),
    ],
    'Act II': [
      () => T.crumbs('crumbD1', 'crumbD2'),
      () => T.act('talk', 'mopsy'),
      () => T.sail('Isle of Sighs'),
      () => T.act('pickup', 'poster'),
      () => T.combine('scissors', 'poster'),
      () => T.combine('cutWords', 'brochure'),
      () => T.act('talk', 'basil', null, ['Why so sad', "statue's chin", 'Goodbye, Basil.']),
      () => T.act('give', 'basil', 'review'),
      () => T.act('talk', 'basil', null, ['Who broke your heart', 'Goodbye, Basil.']),
      () => T.act('open', 'bottle'),
      () => T.expect(f.readPoems, 'read the poems'),
      () => T.act('look', 'billboard'),
      () => T.crumbs('crumbI1', 'crumbI2'),
      () => T.act('walk', 'boat'),
      () => T.sail('Noonday'),
      () => T.act('talk', 'crepe'),
      () => T.act('use', 'tower', 'aldo'),
      () => T.act('pickup', 'fallenGong'),
      () => T.act('talk', 'crepe', null, ['Lovely morning', "statue's chin", 'Bye!']),
      () => T.act('give', 'crepe', 'gong'),
      () => T.act('talk', 'crepe', null, ['eternal noon', 'Bye!']),
      () => T.act('look', 'flyer'),
      () => T.act('look', 'sundial'),
      () => T.crumbs('crumbN1', 'crumbN2'),
      () => T.act('walk', 'boat'),
      () => T.sail('Lost Property'),
      () => T.act('talk', 'lostclerk', null, ['an oath', 'Has anything of mine', 'disguises', 'parrot feathers', 'Goodbye.']),
      () => T.act('pickup', 'lunchbox'),
      () => T.act('open', 'register'),
      () => T.expect(f.readRegister, 'read the register'),
      () => T.act('look', 'flyer'),
      () => T.act('pickup', 'self'),
      () => T.act('give', 'lostclerk', 'sock'),
      () => T.crumbs('crumbL1', 'crumbL2'),
      () => T.act('walk', 'boat'),
      () => T.sail('Counter Rock'),
      () => T.act('talk', 'queue', null, ['at the back', 'in the middle', 'at the front', 'Leave them']),
      () => T.act('look', 'flyer'),
      () => T.act('walk', 'queue'),
      () => T.act('talk', 'morvan', null, ['instructions', 'Goodbye.']),
      () => T.act('use', 'self', 'moustache'),
      () => T.act('walk', 'queue'),
      () => T.act('use', 'self', 'moustache'),
      () => T.crumbs('crumbC1', 'crumbC2'),
      () => T.act('walk', 'boat'),
      () => T.sail('Echo Reef'),
      () => T.act('pickup', 'jars'),
      () => T.act('pickup', 'offerings'),
      () => T.act('use', 'cliff', 'jars'),
      () => T.act('use', 'monks', 'quill'),
      () => T.act('use', 'cliff', 'jars'),
      () => T.act('use', 'door', 'jarDoor'),
      () => T.act('use', 'door', 'jarOpen'),
      () => T.act('use', 'door', 'jarDoor'),
      () => T.act('use', 'door', 'jarNow'),
      () => T.act('pickup', 'inkpad'),
      () => T.act('talk', 'cliff', null, ["ALIVE"]),
      () => T.act('open', 'lectern'),
      () => T.act('look', 'flyer'),
      () => T.expect(f.allPieces, 'all five pieces'),
      () => T.crumbs('crumbE1', 'crumbE2'),
      () => T.act('walk', 'boat'),
      () => T.sail('Port Ruckus'),
      () => T.expect(g.state.scene === 'club' && f.robbed, 'robbed, at the club'),
    ],
    'Act III': [
      () => T.act('walk', 'gate'),
      () => T.act('talk', 'doorman', null, ['I want to leave', 'manager', 'club rules', 'Goodbye.']),
      () => T.act('give', 'doorman', 'certificate'),
      () => T.act('talk', 'ysaline'),
      () => T.expect(T.has('greatStamp'), 'Great Stamp back'),
      () => T.act('pickup', 'clay'),
      () => T.act('pickup', 'spade'),
      () => T.act('use', 'sandpit', 'spade'),
      () => T.act('use', 'pedalo'),
      () => T.act('talk', 'entertainer'),
      () => T.act('use', 'gate', 'costume'),
      () => T.act('talk', 'pensioner2', null, ['Lovely hat', 'Goodbye.']),
      () => T.act('talk', 'pensioner', null, ['How long', 'Any advice', 'Enjoy the sun.']),
      () => T.act('pickup', 'buffet'),
      () => T.crumbs('crumbK1', 'crumbK2'),
      () => T.open('rules'),
      () => T.expect(f.readRules, 'read the rules'),
      () => T.act('give', 'doorman', 'certificate'),
      () => T.act('walk', 'gate'),
      () => T.act('talk', 'ysaline'),
      () => T.act('walk', 'gate'),
      () => T.expect(f.actThreeDone && g.state.scene === 'deck', 'Act III done'),
    ],
    'Act IV': [
      () => T.act('talk', 'ysaline'),
      () => T.sail('showroom'),
      () => T.expect(g.state.scene === 'hold' && f.canSwitch, 'in the hold'),
      () => T.crumbs('crumbY1', 'crumbY2'),
      () => T.act('open', 'sardineCrate'),
      () => T.act('open', 'goatCrate'),
      () => T.act('pickup', 'goat'),
      () => T.act('use', 'vent', 'sardines'),
      () => T.act('talk', 'tube'),
      () => T.swap(),
      () => T.expect(g.heroId === 'ysaline' && g.state.scene === 'showroom', 'playing Ysaline'),
      () => T.act('look', 'self'),
      () => T.act('talk', 'smarm', null, ['Exquisite', 'Cosy', 'Finally, a home']),
      () => T.expect(f.smarmTrusts, 'Smarm trusts the billionaire'),
      () => T.act('pickup', 'petitfours'),
      () => T.crumbs('crumbW1', 'crumbW2'),
      () => T.act('open', 'portrait'),
      () => T.swap(),
      () => T.expect(g.heroId === 'barnaby' && g.state.scene === 'hold', 'back to Barnaby'),
      () => T.act('talk', 'tube'),
      () => T.act('use', 'vent', 'sardines'),
      () => T.act('use', 'dumbwaiter', 'goat'),
      () => T.swap(),
      () => T.act('open', 'portrait'),
      () => T.act('open', 'safe', null, ['Dial 7350']),
      () => T.expect(f.actFourDone && g.heroId === 'barnaby' && g.state.scene === 'deck' && T.has('familyTree'), 'Act IV done'),
    ],
    'Act V': [
      () => T.act('talk', 'parrot').catch(() => {}),
      () => T.sail('Port Ruckus'),
      () => T.expect(g.state.scene === 'quay', 'home'),
      () => T.act('give', 'statue', 'clay'),
      () => T.expect(f.bigChin, 'bigger chin'),
      () => T.act('walk', 'toSquare'),
      () => T.act('walk', 'hallDoor'),
      () => T.expect(f.smarmPlanSeen, "seen Smarm's flyers on all five islands"),
      () => T.act('talk', 'ursula', null, ['Smarm has flyers', 'Goodbye, Aunt']),
      () => T.expect(f.knowsSmarmPlan, 'told Ursula about the flyers'),
      () => T.act('give', 'ursula', 'familyTree'),
      () => T.act('walk', 'door'),
      () => T.act('walk', 'bureauDoor'),
      () => T.act('talk', 'clerk', null, ['feel small', 'Goodbye.']),
      () => T.act('walk', 'door'),
      () => T.act('give', 'constable', 'crepe'),
      () => T.act('give', 'constable', 'lunchbox'),
      () => T.act('give', 'constable', 'ricecake'),
      () => T.act('give', 'constable', 'canape'),
      () => T.act('give', 'constable', 'petitfour'),
      () => T.expect(g.count('dish:') === 7, '7 dishes'),
      () => T.act('walk', 'tavernDoor'),
      () => T.act('give', 'doc', 'feather'),
      () => T.expect(f.parrotJoined, 'parrot joined'),
      () => T.act('walk', 'door'),
      () => T.act('walk', 'toQuay'),
      () => T.act('walk', 'ship'),
      () => T.act('talk', 'parrot'),
      () => T.sail('volcano'),
      () => T.act('walk', 'gap'),
      () => T.act('use', 'self', 'decaf'),
      () => T.act('walk', 'gap'),
      () => T.expect(g.state.scene === 'banners', 'through the small print'),
      () => T.act('use', 'accept'),
      () => T.act('use', 'manage'),
      () => T.crumbs('crumbX1', 'crumbX2'),
      () => T.act('use', 'leaveWord'),
      () => T.act('talk', 'morvan'),
      () => T.act('talk', 'thistle'),
      () => T.act('use', 'hedge', 'scissors'),
      () => T.expect(f.actVDone && f.stampFree && g.state.scene === 'deck', 'Act V done'),
    ],
    'Act VI': [
      () => T.sail('Port Ruckus'),
      () => T.expect(g.count('crumb:') === 30, '30 crumbs, got ' + g.count('crumb:')),
      () => T.act('give', 'gustave', 'crumbs'),
      () => T.expect(f.secondEnding, 'second ending notarised'),
      () => T.act('walk', 'toSquare'),
      () => T.expect(g.state.scene === 'ceremony', 'at the ceremony'),
      () => T.act('use', 'self', 'greatStamp'),
      () => T.act('talk', 'ursula'),
      () => T.act('talk', 'ysaline'),
      () => T.act('talk', 'smarm', null, [duelAnswer, duelAnswer, duelAnswer, duelAnswer, duelAnswer, duelAnswer, duelAnswer]),
      () => T.expect(f.duelWon, 'duel won'),
      () => T.act('use', 'contract', 'clause'),
      () => T.act('open', 'contract'),
      () => T.expect(f.readContract, 'contract read'),
      () => T.act('use', 'self', 'greatStamp'),
      () => T.expect(f.gameWon, 'game won'),
    ],
  };
}

/** Plays from the current state through the named acts (all of them by default). */
export async function playthrough(only) {
  const g = window.game;
  const T = harness(g);
  window.T = T;
  const all = acts(g, T);
  const out = [];
  for (const [name, steps] of Object.entries(all)) {
    if (only && !only.includes(name)) continue;
    for (const [i, step] of steps.entries()) {
      try {
        await step();
      } catch (e) {
        // Leave any open dialogue, so the game stays usable
        for (let k = 0; k < 6; k++) {
          const opts = [...document.querySelectorAll('.dialogue:not(.hidden) .option')];
          if (!opts.length) break;
          opts[opts.length - 1].click();
          for (let s = 0; s < 200; s++) await T.step().catch(() => {});
        }
        out.push(`${name}, step ${i}: ${e.message}\n  last: ${T.lines.slice(-6).join('\n  ')}`);
        return out.join('\n');
      }
    }
    out.push(`${name}: OK (scene ${g.state.scene}, inventory: ${g.state.inventory.join(', ')})`);
    localStorage.setItem('playthrough:' + name, JSON.stringify(g.state));
  }
  return out.join('\n');
}

/** Restores the state saved at the end of an act (by an earlier playthrough), to test from there. */
export async function resumeAfter(name) {
  const data = JSON.parse(localStorage.getItem('playthrough:' + name));
  const T = harness(window.game);
  await T.idle();
  await T.until(window.game.restore(data));
  for (let i = 0; i < 20; i++) await T.step();
  return `restored after ${name}: scene ${window.game.state.scene}`;
}
