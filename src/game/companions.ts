export type CompanionId = "fox" | "owl" | "penguin" | "dragon";

export interface CompanionDef {
  id: CompanionId;
  name: string;
  emoji: string;
  title: string;
  ultimateName: string;
  ultimateDesc: string;
  price: number;
  accent: string;
}

export const COMPANIONS: CompanionDef[] = [
  {
    id: "fox",
    name: "Ember Fox",
    emoji: "🦊",
    title: "Combo Spirit",
    ultimateName: "Solar Surge",
    ultimateDesc: "Grants 3 turns of 2× Score and awards +40 bonus coins!",
    price: 0,
    accent: "#f97316",
  },
  {
    id: "owl",
    name: "Cyber Owl",
    emoji: "🦉",
    title: "Tactical Sage",
    ultimateName: "Prism Transmute",
    ultimateDesc: "Converts your lowest tile into a 🦎 Prism Wildcard!",
    price: 350,
    accent: "#8b5cf6",
  },
  {
    id: "penguin",
    name: "Frost Penguin",
    emoji: "🐧",
    title: "Cryo Medic",
    ultimateName: "Polar Purge",
    ultimateDesc: "Instantly thaws all Frozen tiles & defuses all Bombs!",
    price: 450,
    accent: "#06b6d4",
  },
  {
    id: "dragon",
    name: "Star Dragon",
    emoji: "🐉",
    title: "Celestial Destroyer",
    ultimateName: "Meteor Breath",
    ultimateDesc: "Vaporizes every Rock Obstacle & deals 200 Boss Damage!",
    price: 750,
    accent: "#ec4899",
  },
];
