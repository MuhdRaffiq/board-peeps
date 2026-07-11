// Single source of truth for seeded slots + game library, per the project spec.

export const DAYS = {
  D17: "2026-07-17",
  D18: "2026-07-18",
} as const;

export const SESSION_TIMES: Record<number, { start: string; end: string }> = {
  1: { start: "10:00", end: "12:00" },
  2: { start: "12:00", end: "14:00" },
  3: { start: "14:00", end: "16:00" },
  4: { start: "16:00", end: "18:00" },
  5: { start: "18:00", end: "20:00" },
  6: { start: "20:00", end: "22:00" },
};

export type GmName = "Aidiel" | "Raffiq";

// Table 1-2 = Aidiel, Table 3-4 = Raffiq (FINAL — overrides prototype demo data)
export const TABLE_GM: Record<number, GmName> = {
  1: "Aidiel",
  2: "Aidiel",
  3: "Raffiq",
  4: "Raffiq",
};

export const GENERAL_PRICE_RM = 20;
export const HEAVY_PRICE_RM = 40;

export interface HeavyBlockSeed {
  day: string;
  startSession: number; // 1 or 4
  gameTitle: string;
  maxPlayers: number;
}

// The ONLY four Table 4 slots that exist. Each spans 3 sessions (6 hours).
export const HEAVY_BLOCKS: HeavyBlockSeed[] = [
  { day: DAYS.D17, startSession: 1, gameTitle: "Hegemony", maxPlayers: 4 },
  { day: DAYS.D17, startSession: 4, gameTitle: "Eclipse: Second Dawn for the Galaxy", maxPlayers: 6 },
  { day: DAYS.D18, startSession: 1, gameTitle: "Lost Ruins of Arnak", maxPlayers: 4 },
  { day: DAYS.D18, startSession: 4, gameTitle: "Nemesis Retaliation", maxPlayers: 5 },
];

export type GameOwner = "Aidiel" | "Raffiq";
export type GameComplexity = "Casual" | "Medium" | "Heavy";

export interface GameSeed {
  title: string;
  owner: GameOwner;
  complexity: GameComplexity;
  type: string;
  maxPlayers: number;
}

export const GAMES: GameSeed[] = [
  { title: "The Nasi Lemak Game", owner: "Aidiel", complexity: "Medium", type: "Competitive", maxPlayers: 5 },
  { title: "Ketupat Rendang", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 5 },
  { title: "Drama Pukul 7", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 8 },
  { title: "Battle of Bomoh", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 6 },
  { title: "Uno No Mercy", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 10 },
  { title: "I Have the Numbers", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 8 },
  { title: "Back to School", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 8 },
  { title: "HWC Card Game", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 8 },
  { title: "Bansan", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 5 },
  { title: "Trishaw Frenzy", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 5 },
  { title: "Kaki Lima: Downtown KL", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 5 },
  { title: "Magical Athlete", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 5 },
  { title: "HR The Toxic Workplace", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 6 },
  { title: "Kuih-Muih", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 8 },
  { title: "Carcassonne", owner: "Aidiel", complexity: "Medium", type: "Competitive", maxPlayers: 5 },
  { title: "Splendor", owner: "Aidiel", complexity: "Medium", type: "Competitive", maxPlayers: 4 },
  { title: "Patchwork", owner: "Aidiel", complexity: "Medium", type: "Competitive", maxPlayers: 2 },
  { title: "Azul / Azul Mini", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 4 },
  { title: "Cup the Crab", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 6 },
  { title: "Ramen Fury", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 5 },
  { title: "Machi Koro Legacy", owner: "Aidiel", complexity: "Medium", type: "Competitive", maxPlayers: 4 },
  { title: "Summit the Board Game", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 5 },
  { title: "Survive the Island", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 4 },
  { title: "Durian Smuggler", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 5 },
  { title: "Food Alley", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 5 },
  { title: "Jakarta Traffic", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 4 },
  { title: "Tacta", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 4 },
  { title: "Gingham", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 4 },
  { title: "Pandemic", owner: "Aidiel", complexity: "Casual", type: "Coop", maxPlayers: 4 },
  { title: "Politiko", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 6 },
  { title: "Pan-Am", owner: "Aidiel", complexity: "Medium", type: "Competitive", maxPlayers: 6 },
  { title: "Sheriff of Nottingham 2nd Edition", owner: "Aidiel", complexity: "Medium", type: "Competitive", maxPlayers: 5 },
  { title: "Hot Streak", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 8 },
  { title: "Roti Canai The Game", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 4 },
  { title: "Teh Tarik Game", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 5 },
  { title: "Petal Plotters", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 4 },
  { title: "Deep Sea Adventure Boost", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 5 },
  { title: "Flash Point", owner: "Aidiel", complexity: "Medium", type: "Coop", maxPlayers: 6 },
  { title: "KejapFood Game", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 6 },
  { title: "Burgle Bros 2", owner: "Aidiel", complexity: "Medium", type: "Coop", maxPlayers: 4 },
  { title: "Art Society", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 5 },
  { title: "Forbidden Desert", owner: "Aidiel", complexity: "Medium", type: "Coop", maxPlayers: 5 },
  { title: "Long Short The Dice Game", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 6 },
  { title: "A Little Selfish: Space Mini Edition", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 5 },
  { title: "Mountain Goats", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 5 },
  { title: "Sky Team", owner: "Aidiel", complexity: "Medium", type: "Coop", maxPlayers: 4 },
  { title: "Kingdomino", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 4 },
  { title: "The Mind", owner: "Aidiel", complexity: "Casual", type: "Coop", maxPlayers: 4 },
  { title: "Tropichaos", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 4 },
  { title: "Sea Salt & Paper", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 4 },
  { title: "Take Time", owner: "Aidiel", complexity: "Casual", type: "Competitive", maxPlayers: 5 },
  { title: "Bomb Busters", owner: "Aidiel", complexity: "Casual", type: "Coop", maxPlayers: 5 },
  { title: "Hellapagos", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 8 },
  { title: "Flip 7 with a Vengeance", owner: "Aidiel", complexity: "Casual", type: "Party", maxPlayers: 6 },
  { title: "Beacon Patrol", owner: "Aidiel", complexity: "Casual", type: "Coop", maxPlayers: 4 },
  { title: "Dead of Winter", owner: "Aidiel", complexity: "Heavy", type: "Coop", maxPlayers: 5 },
  { title: "Heat", owner: "Raffiq", complexity: "Medium", type: "Competitive", maxPlayers: 6 },
  { title: "Pandemic", owner: "Raffiq", complexity: "Medium", type: "Coop", maxPlayers: 5 },
  { title: "Catan", owner: "Raffiq", complexity: "Medium", type: "Competitive", maxPlayers: 4 },
  { title: "Parks", owner: "Raffiq", complexity: "Medium", type: "Competitive", maxPlayers: 5 },
  { title: "Terraforming Mars", owner: "Raffiq", complexity: "Heavy", type: "Competitive", maxPlayers: 5 },
  { title: "Flip 7", owner: "Raffiq", complexity: "Casual", type: "Party", maxPlayers: 9 },
  { title: "Hot Streak", owner: "Raffiq", complexity: "Casual", type: "Party", maxPlayers: 9 },
  { title: "Battle of Hoth", owner: "Raffiq", complexity: "Medium", type: "Competitive", maxPlayers: 4 },
  { title: "Root", owner: "Raffiq", complexity: "Heavy", type: "Competitive", maxPlayers: 6 },
  { title: "Exploding Kittens", owner: "Raffiq", complexity: "Casual", type: "Party", maxPlayers: 5 },
  { title: "Ticket to Ride", owner: "Raffiq", complexity: "Medium", type: "Competitive", maxPlayers: 5 },
  { title: "Eclipse: Second Dawn to the Galaxy", owner: "Raffiq", complexity: "Heavy", type: "Competitive", maxPlayers: 6 },
  { title: "Hegemony", owner: "Raffiq", complexity: "Heavy", type: "Competitive", maxPlayers: 4 },
  { title: "Lost Ruins of Arnak", owner: "Raffiq", complexity: "Heavy", type: "Competitive", maxPlayers: 4 },
  { title: "Nemesis Retaliation", owner: "Raffiq", complexity: "Heavy", type: "Coop/Competitive", maxPlayers: 5 },
  { title: "Deception", owner: "Raffiq", complexity: "Medium", type: "Social Deduction", maxPlayers: 9 },
  { title: "Colt Express", owner: "Raffiq", complexity: "Medium", type: "Competitive", maxPlayers: 6 },
  { title: "Villainous", owner: "Raffiq", complexity: "Medium", type: "Competitive", maxPlayers: 6 },
  { title: "Burst", owner: "Raffiq", complexity: "Casual", type: "Party", maxPlayers: 6 },
  { title: "Talam Ramadhan", owner: "Raffiq", complexity: "Casual", type: "Party", maxPlayers: 6 },
  { title: "7 Wonders", owner: "Raffiq", complexity: "Medium", type: "Competitive", maxPlayers: 7 },
  { title: "Modern Art", owner: "Raffiq", complexity: "Medium", type: "Competitive", maxPlayers: 5 },
];
