import fs from "node:fs";
import path from "node:path";
import { shuffleInPlace } from "./shuffle.js";
import { TOPIC_BUCKETS } from "./topics.js";
import { getLang } from "./lang.js";

export type Q = {
  id: string;
  source: string;
  page: number;
  topic: string;
  difficulty: "moderate" | "tough";
  lang: ("en"|"ml")[];
  q: Record<string,string>;
  options: Record<string,string[]>;
  answerIndex: number;
  solution: Record<string,string>;
};

type State = {
  used: string[];
};

const DATA_DIR = path.join(process.cwd(), "src", "data");
const Q_PATH = path.join(DATA_DIR, "questions.json");
const S_PATH = path.join(DATA_DIR, "state.json");

function readJSON<T>(p: string, fallback: T): T {
  try { return JSON.parse(fs.readFileSync(p, "utf8")) as T; }
  catch { return fallback; }
}

function writeJSON<T>(p: string, data: T) {
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(data, null, 2));
}

export function pickQuizSet(size = 20, moderate = 12, tough = 8) {
  const lang = getLang();
  const all = readJSON<Q[]>(Q_PATH, []);
  const state = readJSON<State>(S_PATH, { used: [] });

  const pool = all.filter(q => q.lang.includes(lang) && !state.used.includes(q.id));

  const byDiff = {
    moderate: pool.filter(q => q.difficulty === "moderate"),
    tough: pool.filter(q => q.difficulty === "tough")
  } as const;

  const week = Math.floor(Date.now() / (7*24*3600*1000));
  const bucket = TOPIC_BUCKETS[week % TOPIC_BUCKETS.length];

  function take(from: Q[], n: number) {
    const prefer = from.filter(q => bucket.includes(q.topic));
    const rest = from.filter(q => !bucket.includes(q.topic));
    shuffleInPlace(prefer); shuffleInPlace(rest);
    const chosen = [...prefer.slice(0, n), ...rest.slice(0, Math.max(0, n - prefer.length))].slice(0, n);
    return chosen;
  }

  const picked = [
    ...take(byDiff.moderate, moderate),
    ...take(byDiff.tough, tough)
  ];

  shuffleInPlace(picked);

  const newUsed = [...state.used, ...picked.map(q => q.id)].slice(-5000);
  writeJSON(S_PATH, { used: newUsed });

  return picked;
}