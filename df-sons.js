/* =====================================================================
   DEMI-FOND N'EPS — sons et voix de la tablette (appel des départs « All finishers »)
   ===================================================================== */
'use strict';

/* ---------- Sons (WebAudio, sans fichier) ---------- */
const dfAC = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); return AC; } catch (e) { return null; } };
function dfTone(type, f0, f1, d, v = 0.3, t0 = 0){
  const a = dfAC(); if (!a) return; const t = a.currentTime + t0, o = a.createOscillator(), g = a.createGain(); o.type = type;
  o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + d);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(v, t + Math.min(0.05, d / 4)); g.gain.setValueAtTime(v, t + d * 0.8); g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g); g.connect(a.destination); o.start(t); o.stop(t + d + 0.05);
}
/* coup de sifflet en fichier son (WAV fabriqué par l'appli) : joué par le lecteur média de la tablette.
   Sur iPad / Android, un son déclenché sans toucher l'écran (départ automatique) est souvent bloqué en WebAudio,
   surtout après la synthèse vocale ; le lecteur média, une fois « déverrouillé » par un toucher (▶), reste autorisé. */
function dfWhistleWav(){
  const sr = 22050, dur = 0.7, N = Math.floor(sr * dur), buf = new ArrayBuffer(44 + N * 2), v = new DataView(buf), w = (o, t) => { for (let k = 0; k < t.length; k++) v.setUint8(o + k, t.charCodeAt(k)); };
  w(0, 'RIFF'); v.setUint32(4, 36 + N * 2, true); w(8, 'WAVE'); w(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
  v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); w(36, 'data'); v.setUint32(40, N * 2, true);
  let ph = 0; for (let k = 0; k < N; k++) { const t = k / sr, f = 2900 + 170 * Math.sin(2 * Math.PI * 38 * t); ph += 2 * Math.PI * f / sr;
    const env = Math.min(1, t / 0.02) * Math.min(1, (dur - t) / 0.08); v.setInt16(44 + k * 2, Math.max(-1, Math.min(1, Math.sin(ph) * 0.9 * env)) * 32767, true); }
  return URL.createObjectURL(new Blob([buf], { type: 'audio/wav' }));
}
let DF_AUD = null;
function dfAudio(){ if (!DF_AUD) { try { DF_AUD = new Audio(dfWhistleWav()); DF_AUD.preload = 'auto'; } catch (e) { DF_AUD = null; } } return DF_AUD; }
/* à appeler dans un toucher (▶ du chrono…) : réveille WebAudio et le lecteur média */
function dfAudioUnlock(){
  try { const a = dfAC(); if (a) { const b = a.createBuffer(1, 1, 22050), src = a.createBufferSource(); src.buffer = b; src.connect(a.destination); src.start(0); } } catch (e) {}
  const au = dfAudio(); if (!au || au._unlocked || au._busy) return;
  try { au._busy = true; au.muted = true; const p = au.play(); const done = () => { au.pause(); au.currentTime = 0; au.muted = false; au._unlocked = true; au._busy = false; };
    if (p && p.then) p.then(done).catch(() => { au.muted = false; au._busy = false; }); else done(); } catch (e) { au._busy = false; }
}
document.addEventListener('pointerdown', () => dfAudioUnlock(), { once: true, capture: true });
function dfWhistleWA(){ const a = dfAC(); if (!a) return; const t = a.currentTime, o = a.createOscillator(), l = a.createOscillator(), lg = a.createGain(), g = a.createGain();
    o.type = 'sine'; o.frequency.value = 2900; l.frequency.value = 38; lg.gain.value = 160; l.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.03); g.gain.setValueAtTime(0.35, t + 0.45); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    o.connect(g); g.connect(a.destination); o.start(t); l.start(t); o.stop(t + 0.6); l.stop(t + 0.6); }
const dfSnd = {
  whistle(){ if (navigator.vibrate) navigator.vibrate(150);
    const au = dfAudio();
    if (au) { try { au.muted = false; au.volume = 1; au.currentTime = 0; const p = au.play(); if (p && p.catch) p.catch(() => dfWhistleWA()); return; } catch (e) {} }
    dfWhistleWA(); },
};
/* ---------- Voix (synthèse vocale française de la tablette) ---------- */
let DF_VOICE = null;
function dfPickVoice(){ try { const V = speechSynthesis.getVoices(); DF_VOICE = V.find(v => /^fr(-|_)FR/i.test(v.lang)) || V.find(v => /^fr/i.test(v.lang)) || null; } catch (e) {} }
try { dfPickVoice(); speechSynthesis.onvoiceschanged = dfPickVoice; } catch (e) {}
const dfVoiceOn = () => ROOT.dfVoice !== false;
function dfSay(txt, delay = 0){
  if (!dfVoiceOn() || !window.speechSynthesis) return false;
  try { const u = new SpeechSynthesisUtterance(txt); u.lang = 'fr-FR'; if (DF_VOICE) u.voice = DF_VOICE; u.rate = 1.02;
    setTimeout(() => { try { speechSynthesis.speak(u); } catch (e) {} }, delay * 1000); return true; } catch (e) { return false; }
}
const dfSayT = s => { s = Math.round(s); const m = Math.floor(s / 60), r = s % 60; return (m ? `${m} minute${m > 1 ? 's' : ''}` : '') + (m && r ? ' ' : '') + (r || !m ? `${r} seconde${r > 1 ? 's' : ''}` : ''); };
const dfVoiceBtn = () => `<button class="btn small ${dfVoiceOn() ? 'green' : ''}" data-action="dfVoice">${dfVoiceOn() ? '🔊 Voix activée' : '🔇 Voix coupée'}</button>`;

Object.assign(ACT, { dfVoice: () => { ROOT.dfVoice = !dfVoiceOn(); save(); if (dfVoiceOn()) dfSay('Voix activée'); rerender(); } });
