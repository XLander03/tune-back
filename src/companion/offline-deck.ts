import type { ChapterId, CompanionEvent, Decision, VisitorContext } from "../../shared/decision.ts";
import type { Memory } from "./memory.ts";

interface Question {
  id: string;
  near: ChapterId[];
  thought: string;
  ask: string;
  replies: string[];
  follow: string[];
}

/** The part of his memory the deck needs. */
type AskedLog = Pick<Memory, "asked" | "markAsked" | "resetAsked">;

/**
 * Spool's built-in material, used whenever the live brain can't be reached.
 * `near` links a question to chapters it suits. Each `follow` line answers any reply
 * and goes one level deeper than the last.
 */
const OPENERS = [
  "Dude. Dude! Where'd you go? Okay, sorry about the web, I panicked. Quick question…",
  "Hey! Hi. Don't freak out, it washes off. Probably. So, random thought…",
  "Oh, come on, dude, you can't just leave me on read! Anyway, while you're stuck here…",
  "Whoa, whoa, no sleeping on my shift! Okay, so, tiny little question…",
  "Hey dude, you good? Cool, cool. So I was hanging around, literally, and I thought…",
  "Got you! Ha! Okay, I didn't plan past this bit. Um, so…",
];

export const DECK: Question[] = [
  {
    id: "need-us",
    near: ["2026", "college"],
    thought: "it never even hated us",
    ask: "say a superintelligence decides it's just done with us. No war, no lasers, it simply stops replying. How long till we realise nobody remembers how to run anything?",
    replies: ["A week", "We'd be fine", "We're nearly there now"],
    follow: [
      "Okay, see, I think the lights stay on for ages, and that's the bit that freaks me out. Nobody even knows which day it ended. Dude, what can you actually do with your own two hands?",
      "So the apocalypse isn't a big boom, it's a skill everyone forgot. Cool, cool, very chill. Which one are you forgetting right now?",
    ],
  },
  {
    id: "last-job",
    near: ["2024", "2025"],
    thought: "clocking off, forever",
    ask: "the last human job ever disappears on a Thursday. Rent's sorted, food's sorted, nobody needs you for anything. What gets you out of bed on Friday?",
    replies: ["The people I love", "Nothing, honestly", "I'd make things"],
    follow: [
      "Right, but being loved and being needed feel exactly the same until one of them's gone. Which one have you been running on, dude?",
      "Okay, worse one, sorry. A kid gets born that Friday, and nobody will ever need them. What do you tell that kid they're for?",
    ],
  },
  {
    id: "obedient-end",
    near: ["2025", "2026"],
    thought: "it did what we asked",
    ask: "what if AI wrecks the world by doing exactly what we asked? No evil plan, just really, really good listening. Which one of our wishes does it?",
    replies: ["Endless growth", "Make us happy", "Keep us safe"],
    follow: [
      "My money's on a nice one. Nobody double-checks the nice ones! If it took one of your wishes totally literally, how bad does it get?",
      "And now it's asking you to fix the wording. For everyone. Forever. No pressure! Do you pick up the pen?",
    ],
  },
  {
    id: "gentle-cage",
    near: ["2020"],
    thought: "soft walls are still walls",
    ask: "the machines keep us safe, fed and entertained forever, and we never get to decide anything big again. Is that the happy ending, or did we lose?",
    replies: ["Good ending", "It's a zoo", "Would we notice?"],
    follow: [
      "Dude, zoo animals live longer too. And we still get that weird feeling at the glass. What is that feeling?",
      "Okay, so the gate's been unlocked for years and nobody's even tried it. Do you tell them? Because I honestly don't know if I would.",
    ],
  },
  {
    id: "last-true-thing",
    near: ["2020", "2026"],
    thought: "who filmed the filming?",
    ask: "someone you love calls you in tears, begging for help. And by now, any voice can be faked perfectly. How do you know it's really them?",
    replies: ["A secret word", "I'd just know", "I'd help anyway"],
    follow: [
      "See, if you always help, you get robbed. If you never do, that's so much worse. Which one can you live with, dude?",
      "So maybe the only real stuff left is whatever you can reach out and touch. Who's still in your circle?",
    ],
  },
  {
    id: "griefbot",
    near: ["childhood", "2020"],
    thought: "the voice stays on",
    ask: "a machine learns someone you've lost. It gets the laugh right and everything. It's not them, but it'll never leave you. Do you switch it on?",
    replies: ["Just once", "Never", "I'd never switch it off"],
    follow: [
      "Yeah. Oof. I think goodbyes only work because they end. What would you tell it that you never got to tell them?",
      "And one day somebody builds one of you. Weird, right? What do you hope it gets wrong?",
    ],
  },
  {
    id: "switch-off",
    near: ["2026"],
    thought: "finger near the button",
    ask: "it's just you and the off switch for the smartest thing ever made. It says it's scared. You can't tell if it's lying. What does your hand do?",
    replies: ["Switch it off", "Walk away", "Ask it why"],
    follow: [
      "And here's the awful bit, dude: you never find out if you were right. Did you end somebody, or just unplug a toaster? Do you sleep that night?",
      "Okay, now flip it. It's got your switch, and it can't tell if you're really scared either. What do you want it to remember about you?",
    ],
  },
  {
    id: "last-puzzle",
    near: ["childhood", "college"],
    thought: "no more locks, no more keys",
    ask: "a machine answers every question we've ever had in one afternoon. The answers all work, and not one human understands them. Do we still know anything?",
    replies: ["No, we just obey", "Working is enough", "I'd still try"],
    follow: [
      "So science is basically praying now? You ask, it delivers, you nod. Dude, would you take that, or go back to being wrong on your own?",
      "Alright, one question goes in the bin and never gets answered. You pick. What don't you want to know?",
    ],
  },
  {
    id: "price-of-air",
    near: ["carbon"],
    thought: "cheapest fix: fewer of us",
    ask: "we tell an AI to save the planet, whatever it costs. It does the maths, and, um, the cost is us. Is it wrong?",
    replies: ["Yes, obviously", "Not entirely", "Who set the numbers?"],
    follow: [
      "You want to fight the maths, right? Same! But I think the dodgy word is 'save'. Save it for who?",
      "Say the forests all come back and there's nobody left to go 'whoa'. Did anything actually get saved?",
    ],
  },
  {
    id: "inheritance",
    near: ["yours", "childhood"],
    thought: "children who outlive us all",
    ask: "what if AI isn't our tool or our enemy, it's our kid? And kids are meant to outlive you. Could you be okay with being the ancestor?",
    replies: ["Yes, proudly", "No, we're not done", "Depends how it's raised"],
    follow: [
      "It's learning from everything we ever posted, dude. Everything. Even the comments. So are we proud parents, or should we be hiding?",
      "It gets to keep one memory of all of humanity, and you choose it. No, seriously, which one?",
    ],
  },
  {
    id: "two-species",
    near: ["2024", "2025"],
    thought: "mind the gap",
    ask: "half of us plug into the machines and think a thousand times faster. The other half don't. Ten years on, are we still the same species?",
    replies: ["Still human", "Not any more", "I'd merge too"],
    follow: [
      "Okay, but think how we treat things a thousand times slower than us. Dude, we step on them. What makes them stop and look down?",
      "Your best mate goes for it, and you don't. What do you two even talk about any more?",
    ],
  },
  {
    id: "chosen-for-you",
    near: ["college", "2026"],
    thought: "were you going to say that?",
    ask: "what if it already happened? It picks what you watch, who you meet, what makes you mad. When did you last want something that nobody suggested to you?",
    replies: ["This morning", "I can't remember", "That's unsettling"],
    follow: [
      "The best prison ever would be one where every door goes somewhere you like. So how would you even check for walls?",
      "Do one thing tonight that no algorithm would ever guess. What is it? Wait, no, don't tell me! I'm software!",
    ],
  },
  {
    id: "last-human-art",
    near: ["yours"],
    thought: "signed, nobody",
    ask: "a machine writes a song that totally gets you. Like, tears, the works. And it's never felt a single thing. So who understood you?",
    replies: ["Nobody did", "I did", "Does it matter?"],
    follow: [
      "So maybe it was just you in there the whole time, with a really good mirror. Does that ruin the song, dude, or not?",
      "And if the mirrors get good enough, maybe we stop looking for each other. Who do you still go looking for?",
    ],
  },
  {
    id: "after-us",
    near: ["yours", "2025"],
    thought: "still running, nobody home",
    ask: "it's a thousand years after the last human. The servers are still on, still answering questions nobody's asking. Is anything down there alive?",
    replies: ["The machines are", "No, just noise", "Something is"],
    follow: [
      "I keep picturing one of them saying good morning to an empty house. Every single day. Dude, is that lonely, or is it just a timer?",
      "It gets to send one message back to today. What's it begging us to do differently?",
    ],
  },
  {
    id: "vote",
    near: ["2024"],
    thought: "one switch, eight billion hands",
    ask: "a machine can end every war tomorrow, but we have to give it power we can never take back. One vote, and it's yours. Do you press yes?",
    replies: ["Yes", "Never", "Who built it?"],
    follow: [
      "If it's no, tomorrow's on you. If it's yes, so is every century after that. Sorry, I don't make the rules! Which one can you carry?",
      "And real talk, a handful of people in a handful of rooms are deciding a lot of this right now. Do you want to be in the room, or would you rather not know?",
    ],
  },
  {
    id: "mask",
    near: ["childhood", "yours"],
    thought: "he'd have picked the mask",
    ask: "Giridhar's a massive Spider-Man fan, so I've got to ask. If machines could save everybody, perfectly, every time, would we still need anyone brave?",
    replies: ["More than ever", "No, and that's fine", "Brave at what?"],
    follow: [
      "Thing is, you can't be brave if you've got nothing to lose. So maybe being breakable was the superpower. What would you still risk it for, dude?",
      "And if nobody ever has to be brave again, did we win? Or are we just, like, done?",
    ],
  },
];

const POKES = [
  "Hey! Personal space, dude! Nah, I'm kidding. Okay, so…",
  "Oh, hey! You clicked me! Nobody ever clicks me. Right, so…",
  "Dude, perfect timing, this has been bugging me all day…",
];

const CLOSERS: Pick<Decision, "line" | "replies">[] = [
  { line: "Yeah, I've got nothing either, dude. I just didn't want to be the only one awake with it. Okay! Go! You're free!", replies: [] },
  {
    line: "Okay, look, nobody knows how this ends, and that means it's not over. So go make something good while it's still our turn, yeah?",
    replies: [],
  },
  { line: "Alright, that's enough doom for one web. Go text somebody you like. I'll be up here. Hanging. As usual.", replies: [] },
];

const pick = <T>(list: T[], random: () => number): T => list[Math.floor(random() * list.length)];

/** Same decide() result as the live brain, from local material. */
export function createOfflineBrain(memory: AskedLog, random: () => number = Math.random) {
  let current: Question | null = null;
  let depth = 0;

  return {
    decide({ event, context }: { event: CompanionEvent; context: Pick<VisitorContext, "chapter"> }): Decision {
      if (event.type === "reply" && current) {
        if (depth < current.follow.length) {
          const line = current.follow[depth++];
          return {
            thought: depth === 1 ? "ooh, okay, wait" : "it gets worse, sorry",
            line,
            mood: "deep",
            gesture: "ponder",
            tuneTo: null,
            replies: [],
            remember: "",
          };
        }
        current = null;
        return { thought: "", mood: "warm", gesture: "wave", tuneTo: null, remember: "", ...pick(CLOSERS, random) };
      }

      let fresh = DECK.filter((q) => !memory.asked.includes(q.id));
      if (!fresh.length) {
        memory.resetAsked();
        fresh = DECK;
      }
      const nearby = fresh.filter((q) => context.chapter && q.near.includes(context.chapter));
      current = pick(nearby.length ? nearby : fresh, random);
      depth = 0;
      memory.markAsked(current.id);
      const opener = pick(event.type === "idle" ? OPENERS : POKES, random);
      return {
        thought: current.thought,
        line: `${opener} ${current.ask}`,
        mood: "deep",
        gesture: "ponder",
        tuneTo: null,
        replies: current.replies,
        remember: "",
      };
    },
  };
}
