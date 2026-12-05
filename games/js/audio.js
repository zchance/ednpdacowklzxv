/* Audio layer.
   PLACEHOLDER VOICE: speechSynthesis is used only so the prototype can talk. It cannot make pure phonemes
   (AUD-003: /m/ must be "mmm", not "muh"). The real build must ship recorded clips. Every spoken line is
   requested by a stable KEY (see spec section 5); if LG.audioPack[key] holds a URL, that clip plays instead of TTS. */
(function (LG) {
  LG.audioPack = LG.audioPack || {};            // e.g. { ph_m: 'audio/ph_m.mp3', name_moon: 'audio/name_moon.mp3' }
  const A = { enabled: true, rate: 0.85, token: 0, log: [] };
  const ss = window.speechSynthesis;
  let voice = null;
  function pickVoice() {
    if (!ss) return; const vs = ss.getVoices().filter(v => /^en/i.test(v.lang));
    voice = vs.find(v => /female|samantha|zira|google us english|natural/i.test(v.name)) || vs[0] || null;
  }
  if (ss) { pickVoice(); ss.onvoiceschanged = pickVoice; }

  let curAudio = null;
  function playOne(part, token) {
    return new Promise(res => {
      A.log.push(part.k || part.t);
      const url = part.k && LG.audioPack[part.k];
      const done = () => res();
      if (url) {
        curAudio = new Audio(url); curAudio.onended = done; curAudio.onerror = done; curAudio.play().catch(done); return;
      }
      if (!ss || !A.enabled) { setTimeout(done, 350 + part.t.length * 25); return; }
      const u = new SpeechSynthesisUtterance(part.t);
      u.rate = (LG.rateOverride || A.rate) * (part.slow ? 0.8 : 1); u.pitch = 1.15; if (voice) u.voice = voice;
      let fin = false; const end = () => { if (!fin) { fin = true; clearTimeout(tm); done(); } };
      const tm = setTimeout(end, 900 + part.t.length * 140); // safety net: some browsers never fire onend
      u.onend = end; u.onerror = end; ss.speak(u);
    });
  }
  /* say([{k:'key', t:'fallback text'}...]) plays parts in order; a newer say() cancels the older one. */
  A.say = async function (parts) {
    if (!Array.isArray(parts)) parts = [parts];
    A.stop(); const my = ++A.token;
    for (const p of parts) { if (my !== A.token) return false; await playOne(typeof p === 'string' ? { t: p } : p, my); }
    return my === A.token;
  };
  A.stop = function () { A.token++; try { ss && ss.cancel(); } catch (e) {} if (curAudio) { try { curAudio.pause(); } catch (e) {} } };

  /* Original synthesized sound effects (WebAudio). No audio files, nothing copyrighted. */
  let ctx = null;
  function tone(freq, t0, dur, type = 'sine', vol = 0.16) {
    if (!ctx) return; const o = ctx.createOscillator(), g = ctx.createGain();
    o.type = type; o.frequency.value = freq; o.connect(g); g.connect(ctx.destination);
    g.gain.setValueAtTime(0.0001, ctx.currentTime + t0); g.gain.exponentialRampToValueAtTime(vol, ctx.currentTime + t0 + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + t0 + dur); o.start(ctx.currentTime + t0); o.stop(ctx.currentTime + t0 + dur + 0.05);
  }
  A.sfx = function (name, on = true) {
    if (!on) return;
    try { ctx = ctx || new (window.AudioContext || window.webkitAudioContext)(); if (ctx.state === 'suspended') ctx.resume(); } catch (e) { return; }
    const seq = {
      pop: [[660, 0, .08]], hint: [[520, 0, .14], [660, .12, .16]],
      ok: [[523, 0, .12], [659, .1, .12], [784, .2, .22]],
      soft: [[440, 0, .16], [494, .14, .18]],                // gentle "try again": neutral, rising, never a buzzer (FB-003)
      win: [[523, 0, .14], [659, .12, .14], [784, .24, .14], [1047, .36, .4]],
      sticker: [[784, 0, .1], [988, .09, .1], [1175, .18, .1], [1568, .27, .5]],
    }[name] || [];
    seq.forEach(([f, t, d]) => tone(f, t, d, name === 'win' || name === 'sticker' ? 'triangle' : 'sine'));
  };
  LG.audio = A;
})(window.LG = window.LG || {});
