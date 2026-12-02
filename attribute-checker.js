// attribute-checker.js
// Memeriksa apakah semua atribut seragam terdeteksi, lalu menampilkan
// peringatan visual dan (opsional) suara jika ada yang tidak lengkap.

const DEFAULTS = {
  
  requiredClasses: ["atribut", "dasi", "ikat pinggang"],

  // Teks yang tampil di layar
  labels: {
    "atribut": "Bet / atribut",
    "dasi": "Dasi",
    "ikat pinggang": "Ikat pinggang",
  },

  // Teks yang diucapkan
  spoken: {
    "atribut": "bet atau atribut",
    "dasi": "dasi",
    "ikat pinggang": "ikat pinggang",
  },

  // Berapa lama (ms) kondisi harus stabil sebelum status berubah.
  // Mencegah peringatan berkedip karena satu frame meleset.
  hold: { incomplete: 1200, complete: 800, idle: 1500 },

  minGapMs: 3000,   // jeda minimum antar suara saat status baru muncul
  repeatMs: 8000,   // ulangi suara tiap sekian ms selama masih tidak lengkap

  speech: {
    lang: "id-ID",
    rate: 1,
    pitch: 1,
    volume: 1,
    message: (missing) =>
      `Atribut tidak lengkap. Kamu tidak memakai ${joinID(missing)}. Kamu ketahuan!`,
  },
};

export function normalizeName(name) {
  return String(name ?? "").toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
}

// Mengambil nama kelas dari satu objek deteksi (mencoba beberapa nama properti umum)
export function getClassName(d) {
  if (typeof d === "string") return d;
  return d?.className ?? d?.class_name ?? d?.label ?? d?.name ?? d?.class ?? "";
}

function joinID(items) {
  if (items.length <= 1) return items.join("");
  if (items.length === 2) return `${items[0]} dan ${items[1]}`;
  return `${items.slice(0, -1).join(", ")}, dan ${items[items.length - 1]}`;
}

export function createAttributeChecker(userOptions = {}) {
  const cfg = {
    ...DEFAULTS,
    ...userOptions,
    labels: { ...DEFAULTS.labels, ...userOptions.labels },
    spoken: { ...DEFAULTS.spoken, ...userOptions.spoken },
    hold: { ...DEFAULTS.hold, ...userOptions.hold },
    speech: { ...DEFAULTS.speech, ...userOptions.speech },
  };
  const required = cfg.requiredClasses.map(normalizeName);

  const $ = (id) => document.getElementById(id);
  const el = {
    banner: $("attr-banner"),
    icon: $("attr-banner-icon"),
    title: $("attr-banner-title"),
    text: $("attr-banner-text"),
    chips: $("attr-chips"),
    stage: $("preview-stage"),
    toggle: $("sound-toggle"),
    test: $("sound-test"),
  };

  let state = "idle";          // idle | complete | incomplete
  let pending = "idle";
  let pendingSince = 0;
  let lastKey = "";
  let lastSpokenAt = -Infinity;
  let soundOn = el.toggle ? el.toggle.checked : true;
  let audioCtx = null;

  // ---------- Suara ----------
  function pickVoice() {
    if (!("speechSynthesis" in window)) return null;
    const voices = window.speechSynthesis.getVoices();
    const norm = (v) => v.lang.toLowerCase().replace("_", "-");
    return voices.find((v) => norm(v) === "id-id") || voices.find((v) => norm(v).startsWith("id")) || null;
  }

  function beep() {
    try {
      audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "square";
      osc.frequency.value = 660;
      gain.gain.value = 0.08;
      osc.connect(gain).connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.35);
    } catch {
     
    }
  }

  function speak(text) {
    if (!soundOn) return;
    if (!("speechSynthesis" in window)) {
      beep();
      return;
    }
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = cfg.speech.lang;
    u.rate = cfg.speech.rate;
    u.pitch = cfg.speech.pitch;
    u.volume = cfg.speech.volume;
    const voice = pickVoice();
    if (voice) u.voice = voice;
    synth.speak(u);
  }

  function stopSpeech() {
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  }

  function maybeSpeak(missing, now, isNew) {
    const gap = isNew ? cfg.minGapMs : cfg.repeatMs;
    if (now - lastSpokenAt < gap) return;
    lastSpokenAt = now;
    speak(cfg.speech.message(missing.map((c) => cfg.spoken[c] ?? c)));
  }

  // ---------- Tampilan ----------
  function render(nextState, missing, seen) {
    if (el.banner) el.banner.dataset.state = nextState;
    if (el.stage) el.stage.classList.toggle("alert-active", nextState === "incomplete");

    if (el.chips) {
      el.chips.querySelectorAll(".attr-chip").forEach((chip) => {
        const cls = normalizeName(chip.dataset.class);
        chip.dataset.ok = nextState === "idle" ? "unknown" : seen.has(cls) ? "true" : "false";
      });
    }

    const set = (node, value) => node && (node.textContent = value);
    if (nextState === "incomplete") {
      set(el.icon, "🚨");
      set(el.title, "Atribut tidak lengkap!");
      set(el.text, `Tidak terdeteksi: ${joinID(missing.map((c) => cfg.labels[c] ?? c))}. Kamu ketahuan!`);
    } else if (nextState === "complete") {
      set(el.icon, "✅");
      set(el.title, "Atribut lengkap");
      set(el.text, "Bet, dasi, dan ikat pinggang terdeteksi. Rapi!");
    } else {
      set(el.icon, "👀");
      set(el.title, "Menunggu deteksi…");
      set(el.text, "Arahkan kamera ke siswa atau pilih gambar untuk mulai memeriksa.");
    }
  }

  // ---------- API utama ----------
  // names: array nama kelas pada frame saat ini, contoh ["dasi", "atribut"]
  // opsi { immediate: true } dipakai untuk uji gambar (tanpa jeda penstabil)
  function update(names, { immediate = false } = {}) {
    const now = performance.now();
    const seen = new Set(names.map(normalizeName).filter(Boolean));
    const missing = required.filter((c) => !seen.has(c));

    const candidate = seen.size === 0 ? "idle" : missing.length ? "incomplete" : "complete";
    if (candidate !== pending) {
      pending = candidate;
      pendingSince = now;
    }
    if (!immediate && now - pendingSince < cfg.hold[candidate]) return state;

    const key = `${candidate}|${missing.join(",")}`;
    const changed = key !== lastKey;
    if (changed) {
      const wasIncomplete = state === "incomplete";
      state = candidate;
      lastKey = key;
      render(state, missing, seen);
      if (state !== "incomplete" && wasIncomplete) stopSpeech();
    }
    if (state === "incomplete") maybeSpeak(missing, now, changed);
    return state;
  }

  function updateFromDetections(detections, opts) {
    const names = (detections ?? []).map(getClassName).filter(Boolean);
    return update(names, opts);
  }

  function reset() {
    state = "idle";
    pending = "idle";
    lastKey = "";
    lastSpokenAt = -Infinity;
    stopSpeech();
    render("idle", [], new Set());
  }

  function setSound(on) {
    soundOn = Boolean(on);
    if (el.toggle) el.toggle.checked = soundOn;
    if (!soundOn) stopSpeech();
  }

  // ---------- Kontrol di halaman ----------
  el.toggle?.addEventListener("change", () => setSound(el.toggle.checked));
  el.test?.addEventListener("click", () => {
    const wasOn = soundOn;
    soundOn = true; // tombol tes selalu berbunyi, dan sekaligus "membuka" izin audio browser
    speak(cfg.speech.message(["dasi"]));
    soundOn = wasOn;
  });

  render("idle", [], new Set());

  return { update, updateFromDetections, reset, setSound, getState: () => state };
}
