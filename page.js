// The talking letter chart, the routine, the language switch and "which device is this".
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const store = { get() { try { return localStorage.getItem("np-site-lang"); } catch { return null; } }, set(v) { try { localStorage.setItem("np-site-lang", v); } catch { /* private window */ } } };
const lang = () => (document.body.classList.contains("en") ? "en" : "bn");
const two = (n) => String(n).padStart(2, "0"), bn = (n) => String(n).replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[d]);
const COLORS = ["#ffd9e0", "#ffe9a8", "#c9f0d3", "#cfe0ff", "#e6d8ff", "#ffdcc2"];
const L = window.LETTERS;

/** every tile: what is shown, its word, its picture, and the voice clips of the app itself */
function sheet(t) {
  if (t === "e") return L.e.map(([ch, word, img]) => ({ ch, word, img, say: [`en/abc-${ch}`, `en/abc-${ch}.w`], lang: "en" }));
  if (t === "n") return Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (lang() === "bn" ? { ch: bn(n), n, say: [`bn/bnNum-${n}`], lang: "bn" } : { ch: String(n), n, say: [`en/num-${n}`], lang: "en" }));
  const id = t === "v" ? "bnVowel" : "bnCons";
  return L[t].map(([ch, word, img], i) => ({ ch, word, img, say: [`bn/${id}-${two(i + 1)}`, `bn/${id}-${two(i + 1)}.w`], lang: "bn" }));
}

let tab = "v", items = [], now = null, turn = 0;
const sound = new Audio();
async function speak(it) {
  const my = ++turn, card = $(".card");
  card.classList.add("talk");
  for (const s of it.say) {
    if (my !== turn) return;
    sound.src = `play/audio/voice/${s}.mp3`;
    const over = new Promise((r) => { sound.onended = sound.onerror = sound.onpause = r; });
    try { await sound.play(); await over; } catch { break; }
  }
  if (my === turn) card.classList.remove("talk");
}
function show(it) {
  now = it;
  $("#ch").textContent = it.ch; $("#ch").lang = it.lang;
  $("#word").textContent = it.word ?? ""; $("#word").lang = it.lang;
  const pic = $("#pic"); pic.classList.toggle("many", !!it.n);
  pic.style.setProperty("--s", !it.n ? "" : it.n <= 4 ? "74px" : it.n <= 9 ? "50px" : "36px");
  pic.replaceChildren(...Array.from({ length: it.n ?? 1 }, () => Object.assign(new Image(), { src: `play/img/words/${it.n ? "star" : it.img}.png`, alt: "" })));
  $$("#tiles button").forEach((b, i) => b.setAttribute("aria-pressed", items[i] === it));
}
function open(t) {
  tab = t; items = sheet(t);
  $$(".tabs button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.t === t));
  $("#tiles").className = "tiles" + (t === "v" || t === "n" ? " few" : "");
  $("#tiles").replaceChildren(...items.map((it, i) => {
    const b = Object.assign(document.createElement("button"), { type: "button", textContent: it.ch, lang: it.lang });
    b.style.setProperty("--c", COLORS[i % COLORS.length]);
    b.addEventListener("click", () => { show(it); void speak(it); });
    return b;
  }));
  show(items[0]);
}
$$(".tabs button").forEach((b) => b.addEventListener("click", () => { turn++; sound.pause(); $(".card").classList.remove("talk"); open(b.dataset.t); }));
$("#again").addEventListener("click", () => now && void speak(now));

const small = matchMedia("(max-width: 900px)");
$$(".rows button").forEach((b) => b.addEventListener("click", () => {
  const li = b.closest("li"), was = li.classList.contains("on");
  $$(".rows li").forEach((x) => { const on = x === li && !(was && small.matches); x.classList.toggle("on", on); $("button", x).setAttribute("aria-expanded", on); });
}));

function setLang(l, first) {
  document.body.className = l; document.documentElement.lang = l;
  $$(".sw button").forEach((b) => b.setAttribute("aria-pressed", b.dataset.k === l));
  if (first) open(l === "en" ? "e" : "v"); else if (tab === "n") open("n");
}
$$(".sw button").forEach((b) => b.addEventListener("click", () => { store.set(b.dataset.k); setLang(b.dataset.k); }));
const q = new URLSearchParams(location.search).get("lang");
const home = /^bn/i.test(navigator.language) || Intl.DateTimeFormat().resolvedOptions().timeZone === "Asia/Dhaka";
setLang([q, store.get()].find((x) => x === "bn" || x === "en") ?? (home ? "bn" : "en"), true);

// the second button goes straight to this device's app
const ua = navigator.userAgent;
const dev = /Android/i.test(ua) ? "android" : /Windows/i.test(ua) ? "windows" : /Linux|X11/i.test(ua) && !/CrOS/.test(ua) ? "linux" : "web";
const mine = $(`.devs [data-d="${dev}"]`), a = $("#mine");
if (small.matches) mine.classList.add("mine");
const NAMES = { android: ["অ্যান্ড্রয়েড অ্যাপ নামান", "Download for Android"], windows: ["উইন্ডোজ অ্যাপ নিন", "Get it for Windows"], linux: ["লিনাক্স অ্যাপ নিন", "Get it for Linux"] };
if (NAMES[dev]) $$("[data-l]", a).forEach((s) => { s.textContent = NAMES[dev][s.dataset.l === "bn" ? 0 : 1]; });
