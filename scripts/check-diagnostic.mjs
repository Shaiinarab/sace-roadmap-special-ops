import { readFileSync } from "node:fs";
const errors = [];
const assert = (condition, message) => { if (!condition) errors.push(message); };
const read = (path) => readFileSync(new URL(path, import.meta.url), "utf8");
const indexHtml = read("../index.html");
const stagesHtml = read("../stages.html");
const engine = read("../assets/sace-diag.js");
const match = indexHtml.match(/window\.SACE_DIAG\s*=\s*(\{[\s\S]*?\});/);
let config = null;
if (!match) errors.push("index.html: diagnostic config missing");
else { try { config = JSON.parse(match[1]); } catch { errors.push("index.html: invalid diagnostic JSON"); } }
assert(indexHtml.includes('id="sace-diag" aria-live="polite"'), "index.html: accessible diagnostic root required");
assert(stagesHtml.includes('href="index.html#sace-diag"'), "stages.html: diagnostic link must target index page");
assert(!stagesHtml.includes("window.SACE_DIAG"), "stages.html: duplicate diagnostic config found");
assert(!stagesHtml.includes("assets/sace-diag.js"), "stages.html: duplicate renderer script found");
if (config) {
  assert(config.title.includes("خودارزیابی"), "title must describe an orientation self-check");
  assert(config.intro.includes("نقطه شروع پیشنهادی"), "intro must describe suggested start");
  assert(config.stages.length === 8, "Special Ops roadmap expects eight diagnostic stages");
  const expected = ["00","01","02","03","04","05","06","99"];
  let total = 0;
  for (const [i, stage] of config.stages.entries()) {
    assert(stage.num === expected[i], "unexpected stage number at " + i);
    assert(typeof stage.title === "string" && stage.title.trim(), "stage title required");
    assert(Array.isArray(stage.qs) && stage.qs.length > 0, "stage questions required");
    for (const [qi,q] of stage.qs.entries()) {
      total++;
      const label = stage.num + "/" + (qi+1);
      assert(q.q.trim().length > 0, label + ": prompt required");
      assert(q.opts.length >= 2 && new Set(q.opts).size === q.opts.length, label + ": options invalid");
      assert(Number.isInteger(q.a) && q.a >= 0 && q.a < q.opts.length, label + ": answer index invalid");
      assert(q.concept.trim().length > 0, label + ": concept required");
    }
  }
  assert(total === 15, "expected 15 diagnostic questions");
  for (const link of config.nextLinks || []) {
    try { assert(new URL(link.href).protocol === "https:", "next links must use HTTPS"); }
    catch { errors.push("invalid next-link URL: " + link.href); }
  }
}
assert(!engine.includes("innerHTML"), "diagnostic renderer must not use innerHTML");
assert(engine.includes("textContent") && engine.includes("safeHref"), "safe text/link renderer required");
assert(!engine.includes("مسلط") && !engine.includes("mastered"), "self-check must not claim mastery");
assert(engine.includes("نقطه شروع پیشنهادی"), "diagnostic result must explain starting point");
assert(!indexHtml.includes("جایت را دقیق می‌گوید") && !indexHtml.includes("دقیقا می‌گوید"), "landing page must not promise exact placement");
if (errors.length) { console.error(errors.join("\n")); process.exitCode = 1; }
else console.log("Special Ops roadmap diagnostic valid: 8 stages, 15 questions, safe renderer.");
