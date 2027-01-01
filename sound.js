// Звуки и голоса игры. WebAudio: браузеры и Телеграм разрешают звук только после первого касания,
// поэтому всё загружается и «размораживается» на первом тапе. Выключатель 🔊 запоминается.
(function () {
  const SFX = ["pop", "bigpop", "brush", "kaching", "tada", "fanfare", "squawk", "shutter", "gulp", "sparkle", "magic",
    "sad_trombone", "disco", "coins", "ding", "glint", "whoosh", "smooch", "crinkle", "boing", "click", "flip"];
  // голоса — клоны голосов сериала (Клава, Жора, Зоя)
  const VOICE = ["k_thanks1", "k_thanks2", "k_thanks3", "k_oops", "k_yay", "k_look", "k_feed", "k_selfie", "k_dance", "k_mirror",
    "k_goodday", "k_makeup", "k_record", "z_yummy", "z_beauty", "z_chuchelo", "z_krasavica", "z_ready", "z_gorko", "zoya_power", "zoya_redo"];
  const KEY = "klava_mute";
  let ctx = null, master = null, muted = localStorage.getItem(KEY) === "1";
  const raw = {}, buf = {}, loading = {};
  let voiceNow = null, loopNow = null;
  const LOG = /[?&]test\b/.test(location.search) ? (window.__snd = []) : null;   // в тест-режиме — список сыгранного
  const url = (n) => (VOICE.includes(n) ? "assets/voice/" : "assets/sfx/") + n + ".mp3";

  // файлы скачиваем заранее, а расшифровываем на первом касании. Сначала — картинки Клавы: до касания звук всё равно молчит,
  // а полмегабайта звуков на медленной сети задерживали её на секунду (1.01.2027). Ждём картинки не дольше 7 секунд
  function fetchAll() {
    for (const n of SFX.concat(VOICE)) if (!raw[n]) raw[n] = fetch(url(n), { priority: "low" }).then((r) => r.ok ? r.arrayBuffer() : null).catch(() => null);
  }
  (function wait(n) { setTimeout(() => { const P = window.KlavaArt && window.KlavaArt.pics; if (n > 0 && (!P || P.go.size)) wait(n - 1); else fetchAll(); }, n === 12 ? 1200 : 500); })(12);
  function unlock() {
    if (!ctx) {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      ctx = new AC();
      master = ctx.createGain(); master.gain.value = muted ? 0 : 1; master.connect(ctx.destination);
      fetchAll();
      for (const n of SFX.concat(VOICE)) {
        loading[n] = raw[n].then((ab) => ab ? new Promise((ok, no) => ctx.decodeAudioData(ab, ok, no)) : null)
          .then((b) => { if (b) buf[n] = b; }).catch(() => { });
      }
    }
    if (ctx.state !== "running") {
      ctx.resume();
      try {   // старому iOS нужен любой звук внутри касания
        const s = ctx.createBufferSource(); s.buffer = ctx.createBuffer(1, 1, 22050); s.connect(ctx.destination); s.start(0);
      } catch (e) { }
    }
  }
  for (const ev of ["pointerdown", "touchend", "click", "keydown"]) document.addEventListener(ev, unlock, { capture: true, passive: true });
  // свернули Телеграм — звук на паузу (и музыка не играет в кармане)
  document.addEventListener("visibilitychange", () => {
    if (!ctx) return;
    if (document.hidden) { loop(null); ctx.suspend(); } else ctx.resume();
  });

  function play(n, o) {
    o = o || {};
    if (!ctx || muted) return null;
    if (!buf[n]) {   // ещё расшифровывается (самое первое касание) — сыграть, как только будет готов, если не поздно
      if (loading[n] && !o.late && !o.loop) { const t0 = Date.now(); loading[n].then(() => { if (Date.now() - t0 < 900) play(n, Object.assign({}, o, { late: true })); }); }
      return null;
    }
    if (ctx.state !== "running") ctx.resume();
    const s = ctx.createBufferSource(), g = ctx.createGain();
    s.buffer = buf[n]; s.loop = !!o.loop;
    if (o.rate) s.playbackRate.value = o.rate;
    g.gain.value = o.vol == null ? 1 : o.vol;
    s.connect(g); g.connect(master);
    s.start(ctx.currentTime + (o.delay || 0));
    if (LOG) LOG.push(n);
    return { s, g, dur: buf[n].duration / (o.rate || 1) + (o.delay || 0) };
  }
  // короткий звук; rate — чуть разная высота, чтобы одинаковые звуки не надоедали
  const sfx = (n, o) => play(n, Object.assign({ vol: 0.6 }, o));
  // голос: новая фраза перебивает прошлую, чтобы голоса не налезали друг на друга
  function voice(n, delay) {
    if (voiceNow) try { voiceNow.s.stop(); } catch (e) { }
    voiceNow = play(n, { vol: 1, delay: delay || 0 });
    return voiceNow ? voiceNow.dur : 0;
  }
  const pick = (list, delay) => voice(list[Math.floor(Math.random() * list.length)], delay);
  // несколько фраз подряд: [Клава, Зоя]
  function seq(list, delay) {
    let t = delay || 0;
    for (const n of list) { if (!buf[n]) continue; const p = play(n, { delay: t }); if (p) t = p.dur + 0.15; }
  }
  // фоновая музыка (танец): loop("disco") — играть, loop(null) — плавно выключить
  function loop(n) {
    if (loopNow) {
      const L = loopNow; loopNow = null;
      try { L.g.gain.setTargetAtTime(0, ctx.currentTime, 0.12); L.s.stop(ctx.currentTime + 0.5); } catch (e) { }
    }
    if (n) loopNow = play(n, { loop: true, vol: 0.5 });
  }
  function setMuted(m) {
    muted = !!m; localStorage.setItem(KEY, muted ? "1" : "0");
    if (master) master.gain.value = muted ? 0 : 1;
    if (muted) { loop(null); if (voiceNow) try { voiceNow.s.stop(); } catch (e) { } }
  }

  window.KlavaSound = { sfx, voice, pick, seq, loop, setMuted, isMuted: () => muted };
})();
