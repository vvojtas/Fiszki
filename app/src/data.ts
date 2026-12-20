export interface Card {
  id: string;
  key: string;
  en: string;
  pl: string;
  image: string;
  audioEn: string;
  audioPl: string;
}

export interface Deck {
  id: string;
  name: string;
  date: string;
  cards: Card[];
}

export const OZNACZA_AUDIO = "sounds/pl/oznacza.mp3";
export const FALLBACK_REWARD = "fallback-reward.svg";

export async function loadDecks(): Promise<Deck[]> {
  const r = await fetch("data/decks.json");
  return ((await r.json()) as { decks: Deck[] }).decks;
}

export async function loadRewards(): Promise<string[]> {
  try {
    const r = await fetch("data/rewards.json");
    return ((await r.json()) as { rewards: string[] }).rewards;
  } catch {
    return [];
  }
}
