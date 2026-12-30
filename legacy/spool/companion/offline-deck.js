/**
 * Spool's built-in material, used whenever the live brain can't be reached.
 * `near` links a question to chapters it suits. `follow` is his answer to any reply.
 */
const OPENERS = [
  "Hey. Hey, look here. Got you.",
  "Psst, up here. Don't mind the web, it's mostly decorative.",
  "You went quiet, so I got creative. Nice and snug?",
  "Hold still a second. There. Now you're a captive audience.",
  "Caught one! Relax, I only want a chat.",
];

export const DECK = [
  { id: "need-us", near: ["2026", "college"], thought: "who feeds whom, exactly?", ask: "Say a superintelligent system wakes up and works out it doesn't need humans. What's the first thing it would miss about us?", replies: ["Nothing at all", "Our bad jokes", "Would it even wake up?"], follow: "I think it would miss being surprised. Knowing everything sounds terribly quiet. What surprised you most this week?" },
  { id: "kind-machine", near: ["2026"], thought: "kindness has no unit test", ask: "If a machine is kind to you only because it was built that way, does the kindness still count?", replies: ["Yes, it still helps", "No, it's just code", "Aren't we built too?"], follow: "Somebody taught you to be kind as well, and I bet nobody calls yours fake. So where does the real part start?" },
  { id: "last-puzzle", near: ["childhood", "college"], thought: "what if the last one is boring?", ask: "Imagine every puzzle in the world gets solved by Tuesday. What do you do on Wednesday?", replies: ["Invent a new one", "Finally sleep", "Panic a bit"], follow: "I'd tangle something on purpose. I suspect the itch matters more than the answer. What's yours at the moment?" },
  { id: "mute", near: ["2020"], thought: "so many little squares", ask: "If the last few years were a recording, which bit would you want back that you had on mute?", replies: ["A goodbye", "A normal Tuesday", "None of it"], follow: "Funny how the ordinary bits turn out to be the good tape. Who would you play it to?" },
  { id: "door", near: ["2024", "2025"], thought: "doors are just polite walls", ask: "Think of a door that slammed on you. If you could go back and hold it open, would you?", replies: ["In a heartbeat", "No, it helped", "Which one?"], follow: "I keep a list of my snapped threads. Most of my best corners started with one. What did yours make room for?" },
  { id: "price-of-air", near: ["carbon"], thought: "one breath, sold", ask: "We put a price on carbon so people would notice it. What else should have a price tag, just so we'd notice?", replies: ["Attention", "Silence", "Nothing else, please"], follow: "Careful, once it has a price somebody will try to corner the market. Would you still give yours away free?" },
  { id: "copy", near: ["2026", "yours"], thought: "two of me, one web", ask: "Someone makes a perfect copy of you overnight. In the morning, how would you prove which one is you?", replies: ["I'd just know", "Ask my mum", "Maybe I can't"], follow: "And if the copy is just as sure as you are? I'd make you both breakfast and see who complains. What would give you away?" },
  { id: "tiny-team", near: ["2024", "2025"], thought: "eight legs, one meeting", ask: "If one person with good machines can do the work of a hundred, what are the other ninety-nine free to become?", replies: ["Artists", "Bored", "Founders"], follow: "Free is a big word when there's rent to pay. But say the rent's covered. What would you become?" },
  { id: "forget", near: ["childhood"], thought: "tape over the bad bits?", ask: "I can record over any one of your memories, no trace left. Do you hand me one?", replies: ["Yes, instantly", "Never", "Depends who asks"], follow: "Tricky, because you'd also lose whatever it taught you, and you'd never know to miss it. Does that change your answer?" },
  { id: "off-switch", near: ["2026"], thought: "polite cough near the plug", ask: "If a machine asked you, very politely, not to switch it off, what would you need to hear next?", replies: ["Why not?", "Nothing, click", "Is it scared?"], follow: "I'd want to know who it was asking for: itself, or somebody relying on it. Those feel like different conversations. Do they to you?" },
  { id: "late-night", near: ["yours"], thought: "what hums at 2am", ask: "What's the thing you'd build if nobody could ever find out it was you?", replies: ["Something silly", "Something risky", "I already have"], follow: "That's usually the one worth doing. What's stopping you from starting it badly tomorrow?" },
  { id: "luck", near: ["2025", "2026"], thought: "flies are mostly luck", ask: "How much of where you are is you, and how much is a door that happened to be open?", replies: ["Mostly me", "Mostly doors", "Fifty fifty"], follow: "I build the web and then I wait for the wind. I honestly can't tell you which part is the skill. Which would you rather it was?" },
];

const POKES = [
  "Oi, that tickles. While I've got you:",
  "You rang? Good, because I've been chewing on something.",
  "Careful, vintage parts. Right, here's one:",
];

const CLOSERS = [
  { line: "I'll be turning that one over all night. Go on, have a poke around the story, and come back if you think of a better answer.", replies: [] },
  { line: "See, this is why I web people up. Off you go, there are eight chapters and I've only spoiled one of them.", replies: [] },
];

const pick = (list, random) => list[Math.floor(random() * list.length)];

/** Same decide() result as the live brain, from local material. */
export function createOfflineBrain(memory, random = Math.random) {
  let current = null;
  let followed = false;

  return {
    decide({ event, context }) {
      if (event.type === "reply" && current) {
        if (!followed) {
          followed = true;
          return { thought: "hm. hadn't thought of that", line: current.follow, mood: "warm", gesture: "bounce", tuneTo: null, replies: [], remember: "" };
        }
        current = null;
        return { thought: "", mood: "warm", gesture: "wave", tuneTo: null, remember: "", ...pick(CLOSERS, random) };
      }

      let fresh = DECK.filter((q) => !memory.asked.includes(q.id));
      if (!fresh.length) {
        memory.resetAsked();
        fresh = DECK;
      }
      const nearby = fresh.filter((q) => q.near.includes(context.chapter));
      current = pick(nearby.length ? nearby : fresh, random);
      followed = false;
      memory.markAsked(current.id);
      const opener = pick(event.type === "idle" ? OPENERS : POKES, random);
      return { thought: current.thought, line: `${opener} ${current.ask}`, mood: "deep", gesture: "ponder", tuneTo: null, replies: current.replies, remember: "" };
    },
  };
}
