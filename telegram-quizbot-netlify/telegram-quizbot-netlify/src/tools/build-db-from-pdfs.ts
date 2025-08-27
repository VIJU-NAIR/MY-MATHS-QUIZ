import fs from "node:fs";
import path from "node:path";
import pdf from "pdf-parse";

const PDFS = [
  { file: "MATHS 10TH +2 DEGREE LEVEL MERGED.pdf", key: "M10+2" },
  { file: "SSC Reasoning PREVIOUS QP KIRAN PRAKASHAN.pdf", key: "KIRAN" },
  { file: "Quantitative Aptitude and Reasoning.pdf", key: "QAR" },
  { file: "Psc Maths questionbank.pdf", key: "PSC" },
  { file: "Lucent_ssc_maths.pdf", key: "LUC" }
];

function roughSplitToMCQs(txt: string) {
  const blocks = txt.split(/\n(?=\d+\s*[\).])/g);
  return blocks.map(b => b.trim()).filter(Boolean);
}

(async () => {
  const out: any[] = [];
  for (const p of PDFS) {
    const filePath = path.join(process.cwd(), p.file);
    if (!fs.existsSync(filePath)) { console.warn("Missing", filePath); continue; }
    const buf = fs.readFileSync(filePath);
    const data = await pdf(buf);
    const chunks = roughSplitToMCQs(data.text);
    let idx = 1;
    for (const ch of chunks) {
      const parts = ch.split(/\n[A-D][\).]/);
      if (parts.length < 5) continue; // need 4 options
      const qText = parts[0].replace(/^\d+\s*[\).]\s*/, "").trim();
      const opts = ch.match(/\n[A-D][\).].*/g)?.map(s => s.replace(/^\n[A-D][\).]\s*/, "").trim()) || [];
      if (opts.length < 4) continue;
      out.push({
        id: `${p.key}-${String(idx).padStart(4,'0')}`,
        source: p.file,
        page: 0,
        topic: "Uncategorized",
        difficulty: "moderate",
        lang: ["en"],
        q: { en: qText, ml: qText },
        options: { en: opts.slice(0,4), ml: opts.slice(0,4) },
        answerIndex: 0,
        solution: { en: "", ml: "" }
      });
      idx++;
    }
  }
  const outPath = path.join(process.cwd(), "src", "data", "questions.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(out, null, 2));
  console.log("Wrote", out.length, "draft questions to", outPath);
})();