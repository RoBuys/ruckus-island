import type { Game } from '../engine/game';
import type { Hotspot } from '../engine/types';
import { stampTheCertificate } from './scenes/ceremony';

/** What clicking on the character you control does (Barnaby or Ysaline). */
export const SELF: Hotspot = {
  id: 'self',
  name: 'yourself',
  verbs: {
    look: async (g) => {
      if (g.heroId === 'ysaline') {
        await g.say("Ysaline, Governor of Ruckus Island, currently in a billionaire's fur coat. Smarm never looks at faces. Only at wallets.");
        return;
      }
      if (g.flags.needSock && !g.flags.tookSock) {
        await g.say('Dashing as ever. Although... my left sock. I have worn it since the prologue. It itches. In legal language.');
        return;
      }
      if (g.flags.wearingMoustache) await g.say('Barnaby Shortrope, in a fake moustache from 1887. Unrecognisable. Even to me.');
      else await g.say('Barnaby Shortrope. Dead, alive, and dashing. The proportions vary.');
    },
    talk: (g) => g.say('I talk to myself. Finally, an intelligent conversation.'),
    pickup: (g) => takeSock(g),
    open: (g) => takeSock(g),
    use: (g) => g.say('Use myself? I do that every day. With mixed results.'),
  },
  useWith: {
    moustache: async (g) => {
      if (g.heroId !== 'barnaby') return g.say("It doesn't go with the fur coat.");
      g.flags.wearingMoustache = !g.flags.wearingMoustache;
      await g.say(g.flags.wearingMoustache ? 'I stick on the moustache. I feel older, wiser, and slightly 1887.' : 'I take off the moustache. My upper lip breathes again.');
    },
    decaf: async (g) => {
      if (g.sceneId !== 'archive') {
        await g.say("Quibble's decaf makes you feel small. I'll save it for somewhere I need to be small.");
        return;
      }
      g.removeItem('decaf');
      g.flags.shrunk = true;
      await g.say('I drink the decaf. It tastes of forms filled in triplicate...');
      const hero = g.actor('hero');
      if (hero) for (let i = 1; i <= 10; i++) {
        hero.root.scale.setScalar(1 - i * 0.065);
        await g.wait(0.06);
      }
      await g.say("I feel small. Insignificant. Like a footnote. Perfect, I'm the size of the small print.");
    },
    costume: (g) => g.say("I'm not wearing that here. Sequins are a commitment."),
    greatStamp: (g) => stampTheCertificate(g),
    certificate: (g) => g.say("I'm still officially dead. I don't need reminding."),
  },
};

async function takeSock(g: Game) {
  if (g.heroId !== 'barnaby') {
    await g.say("I'm not taking anything off. I'm a billionaire. Billionaires only ever take.");
    return;
  }
  if (!g.flags.needSock || g.flags.tookSock) {
    await g.say("I'd rather keep my clothes on. It's a family-friendly island.");
    return;
  }
  g.flags.tookSock = true;
  g.addItem('sock');
  await g.say('I hop on one foot and peel off my left sock. On the inside, in faded ink: "...and the bearer shall..."');
  await g.say("Half an oath. I've been walking on a legal document since the prologue.");
}
