import type { Availability, GameComplexity } from "@prisma/client";

export interface ProductSeed {
  slug: string;
  title: string;
  availability: Availability;
  priceRM?: number;
  complexity?: GameComplexity;
  players?: string;
  playTime?: string;
  verdict?: string;
  review?: string;
  goodFor?: string;
  skipIf?: string;
  complexityScore?: number;
  cinemaScore?: number;
  imageUrl?: string;
  instagramUrl?: string;
  hasPreview?: boolean;
}

// Hegemony's review is written from Raffiq's own notes and approved by Raffiq. The
// others are Raffiq's Instagram captions, lightly trimmed of hashtags and emoji. Do not pad it out with opinions nobody at Board Peeps
// has given. Prices and stock are Meeples' normal shelf prices on 31 Dec 2026.
export const PRODUCTS: ProductSeed[] = [
  {
    slug: "hegemony",
    title: "Hegemony: Lead Your Class to Victory",
    availability: "AVAILABLE",
    priceRM: 519,
    complexity: "Heavy",
    players: "2–4",
    playTime: "3 hours, longer for a first game",
    verdict: "Best board game for me in 2025!",
    review:
      "What I love is how different each class feels, and how well the mechanics fit the theme. The working and middle classes place workers. The capitalist builds an engine. The state has its own challenges to deal with. Then come the elections, with secret bidding and cubes drawn from a bag, which captures how unpredictable a real election is.\n\nMy favourite moment: I was the capitalist, and everyone ganged up to push my taxes high. I talked the middle class into seeing how unfair that was, and they switched to my side at election time. The draw was 3 red cubes, 1 blue and 1 yellow, so we were losing. We spent every purple cube we had and overturned the result. One round later I took my biggest revenue of the game, and an offshore shell company card helped me turn it into the most victory points at the table.\n\nIt isn't perfect. The capitalist is an easy scapegoat, but can also run away with the win if nobody controls them in the elections. The state felt like it had less to do than the other classes. And the comebacks can be a bit predictable, which is why it gets 3 for cinema.\n\nPlan a full day for your first game. Ours took more than 6 hours with 4 players.",
    goodFor:
      "Negotiating and changing sides\nEvery player having a different role\nMechanics that match the theme",
    skipIf:
      "You prefer to focus on your own board\nYou don't want to follow what everyone else is planning\nYou don't enjoy negotiating",
    complexityScore: 4,
    cinemaScore: 3,
    imageUrl: "/uploads/games/hegemony.jpg",
    instagramUrl: "https://www.instagram.com/p/DSZJzuMEfjN/",
  },
  {
    slug: "deep-regrets",
    title: "Deep Regrets",
    availability: "AVAILABLE",
    priceRM: 249,
    complexity: "Medium",
    players: "1–5",
    playTime: "Up to 3 hours",
    verdict: "Go to the sea and catch dem all fishes!",
    review: "A push your luck, medium board game where you go to the sea and catch dem all fishes!",
    instagramUrl: "https://www.instagram.com/p/DZzb-kvTUs2/",
    hasPreview: true,
  },
  {
    slug: "heat-pedal-to-the-metal",
    title: "Heat: Pedal to the Metal",
    availability: "OUT_OF_STOCK",
    priceRM: 399,
    complexity: "Medium",
    players: "1–6",
    playTime: "1 hour",
    verdict: "Speed alone won't save you.",
    review:
      "Heat: Pedal to the Metal is a racing board game where speed alone won't save you. Manage your engine, gears, and risk, or crash at the corner.\n\nAnyone can play, but to win you gotta think a bit. You are on your toes, because anyone can win in the last lap.",
    complexityScore: 3,
    cinemaScore: 4,
    imageUrl: "/uploads/games/heat.jpg",
    instagramUrl: "https://www.instagram.com/p/DTHhehHEVNF/",
  },
  {
    slug: "nemesis-lockdown",
    title: "Nemesis: Lockdown",
    availability: "OUT_OF_STOCK",
    priceRM: 999,
    complexity: "Heavy",
    players: "1–5",
    playTime: "3–4 hours",
    verdict: "Trust is fragile and death is permanent.",
    review:
      "You and the other players are characters trapped inside a sealed research facility. Something is moving in the vents. Footsteps echo in the dark corridors. You feel watched. Always.\n\nTo survive, you'll need to cooperate, or decide when to betray everyone else.\n\nSurvive the night. Escape the facility. Or make sure you win, even if no one else does.",
    goodFor:
      "Alien and sci-fi horror themes\nTense cooperative gameplay\nHidden objectives and backstabbing\nHigh-stakes survival decisions",
    complexityScore: 4,
    instagramUrl: "https://www.instagram.com/p/DSd6MwyE0Xc/",
  },
  {
    slug: "nemesis-retaliation",
    title: "Nemesis: Retaliation",
    availability: "OUT_OF_STOCK",
    priceRM: 949,
    complexity: "Heavy",
    players: "1–5",
    playTime: "3 hours",
    imageUrl: "/uploads/games/nemesis-retaliation.jpg",
  },
  { slug: "twilight-imperium-4", title: "Twilight Imperium (Fourth Edition)", availability: "AVAILABLE", priceRM: 799, players: "3–6", playTime: "4 hours or more" },
  { slug: "the-old-kings-crown", title: "The Old King's Crown", availability: "AVAILABLE", priceRM: 469, players: "1–4", playTime: "2 hours" },
  { slug: "world-order", title: "World Order", availability: "AVAILABLE", priceRM: 369, players: "2–4", playTime: "3 hours" },
  { slug: "eclipse-second-dawn", title: "Eclipse: Second Dawn for the Galaxy", availability: "AVAILABLE", priceRM: 869, complexity: "Heavy", players: "2–6", imageUrl: "/uploads/games/eclipse.jpg" },
  { slug: "clash-of-cultures", title: "Clash of Cultures: Monumental Edition", availability: "COMING_SOON", players: "2–4", playTime: "3 hours" },
  { slug: "seti", title: "SETI: Search for Extraterrestrial Intelligence", availability: "AVAILABLE", priceRM: 399, players: "1–4", playTime: "2 hours" },
  { slug: "lost-ruins-of-arnak", title: "Lost Ruins of Arnak", availability: "AVAILABLE", priceRM: 349, complexity: "Heavy", players: "1–4", playTime: "2 hours", imageUrl: "/uploads/games/lost-ruins-of-arnak.jpg" },
  { slug: "stardew-valley", title: "Stardew Valley: The Board Game", availability: "COMING_SOON", players: "1–4", playTime: "45 minutes" },
  { slug: "iss-vanguard", title: "ISS Vanguard", availability: "AVAILABLE", priceRM: 849, players: "1–4", playTime: "2 hours" },
  { slug: "john-company", title: "John Company: Second Edition", availability: "AVAILABLE", priceRM: 599, players: "1–6", playTime: "3 hours" },
  { slug: "parks", title: "Parks", availability: "COMING_SOON", complexity: "Medium", players: "1–5", playTime: "1 hour", imageUrl: "/uploads/games/parks.jpg" },
];
