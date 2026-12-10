/* Audio layer: recorded Samara clips in LG.audioPack. The only planned device-TTS
   use is the player's short name in the hub greeting. speechSynthesis is otherwise
   used only if a clip fails to load, and that failure is logged. */
(function (LG) {
  LG.audioPack = LG.audioPack || {};
  const A = { enabled: true, rate: 0.85, token: 0, log: [], missing: {} };
  const ss = window.speechSynthesis;
  let voice = null;
  function pickVoice() {
    if (!ss) return; const vs = ss.getVoices().filter(v => /^en/i.test(v.lang));
    voice = vs.find(v => /female|samantha|zira|google us english|natural/i.test(v.name)) || vs[0] || null;
  }
  if (ss) { pickVoice(); ss.onvoiceschanged = pickVoice; }

  let curAudio = null;

  function speakTts(text, done) {
    if (!ss || !A.enabled || !text) { done(); return; }
    const u = new SpeechSynthesisUtterance(text);
    // Keep the name snappy so it sits tightly between the Samara "Hi" and "Pick a game!" clips.
    const slow = LG.rateOverride && LG.rateOverride < 0.8;
    u.rate = slow ? 0.8 : 1.0; u.pitch = 1.1; if (voice) u.voice = voice;
    let fin = false; const end = () => { if (!fin) { fin = true; clearTimeout(tm); done(); } };
    const tm = setTimeout(end, 1500 + text.length * 110);   // only a safety net: onend normally finishes first
    u.onend = end; u.onerror = end; ss.speak(u);
  }

  /* A bare speech sound (ph_b, ph_t ...) is never handed to the device voice: it would say "buh" or spell the letter, which teaches the wrong thing. */
  const bare = part => /^ph_/.test(part.k || '');
  function playOne(part, token, o) {
    return new Promise(res => {
      const done = () => res();
      A.log.push(part.name ? ('name:' + (part.t || '')) : (part.k || part.t));
      /* A name: the grown-up's recording of it (kept on the device) if there is one, else the device voice saying "say" (how to pronounce it) or the name. */
      if (part.name && !part.clip) { speakTts(part.say || part.t || '', done); return; }
      const url = part.name ? part.clip : part.k && LG.audioPack[part.k];
      if (url) {
        const a = new Audio(url); curAudio = a;
        let settled = false, failed = false;
        const finish = () => { if (!settled) { settled = true; done(); } };
        const fail = why => {
          if (failed || settled) return; failed = true;
          if (token !== A.token) { finish(); return; }   // cut off by a newer line before it began (pause() rejects play()): stay silent, never the device voice   // a broken clip raises both an error event and a rejected play(): speak the fallback once
          console.warn('[LG.audio] clip failed to ' + why + (bare(part) ? '; skipping the sound' : '; falling back to device TTS'), part.k, url);
          if (bare(part)) finish(); else speakTts((part.name && part.say) || part.t || '', finish);
        };
        /* "Slower speech" and the first hint step slow the recorded clips too (the pitch is kept). */
        const slow = (o && o.slow) || (LG.rateOverride && LG.rateOverride < 0.8);
        try { a.preservesPitch = true; a.playbackRate = slow ? ((o && o.slow) && LG.rateOverride < 0.8 ? 0.75 : 0.82) : 1; } catch (e) {}
        a.onended = finish;
        a.onerror = () => fail('load');
        a.play().catch(() => fail('play'));
        return;
      }
      /* A line that has not been recorded yet (see NEW-CLIPS.md) is spoken by the device voice until its clip is added to the pack. */
      if (part.k && part.t && !bare(part)) { if (!A.missing[part.k]) { A.missing[part.k] = part.t; console.warn('[LG.audio] no clip yet for', part.k, '- using the device voice'); } speakTts(part.t, done); return; }
      if (part.k) console.warn('[LG.audio] missing clip for key', part.k);
      else console.warn('[LG.audio] say() part has no pack key and is not a name', part);
      done();
    });
  }

  /* say([{k:'key', t:'fallback if the mp3 fails'}, {name:true, t:'Sam'}, ...], { slow: true })
     plays parts in order; a newer say() cancels the older one. */
  /* Lead-in: after a quiet spell (and on the first line after the page loads) tablets and Bluetooth speakers
     wake up late and clip the first word. Before the first part, play a short silent clip so the speaker is
     already on when the voice starts. Mid-sentence parts are never padded, so joined sentences keep their timing. */
  A.leadUrl = 'audio/lead_silence.mp3'; A.leadAfterMs = 4000; A.lastEnd = 0;
  function playLead(token) {
    return new Promise(res => {
      if (!A.enabled || !A.leadUrl || token !== A.token) { res(); return; }
      let fin = false; const end = () => { if (!fin) { fin = true; clearTimeout(tm); res(); } };
      const tm = setTimeout(end, 1500);   // safety net: a lead-in that never ends must not hold up the voice
      try { const a = new Audio(A.leadUrl); curAudio = a; a.onended = end; a.onerror = end; a.play().catch(end); } catch (e) { end(); }
    });
  }
  /* "Child reads the questions" (the grown-up setting p.settings.readSelf): Ollie stays quiet for instructions, which are always on screen.
     A call marks itself as an instruction with say(parts, { instr: true }), or one part of a line with { ..., instr: true } (A.instr).
     In that mode an instruction keeps only its content sounds, the sounds a child cannot read: speech sounds (ph_*), music tones (tone_*) and parts flagged
     { hear: true } (A.hear: a word she must judge by ear). Everything else (cheers, feedback, a card's speaker) is spoken as always.
     With the setting off nothing is dropped. A line with nothing left to say does not cut off what is already playing. */
  A.readSelf = () => { try { const p = LG.store && LG.store.current && LG.store.current(); return !!(p && p.settings && p.settings.readSelf); } catch (e) { return false; } };
  A.isSound = part => !!(part && typeof part === 'object' && (part.hear || /^(ph|tone)_/.test(part.k || '')));   // tone_*: the made-up music of Art & Music
  A.filter = function (parts, o) {
    if (!Array.isArray(parts)) parts = parts == null ? [] : [parts];
    if (!A.readSelf()) return parts;
    return parts.filter(p => A.isSound(p) || !((o && o.instr) || (p && p.instr)));
  };
  A.instr = x => (Array.isArray(x) ? x.map(A.instr) : x && typeof x === 'object' ? Object.assign({}, x, { instr: true }) : x);
  A.hear = x => (Array.isArray(x) ? x.map(A.hear) : x && typeof x === 'object' ? Object.assign({}, x, { hear: true }) : x);
  A.say = async function (parts, o) {
    if (!Array.isArray(parts)) parts = [parts];
    const all = parts.length; parts = A.filter(parts, o);
    if (all && !parts.length) return true;
    const quiet = Date.now() - A.lastEnd > A.leadAfterMs && !(curAudio && !curAudio.paused && !curAudio.ended);
    A.stop(); const my = ++A.token;
    try {
      if (quiet && parts.length) await playLead(my);
      for (const p of parts) {
        if (my !== A.token) return false;
        await playOne(typeof p === 'string' ? { t: p } : p, my, o);
      }
      return my === A.token;
    } finally { if (my === A.token) A.lastEnd = Date.now(); }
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
