export type Lang = "en" | "ml";
export function getLang(): Lang {
  return (process.env.DEFAULT_LANG === "ml" ? "ml" : "en");
}