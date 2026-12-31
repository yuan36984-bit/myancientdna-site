/* MyAncientDNA free tools. All computation happens in the visitor's browser;
   nothing is uploaded. Data: Global25 four-source national averages
   (WHG / Barcin Neolithic / Yamnaya Samara / Ganj Dareh Neolithic) as
   published in exploreyourdna.com's 40-country table. English, Scottish and Welsh
   share the UK average in this model. Percentages are educational estimates
   from population averages, not personal DNA results. */
(function () {
"use strict";

/* v = [Western hunter-gatherers, Anatolian first farmers,
        Bronze Age steppe herders, Iranian Neolithic (Zagros)] in % */
var ANCESTRIES = [
  { id: "english", name: "English", group: "British & Irish", v: [14.2, 38.7, 47.0, 0], samples: 107, dist: 0.044, note: "UK average" },
  { id: "scottish", name: "Scottish", group: "British & Irish", v: [14.2, 38.7, 47.0, 0], samples: 107, dist: 0.044, note: "UK average" },
  { id: "welsh", name: "Welsh", group: "British & Irish", v: [14.2, 38.7, 47.0, 0], samples: 107, dist: 0.044, note: "UK average" },
  { id: "irish", name: "Irish", group: "British & Irish", v: [14.0, 36.0, 50.1, 0], samples: 106, dist: 0.049 },
  { id: "german", name: "German", group: "Western Europe", v: [13.3, 40.2, 46.4, 0], samples: 113, dist: 0.039 },
  { id: "french", name: "French", group: "Western Europe", v: [12.0, 48.6, 39.4, 0], samples: 64, dist: 0.033 },
  { id: "dutch", name: "Dutch", group: "Western Europe", v: [13.9, 38.1, 48.0, 0], samples: 167, dist: 0.043 },
  { id: "belgian", name: "Belgian", group: "Western Europe", v: [12.2, 44.7, 43.1, 0], samples: 311, dist: 0.037 },
  { id: "austrian", name: "Austrian", group: "Western Europe", v: [12.1, 42.3, 45.6, 0], samples: 18, dist: 0.034 },
  { id: "italian", name: "Italian", group: "Southern Europe", v: [3.4, 61.8, 30.4, 4.5], samples: 700, dist: 0.021 },
  { id: "spanish", name: "Spanish", group: "Southern Europe", v: [13.2, 57.1, 29.7, 0], samples: 300, dist: 0.037 },
  { id: "portuguese", name: "Portuguese", group: "Southern Europe", v: [11.3, 57.6, 31.1, 0], samples: 54, dist: 0.040 },
  { id: "greek", name: "Greek", group: "Southern Europe", v: [0.7, 60.6, 30.9, 7.9], samples: 528, dist: 0.025 },
  { id: "norwegian", name: "Norwegian", group: "Northern Europe", v: [15.9, 33.7, 50.4, 0], samples: 49, dist: 0.045 },
  { id: "swedish", name: "Swedish", group: "Northern Europe", v: [16.7, 32.1, 51.2, 0], samples: 114, dist: 0.046 },
  { id: "danish", name: "Danish", group: "Northern Europe", v: [15.3, 35.1, 49.6, 0], samples: 87, dist: 0.046 },
  { id: "polish", name: "Polish", group: "Eastern Europe", v: [16.1, 33.0, 50.9, 0], samples: 68, dist: 0.060 },
  { id: "czech", name: "Czech", group: "Eastern Europe", v: [13.9, 37.7, 48.4, 0], samples: 175, dist: 0.046 },
  { id: "hungarian", name: "Hungarian", group: "Eastern Europe", v: [11.6, 40.5, 47.9, 0], samples: 23, dist: 0.041 },
  { id: "ukrainian", name: "Ukrainian", group: "Eastern Europe", v: [14.8, 33.5, 51.7, 0], samples: 135, dist: 0.062, note: "poor fit" }
];

var COMPONENTS = [
  { id: "whg", name: "Western hunter-gatherers", era: "Mesolithic · before 6500 BCE",
    blurb: "Ice Age survivors who hunted and fished across Europe long before farming — Cheddar Man's people." },
  { id: "farmer", name: "Anatolian first farmers", era: "Neolithic · from ~6500 BCE",
    blurb: "Farmers from north-western Anatolia who brought wheat, sheep, cattle and pottery into Europe." },
  { id: "steppe", name: "Bronze Age steppe herders", era: "Bronze Age · from ~3000 BCE",
    blurb: "Yamnaya-related pastoralists from the grasslands north of the Black Sea — likely carriers of Indo-European languages." },
  { id: "zagros", name: "Iranian Neolithic (Zagros)", era: "Neolithic · south-east Europe",
    blurb: "A Near Eastern layer strongest in Greece and southern Italy, from farmers related to those of the Zagros mountains." }
];

var POPS = [
  { comp: 2, era: "Bronze Age · 3300–1200 BCE", name: "Bronze Age Steppe",
    text: "Yamnaya and Corded Ware herders. If this is your biggest layer, roughly half your ancestry arrived with horses, wagons and a new language family about 5,000 years ago.",
    href: "/bronze-age-steppe-dna", link: "Read the steppe guide →" },
  { comp: 1, era: "Neolithic → Imperial Rome", name: "First Farmers to Imperial Roman",
    text: "A farmer-heavy profile points south: Neolithic villages first, then the cosmopolitan cities of the Roman world layered on top.",
    href: "/early-european-farmer-dna", link: "Read the early farmer guide →" },
  { comp: 0, era: "Mesolithic · 8000–4000 BCE", name: "Mesolithic Hunter-Gatherers",
    text: "The oldest layer in Europe. It survives strongest around the Baltic and Atlantic coasts — everywhere else it was diluted by farmers and herders.",
    href: "/hunter-gatherer-dna", link: "Read the hunter-gatherer guide →" }
];

/* ---- German UI (pages with lang="de"); same data, no second copy ---- */
var LANG_DE = typeof document !== "undefined" &&
  /^de/.test(document.documentElement.lang || "");
var DE_NAMES = { english: "Englisch", scottish: "Schottisch", welsh: "Walisisch",
  irish: "Irisch", german: "Deutsch", french: "Französisch", dutch: "Niederländisch",
  belgian: "Belgisch", austrian: "Österreichisch", italian: "Italienisch",
  spanish: "Spanisch", portuguese: "Portugiesisch", greek: "Griechisch",
  norwegian: "Norwegisch", swedish: "Schwedisch", danish: "Dänisch",
  polish: "Polnisch", czech: "Tschechisch", hungarian: "Ungarisch", ukrainian: "Ukrainisch" };
var DE_GROUPS = { "British & Irish": "Britisch & Irisch", "Western Europe": "Westeuropa",
  "Southern Europe": "Südeuropa", "Northern Europe": "Nordeuropa", "Eastern Europe": "Osteuropa" };
var DE_COMPONENTS = [
  { name: "Jäger und Sammler (Westen)", era: "Mesolithikum · vor 6500 v. Chr.",
    blurb: "Überlebende der Eiszeit, die lange vor dem Ackerbau in Europa jagten und fischten — die Leute des Cheddar Man." },
  { name: "Erste Bauern aus Anatolien", era: "Neolithikum · ab ca. 6500 v. Chr.",
    blurb: "Bauern aus Nordwestanatolien, die Weizen, Schafe, Rinder und Keramik nach Europa brachten." },
  { name: "Steppenhirten der Bronzezeit", era: "Bronzezeit · ab ca. 3000 v. Chr.",
    blurb: "Yamnaya-verwandte Hirten aus den Steppen nördlich des Schwarzen Meeres — wahrscheinlich Träger der indoeuropäischen Sprachen." },
  { name: "Iranisches Neolithikum (Zagros)", era: "Neolithikum · Südosteuropa",
    blurb: "Eine nahöstliche Schicht, am stärksten in Griechenland und Süditalien, von Bauern aus dem Zagros-Gebirge." }
];
var DE_POPS = [
  { comp: 2, era: "Bronzezeit · 3300–1200 v. Chr.", name: "Bronzezeitliche Steppe",
    text: "Yamnaya- und Schnurkeramik-Hirten. Ist dies Ihre größte Schicht, kam rund die Hälfte Ihrer Abstammung vor etwa 5.000 Jahren mit Pferden, Wagen und einer neuen Sprachfamilie.",
    href: "/bronze-age-steppe-dna", link: "Steppen-Guide lesen (Englisch) →" },
  { comp: 1, era: "Neolithikum → Römisches Kaiserreich", name: "Erste Bauern bis Kaiserzeit",
    text: "Ein bauernlastiges Profil zeigt nach Süden: erst neolithische Dörfer, dann die kosmopolitischen Städte der römischen Welt darüber.",
    href: "/early-european-farmer-dna", link: "Bauern-Guide lesen (Englisch) →" },
  { comp: 0, era: "Mesolithikum · 8000–4000 v. Chr.", name: "Mesolithische Jäger und Sammler",
    text: "Die älteste Schicht Europas. Am stärksten überlebt sie an Ostsee- und Atlantikküste — überall sonst wurde sie von Bauern und Hirten verdünnt.",
    href: "/hunter-gatherer-dna", link: "Jäger-und-Sammler-Guide lesen (Englisch) →" }
];
function aName(a) { return LANG_DE ? (DE_NAMES[a.id] || a.name) : a.name; }
function compOf(i) { return LANG_DE ? DE_COMPONENTS[i] : COMPONENTS[i]; }
function popsOf() { return LANG_DE ? DE_POPS : POPS; }
function partName(part) { return LANG_DE ? (DE_NAMES[part.id] || part.name) : part.name; }
function T(en, de) { return LANG_DE ? de : en; }

var HAPS = {
  "R1B": { name: "R1b", kind: "Y-DNA · paternal line", origin: "Western Asia / eastern Europe",
    age: "Root ~16,000 years ago; the big expansion ~5,000 years ago",
    route: ["Pontic-Caspian steppe", "Central Europe", "Atlantic coast & Britain"],
    today: "The most common father line in western Europe — highest in Ireland, Wales and the Basque Country.",
    note: "Most European R1b today descends from Bronze Age steppe herders (R1b-M269 and its branches), who largely replaced earlier male lines in Britain and Iberia.",
    href: "/haplogroup-r1b-origins" },
  "R1A": { name: "R1a", kind: "Y-DNA · paternal line", origin: "Eastern Europe / Central Asia",
    age: "Root ~18,000 years ago; expansion from ~5,000 years ago",
    route: ["Pontic-Caspian steppe", "Eastern & northern Europe", "Central and South Asia"],
    today: "Dominant in Poland and much of eastern Europe; also common across South Asia.",
    note: "R1a spread with Corded Ware and later Indo-Iranian movements — the eastern counterpart to R1b's western sweep.",
    href: "/haplogroup-r1a-origins" },
  "I1": { name: "I1", kind: "Y-DNA · paternal line", origin: "Scandinavia",
    age: "Bottleneck, then rapid expansion in the Bronze Age (~4,000 years ago)",
    route: ["Southern Scandinavia", "Northern Europe", "Viking-Age settlements abroad"],
    today: "Reaches its highest frequencies in Norway and Sweden; a classic Norse-associated line.",
    note: "I1 descends from a very small founding population — nearly all living carriers share one Bronze Age ancestor.",
    href: "/haplogroup-i1-origins" },
  "I2": { name: "I2", kind: "Y-DNA · paternal line", origin: "Mesolithic Europe",
    age: "~25,000+ years ago, among Ice Age hunter-gatherers",
    route: ["Ice Age refuges", "Balkans & Sardinia pockets", "Scattered across Europe"],
    today: "Most frequent in the western Balkans and Sardinia; a survivor of Europe's first peoples.",
    note: "I2 was carried by western hunter-gatherers before farming arrived, then diluted almost everywhere by later migrations." },
  "G2A": { name: "G2a", kind: "Y-DNA · paternal line", origin: "Anatolia / Caucasus region",
    age: "Spread into Europe with farming, from ~8,000 years ago",
    route: ["Anatolia", "South-east Europe", "Across Neolithic Europe"],
    today: "Now uncommon in most of Europe; strongest in the Caucasus, with pockets in Sardinia and the Alps. Ötzi the Iceman carried it.",
    note: "G2a was the signature father line of Europe's first farmers — before steppe herders replaced most of it." },
  "J2": { name: "J2", kind: "Y-DNA · paternal line", origin: "Near East / Caucasus",
    age: "Spread with farming and later Bronze Age movements, from ~8,000 years ago",
    route: ["Fertile Crescent & Caucasus", "Anatolia and the Aegean", "Italy, Greece, Mediterranean"],
    today: "Common around the Mediterranean — Greece, Italy, Turkey — and in the Caucasus.",
    note: "J2 arrived in Europe in several waves, from Neolithic farmers to Bronze Age and classical-era movements.",
    href: "/haplogroup-j2-origins" },
  "E1B1B": { name: "E1b1b", kind: "Y-DNA · paternal line", origin: "North-east Africa / Levant",
    age: "Entered Europe from ~8,000 years ago, in several waves",
    route: ["North-east Africa & Levant", "Balkans", "Southern Europe"],
    today: "Most frequent in the Balkans (especially among Albanians and Greeks) and parts of Iberia and Italy.",
    note: "One of the few major European father lines with deep African roots, arriving via the Levant and Mediterranean.",
    href: "/haplogroup-e-m35-origins" },
  "N": { name: "N", kind: "Y-DNA · paternal line", origin: "Siberia",
    age: "Reached north-east Europe ~3,500+ years ago",
    route: ["Siberia", "Ural region", "Finland, Baltic, northern Russia"],
    today: "The dominant father line in Finland and common across the Baltic and northern Russia.",
    note: "N tracks the westward spread of Uralic-speaking peoples — the same movement behind Finnish and Estonian languages." },
  "O": { name: "O-M175", kind: "Y-DNA · paternal line", origin: "East Asia",
    age: "Root ~30,000 years ago; major branches expanded with farming ~8,000 years ago",
    route: ["East Asia", "Yellow & Yangtze river farming cultures", "Across East and South-East Asia"],
    today: "Carried by the majority of men in China and common throughout East and South-East Asia.",
    note: "O is the great East Asian father line — its sub-branches (O1, O2) map closely onto Neolithic farming expansions." },
  "Q": { name: "Q", kind: "Y-DNA · paternal line", origin: "Siberia / Central Asia",
    age: "~25,000 years ago; crossed to the Americas ~15,000+ years ago",
    route: ["Siberia", "Beringia", "The Americas"],
    today: "The founding father line of most Native American peoples; also found at low frequency across Siberia and Central Asia.",
    note: "Q is R's brother lineage — one went west into Europe, the other east across the Bering land bridge." },
  "H": { name: "H", kind: "mtDNA · maternal line", origin: "Near East",
    age: "~25,000–30,000 years ago",
    route: ["Near East", "Post-glacial expansion into Europe", "Across Europe"],
    today: "The most common mother line in Europe — roughly 40% of Europeans carry it.",
    note: "H expanded after the last Ice Age and again with farming; sub-branches like H1 and H3 are especially western European.",
    href: "/haplogroup-h-mtdna-origins" },
  "U5": { name: "U5", kind: "mtDNA · maternal line", origin: "Paleolithic Europe",
    age: "~30,000+ years ago — among Europe's oldest lineages",
    route: ["Ice Age Europe", "Mesolithic hunter-gatherers", "Northern & eastern pockets"],
    today: "Uncommon overall, but relatively frequent among the Sámi, Finns and around the Baltic.",
    note: "U5 was the signature mother line of Mesolithic hunter-gatherers — Cheddar Man carried a U5 branch." }
};
var HAP_ORDER = ["R1B", "R1A", "I1", "I2", "G2A", "J2", "E1B1B", "N", "O", "Q", "H", "U5"];
var ALIASES = { "M343": "R1B", "M269": "R1B", "R-M269": "R1B", "M420": "R1A",
  "M175": "O", "O-M175": "O", "E-M78": "E1B1B", "M253": "I1", "M223": "I2",
  "M201": "G2A", "M172": "J2", "M231": "N", "M242": "Q" };

/* ---- pure helpers (also unit-tested under node) ---- */
function computeLayers(mix) {
  var total = 0, i, j;
  for (i = 0; i < ANCESTRIES.length; i++) total += mix[ANCESTRIES[i].id] || 0;
  var comp = [0, 0, 0, 0], parts = [];
  if (total > 0) {
    for (i = 0; i < ANCESTRIES.length; i++) {
      var w = (mix[ANCESTRIES[i].id] || 0) / total;
      if (w > 0) parts.push({ id: ANCESTRIES[i].id, name: ANCESTRIES[i].name, pct: Math.round(w * 100) });
      for (j = 0; j < 4; j++) comp[j] += w * ANCESTRIES[i].v[j];
    }
  }
  return { total: total, comp: comp, parts: parts };
}
function fmtPct(x) { return (x < 10 ? x.toFixed(1) : String(Math.round(x))) + "%"; }
/* Share-link encoding: "german:50,irish:30,italian:20" */
function encodeMix(mix) {
  return ANCESTRIES.filter(function (a) { return (mix[a.id] || 0) > 0; })
    .map(function (a) { return a.id + ":" + Math.round(mix[a.id]); }).join(",");
}
function decodeMix(str) {
  if (!str) return null;
  var mix = {}, found = false;
  String(str).split(",").forEach(function (part) {
    var kv = part.split(":");
    var id = (kv[0] || "").trim().toLowerCase(), val = Number(kv[1]);
    ANCESTRIES.forEach(function (a) {
      if (a.id === id && isFinite(val) && val > 0) { mix[id] = Math.min(100, val); found = true; }
    });
  });
  return found ? mix : null;
}
function lookupHap(raw) {
  var q = String(raw || "").toUpperCase().replace(/\s+/g, "");
  if (!q) return null;
  if (ALIASES[q]) return ALIASES[q];
  if (HAPS[q]) return q;
  var best = null;
  HAP_ORDER.forEach(function (k) {
    if (q.indexOf(k) === 0 && (!best || k.length > best.length)) best = k;
  });
  return best;
}
function recommend(a) {
  if (a.goal === "line") return { name: "FamilyTreeDNA",
    why: "For one deep paternal or maternal line, nothing else comes close: dedicated Y-DNA and mtDNA tests that resolve your haplogroup to a recent sub-branch, with surname and haplogroup projects run by specialists.",
    also: "Runner-up: 23andMe includes a basic haplogroup with its standard kit if you also want ancestry and traits." };
  if (a.goal === "health") return { name: "23andMe",
    why: "Health and trait reporting is 23andMe's home turf, and its ancestry breakdown plus haplogroups come in the same kit. Check which reports are available in your country before ordering.",
    also: "Runner-up: MyHeritage if ancient-origins depth matters more than health reports." };
  if (a.goal === "family") return { name: "AncestryDNA",
    why: "The largest match database and the deepest genealogy records make AncestryDNA the strongest choice for building a family tree and finding relatives.",
    also: "Runner-up: MyHeritage — strong European records and matches, plus the ancient-origins layer Ancestry doesn't offer." };
  if (a.region === "british" && a.budget !== "sub") return { name: "LivingDNA",
    why: "LivingDNA's sub-regional British & Irish breakdown is the most detailed available, and it includes haplogroups in the standard kit.",
    also: "Runner-up: MyHeritage Ancient Origins for the deeper-time picture behind those regions." };
  var r = { name: "MyHeritage (Ancient Origins)",
    why: "It's currently the only mainstream service that compares your DNA directly to ancient archaeological populations — 150+ groups across 10,000 years — which is exactly the layer this site is about.",
    also: a.tested === "yes"
      ? "Good news: you can upload raw data from most other kits instead of buying a new one — check the current upload terms, as the ancient-origins panel sits behind a subscription tier."
      : "Note: the ancient-origins panel sits behind a subscription tier, so budget for that on top of the kit." };
  if (a.budget === "cheap" && a.goal === "ancient")
    r.also += " On a tight budget, start with the free calculator and test when kits go on sale — they discount heavily several times a year.";
  return r;
}


function esc(s) { return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
  return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]; }); }

/* Parse a free-text mix like "German 50%, Irish 30%, Italian 20%"
   (or "50% German, 30 Irish") into {german:50,...}. Returns null if empty. */
function parseMixText(text) {
  if (!text) return null;
  var mix = {}, found = false;
  String(text).split(/[,;\/+]/).forEach(function (part) {
    var num = part.match(/(\d+(?:\.\d+)?)/);
    if (!num) return;
    var lower = part.toLowerCase();
    ANCESTRIES.forEach(function (a) {
      if (lower.indexOf(a.name.toLowerCase()) !== -1 || lower.indexOf(a.id) !== -1 ||
          (DE_NAMES[a.id] && lower.indexOf(DE_NAMES[a.id].toLowerCase()) !== -1)) {
        mix[a.id] = Number(num[1]); found = true;
      }
    });
  });
  return found ? mix : null;
}

var COUNTRY_GUIDES = { german: "/german-dna-ancestry", irish: "/irish-dna-ancestry",
  italian: "/italian-dna-ancestry", french: "/french-dna-ancestry",
  english: "/english-dna-ancestry", scottish: "/scottish-dna-ancestry",
  polish: "/polish-dna-ancestry", greek: "/greek-dna-ancestry",
  norwegian: "/norwegian-dna-ancestry" };
var LAYER_COLORS = ["#4a7a5c", "#c98a2d", "#9c3d2e", "#5b5f97"];

/* Full report as a standalone printable HTML document (also used for the
   in-page unlocked view and the free sample, with sample=true). */
function buildReportHTML(input, opts) {
  opts = opts || {};
  var r = computeLayers(input.mix || {});
  var name = (input.coverName || "").trim() || "Your ancient layers";
  var hapKey = input.haplogroup ? lookupHap(input.haplogroup) : null;
  var hap = hapKey ? HAPS[hapKey] : null;
  var mixLine = r.parts.map(function (x) { return x.pct + "% " + x.name; }).join(" · ");
  var bar = COMPONENTS.map(function (c, i) {
    return '<div style="width:' + r.comp[i].toFixed(2) + "%;background:" + LAYER_COLORS[i] + '"></div>';
  }).join("");
  var idx = [0, 1, 2, 3].sort(function (x, y) { return r.comp[y] - r.comp[x]; });
  var layers = idx.filter(function (i) { return r.comp[i] >= 0.5; }).map(function (i) {
    return "<p><strong>" + COMPONENTS[i].name + " — " + fmtPct(r.comp[i]) + "</strong> (" +
      COMPONENTS[i].era + ")<br>" + COMPONENTS[i].blurb + "</p>";
  }).join("");
  var top = idx[0];
  var timeline = "<p><strong>~8000 BCE · Hunter-gatherers</strong> — Mesolithic bands across Europe after the Ice Age" +
    (r.comp[0] >= 0.5 ? "; about " + fmtPct(r.comp[0]) + " of your mix still traces to them." : ".") + "</p>" +
    "<p><strong>~6500 BCE · First farmers</strong> — Anatolian farmers reach south-east Europe with wheat, sheep and pottery" +
    (r.comp[1] >= 0.5 ? "; they account for about " + fmtPct(r.comp[1]) + " of your mix." : ".") + "</p>" +
    "<p><strong>~3000 BCE · Steppe herders</strong> — Yamnaya-related pastoralists sweep in from the Pontic-Caspian steppe" +
    (r.comp[2] >= 0.5 ? "; about " + fmtPct(r.comp[2]) + " of your mix arrived with them." : ".") + "</p>" +
    (r.comp[3] >= 0.5 ? "<p><strong>Iranian Neolithic layer</strong> — a Near Eastern strand, strongest in Greece and southern Italy, makes up about " + fmtPct(r.comp[3]) + " of your mix.</p>" : "") +
    "<p><strong>Today · Your mix</strong> — " + esc(mixLine) + ". Modern nations are recent labels on a very old blend; your largest layer is " +
    COMPONENTS[top].name.toLowerCase() + ".</p>";
  var pops = POPS.slice().sort(function (x, y) { return r.comp[y.comp] - r.comp[x.comp]; })
    .map(function (x) {
      return "<p><strong>" + x.name + " — " + Math.round(r.comp[x.comp]) +
        "% of your mix</strong> (" + x.era + ")<br>" + x.text +
        ' <a href="https://myancientdna.com' + x.href + '">' + x.link + "</a></p>";
    }).join("");
  var countries = ANCESTRIES.filter(function (a) { return (input.mix || {})[a.id] > 0; })
    .map(function (a) {
      var rows = COMPONENTS.map(function (c, i) {
        return c.name + " " + fmtPct(a.v[i]);
      }).join(" · ");
      return "<h3>" + a.name + " (" + Math.round((input.mix[a.id] / r.total) * 100) + "% of your mix)</h3>" +
        "<p>The " + a.name + " average in this model: " + rows + "." +
        (a.note === "UK average" ? " English, Scottish and Welsh share the UK average here." : "") +
        (a.note === "poor fit" ? " This average fits the four-source model less well than most (distance 0.062), so treat it as rougher than the others." : "") +
        (COUNTRY_GUIDES[a.id] ? ' <a href="https://myancientdna.com' + COUNTRY_GUIDES[a.id] + '">Read the ' + a.name + " ancestry guide →</a>" : "") + "</p>";
    }).join("");
  var hapChapter = hap
    ? "<h2>Chapter 5 · Your haplogroup: " + hap.name + "</h2>" +
      "<p>" + hap.kind + ". Origin: " + hap.origin + ". Age: " + hap.age + ".<br>Route: " +
      hap.route.join(" → ") + ".<br>Today: " + hap.today + "<br>" + hap.note + "</p>" +
      "<p>One haplogroup is a single direct line — a thread in the tapestry, not the whole cloth. It says nothing about the rest of your ancestry.</p>"
    : "";
  var poster = '<div class="poster"><p class="kicker">MyAncientDNA · Family Poster</p><h1>' + esc(name) + "</h1>" +
    "<p>" + esc(mixLine) + '</p><div class="bar">' + bar + "</div>" + layers +
    "<p><em>Educational estimate from population averages — not a DNA test.</em></p></div>";
  var body =
    '<p class="kicker">MyAncientDNA · Ancient Ancestry Report' + (opts.sample ? " · Sample" : "") + "</p>" +
    "<h1>" + esc(name) + "</h1>" +
    "<p>Modern mix: " + esc(mixLine) + '</p><div class="bar">' + bar + "</div>" +
    "<p><em>Educational estimate — not a DNA test. Built from the ancestry mix you entered and published population averages; it does not analyse your DNA, and your own genome will differ, sometimes by a lot.</em></p>" +
    (opts.sample ? "<p><em>This is the free sample. The full $9.99 report adds the chapters below in full, country-by-country pages, and the printable family poster.</em></p>" : "") +
    "<h2>Chapter 1 · Your ancient layers</h2>" + layers +
    "<h2>Chapter 2 · Your 10,000-year timeline</h2>" + timeline +
    "<h2>Chapter 3 · Closest ancient populations</h2>" + pops +
    "<h2>Chapter 4 · Your modern ancestries, country by country</h2>" + countries +
    hapChapter +
    "<h2>Method, sources and limits</h2>" +
    "<p>Each modern ancestry is a Global25 four-source national average — Western hunter-gatherers (WHG), Barcin Neolithic farmers, Yamnaya Samara steppe herders, and Ganj Dareh Neolithic — as published in exploreyourdna.com's 40-country table, blended in the proportions you entered and re-balanced to 100%. English, Scottish and Welsh share the UK average in this model (the source combines English, Scottish and Welsh samples). National averages hide regional variation, the four-source model cannot see later movements (Viking-Age Scandinavian, Imperial Roman, medieval Slavic) as separate layers, and because no DNA is analysed this report can never say what you personally inherited.</p>" +
    "<h2>What to do next</h2>" +
    "<p>To compare your own genome with ancient samples, start with the <a href=\"https://myancientdna.com/which-dna-test\">which DNA test quiz</a> and <a href=\"https://myancientdna.com/what-is-ancient-dna\">how ancient DNA testing works</a>. If you already have results, our <a href=\"https://myancientdna.com/ancient-origins-hub-guide\">ancient-origins hub guide</a> shows where they live in your account.</p>" +
    poster +
    "<p><small>MyAncientDNA.com is an independent educational resource, not affiliated with MyHeritage, Ancestry, or 23andMe.</small></p>";
  if (opts.fragment) return body;
  return "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"UTF-8\">" +
    "<title>Ancient Ancestry Report — MyAncientDNA</title>" +
    "<style>body{font-family:Georgia,serif;max-width:720px;margin:40px auto;padding:0 20px;line-height:1.7;color:#17122b}" +
    ".bar{display:flex;height:30px;border-radius:8px;overflow:hidden}.kicker{font-family:Arial,sans-serif;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#56516c}" +
    ".poster{border:2px solid #17122b;border-radius:12px;padding:28px;margin:36px 0;page-break-before:always}@media print{body{margin:0}}</style></head><body>" +
    body + "</body></html>";
}
function buildPosterHTML(input) {
  var full = buildReportHTML(input, {});
  var start = full.indexOf('<div class="poster">');
  var end = full.indexOf("<p><small>");
  var poster = full.slice(start, end);
  return "<!DOCTYPE html><html lang=\"en\"><head><meta charset=\"UTF-8\">" +
    "<title>Family Poster — MyAncientDNA</title>" +
    "<style>body{font-family:Georgia,serif;max-width:720px;margin:40px auto;padding:0 20px;line-height:1.7;color:#17122b}" +
    ".bar{display:flex;height:30px;border-radius:8px;overflow:hidden}.kicker{font-family:Arial,sans-serif;font-size:12px;letter-spacing:.12em;text-transform:uppercase;color:#56516c}" +
    ".poster{border:2px solid #17122b;border-radius:12px;padding:28px}@media print{body{margin:0}}</style></head><body>" +
    poster + "</body></html>";
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { ANCESTRIES: ANCESTRIES, COMPONENTS: COMPONENTS, HAPS: HAPS,
    computeLayers: computeLayers, lookupHap: lookupHap, recommend: recommend, fmtPct: fmtPct,
    parseMixText: parseMixText, encodeMix: encodeMix, decodeMix: decodeMix, buildReportHTML: buildReportHTML, buildPosterHTML: buildPosterHTML };
  return;
}

/* ---- browser wiring ---- */
function el(id) { return document.getElementById(id); }
var toastTimer = null;
function toast(msg) {
  var t = el("toast"); if (!t) return;
  t.textContent = msg; t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(function () { t.classList.remove("show"); }, 2600);
}

/* GA4 events (no-op if gtag is blocked/absent). No personal data sent. */
function track(name, params) {
  try { if (typeof window.gtag === "function") window.gtag("event", name, params || {}); } catch (e) {}
}

/* Calculator + paid report */
var currentHapKey = "R1B";
function initCalculator() {
  var grid = el("sliderGrid"); if (!grid) return;
  var urlMix = decodeMix(new URLSearchParams(window.location.search).get("mix"));
  var mix = urlMix || (LANG_DE ? { german: 100 } : { german: 50, irish: 30, italian: 20 });
  var started = false, resultTracked = false;
  var groups = {};
  ANCESTRIES.forEach(function (a) {
    var g = groups[a.group];
    if (!g) {
      var det = document.createElement("details");
      det.className = "slider-group";
      if (a.group === "British & Irish" || a.group === "Western Europe") det.open = true;
      det.innerHTML = "<summary>" + (LANG_DE ? (DE_GROUPS[a.group] || a.group) : a.group) + "</summary>";
      var inner = document.createElement("div"); inner.className = "slider-group-body";
      det.appendChild(inner); grid.appendChild(det);
      g = groups[a.group] = { det: det, body: inner };
    }
    if ((mix[a.id] || 0) > 0) g.det.open = true;
    var row = document.createElement("div"); row.className = "slider-row";
    var label = aName(a) + (a.note === "UK average" ? "*" : a.note === "poor fit" ? "†" : "");
    row.innerHTML = '<label for="sl-' + a.id + '"><span>' + label +
      '</span><output id="out-' + a.id + '">0%</output></label>' +
      '<input type="range" id="sl-' + a.id + '" min="0" max="100" step="5" value="' +
      (mix[a.id] || 0) + '">';
    g.body.appendChild(row);
    row.querySelector("input").addEventListener("input", function (e) {
      mix[a.id] = Number(e.target.value);
      if (!started) { started = true; track("calculator_start", { method: "slider" }); }
      render();
    });
  });
  function setMix(m) {
    mix = {};
    ANCESTRIES.forEach(function (a) {
      mix[a.id] = m[a.id] || 0;
      el("sl-" + a.id).value = mix[a.id];
      if (mix[a.id] > 0 && groups[a.group]) groups[a.group].det.open = true;
    });
    render();
  }
  document.querySelectorAll("[data-preset]").forEach(function (b) {
    b.addEventListener("click", function () {
      var p = b.getAttribute("data-preset");
      if (p === "demo") setMix({ german: 50, irish: 30, italian: 20 });
      else if (p === "german") setMix({ german: 100 });
      else if (p === "demix") setMix({ german: 50, polish: 25, dutch: 25 });
      else if (p === "irish") setMix({ irish: 100 });
      else if (p === "med") setMix({ italian: 50, greek: 30, french: 20 });
      else setMix({});
      if (p !== "clear" && !started) { started = true; track("calculator_start", { method: "preset" }); }
    });
  });
  var nameInput = el("coverName");
  if (nameInput) nameInput.addEventListener("input", render);
  var hapInput = el("reportHap");
  if (hapInput) hapInput.addEventListener("input", function () {
    var k = lookupHap(hapInput.value);
    if (k) currentHapKey = k;
    render();
  });

  function barHTML(comp) {
    return COMPONENTS.map(function (c, i) {
      return '<div class="layer-seg seg-' + c.id + '" data-w="' + comp[i].toFixed(2) + '"></div>';
    }).join("");
  }
  function applyBar(container) {
    container.querySelectorAll(".layer-seg").forEach(function (s) {
      s.style.width = s.getAttribute("data-w") + "%";
    });
  }
  function rowsHTML(comp, sorted) {
    var idx = [0, 1, 2, 3];
    if (sorted) idx.sort(function (x, y) { return comp[y] - comp[x]; });
    return idx.filter(function (i) { return comp[i] >= 0.5; }).map(function (i) {
      var c = COMPONENTS[i], d = compOf(i);
      return '<div class="layer-row"><span class="layer-dot dot-' + c.id + '"></span>' +
        '<span><span class="layer-name">' + d.name + '</span> ' +
        '<span class="layer-era">' + d.era + '</span><br>' + d.blurb + '</span>' +
        '<span class="layer-pct">' + fmtPct(comp[i]) + "</span></div>";
    }).join("");
  }

  function render() {
    ANCESTRIES.forEach(function (a) {
      el("out-" + a.id).textContent = (mix[a.id] || 0) + "%";
    });
    var r = computeLayers(mix);
    var verdict = el("verdict"), note = el("totalNote");
    if (r.total === 0) {
      verdict.textContent = T("Your ancient breakdown will appear here.", "Ihre antike Aufschlüsselung erscheint hier.");
      note.textContent = T("Move a slider, or try a preset above.", "Bewegen Sie einen Regler oder wählen Sie eine Vorlage oben.");
      el("layerBar").innerHTML = ""; el("layerRows").innerHTML = "";
      el("popCards").innerHTML = "";
    } else {
      var top = r.comp.indexOf(Math.max.apply(null, r.comp));
      verdict.textContent = LANG_DE
        ? "Größte Schicht: " + DE_COMPONENTS[top].name + " — " + Math.round(r.comp[top]) +
          " % dieser Mischung gehen auf diese Bevölkerung zurück."
        : "Largest layer: " + COMPONENTS[top].name.toLowerCase() +
          " — " + Math.round(r.comp[top]) + "% of this mix traces to " +
          COMPONENTS[top].era.split("·")[0].trim().toLowerCase() + " peoples.";
      note.textContent = LANG_DE
        ? "Ihre Regler summieren sich auf " + r.total +
          " % — für das Ergebnis auf 100 % normalisiert. * Englisch, Schottisch und Walisisch nutzen in diesem Modell den UK-Durchschnitt. † Ukrainisch passt schlechter ins Modell — gröber zu lesen."
        : "Your sliders add up to " + r.total +
          "% — re-balanced to 100% for the result. * English, Scottish and Welsh use the UK average in this model. † Ukrainian fits the model less well — treat as rougher.";
      el("layerBar").innerHTML = barHTML(r.comp); applyBar(el("layerBar"));
      el("layerRows").innerHTML = rowsHTML(r.comp, true);
      var pops = popsOf().slice().sort(function (x, y) { return r.comp[y.comp] - r.comp[x.comp]; });
      el("popCards").innerHTML = pops.map(function (p) {
        return '<div class="card"><h3>' + p.name + "</h3><p><strong>" +
          Math.round(r.comp[p.comp]) + T("% of your mix", " % Ihrer Mischung") + "</strong> · " + p.era + "</p><p>" +
          p.text + '</p><a href="' + p.href + '">' + p.link + "</a></div>";
      }).join("");
    }
    syncShare(r);
    if (r.total > 0 && started && !resultTracked) {
      resultTracked = true;
      track("calculator_result", { top_layer: COMPONENTS[r.comp.indexOf(Math.max.apply(null, r.comp))].id });
    }
    renderReport(r);
    window.__mix = mix; window.__result = r;
  }

  function renderReport(r) {
    var title = el("reportTitle"); if (!title) return;
    var name = nameInput && nameInput.value.trim();
    var hap = HAPS[currentHapKey];
    title.textContent = name || T("Your ancient layers", "Ihre antiken Schichten");
    el("reportSub").textContent = LANG_DE
      ? "Ancient Ancestry Report (Englisch) · inkl. Haplogruppen-Kapitel " + hap.name +
        " · Bildungsschätzung, kein DNA-Test."
      : "Ancient Ancestry Report · including your " + hap.name +
        " haplogroup chapter · educational estimate, not a DNA test.";
    if (r.total === 0) {
      el("reportMix").textContent = T("No mix selected yet — set your modern ancestry in the calculator above and this cover builds itself.",
        "Noch keine Mischung gewählt — stellen Sie oben Ihre moderne Abstammung ein, das Cover baut sich selbst.");
      el("reportBar").innerHTML = ""; el("reportRows").innerHTML = "";
      el("checkoutMix").textContent = "";
      return;
    }
    var mixLine = r.parts.map(function (p) { return p.pct + "% " + partName(p); }).join(" · ");
    el("reportMix").textContent = mixLine;
    el("reportBar").innerHTML = barHTML(r.comp); applyBar(el("reportBar"));
    el("reportRows").innerHTML = rowsHTML(r.comp, false);
    el("checkoutMix").textContent = LANG_DE
      ? "An der Kasse (Englisch) bestätigen Sie diese Mischung: " + mixLine +
        " und Haplogruppe " + hap.name +
        ". Regler oder Haplogruppe oben ändern — die Vorschau folgt."
      : "At checkout you'll confirm this mix: " + mixLine +
        " and haplogroup " + hap.name +
        ". Change the sliders or the haplogroup above and the preview follows.";
  }

  function shareURL() {
    return "https://myancientdna.com" +
      (LANG_DE ? "/de/abstammungsrechner" : "/ancient-ancestry-calculator") +
      "?mix=" + encodeMix(mix);
  }
  function shareText(r) {
    var lines = [T("My ancient ancestry estimate (educational, from population averages):",
        "Meine antike Abstammung (Bildungsschätzung aus Bevölkerungsdurchschnitten):"),
      T("Modern mix: ", "Moderne Mischung: ") +
        r.parts.map(function (p) { return p.pct + "% " + partName(p); }).join(", ")];
    COMPONENTS.forEach(function (c, i) {
      if (r.comp[i] >= 0.5) lines.push(compOf(i).name + ": " + Math.round(r.comp[i]) + "%");
    });
    lines.push(T("Try it free, no DNA upload: ", "Kostenlos testen, kein DNA-Upload: ") + shareURL());
    return lines.join("\n");
  }
  function syncShare(r) {
    /* Keep the address bar shareable, but never clobber a Stripe return. */
    if (r.total > 0 && !new URLSearchParams(window.location.search).get("session_id")) {
      try { history.replaceState(null, "", "?mix=" + encodeMix(mix)); } catch (e) {}
    }
    document.querySelectorAll("[data-report-link]").forEach(function (a) {
      a.href = "/ancient-ancestry-calculator?mix=" + encodeMix(mix) + "#report";
    });
    document.querySelectorAll("[data-calc-link]").forEach(function (a) {
      a.href = "/ancient-ancestry-calculator?mix=" + encodeMix(mix);
    });
    var wa = el("waShare"), x = el("xShare");
    if (wa) wa.href = "https://wa.me/?text=" + encodeURIComponent(shareText(r));
    if (x) x.href = "https://twitter.com/intent/tweet?text=" + encodeURIComponent(shareText(r));
  }
  var shareLinkBtn = el("shareLinkBtn");
  if (shareLinkBtn) shareLinkBtn.addEventListener("click", function () {
    var r = window.__result;
    if (!r || r.total === 0) { toast(T("Set your mix first", "Bitte zuerst Ihre Mischung einstellen")); return; }
    track("share_click", { method: "copy_link" });
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(shareURL()).then(function () {
        toast(T("Share link copied — it opens with your mix", "Teilen-Link kopiert — öffnet mit Ihrer Mischung"));
      }, function () { toast(T("Copy failed — copy the address bar instead", "Kopieren fehlgeschlagen — bitte Adresszeile kopieren")); });
    } else toast(T("Copy the address bar — it already holds your mix", "Adresszeile kopieren — sie enthält bereits Ihre Mischung"));
  });
  ["waShare", "xShare"].forEach(function (id) {
    var a = el(id);
    if (a) a.addEventListener("click", function () {
      track("share_click", { method: id === "waShare" ? "whatsapp" : "x" });
    });
  });
  var cardBtn = el("cardBtn");
  if (cardBtn) cardBtn.addEventListener("click", function () {
    var r = window.__result;
    if (!r || r.total === 0) { toast(T("Set your mix first", "Bitte zuerst Ihre Mischung einstellen")); return; }
    track("share_click", { method: "result_card" });
    var cv = document.createElement("canvas"); cv.width = 1200; cv.height = 630;
    var ctx = cv.getContext("2d");
    ctx.fillStyle = "#17122b"; ctx.fillRect(0, 0, 1200, 630);
    ctx.fillStyle = "#c9b8ff"; ctx.font = "600 26px Arial";
    ctx.fillText(T("MYANCIENTDNA · ANCIENT ANCESTRY CALCULATOR", "MYANCIENTDNA · ABSTAMMUNGSRECHNER"), 64, 78);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 54px Georgia, serif";
    ctx.fillText(T("My ancient layers", "Meine antiken Schichten"), 64, 148);
    ctx.font = "30px Arial"; ctx.fillStyle = "#d8d2ea";
    ctx.fillText(r.parts.map(function (p) { return p.pct + "% " + partName(p); }).join("  ·  "), 64, 200);
    var x0 = 64, w = 1072;
    COMPONENTS.forEach(function (c, i) {
      var seg = w * r.comp[i] / 100;
      ctx.fillStyle = LAYER_COLORS[i]; ctx.fillRect(x0, 240, seg, 54); x0 += seg;
    });
    var y = 362;
    COMPONENTS.forEach(function (c, i) {
      if (r.comp[i] < 0.5) return;
      ctx.fillStyle = LAYER_COLORS[i]; ctx.fillRect(64, y - 24, 26, 26);
      ctx.fillStyle = "#ffffff"; ctx.font = "bold 34px Arial";
      ctx.fillText(Math.round(r.comp[i]) + "%", 112, y);
      ctx.font = "32px Arial"; ctx.fillText(compOf(i).name, 230, y);
      y += 58;
    });
    ctx.fillStyle = "#a79fc4"; ctx.font = "26px Arial";
    ctx.fillText(T("Educational estimate from population averages — not a DNA test.", "Bildungsschätzung aus Bevölkerungsdurchschnitten — kein DNA-Test."), 64, 556);
    ctx.fillStyle = "#ffffff"; ctx.font = "bold 28px Arial";
    ctx.fillText(T("Try it free: myancientdna.com/ancient-ancestry-calculator", "Kostenlos: myancientdna.com/de/abstammungsrechner"), 64, 598);
    cv.toBlob(function (blob) {
      var a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "my-ancient-layers.png";
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      toast(T("Result card downloaded", "Ergebniskarte heruntergeladen"));
    }, "image/png");
  });

  var copyBtn = el("copyBtn");
  if (copyBtn) copyBtn.addEventListener("click", function () {
    var r = window.__result;
    if (!r || r.total === 0) { toast(T("Set your mix first", "Bitte zuerst Ihre Mischung einstellen")); return; }
    track("share_click", { method: "copy_result" });
    var text = shareText(r);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(function () {
        toast(T("Result copied — paste it anywhere", "Ergebnis kopiert — überall einfügbar"));
      }, function () { toast(T("Copy failed — select the result text manually", "Kopieren fehlgeschlagen — Text bitte manuell markieren")); });
    } else toast(T("Copy not supported in this browser", "Kopieren wird in diesem Browser nicht unterstützt"));
  });

  function currentInput() {
    return { mix: mix,
      coverName: nameInput ? nameInput.value.trim() : "",
      haplogroup: hapInput && hapInput.value.trim() ? hapInput.value.trim() : HAPS[currentHapKey].name };
  }
  function downloadHTML(filename, html) {
    var blob = new Blob([html], { type: "text/html" });
    var a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = filename;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
  }

  var sampleBtn = el("sampleBtn");
  if (sampleBtn) sampleBtn.addEventListener("click", function () {
    var r = window.__result;
    if (!r || r.total === 0) {
      el("calculator").scrollIntoView({ behavior: "smooth" });
      toast(T("Set your mix first", "Bitte zuerst Ihre Mischung einstellen"));
      return;
    }
    track("sample_download");
    downloadHTML("myancientdna-sample-report.html", buildReportHTML(currentInput(), { sample: true }));
    toast(T("Sample report downloaded", "Beispielbericht heruntergeladen"));
  });

  /* Paid report: save inputs before Stripe, verify + unlock on return. */
  var buyBtn = el("buyBtn");
  if (buyBtn) buyBtn.addEventListener("click", function (e) {
    var r = window.__result;
    if (!r || r.total === 0) {
      e.preventDefault();
      el("calculator").scrollIntoView({ behavior: "smooth" });
      toast(T("Set your mix first", "Bitte zuerst Ihre Mischung einstellen"));
      return;
    }
    track("buy_click", { value: 9.99, currency: "USD" });
    try {
      localStorage.setItem("mad_report_inputs", JSON.stringify(currentInput()));
    } catch (err) { /* checkout custom fields are the fallback */ }
  });

  function unlockReport(input, note) {
    track("report_unlocked");
    var panel = el("paymentPanel"), report = el("fullReport");
    el("paymentTitle").textContent = "Payment confirmed — your report is ready";
    el("paymentMsg").textContent = note ||
      "Your full Ancient Ancestry Report is unlocked below. Print it or save it as PDF, and download the family poster.";
    el("paymentActions").classList.remove("hidden");
    el("paymentHelp").classList.remove("hidden");
    report.innerHTML = buildReportHTML(input, { fragment: true });
    report.classList.remove("hidden");
    panel.scrollIntoView({ behavior: "smooth" });
    el("printReportBtn").onclick = function () { window.print(); };
    el("downloadReportBtn").onclick = function () {
      downloadHTML("myancientdna-ancient-ancestry-report.html", buildReportHTML(input, {}));
    };
    el("downloadPosterBtn").onclick = function () {
      downloadHTML("myancientdna-family-poster.html", buildPosterHTML(input));
    };
  }

  function paymentFailed(msg) {
    el("paymentTitle").textContent = "We couldn't confirm this payment";
    el("paymentMsg").textContent = msg;
    el("paymentHelp").classList.remove("hidden");
  }

  var sessionId = new URLSearchParams(window.location.search).get("session_id");
  if (sessionId && el("paymentPanel")) {
    el("paymentPanel").classList.remove("hidden");
    fetch("/api/verify-session?session_id=" + encodeURIComponent(sessionId))
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (!data || !data.paid) {
          paymentFailed("Stripe hasn't confirmed a completed $9.99 payment for this link yet. " +
            "If you just paid, wait a minute and reload this page. Your report stays locked until payment is confirmed.");
          return;
        }
        var input = null;
        try { input = JSON.parse(localStorage.getItem("mad_report_inputs") || "null"); } catch (err) {}
        if (!input || !input.mix || computeLayers(input.mix).total === 0) {
          var cf = data.custom_fields || {};
          var parsed = parseMixText(cf.ancestry_mix);
          input = parsed ? { mix: parsed, coverName: cf.cover_name || "",
                             haplogroup: cf.haplogroup || "" } : null;
        }
        if (input) { unlockReport(input); return; }
        /* Paid, but no usable mix anywhere: let them re-enter, no new charge. */
        el("paymentTitle").textContent = "Payment confirmed — one last step";
        el("paymentMsg").textContent = "We couldn't read your ancestry mix from checkout. " +
          "Set it with the sliders above, add a cover name and haplogroup if you like, then generate your report — you will not be charged again.";
        el("paymentActions").classList.remove("hidden");
        el("paymentHelp").classList.remove("hidden");
        var regen = el("regenBtn");
        regen.classList.remove("hidden");
        regen.onclick = function () {
          if (!window.__result || window.__result.total === 0) { toast(T("Set your mix first", "Bitte zuerst Ihre Mischung einstellen")); return; }
          regen.classList.add("hidden");
          unlockReport(currentInput());
        };
      })
      .catch(function () {
        paymentFailed("The payment check didn't go through. Reload this page to try again — " +
          "if you paid, your Stripe receipt is your proof and we will unlock your report.");
      });
  }

  render();
}

/* Haplogroup lookup */
function initHaplogroup() {
  var input = el("hapInput"); if (!input) return;
  var chips = el("hapChips");
  HAP_ORDER.forEach(function (k) {
    var b = document.createElement("button");
    b.type = "button"; b.className = "chip"; b.textContent = HAPS[k].name;
    b.setAttribute("data-hap", k);
    b.addEventListener("click", function () { input.value = HAPS[k].name; show(k); });
    chips.appendChild(b);
  });
  function show(key) {
    var box = el("hapResult");
    chips.querySelectorAll(".chip").forEach(function (c) {
      c.classList.toggle("active", c.getAttribute("data-hap") === key);
    });
    if (!key) {
      box.innerHTML = "<h2>Not in the library yet</h2><p>We cover 12 common haplogroups so far. " +
        "Try the first part of your sub-branch (for example R1b, H or O-M175), or tap one above.</p>";
      return;
    }
    var h = HAPS[key];
    box.innerHTML = "<h2>" + h.name + "</h2><p class=\"tool-note\">" + h.kind + "</p>" +
      '<div class="hap-facts">' +
      '<div class="hap-fact"><strong>Origin</strong>' + h.origin + "</div>" +
      '<div class="hap-fact"><strong>Age</strong>' + h.age + "</div>" +
      '<div class="hap-fact"><strong>Where it is today</strong>' + h.today + "</div></div>" +
      '<p class="route-line">' + h.route.join(" → ") + "</p><p>" + h.note + "</p>" +
      (h.href ? '<p><a href="' + h.href + '">Read the full ' + h.name + " guide →</a></p>" : "") +
      "<p class=\"tool-note\">One haplogroup is a single direct line — your father's father's line, or your mother's mother's — " +
      "not a percentage of your whole ancestry. Ages are approximate and debated; treat them as orders of magnitude, not birthdays.</p>";
  }
  input.addEventListener("input", function () {
    if (input.value.trim()) { show(lookupHap(input.value)); track("haplogroup_lookup"); }
  });
  show("R1B");
}

/* Which DNA test quiz */
function initQuiz() {
  var form = el("quizForm"); if (!form) return;
  form.addEventListener("change", function () {
    var a = {};
    ["goal", "tested", "budget", "region"].forEach(function (n) {
      var checked = form.querySelector('input[name="' + n + '"]:checked');
      a[n] = checked ? checked.value : null;
    });
    var box = el("quizResult");
    if (!a.goal || !a.tested || !a.budget || !a.region) { box.classList.add("hidden"); return; }
    var r = recommend(a);
    box.innerHTML = "<h2>Our pick for you: " + r.name + "</h2><p>" + r.why + "</p><p>" + r.also + "</p>" +
      "<p>Before you buy: read the <a href=\"/dna-ancestry-comparison\">side-by-side comparison</a> and check " +
      "current prices and regional availability on the provider's own site — both change often.</p>" +
      "<p><a href=\"/ancient-origins-hub-guide\">Where ancient-origins results live in your account →</a></p>";
    track("quiz_result", { pick: r.name });
    box.classList.remove("hidden");
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });
}

document.addEventListener("DOMContentLoaded", function () {
  initCalculator(); initHaplogroup(); initQuiz();
});
})();
