/**
 * Single source of truth for Giridhar M's Hi-Fi Player Portfolio (v4 Polish).
 * British English. Natural first-person narration.
 * Search "TODO" in code comments to add photos, a weekly note, or your email.
 */
import type { Story } from "./types.ts";

export const story: Story = {
  owner: "Giridhar M",
  opening: {
    trackTitle: "Giridhar M",
    artistLine: "Founding engineer, StellarAIWorks",
    lyrics: [
      "I design products, lead R&D, and work where engineering meets the business.",
      "Right now: voice analytics that helps businesses turn conversations into revenue.",
    ],
    // TODO: replace null with real image paths or URLs (e.g. "./photos/01.jpg")
    photos: [
      { id: "cover-1", src: null, label: "Your photo", index: "01" },
      { id: "cover-2", src: null, label: "Your photo", index: "02" },
      { id: "cover-3", src: null, label: "Your photo", index: "03" },
    ],
  },
  // Small true things Spool may bring up in conversation
  funFacts: ["Giridhar is a big Spider-Man fan, which is why a web-slinger lives on this site."],
  // TODO: add your current weekly note here; the strip stays hidden while empty
  thisWeek: "",
  contact: {
    // TODO: replace with your real email address
    email: "hello@example.com",
    emailLabel: "hello@example.com",
  },
  chapters: [
    {
      id: "childhood",
      index: 0,
      tunerLabel: "CHILDHOOD",
      shortLabel: "Childhood",
      year: "Until 2020",
      tension: false,
      beats: [
        {
          id: "obsessed",
          text: "Growing up, I was obsessed with maths. What I really loved was the puzzle in it.",
        },
        {
          id: "unsolvable",
          text: "The best part was staring at something that looked impossible, and getting to an answer anyway.",
        },
        {
          id: "engineering",
          text: "Chasing that feeling is what took me into engineering.",
        },
      ],
    },
    {
      id: "2020",
      index: 1,
      tunerLabel: "2020",
      shortLabel: "2020",
      year: "2020",
      tension: false,
      beats: [
        {
          id: "farewell",
          text: "I finished school in 2020, right in the middle of lockdown. Our farewell was a video call, and half the class was on mute.",
        },
        {
          id: "online-college",
          text: "College started the same year. For the next two years, my campus was a screen.",
        },
      ],
    },
    {
      id: "college",
      index: 2,
      tunerLabel: "COLLEGE",
      shortLabel: "College",
      year: "2020 – 2024",
      tension: false,
      beats: [
        {
          id: "disliked-coding",
          text: "Honestly, I didn't like engineering at all, computer science least of all. Every new language felt like homework in a subject I was bad at.",
        },
        {
          id: "cp",
          text: "Slowly, competitive programming won me back. Under all that syntax were the puzzles I'd always loved.",
        },
        {
          id: "genai-curiosity",
          text: "Then GenAI made writing code easier, and I got curious about how it did that. I started taking models apart to see how they worked, and then building with them.",
        },
        {
          id: "internships",
          text: "At Ongil.ai I worked among PhDs, with a founder trained in neuroscience who changed how I saw AI. At News Corp I learnt how ML runs in production, just as ChatGPT arrived.",
        },
        {
          id: "realisation",
          text: "Somewhere along the way it clicked. Code was only the tool. I wanted the real problems, and that pulled me towards startups and the idea of building something of my own.",
        },
      ],
    },
    {
      id: "2024",
      index: 3,
      tunerLabel: "2024",
      shortLabel: "2024",
      year: "2024",
      tension: true,
      beats: [
        {
          id: "fell-through",
          text: "In 2024, my full-time offer from News Corp fell through.",
        },
        {
          id: "ongil-ship",
          text: "So I built GenAI apps from scratch and went back to Ongil.ai. From March to September, I shipped real products alongside the PhDs.",
        },
        {
          id: "tiny-teams",
          text: "That's when I knew I do my best work in tiny teams that move fast.",
        },
      ],
    },
    {
      id: "carbon",
      index: 4,
      tunerLabel: "CARBON",
      shortLabel: "Carbon",
      year: "Oct 2024 – Jan 2025",
      tension: false,
      beats: [
        {
          id: "infra",
          text: "From there I went to CarbonMarketsHQ, building the digital infrastructure for trading carbon credits in India.",
        },
        {
          id: "workflows",
          text: "It was heavy data work with AI woven through it, and it kept me busy until January.",
        },
      ],
    },
    {
      id: "2025",
      index: 5,
      tunerLabel: "2025",
      shortLabel: "2025",
      year: "2025",
      tension: true,
      beats: [
        {
          id: "founding-1",
          text: "In January 2025 I joined StellarAIWorks as its first engineer. I did a bit of everything, from hiring to working side by side with the CEO.",
        },
        {
          id: "ideation",
          text: "That whole year was R&D. We'd spot a problem, build something for it and try to sell it, again and again.",
        },
        {
          id: "rough-year",
          text: "It was a rough year too. We kept shipping, but no solid clients came.",
        },
      ],
    },
    {
      id: "2026",
      index: 6,
      tunerLabel: "2026",
      shortLabel: "2026",
      year: "2026 – Present",
      tension: false,
      beats: [
        {
          id: "solidified",
          text: "In 2026 we found our focus: voice analytics, and what a business can learn from its conversations.",
        },
        {
          id: "revenue-loop",
          text: "We built a way to turn those insights back into revenue. Winning clients in India is hard, but this is where we broke through, and it's been going well since.",
        },
        {
          id: "lead-rd",
          text: "We're still exploring what's next, and I lead that R&D.",
        },
      ],
    },
    {
      id: "yours",
      index: 7,
      tunerLabel: "YOURS?",
      shortLabel: "Yours?",
      year: "Next",
      tension: false,
      beats: [
        {
          id: "open-channel",
          text: "Building something? I'd like to hear about it.",
        },
      ],
    },
  ],
};
