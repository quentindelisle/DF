/* =====================================================================
   DEMI-FOND N'EPS — écrans des exercices (tablettes)
   Test demi-Cooper / Bats tes perfs · Course d'équipe · Course en pelotons
   Fractionnés court et long · Évaluation 3 × 500 m
   ===================================================================== */
'use strict';

/* ---------- Équipes / séries : composition (enregistrée dans l'exercice, sinon proposée) ---------- */
const dfVmaFor = (n, sid, i) => { const r = dfVmaRef(n, sid, i); return r ? r.v : null; };
function dfPropose(n, i, e, mode, nb){
  const L = sortedStudents().filter(s => dfPresent(n, s.id) && dfConc(e, s.id)).map(s => ({ id: s.id, v: dfVmaFor(n, s.id, i) }));
  const known = L.filter(x => x.v != null).map(x => x.v).sort((a, b) => a - b), med = known.length ? known[Math.floor(known.length / 2)] : 12;
  L.forEach(x => { if (x.v == null) x.v = med; });
  nb = Math.max(1, Math.min(nb, L.length || 1)); const out = {};
  if (mode === 'alea') shuffle(L).forEach((x, k) => out[x.id] = k % nb);
  else if (mode === 'proche') { L.sort((a, b) => b.v - a.v); const per = L.length / nb; L.forEach((x, k) => out[x.id] = Math.min(nb - 1, Math.floor(k / per))); }
  else if (mode === 'besoin') {
    const need = sid => { const sc = DF_PIL.map(p => { const a = []; for (let l = 1; l <= curLesson(); l++) dfExs(l).forEach((_, j) => { const x = dfX(l, sid, j); Object.values((x && x.pil) || {}).forEach(o => { const s = dfPilScore(p, o[p.id]); if (s != null) a.push(s); }); }); return a.length ? avg(a) : 1; });
      return sc.indexOf(Math.min(...sc)); };
    L.forEach(x => x.nd = need(x.id)); L.sort((a, b) => a.nd - b.nd || b.v - a.v); const per = L.length / nb; L.forEach((x, k) => out[x.id] = Math.min(nb - 1, Math.floor(k / per)));
  } else { L.sort((a, b) => b.v - a.v); L.forEach((x, k) => { const r = Math.floor(k / nb), c = k % nb; out[x.id] = r % 2 ? nb - 1 - c : c; }); }   // équilibrées (serpentin)
  return out;
}
const dfNbTeams = (n, e) => DF_GRPT(e.t) ? dfNbG(e) : e.t === 'aventuriers' ? Math.max(1, Math.floor(sortedStudents().filter(s => dfPresent(n, s.id) && dfConc(e, s.id)).length / (e.taille || 2))) : e.t === 'pelotons' ? e.ns : e.nbEq;
function dfTeams(n, i, e){
  if (e.eq && Object.keys(e.eq).length) return dfWho(e) ? Object.fromEntries(Object.entries(e.eq).filter(([sid]) => dfConc(e, sid))) : e.eq;
  const m = e.t === 'pelotons' ? 'equi' : (e.form === 'libre' ? 'equi' : e.form) || (DF_FRAC(e.t) ? 'proche' : 'equi');
  return dfPropose(n, i, e, m === 'alea' ? 'equi' : m, dfNbTeams(n, e));    // repli sans hasard : identique sur toutes les tablettes
}
const dfTeamOf = (n, i, e, sid) => dfTeams(n, i, e)[sid];
const DF_TCOL = COLORS.filter(c => c.k !== 'blanc');
const dfTeamCol = t => DF_TCOL[t % DF_TCOL.length];
const dfTeamName = (e, t) => `${e.t === 'pelotons' ? 'Série' : e.t === 'aventuriers' ? (e.taille === 3 ? 'Trinôme' : 'Binôme') : DF_GRPT(e.t) ? 'Groupe' : 'Équipe'} ${dfTeamCol(t).n}`;
function dfTabChips(e){
  const nb = e.tabs || 1; if (nb < 2) return '';
  const cur = Math.min(ROOT.dfTab || 0, nb - 1);
  return `<div class="filters"><b>Cette tablette :</b>${Array.from({ length: nb }, (_, k) => `<button class="chip ${k === cur ? 'on' : ''}" data-action="dfTabSel" data-k="${k}">📱 Tablette ${k + 1}</button>`).join('')}</div>`;
}
const dfMyTab = e => Math.min(ROOT.dfTab || 0, (e.tabs || 1) - 1);

/* =====================================================================
   TEST DEMI-COOPER et BATS TES PERFS
   ===================================================================== */
function dfBatsNote(g){ if (g == null) return null; if (g < -1) return 1; if (g < -0.25) return 2; if (g < 0.5) return 3; if (g < 1.5) return 4; if (g < 2.5) return 5; return 6; }
function dfBatsGain(n, sid, i){ const v = dfTestVma(n, sid, i), r = dfVmaRef(n, sid, i); return v == null || !r ? null : r10(v - r.v, 2); }
const DF_PN = Array.from({ length: 33 }, (_, k) => k + 8);          // cases 8 à 40
/* plot physique correspondant à un numéro de case (numérotation continue tous les dfPlotStep() m) */
function dfPlotPos(k){
  const P = dfPiste(), s = dfPlotStep();
  if (P.mode === 'couloir') { const K = Math.round(P.L / s), q = k % (2 * K); return { cone: q <= K ? q : 2 * K - q, m: (q <= K ? q : 2 * K - q) * s, sens: q === 0 ? 'départ' : q < K ? 'aller' : q === K ? 'demi-tour' : 'retour' }; }
  const M = Math.round(dfLap() / s), j = k % M; return { cone: j, m: j * s, sens: '' };
}
function dfTestView(n, i, e){
  if (dfProto(e) === 'vameval') return dfVamView(n, i, e);
  const key = `t${n}-${i}`, list = dfExList(n, i, e), sel = UI.dfSel || [], st = dfPlotStep(), T = dfTimer(key), M = dfBatsM();
  const md = (UI.dfBMode || {})[key], fin = md ? md === 'fin' : (!T.run && T.acc >= (e.dur || 360) - 0.5);
  const nb = list.length, cols = nb <= 8 ? 4 : nb <= 15 ? 5 : nb <= 30 ? 6 : nb <= 42 ? 7 : 8, rows = Math.max(1, Math.ceil(nb / cols));
  const tog = `<button class="btn small ${fin ? '' : 'primary'}" data-action="dfBEnd" data-key="${key}" data-fin="${fin ? 1 : 0}">${fin ? '↩ Revenir au comptage des tours' : '🏁 Saisir les plots d\'arrêt'}</button>`;
  let h = `${dfGrpChips(n, i, e)}
    <div class="df-bhead">${dfTimerHTML(key, [{ n:'Demi-Cooper · temps restant', s: e.dur || 360 }], { extra: tog })}
      <p class="muted df-bhint">${fin ? `<b>Fin :</b> touchez les coureurs arrêtés au même endroit, puis leur plot d'arrêt <b>dans le dernier tour</b>. Abandons : ici.`
        : `<b>Touchez un coureur à chaque passage de la ligne</b> (+1 tour) · piste ${dfLap()} m, plot tous les ${fmtN(st, 0)} m`} <button class="btn small ghost" data-action="dfPlotsGuide" data-n="${n}" data-i="${i}">📍 Plots</button><button class="btn small ghost" data-action="dfFiche" data-t="${e.t}" data-n="${n}" data-i="${i}">📖 Fiche</button></p></div>
    ${fin ? `<div class="card df-plotbar df-bplots ${sel.length ? '' : 'dim'}"><div class="df-pn">${Array.from({ length: M }, (_, q) => { const P = dfPlotPos(q); return `<button class="df-pnb" data-action="dfPlotEnd" data-q="${q}" ${sel.length ? '' : 'disabled'}><b>${q === 0 ? 'Ligne' : 'Plot ' + q}</b><small>+${fmtN(q * st, 0)} m${P.sens && q ? ' · ' + P.sens : ''}</small></button>`; }).join('')}</div>
      <div class="btn-row"><b>${sel.length ? sel.length + ' sélectionné(s) :' : 'Sélectionnez des coureurs, puis :'}</b><button class="btn small" data-action="dfBLap" data-d="-1" ${sel.length ? '' : 'disabled'}>− 1 tour</button><button class="btn small" data-action="dfBLap" data-d="1" ${sel.length ? '' : 'disabled'}>＋ 1 tour</button><button class="btn small red" data-action="dfBAb" ${sel.length ? '' : 'disabled'}>🚩 Abandon</button><button class="btn small ghost" data-action="dfSelAll">Tout / rien</button></div></div>` : ''}`;
  h += `<div class="df-btiles df-fit ${fin ? 'fin' : ''}" data-rows="${rows}" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rows},1fr)">${list.map(s => { const x = dfX(n, s.id, i) || {}, L = (x.laps || []).length, v = dfTestVma(n, s.id, i);
    const g = e.t === 'bats' ? dfBatsGain(n, s.id, i) : null, last = [...(x.laps || [])].reverse().find(t => t != null), a = `data-sid="${s.id}" data-i="${i}"`;
    const inner = fin
      ? `<span class="meta">${x.ab ? '<b class="down">🚩 Abandon</b>' : v != null ? `<b>${fmtN(dfTestDist(x), 0)} m · ${fmtN(v, 1)} km/h</b>${g != null ? ` · <b class="${g >= 0 ? 'up' : 'down'}">${g >= 0 ? '+' : '−'}${fmtN(Math.abs(g), 1)}</b> · ${dfBatsNote(g)}/6` : ''}` : 'plot à saisir'}</span>`
      : `<span class="meta">${last != null ? '⏱ ' + dfT(last) : '&nbsp;'}</span>${L ? `<button class="df-minus" data-action="dfLapUndo" ${a} title="Annuler le dernier tour">−</button>` : ''}`;
    const right = `<b class="df-bl"><b>${L}</b>${fin ? ` t${x.pq != null ? ` + ${x.pq ? 'p' + x.pq : 'ligne'}` : ''}` : ''}</b>`;
    return dfTile(s.id, inner, { right, cls: `df-bt ${fin && sel.includes(s.id) ? 'sel' : ''} ${x.ab ? 'abd' : ''} ${fin && v != null ? 'df-stopped' : ''}`, attrs: `data-action="${fin ? 'dfSel' : 'dfLapAdd'}" ${a}` }); }).join('')}</div>`;
  return h;
}
/* plots dans un tour (piste circulaire : tour ÷ écart ; couloir : aller + retour) */
const dfBatsM = () => Math.max(1, Math.round(dfLap() / dfPlotStep()));
const dfBatsSync = o => { if (o.pq != null) o.pn = (o.laps || []).length * dfBatsM() + o.pq; };
/* hauteur des grilles .df-fit = bas de l'écran (aucun défilement pendant la saisie) */
function dfFitAll(){ const G = document.querySelectorAll('.df-fit'); document.body.classList.toggle('df-compact', !!document.querySelector('.df-btiles'));
  G.forEach(g => { const top = g.getBoundingClientRect().top; let h = Math.max(240, innerHeight - top - 8); g.style.height = h + 'px';
    const after = document.documentElement.scrollHeight - (g.getBoundingClientRect().bottom + scrollY); if (after > 0 && after < 120) h = Math.max(240, h - after);   // marge du bas seulement (pas un panneau placé dessous)
    const r = +g.dataset.rows || 1, bh = Math.round((h - 8 * (r - 1)) / r), mn = g.classList.contains('df-arr') ? 64 : 0;
    const cl = +g.dataset.cols || 0; if (cl) { const bw = (g.clientWidth - 6 * (cl - 1)) / cl, b2 = Math.max(bh, mn); g.style.setProperty('--nf', Math.round(Math.max(16, Math.min(b2 * .34, bw * .17, 48))) + 'px'); g.style.setProperty('--tf', Math.round(Math.max(15, Math.min(b2 * .24, bw * .15, 34))) + 'px'); }
    if (bh < mn) { g.style.height = 'auto'; g.style.gridTemplateRows = `repeat(${r}, minmax(${mn}px, auto))`; g.style.setProperty('--bh', mn + 'px'); } else { g.style.height = h + 'px'; g.style.setProperty('--bh', bh + 'px'); } }); }
addEventListener('resize', dfFitAll);
/* appui long (data-lp) : ouvre l'action indiquée au lieu du toucher simple */
(() => { let tm = null, sx = 0, sy = 0; const clr = () => { if (tm) { clearTimeout(tm); tm = null; } };
  document.addEventListener('pointerdown', ev => { const t = ev.target.closest && ev.target.closest('[data-lp]'); if (!t) return; const b = ev.target.closest('button'); if (b && b !== t) return;
    sx = ev.clientX; sy = ev.clientY; clr(); t.classList.add('df-lpgo');
    tm = setTimeout(() => { tm = null; t.classList.remove('df-lpgo'); UI._lpAt = Date.now(); if (navigator.vibrate) navigator.vibrate(30); const f = ACT[t.dataset.lp]; if (f) f({ ...t.dataset }, t); }, 600); }, true);
  ['pointerup', 'pointercancel'].forEach(nm => document.addEventListener(nm, () => { clr(); document.querySelectorAll('.df-lpgo').forEach(x => x.classList.remove('df-lpgo')); }, true));
  document.addEventListener('pointermove', ev => { if (tm && Math.hypot(ev.clientX - sx, ev.clientY - sy) > 14) { clr(); document.querySelectorAll('.df-lpgo').forEach(x => x.classList.remove('df-lpgo')); } }, true);
  document.addEventListener('click', ev => { if (UI._lpAt && Date.now() - UI._lpAt < 900) { UI._lpAt = 0; ev.preventDefault(); ev.stopPropagation(); } }, true);
  document.addEventListener('contextmenu', ev => { if (ev.target.closest && ev.target.closest('[data-lp]')) ev.preventDefault(); });
})();
new MutationObserver(() => requestAnimationFrame(dfFitAll)).observe(document.documentElement, { childList: true, subtree: true });
/* ---------- VAMEVAL ---------- */
const DF_VAMN = 30;                                                     // paliers prévus (8 → 22,5 km/h)
function dfVamTimer(n, i, e){
  const T = dfTimer(`t${n}-${i}`), v0 = e.v0 || 8, step = dfVamStep();
  T.quiet = true; T.vam = { v0, step };
  T.onTick = T_ => { if (!T_.run) return; const p = Math.floor(dfVamAt(dfTNow(T_), v0).d / step); if (T_._pl != null && p > T_._pl) { beepShort(); if (navigator.vibrate) navigator.vibrate(40); } T_._pl = p; };
  T.onGo = () => { T._pl = Math.floor(dfVamAt(dfTNow(T), v0).d / step); };
  return Array.from({ length: DF_VAMN }, (_, k) => ({ n: `Palier ${k + 1} · ${fmtN(dfVamV(k, v0), 1)} km/h`, s: 60 }));
}
function dfVamView(n, i, e){
  const key = `t${n}-${i}`, list = dfExList(n, i, e), sel = UI.dfSel || [], v0 = e.v0 || 8, step = dfVamStep();
  const ph = dfVamTimer(n, i, e), T = dfTimer(key), st = dfVamAt(dfTNow(T), v0), started = T.run || T.acc > 0;
  const speeds = Array.from({ length: 27 }, (_, k) => r10(v0 - 0.5 + 0.5 * k, 1)).filter(v => v >= 6);
  let h = `${dfGrpChips(n, i, e)}
    <div class="card df-setup"><b>📐 Mise en place :</b> ${dfPiste().mode === 'couloir' ? `couloir de ${dfPiste().L} m en aller-retour` : `piste de ${dfLap()} m`}, un plot tous les <b>${fmtN(step, 1)} m</b>. Un bip = un plot à atteindre ; double bip = palier suivant (+0,5 km/h).
      <button class="btn small" data-action="dfPlotsGuide" data-n="${n}" data-i="${i}">📍 Placement des plots</button></div>
    ${dfTimerHTML(key, ph)}
    <div class="card df-vamnow"><span>Palier en cours : <b>${st.k + 1}</b> · <b>${fmtN(st.v, 1)} km/h</b> · 1 plot toutes les <b>${fmtN(step / (st.v / 3.6), 1)} s</b></span><span>Dernier palier terminé : <b>${st.done == null ? '—' : fmtN(st.done, 1) + ' km/h'}</b></span></div>
    <p class="muted">${started ? '⏹ <b>Touchez la tuile d\'un coureur quand il s\'arrête</b> (2 bips manqués de suite = arrêt) : sa VMA = vitesse du dernier palier terminé. Retouchez pour annuler.' : 'Lancez le départ : la tablette donne le rythme. Pour corriger une VMA : touchez les tuiles, puis la vitesse.'}</p>
    <div class="card df-plotbar ${sel.length ? '' : 'dim'}"><div class="btn-row spread"><b>${sel.length ? sel.length + ' coureur(s) sélectionné(s) → dernier palier terminé :' : 'Correction (chrono en pause) : touchez des coureurs, puis la vitesse'}</b><button class="btn small ghost" data-action="dfSelAll">Tout / rien</button></div>
      <div class="df-pn">${speeds.map(v => `<button class="df-pnb" data-action="dfVamSet" data-v="${v}" ${sel.length ? '' : 'disabled'}><b>${fmtN(v, 1)}</b><small>km/h</small></button>`).join('')}</div></div>`;
  h += `<div class="tiles">${list.map(s => { const x = dfX(n, s.id, i) || {}, v = dfTestVma(n, s.id, i);
    const g = e.t === 'bats' ? dfBatsGain(n, s.id, i) : null, ref = e.t === 'bats' ? dfVmaRef(n, s.id, i) : null;
    const inner = `<span class="df-big">${x.vv != null ? fmtN(x.vv, 1) : started && !x.ab ? '🏃' : '—'}<small> ${x.vv != null ? 'km/h' : ''}</small></span>
      <span class="meta">${x.vv != null ? `${fmtN(dfTestDist(x), 0)} m${x.vt ? ' · arrêt à ' + dfT(x.vt) : ''}` : started ? 'en course' : '&nbsp;'}</span>
      ${e.t === 'bats' ? `<span class="meta">${ref ? `avant : ${fmtN(ref.v, 1)}` : 'pas de VMA avant'}${g != null ? ` · <b class="${g >= 0 ? 'up' : 'down'}">${g >= 0 ? '+' : '−'}${fmtN(Math.abs(g), 1)}</b> · ${dfBatsNote(g)}/6` : ''}</span>` : ''}${dfAbBtn(n, i, s.id)}`;
    return dfTile(s.id, inner, { cls: `${sel.includes(s.id) ? 'sel' : ''} ${x.ab ? 'abd' : ''} ${x.vv != null ? 'df-stopped' : ''}`, attrs: `data-action="${T.run ? 'dfVamStop' : 'dfSel'}" data-sid="${s.id}" data-i="${i}"` }); }).join('')}</div>`;
  return h;
}
function dfVamGuide(e){
  const P = dfPiste(), s = dfVamStep(), v0 = e.v0 || 8, nb = P.mode === 'couloir' ? Math.round(P.L / s) + 1 : Math.round(dfLap() / s);
  const plots = Array.from({ length: nb }, (_, c) => ({ d: c * s }));
  modal(`<h2>📍 Placement des plots · VAMEVAL</h2>${dfPisteSVG(P.mode, P.L, { plots })}
    <div class="df-steps"><ol>
      <li>Un plot tous les <b>${fmtN(s, 1)} m</b> ${P.mode === 'couloir' ? `sur le couloir de ${P.L} m (demi-tour au bout)` : `autour de la piste de ${dfLap()} m`} : ${nb} plots.</li>
      <li>À chaque <b>bip</b>, le coureur doit être au plot suivant. Double bip : la vitesse augmente de 0,5 km/h (palier d'1 minute).</li>
      <li>Le coureur s'arrête quand il a <b>2 bips de retard</b> ou ne peut plus suivre : on touche sa tuile. Sa VMA = vitesse du <b>dernier palier terminé</b>.</li></ol></div>
    <div class="scroll-x"><table class="tbl df-conv"><thead><tr><th>Palier</th><th>Vitesse</th><th>1 plot toutes les</th><th>Distance cumulée</th></tr></thead><tbody>
      ${Array.from({ length: 22 }, (_, k) => { const v = dfVamV(k, v0); return `<tr><td>${k + 1}</td><td><b>${fmtN(v, 1)} km/h</b></td><td>${fmtN(s / (v / 3.6), 1)} s</td><td>${fmtN(dfVamDist(v, v0), 0)} m</td></tr>`; }).join('')}</tbody></table></div>
    <div class="btn-row spread no-print" style="margin-top:12px"><button class="btn" data-print>🖨 Imprimer</button><button class="btn primary" data-close>Fermer</button></div>`, { wide: true });
  dfModalBind();
}
DF_VIEWS.cooper = { view: dfTestView };
DF_VIEWS.bats = { view: dfTestView };
DF_LINE.cooper = DF_LINE.bats = (n, sid, i, e) => { const x = dfX(n, sid, i); if (!x) return ''; const v = dfTestVma(n, sid, i), g = e.t === 'bats' ? dfBatsGain(n, sid, i) : null, pn = dfTestPn(x);
  return `<div class="muted">${x.vv != null ? 'VAMEVAL · ' + fmtN(dfTestDist(x), 0) + ' m' : pn != null ? 'Plot ' + pn + ' · ' + fmtN(dfTestDist(x), 0) + ' m' : '—'} · VMA <b>${v == null ? '—' : fmtN(v, 1) + ' km/h'}</b>${g != null ? ` · progrès ${g >= 0 ? '+' : '−'}${fmtN(Math.abs(g), 1)} km/h · note ${dfBatsNote(g)}/6` : ''}</div>`; };

/* Schéma et mesures pour placer les plots */
function dfPisteSVG(mode, L, opts = {}){
  const plots = opts.plots || [], W = 520, H = 220;
  if (mode === 'couloir') {
    const x0 = 40, x1 = 480, y = 110, px = d => x0 + (x1 - x0) * Math.min(d, L) / L;
    return `<svg viewBox="0 0 ${W} ${H}" class="df-svg"><rect x="20" y="70" width="480" height="80" rx="12" fill="#D9774F"/><line x1="20" x2="500" y1="110" y2="110" stroke="#fff" stroke-width="3" stroke-dasharray="10 8"/>
      <path d="M60 88 H440" stroke="#fff" stroke-width="5" marker-end="url(#ar)"/><path d="M440 132 H60" stroke="#fff" stroke-width="5" marker-end="url(#ar)"/>
      <defs><marker id="ar" markerWidth="8" markerHeight="8" refX="4" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8z" fill="#fff"/></marker></defs>
      <line x1="${x0}" x2="${x0}" y1="62" y2="158" stroke="#0B346E" stroke-width="5"/><text x="${x0}" y="52" text-anchor="middle" font-size="15" font-weight="800" fill="#0B346E">Départ</text>
      <line x1="${x1}" x2="${x1}" y1="62" y2="158" stroke="#0B346E" stroke-width="5"/><text x="${x1 + 10}" y="52" text-anchor="end" font-size="15" font-weight="800" fill="#0B346E">Demi-tour · ${L} m</text>
      ${plots.filter(p => p.d <= L + 0.05).map(p => `<g><path d="M${px(p.d) - 9} 178 L${px(p.d)} 160 L${px(p.d) + 9} 178z" fill="#F7941D" stroke="#0B346E" stroke-width="2"/><text x="${px(p.d)}" y="198" text-anchor="middle" font-size="13" font-weight="800" fill="#0B346E">${fmtN(p.d, 0)}</text></g>`).join('')}
      <text x="260" y="20" text-anchor="middle" font-size="15" font-weight="800" fill="#0B346E">Couloir en aller-retour · 1 tour = ${2 * L} m</text></svg>`;
  }
  const cx = 260, cy = 110, rx = 210, ry = 85, lap = L, pt = d => { const a = Math.PI / 2 - 2 * Math.PI * d / lap; return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)]; };
  return `<svg viewBox="0 0 ${W} ${H}" class="df-svg"><ellipse cx="${cx}" cy="${cy}" rx="${rx + 18}" ry="${ry + 18}" fill="#D9774F"/><ellipse cx="${cx}" cy="${cy}" rx="${rx - 18}" ry="${ry - 18}" fill="#7CC37A"/>
    <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="8 6"/>
    <line x1="${cx}" x2="${cx}" y1="${cy + ry - 22}" y2="${cy + ry + 22}" stroke="#0B346E" stroke-width="5"/>
    <text x="${cx}" y="${cy + 12}" text-anchor="middle" font-size="18" font-weight="900" fill="#0B346E">Piste de ${lap} m</text><text x="${cx}" y="${cy + 34}" text-anchor="middle" font-size="13" font-weight="700" fill="#0B346E">sens de course ↺</text>
    ${plots.map((p, k) => { const [x, y] = pt(p.d); return `<g><circle cx="${x}" cy="${y}" r="13" fill="#F7941D" stroke="#0B346E" stroke-width="2.5"/><text x="${x}" y="${y + 5}" text-anchor="middle" font-size="13" font-weight="900" fill="#0B346E">${k}</text></g>`; }).join('')}</svg>`;
}
function dfPlotsGuide(){
  const P = dfPiste(), s = dfPlotStep(), plots = P.mode === 'couloir' ? Array.from({ length: Math.round(P.L / s) + 1 }, (_, c) => ({ d: c * s })) : dfPlots();
  const nums = c => DF_PN.filter(k => dfPlotPos(k).cone === c);
  modal(`<h2>📍 Placement des plots · demi-Cooper</h2>${dfPisteSVG(P.mode, P.L, { plots })}
    <div class="df-steps"><p><b>Pour les observateurs :</b></p><ol>
      <li>Plot de départ sur la ligne${P.mode === 'couloir' ? ' (début du couloir) ; un plot au demi-tour à ' + P.L + ' m' : ''}.</li>
      <li>Puis un plot tous les <b>${fmtN(s, 0)} m</b> dans le sens de la course (au décamètre, ou ≈ ${Math.round(s / 0.8)} grands pas de 80 cm)${P.mode === 'couloir' ? ', à l\'aller : au retour on repasse devant les mêmes plots' : ''}.</li>
      <li>Les plots sont <b>numérotés en continu</b> : plot n = n × ${fmtN(s, 0)} m depuis le départ, donc VMA = <b>${fmtN(s / 100, 2)} × n</b> km/h${s === 50 ? ' (plot 24 → 12 km/h)' : ''}. Chaque plot posé porte plusieurs numéros (un par tour) : écrivez-les dessus.</li>
      <li>Au coup de sifflet des 6 min, chaque coureur s'arrête sur place et annonce le numéro du dernier plot dépassé (en comptant ses tours).</li></ol></div>
    <div class="scroll-x"><table class="tbl df-conv"><thead><tr><th>Plot posé</th><th>Numéros à écrire dessus</th><th>VMA</th></tr></thead><tbody>
      ${plots.map((p, c) => `<tr><td><b>${fmtN(p.d, 0)} m</b>${P.mode === 'couloir' ? (c === 0 ? ' · départ' : Math.abs(p.d - P.L) < 0.1 ? ' · demi-tour' : '') : ''}</td><td><b>${nums(c).join(' · ')}</b></td><td><small>${nums(c).map(k => fmtN(k * s / 100, 1)).join(' · ')}</small></td></tr>`).join('')}</tbody></table></div>
    <div class="btn-row spread no-print" style="margin-top:12px"><button class="btn" data-print>🖨 Imprimer</button><button class="btn primary" data-close>Fermer</button></div>`, { wide: true });
  dfModalBind();
}
function dfModalBind(){ const m = $('#modal-root .modal'); if (!m) return; const c = m.querySelector('[data-close]'); if (c) c.onclick = closeModal;
  const p = m.querySelector('[data-print]'); if (p) p.onclick = () => { document.body.classList.add('print-modal'); window.print(); setTimeout(() => document.body.classList.remove('print-modal'), 500); }; }

/* =====================================================================
   COURSE D'ÉQUIPE
   ===================================================================== */
function dfEquipeView(n, i, e){
  const key = `q${n}-${i}`, T = dfTimer(key), tab = dfMyTab(e), teams = dfTeams(n, i, e), nbT = e.nbEq;
  const myTeams = Array.from({ length: nbT }, (_, t) => t).filter(t => t % (e.tabs || 1) === tab);
  const mates = t => sortedStudents().filter(s => teams[s.id] === t && dfPresent(n, s.id));
  const tot = t => mates(t).reduce((a, s) => a + ((dfX(n, s.id, i) || {}).laps || []).length, 0);
  let h = `${dfTabChips(e)}${dfTimerHTML(key, [{ n:'Course d\'équipe', s: e.dur * 60 }])}
    <div class="df-score">${Array.from({ length: nbT }, (_, t) => `<div class="df-sc" style="--tc:${dfTeamCol(t).c}"><b>${esc(dfTeamCol(t).n)}</b><span>${tot(t)} tours</span><small>${dfKm(tot(t) * dfLap())}</small></div>`).join('')}</div>
    <p class="muted">Touchez la tuile quand le coureur passe et dit son prénom : +1 tour. Passage trop rapide (> 26 km/h) ignoré ; <b>＋</b> force l'ajout, <b>−</b> retire le dernier tour.${e.pauses ? ' ⏸ : entrée / sortie de pause.' : ''}</p>`;
  h += myTeams.map(t => `<div class="card df-team" style="--tc:${dfTeamCol(t).c}"><h3>${esc(dfTeamName(e, t))} · ${tot(t)} tours</h3><div class="tiles">${mates(t).map(s => {
    const x = dfX(n, s.id, i) || {}, L = (x.laps || []).length, pz = (x.pz || []).length && x.pz[x.pz.length - 1][1] == null;
    return dfTile(s.id, `<span class="df-big">${L}</span><span class="meta">${pz ? '⏸ en pause' : dfKm(L * dfLap())}</span>
      <button class="df-minus" data-action="dfLapUndo" data-sid="${s.id}" data-i="${i}">−</button><button class="df-plus" data-action="dfLapForce" data-sid="${s.id}" data-i="${i}">＋</button>
      ${e.pauses ? `<button class="df-pz ${pz ? 'on' : ''}" data-action="dfPause" data-sid="${s.id}" data-i="${i}">⏸</button>` : ''}${dfAbBtn(n, i, s.id)}`,
      { cls: `${pz ? 'paused' : ''} ${x.ab ? 'abd' : ''}`, attrs: `data-action="dfLapAdd" data-sid="${s.id}" data-i="${i}"`, style: `border-color:${dfTeamCol(t).c}` }); }).join('') || '<p class="muted">Aucun élève.</p>'}</div></div>`).join('');
  return h;
}
DF_VIEWS.equipe = { view: dfEquipeView };
function dfLapsOf(x){ const L = (x && x.laps || []).filter(v => v != null); const d = []; for (let k = 0; k < L.length; k++) d.push(L[k] - (k ? L[k - 1] : 0)); return d; }
function dfRegul(x){ const d = dfLapsOf(x).slice(1).filter(v => v > 0); if (d.length < 2) return null; const m = avg(d), sd = Math.sqrt(avg(d.map(v => (v - m) ** 2))); return Math.max(0, Math.round(100 - sd / m * 100)); }
DF_LINE.equipe = (n, sid, i) => { const x = dfX(n, sid, i); if (!x) return ''; const r = dfRegul(x);
  return `<div class="muted">${(x.laps || []).length} tours · ${dfKm((x.laps || []).length * dfLap())}${r != null ? ` · régularité ${r} %` : ''}${(x.pz || []).length ? ` · ${x.pz.length} pause(s)` : ''}</div>`; };

/* =====================================================================
   SÉRIE CHRONOMÉTRÉE (pelotons et évaluation) : départ commun, arrivée par tuile
   ===================================================================== */
const DFC = {};
const dfChr = key => DFC[key] = DFC[key] || { run:false, t0:0 };
const dfChrNow = c => c.run ? performance.now() / 1000 - c.t0 : 0;
setInterval(() => { Object.entries(DFC).forEach(([k, c]) => { if (!c.run) return; const el = document.querySelector(`[data-dfc="${k}"]`); if (el) el.textContent = dfTc(dfChrNow(c)); }); }, 100);
function dfChrHTML(key, extra = ''){ const c = dfChr(key), el = dfChrNow(c);
  return `<div class="df-chr2 ${c.run ? 'run' : el ? 'done' : ''}"><div class="df-chrl"><i class="df-chrdot"></i><span>${c.run ? 'En course' : el ? 'Arrêté' : 'Prêt'}</span></div>
    <b class="df-chrt" data-dfc="${key}">${dfTc(el)}</b><div class="df-chrx">${extra}</div>
    ${c.run ? `<button class="df-chrbtn stop" data-action="dfChr" data-key="${key}" data-a="stop">■ Stop</button>` : `<button class="df-chrbtn go" data-action="dfChr" data-key="${key}" data-a="go">▶ Départ</button>`}</div>`; }

/* =====================================================================
   COURSE EN PELOTONS · format « course poursuite » (2.9)
   Séries mélangées (VMA différentes). Départs décalés comme All finishers : chacun part de façon à arriver
   en même temps que les autres s'il court à e.pct % de sa VMA (les moins rapides partent les premiers).
   Note d'une course /10 = vitesse /5 (130 % de VMA et plus = 5, −0,5 par tranche de 5 %) + points du contrat réussi
   (plafond 10, le surplus passe à la course suivante). Note du cycle /10 = somme des notes ÷ nombre de courses à réaliser.
   Un contrat ne peut être pris qu'une seule fois sur le cycle.
   ===================================================================== */
const DF_CTR_DEF = [
  { id:'bilan', l:'⚖️ Bilan positif : je double plus de coureurs que je ne me fais doubler', p:5, v:'auto', on:true },
  { id:'chasse', l:'🎯 Le chasseur : +1 point par coureur doublé', p:'n', max:6, v:'auto', on:true },
  { id:'remont', l:'🔥 La remontada : je double 3 coureurs dans le dernier tour', p:6, v:'obs', on:true },
  { id:'podium', l:'🥇 Podium : je finis dans les 3 premiers de ma série', p:5, v:'auto', on:true },
  { id:'vict', l:'🏆 Je gagne ma série : je franchis la ligne en premier', p:7, v:'auto', on:true },
  { id:'pile', l:'⏱️ Pile-poil : je fais mon temps visé à ± 2 s (± 4 s : 2 pts)', p:5, v:'auto', on:true },
  { id:'prog', l:'📈 Je progresse : je vais plus vite qu\'à ma course précédente', p:4, v:'auto', on:true },
  { id:'finish', l:'🚀 Finish fort : mon 2e tour est plus rapide que le 1er', p:4, v:'obs', on:true },
  { id:'loco', l:'🐇 La locomotive : j\'emmène un camarade jusqu\'à son temps visé', p:3, v:'obs', on:true },
];
/* contrats d'avant la 2.9 : gardés pour relire les courses déjà saisies */
const DF_JOK_OLD = [
  { id:'nd', l:'Je ne me ferai doubler par personne', p:7 }, { id:'d3', l:'Je vais doubler 3 personnes', p:5 },
  { id:'lv1', l:'Je tiens le 1er tour sans être rattrapé par le lièvre', p:3 }, { id:'lievre', l:'Je suis le lièvre : 1 point par coureur doublé', p:'n' },
  { id:'top3', l:'Je termine dans les 3 premiers', p:5 }, { id:'neg', l:'Mon 2e tour est plus rapide que le 1er', p:4 },
  { id:'mieux', l:'Je bats mon temps de la course précédente', p:4 }, { id:'lache', l:'Je reste au contact du groupe de tête jusqu\'à la cloche', p:3 },
];
const dfJokAll = () => (S.params && S.params.ctr) || DF_CTR_DEF;
const dfJoks = () => dfJokAll().filter(j => j.on !== false);
const dfJok = id => !id ? null : dfJokAll().find(j => j.id === id) || DF_CTR_DEF.find(j => j.id === id) || DF_JOK_OLD.find(j => j.id === id) || null;
const dfJokPts = J => J.p === 'n' ? `1 pt par coureur doublé${J.max ? ' (max ' + J.max + ')' : ''}` : J.p + ' pts';
const dfJokShort = J => J.l.split(' : ')[0];
const dfJokHow = J => J.v === 'auto' ? '🤖 validé par l\'appli' : '👀 validé par l\'observateur';
const DF_PEL_TOP = 130;
const dfPelPerf = pct => pct == null ? null : pct >= DF_PEL_TOP ? 5 : Math.max(0, 5 - 0.5 * Math.ceil((DF_PEL_TOP - pct) / 5 - 1e-9));
const dfPelC = (n, sid, i, k) => { const x = dfX(n, sid, i); return (x && x.c && x.c[k]) || null; };
/* toutes les courses en pelotons du cycle, dans l'ordre */
function dfPelList(){ const out = []; dfAllEx().filter(x => x.e.t === 'pelotons').forEach(x => { for (let k = 0; k < (x.e.nb || 1); k++) out.push({ l: x.l, i: x.i, e: x.e, k, key: `${x.l}-${x.i}-${k}` }); }); return out; }
const dfPelX = () => Math.max(1, (S.params && S.params.pelX) || dfPelList().length || 1);
const dfPelPct = (l, sid, i, e, k) => { const c = dfPelC(l, sid, i, k), ref = dfVmaRef(l, sid, i); return c && c.t && ref ? dfPctOf(e.d, c.t, ref.v) : null; };
/* course précédente (courue) de l'élève : la dernière avant celle-ci sur le cycle */
function dfPelPrev(n, sid, i, k){ const L = dfPelList(), p = L.findIndex(q => q.l === n && q.i === i && q.k === k);
  for (let z = p - 1; z >= 0; z--) { const q = L[z], pct = dfPelPct(q.l, sid, q.i, q.e, q.k); if (pct != null) return { ...q, pct }; } return null; }
/* contrats déjà pris par l'élève ailleurs sur le cycle : id → « L2 · C1 » */
function dfCtrUsed(sid, n, i, k){ const U = {}; dfPelList().forEach(q => { if (q.l === n && q.i === i && q.k === k) return; const c = dfPelC(q.l, sid, q.i, q.k); if (c && c.j) U[c.j] = `leçon ${q.l} · course ${q.k + 1}`; }); return U; }
/* départs de la série : décalés pour une arrivée commune à e.pct % de VMA */
const dfPelSerie = (n, i, e, ser) => { const T = dfTeams(n, i, e); return sortedStudents().filter(s => T[s.id] === ser && dfPresent(n, s.id)); };
function dfPelGroup(n, i, e, k, ser){ const P = dfAfPlan(n, i, e, dfPelSerie(n, i, e, ser));
  return P.R.map(r => { const c = dfPelC(n, r.sid, i, k) || {}, off = c.af ?? r.off; return { sid: r.sid, off, t: c.t, at: c.t ? off + c.t : null }; }).filter(g => g.at != null); }
/* validation automatique des contrats */
function dfCtrAuto(n, sid, i, e, k, J){
  const c = dfPelC(n, sid, i, k); if (!c || !c.t) return null;
  if (J.id === 'pile') { const tv = c.tv || (dfAfPlan(n, i, e, [{ id: sid }]).R[0] || {}).tv; if (!tv) return null; const d = Math.abs(c.t - tv), why = `${dfSgn(c.t - tv)} s / temps visé`;
    return d <= 2 ? { ok: true, pts: J.p, why } : d <= 4 ? { ok: true, pts: Math.min(2, J.p), why, part: true } : { ok: false, pts: 0, why }; }
  if (J.id === 'prog') { const pv = dfPelPrev(n, sid, i, k), cur = dfPelPct(n, sid, i, e, k); if (!pv || cur == null) return null;
    return { ok: cur > pv.pct, pts: cur > pv.pct ? J.p : 0, why: `${fmtN(pv.pct, 0)} % → ${fmtN(cur, 0)} % VMA` }; }
  if (['podium', 'bilan', 'vict', 'chasse'].includes(J.id)) { const G = dfPelGroup(n, i, e, k, dfTeamOf(n, i, e, sid)), me = G.find(g => g.sid === sid); if (!me) return null;
    if (J.id === 'podium' || J.id === 'vict') { const r = 1 + G.filter(g => g.at < me.at - 0.005).length, lim = J.id === 'vict' ? 1 : 3; return { ok: r <= lim, pts: r <= lim ? J.p : 0, why: `${r}${r === 1 ? 'er' : 'e'} de la série` }; }
    /* un coureur « doublé » = parti avant moi et arrivé après moi : s'il me redouble ensuite, il arrive avant moi et ne compte pas */
    const dbl = G.filter(g => g.off < me.off - 0.01 && g.at > me.at + 0.005).length, sub = G.filter(g => g.off > me.off + 0.01 && g.at < me.at - 0.005).length;
    if (J.id === 'chasse') { const p = Math.min(dbl, J.max || 99); return { ok: dbl > 0, pts: p, why: `${dbl} doublé${dbl > 1 ? 's' : ''}` }; }
    return { ok: dbl > sub, pts: dbl > sub ? J.p : 0, why: `doublés ${dbl} · doublé par ${sub}` }; }
  return null;
}
/* résultat du contrat : correction de l'enseignant (c.ok) > validation automatique > à valider */
function dfCtrRes(n, sid, i, e, k){
  const c = dfPelC(n, sid, i, k), J = c && dfJok(c.j); if (!J) return null;
  const A = J.v === 'auto' ? dfCtrAuto(n, sid, i, e, k, J) : null, full = J.p === 'n' ? (c.nd != null ? +c.nd : A ? A.pts : 0) : +J.p;
  if (c.ok === true) return { J, ok: true, pts: full, man: true, A };
  if (c.ok === false) return { J, ok: false, pts: 0, man: true, A };
  if (A && J.p === 'n' && c.nd != null) return { J, ...A, ok: +c.nd > 0, pts: Math.min(+c.nd, J.max || 99), man: true };   // nombre corrigé à la main
  if (A) return { J, ...A, auto: true };
  return { J, ok: null, pts: 0 };
}
function dfPelCourse(n, sid, i, e, k){
  const c = dfPelC(n, sid, i, k); if (!c || !c.t) return null; const pct = dfPelPct(n, sid, i, e, k), perf = dfPelPerf(pct), R = dfCtrRes(n, sid, i, e, k), jp = R ? R.pts : 0;
  return { pct, perf, jp, R, tot: perf == null ? null : perf + jp };
}
/* note du cycle /10 : chaque course plafonnée à 10 (surplus reporté), somme ÷ nombre de courses à réaliser */
function dfPelCyc(sid){
  let carry = 0, sum = 0, done = 0; const N = {};
  dfPelList().forEach(q => { const c = dfPelCourse(q.l, sid, q.i, q.e, q.k); if (!c || c.tot == null) return; const s = c.tot + carry; N[q.key] = Math.min(10, s); carry = Math.max(0, s - 10); sum += N[q.key]; done++; });
  const X = dfPelX(); return { N, carry, sum, done, X, note: done ? r10(Math.min(10, sum / X), 2) : null };
}
function dfPelNote(n, sid, i, e){ const C = dfPelCyc(sid); return { courses: Array.from({ length: e.nb || 1 }, (_, k) => C.N[`${n}-${i}-${k}`] ?? null), carry: C.carry, note: C.note, done: C.done, X: C.X }; }
function dfPelTargets(vma, d){ return [[130, '5/5'], [120, '4/5'], [110, '3/5'], [100, '2/5']].map(([p, l]) => `${l} ${dfT(dfTime(d, vma, p))}`).join(' · '); }
function dfCtrBtn(n, i, e, k, sid, cc){
  const R = dfCtrRes(n, sid, i, e, k), J = R && R.J, a = `data-sid="${sid}" data-i="${i}" data-k="${k}"`;
  if (!J) return `<button class="btn small df-jok" data-action="dfJokPick" ${a}>🤝 Choisir un contrat</button>`;
  if (!cc.t) return `<button class="btn small df-jok" data-action="dfJokPick" ${a} title="${esc(J.l)}">${esc(dfJokShort(J))} · ${dfJokPts(J)}</button>`;
  const st = R.ok === true ? (R.part ? `🟡 ${R.pts} pts` : '✅') : R.ok === false ? '❌' : (J.v === 'auto' ? '⏳' : '🤝 À valider');
  return `<button class="btn small df-jok ${R.ok === true ? 'green' : R.ok === false ? 'red' : 'df-jwait'}" data-action="dfJokCyc" ${a} title="${esc(J.l)}${R.why ? ' · ' + esc(R.why) : ''} · ${J.v === 'auto' ? 'validé par l\'appli ; touchez pour corriger : atteint → pas atteint → automatique' : 'touchez pour changer : à valider → atteint → pas atteint'}">${st} ${esc(dfJokShort(J))}${R.auto ? ' 🤖' : R.man && J.v === 'auto' ? ' ✋' : ''}</button><button class="btn small df-jedit" data-action="dfJokPick" ${a} title="Changer de contrat">✎</button>`;
}
function dfPelotonsView(n, i, e){
  const ns = e.ns || 1, ser = UI.dfSer != null && UI.dfSer < ns ? UI.dfSer : 0, k = UI.dfK != null && UI.dfK < e.nb ? UI.dfK : 0, key = `p${n}-${i}-${ser}-${k}`, c = dfChr(key);
  const list = dfPelSerie(n, i, e, ser), P = dfAfPlan(n, i, e, list), el = dfChrNow(c), pct = e.pct || 110;
  c.af = P.R.filter(r => !((dfX(n, r.sid, i) || {}).ab)).map(r => ({ sid: r.sid, off: r.off, nm: nameOf(r.sid) }));
  const G = dfPelGroup(n, i, e, k, ser).sort((a, b) => a.at - b.at), noV = P.R.filter(r => r.tv == null);
  return `<div class="filters"><b>Série :</b>${Array.from({ length: ns }, (_, s) => `<button class="chip ${s === ser ? 'on' : ''}" data-action="dfSer" data-s="${s}"><span class="dot" style="background:${dfTeamCol(s).c}"></span>${esc(dfTeamCol(s).n)}</button>`).join('')}</div>
    <div class="filters"><b>Course :</b>${Array.from({ length: e.nb }, (_, q) => `<button class="chip ${q === k ? 'on' : ''}" data-action="dfK" data-k="${q}">${q + 1}</button>`).join('')}</div>
    <details class="card df-af df-afi"><summary><b>🐇 Course poursuite · ${fmtN(e.d, 0)} m · départs à ${pct} % de VMA</b> <span class="muted">(explications)</span></summary>
      <p class="muted" style="margin:6px 0 0">Les moins rapides partent les premiers : si chacun court à ${pct} % de sa VMA, tout le monde arrive ensemble. Pour gagner des places, il faut courir plus vite que prévu. Choisissez les contrats avant le départ ; la tablette annonce « Léa et Tom, dans 10 secondes » puis siffle chaque départ.</p>
      ${noV.length ? `<p class="warn-card card" style="margin:8px 0 0">⚠️ Sans VMA (départ au top, sans temps visé) : ${noV.map(r => esc(nameOf(r.sid))).join(', ')}</p>` : ''}</details>
    ${dfChrHTML(key, `<button class="df-chrs" data-action="dfAfSay" data-key="${key}" title="Annoncer l'ordre des départs">📣</button>${dfVoiceBtn()}`)}<div class="df-afnext" data-afnext="${key}">${dfAfNextTxt(c, el)}</div>
    ${P.R.length ? dfArrGrid(n, i, k, key, 'dfAfFin', P.R.map(r => { const s = r.sid, x = dfX(n, s, i) || {}, cc = (x.c || [])[k] || {}, ref = dfVmaRef(n, s, i), sc = dfPelCourse(n, s, i, e, k);
      return { sid: s, off: r.off, tv: r.tv,
        meta: cc.t ? (sc ? `${sc.pct == null ? '—' : fmtN(sc.pct, 0)} % VMA → ${sc.perf == null ? '—' : fmtN(sc.perf, 1)} + contrat ${fmtN(sc.jp, 0)} = <b>${sc.tot == null ? '—' : fmtN(sc.tot, 1)}</b>` : '')
          : `${r.tv ? `<b>${r.off ? '+' + dfT(r.off) : 'au top'}</b> · visé ${dfT(r.tv)}` : 'pas de VMA · au top'} · <span data-afw="${key}" data-off="${r.off}">${dfAfWait(c, el, r.off)}</span>`,
        extra: `<div class="btn-row df-jrow">${dfCtrBtn(n, i, e, k, s, cc)}</div>${sc && sc.R && sc.R.J.p === 'n' ? `<div class="df-nd"><span>Doublés :</span><button class="cbtn" data-action="dfNd" data-sid="${s}" data-i="${i}" data-k="${k}" data-d="-1">−</button><b>${cc.nd != null ? cc.nd : sc.R.pts}</b><button class="cbtn" data-action="dfNd" data-sid="${s}" data-i="${i}" data-k="${k}" data-d="1">+</button></div>` : ''}` }; })) : '<p class="muted">Aucun coureur dans cette série.</p>'}
    ${G.length ? `<details class="card df-afi"><summary><b>🏁 Ordre d'arrivée</b> <span class="muted">(${G.length})</span></summary><ol class="df-afarr">${G.map(g => { const r = P.R.find(q => q.sid === g.sid) || {}; return `<li>${band(g.sid)}<b>${esc(nameOf(g.sid))}</b> · ${dfMSs(g.t)}${r.tv ? ` · <b style="color:${dfAfCol(dfAfEcart(g.t, r.tv))}">${dfSgn(g.t - r.tv)} s</b>` : ''}</li>`; }).join('')}</ol></details>` : ''}`;
}
DF_VIEWS.pelotons = { view: dfPelotonsView };
DF_LINE.pelotons = (n, sid, i, e) => { const N = dfPelNote(n, sid, i, e); if (N.note == null) return '';
  return `<div class="muted">Courses : ${N.courses.map(v => v == null ? '—' : fmtN(v, 1)).join(' · ')} · note du cycle <b>${fmtN(N.note, 1)}/10</b> (${N.done}/${N.X})</div>`; };
function dfJokPick(d){
  const n = curLesson(), i = +d.i, k = +d.k, e = dfEx(n, i), cur = (dfPelC(n, d.sid, i, k) || {}).j, U = dfCtrUsed(d.sid, n, i, k), pv = dfPelPrev(n, d.sid, i, k);
  const why = j => U[j.id] ? `déjà pris (${U[j.id]})` : j.id === 'prog' && !pv ? 'pas encore de course précédente' : '';
  const m = modal(`<h2>🤝 Contrat de ${esc(nameOf(d.sid))} · course ${k + 1}</h2><p class="muted">Un contrat ne peut être pris qu'une fois sur le cycle.</p><div class="res-list">${dfJoks().map(j => { const w = why(j);
      return `<button class="btn ${j.id === cur ? 'primary' : ''}" data-j="${j.id}" ${w ? 'disabled' : ''}>${esc(j.l)} · ${dfJokPts(j)}<br><small>${w ? '🔒 ' + esc(w) : dfJokHow(j)}</small></button>`; }).join('')}
    <button class="btn ghost" data-j="">Pas de contrat</button></div><div class="btn-row spread" style="margin-top:10px"><span></span><button class="btn ghost" data-x>Annuler</button></div>`);
  m.querySelector('[data-x]').onclick = closeModal;
  m.querySelectorAll('[data-j]:not([disabled])').forEach(b => b.onclick = () => { dfSetX(n, d.sid, i, o => { o.c = o.c || []; o.c[k] = { ...(o.c[k] || {}), j: b.dataset.j || null, ok: null }; }); closeModal(); rerender(); });
}

/* =====================================================================
   FRACTIONNÉS (court et long)
   ===================================================================== */
const DF_CELL = { 2:{ s:'✓', c:'#1E8E3E' }, 1:{ s:'≈', c:'#F59E0B' }, 0:{ s:'✗', c:'#D0161B' } };
function dfFracPhases(e){
  const R = dfReps(e), P = [];
  for (let s = 0; s < (e.series || 1); s++) R.forEach((v, k) => { P.push({ n: `S${s + 1} · effort ${k + 1}`, s: v });
    const last = k === R.length - 1; if (!last && e.rec.unite === 'temps') P.push({ n: `Récup (${e.rec.type})`, s: e.rec.val });
    if (last && s < e.series - 1 && e.recS) P.push({ n:'Récup entre séries', s: e.recS }); });
  return P;
}
/* passages : série × groupe (Série 1 · Rouge, Série 1 · Bleu, Série 2 · Rouge…) */
function dfFracPassages(n, i, e){
  const T = dfNbG(e) > 1 ? dfTeams(n, i, e) : null;
  const G = T ? Array.from({ length: dfNbG(e) }, (_, g) => g).filter(g => sortedStudents().some(s => T[s.id] === g && dfPresent(n, s.id))) : [null], P = [];
  for (let s = 0; s < (e.series || 1); s++) G.forEach(g => P.push({ s, g, T }));
  return P;
}
const dfPassName = (e, p) => `Série ${p.s + 1}${p.g != null ? ' · ' + dfTeamCol(p.g).n : ''}`;
const dfPassList = (n, p, e) => sortedStudents().filter(s => dfPresent(n, s.id) && (!e || dfConc(e, s.id)) && (p.g == null || (p.T && p.T[s.id] === p.g)));
function dfPassDone(n, i, e, p){ const L = dfPassList(n, p, e).filter(s => !(dfX(n, s.id, i) || {}).ab), K = dfReps(e).length;
  return L.length > 0 && L.every(s => ((((dfX(n, s.id, i) || {}).r || [])[p.s]) || []).filter(v => v != null).length >= K); }
/* clé des piliers selon le réglage : fin d'exercice, fin de chaque série, chaque répétition */
const dfPilKeyOf = (e, s, k) => e.pil === 'rep' ? `s${s}r${k ?? 0}` : e.pil === 'serie' ? `s${s}` : 'fin';
function dfFracPhasesS(e, s){
  const R = dfReps(e), P = [];
  R.forEach((v, k) => { P.push({ n: `S${s + 1} · effort ${k + 1}`, s: v }); if (k < R.length - 1 && e.rec.unite === 'temps') P.push({ n: `Récup (${e.rec.type})`, s: e.rec.val }); });
  return P;
}
function dfFracView(n, i, e){
  const R = dfReps(e), PS = dfFracPassages(n, i, e), all = UI.dfFp === 'all' && UI.dfFpK === `${n}-${i}`;
  let pi = UI.dfFpK === `${n}-${i}` && typeof UI.dfFp === 'number' && UI.dfFp < PS.length ? UI.dfFp : -1;
  if (!all && pi < 0) { pi = PS.findIndex(p => !dfPassDone(n, i, e, p)); if (pi < 0) pi = 0; }
  const P = all ? null : PS[pi], cols = [];
  for (let s = 0; s < (e.series || 1); s++) if (all || s === P.s) R.forEach((v, k) => cols.push({ s, k }));
  const list = all ? dfExList(n, i, e) : dfPassList(n, P, e);
  const key = all ? `f${n}-${i}` : `f${n}-${i}-s${P.s}-g${P.g ?? 'x'}`, ph = all ? dfFracPhases(e) : dfFracPhasesS(e, P.s), CM = DF_CELL;
  const pc = p => p.g != null ? dfTeamCol(p.g).c : '#0B346E', nx = !all && PS[pi + 1];
  const pilTxt = !dfObsOn(n, e) ? '' : e.pil === 'rep' ? 'Piliers : à chaque répétition.' : e.pil === 'serie' ? 'Piliers : à la fin de chaque série (👀).' : 'Piliers : une fois, en fin d\'exercice.';
  let h = `<div class="filters df-pass"><b>Passage :</b>${PS.map((p, q) => `<button class="chip ${!all && q === pi ? 'on' : ''}" style="--pc:${pc(p)}" data-action="dfFp" data-k="${n}-${i}" data-p="${q}"><span class="dot" style="background:${pc(p)}"></span>${esc(dfPassName(e, p))}${dfPassDone(n, i, e, p) ? ' ✓' : ''}</button>`).join('')}
      <button class="chip ${all ? 'on' : ''}" data-action="dfFp" data-k="${n}-${i}" data-p="all">▦ Tout voir</button></div>
    ${all ? dfGrpChips(n, i, e) : ''}
    ${e.mode === 'temps' ? dfTimerHTML(key, ph, { color: all ? null : (P.g != null ? dfTeamCol(P.g).c : null) }) : e.rec.unite === 'temps' ? dfTimerHTML(key, [{ n:'Récupération', s: e.rec.val }]) : ''}
    <p class="muted">${all ? '' : `<b>${esc(dfPassName(e, P))}</b> : ${list.length} coureur(s). `}Cible de chaque coureur d'après sa VMA (😓 = petite forme, −10 % de VMA). Touchez une case après chaque répétition : ✓ cible atteinte · ≈ presque · ✗ non atteinte. ${pilTxt}</p>
    <div class="card scroll-x"><table class="tbl df-mat"><thead><tr><th>Coureur</th>${cols.map(c => `<th>${e.series > 1 ? 'S' + (c.s + 1) + '·' : ''}${c.k + 1}<br><small>${e.mode === 'dist' ? fmtN(R[c.k], 0) + ' m' : dfT(R[c.k])}</small></th>`).join('')}${dfObsOn(n, e) ? '<th>👀</th>' : ''}<th>🚩</th></tr></thead><tbody>
    ${list.map(st => { const sid = st.id, x = dfX(n, sid, i) || {}, ref = dfVmaRef(n, sid, i), fo = dfForme(n, sid), pk = all ? null : dfPilKeyOf(e, P.s), np = all || e.pil === 'fin' || e.pil === 'rep' ? Object.keys(x.pil || {}).length : (dfPilMean((x.pil || {})[pk]) != null ? '✓' : 0);
      return `<tr class="${x.ab ? 'abd' : ''}"><td class="nm">${band(sid)}<div><b>${esc(nameOf(sid))}</b><br><small>${ref ? fmtN(ref.v, 1) + ' km/h · ' + (e.pct - (fo ? 10 : 0)) + ' %' : 'pas de VMA'}</small>
        <button class="df-fo ${fo ? 'on' : ''}" data-action="dfForme" data-sid="${sid}" title="Petite forme : −10 %">😓</button></div></td>
        ${cols.map(c => { const v = ((x.r || [])[c.s] || [])[c.k], tg = ref ? dfRepTarget(e, c.k, ref.v, fo) : null;
          return `<td><button class="df-cell" data-action="dfCell" data-sid="${sid}" data-i="${i}" data-s="${c.s}" data-k="${c.k}" style="${v != null ? `background:${CM[v].c};color:#fff` : ''}">${v != null ? CM[v].s : ''}<small>${tg ? (e.mode === 'dist' ? dfT(tg.t) : tg.d == null ? '' : fmtN(Math.round(tg.d / 5) * 5, 0) + ' m') : ''}</small></button></td>`; }).join('')}
        ${dfObsOn(n, e) ? `<td><button class="btn small ${np ? 'green' : ''}" data-action="dfPilOpen" data-sid="${sid}" data-i="${i}" ${pk ? `data-pk="${pk}"` : ''}>👀${np ? ' ' + np : ''}</button></td>` : ''}<td>${dfAbBtn(n, i, sid)}</td></tr>`; }).join('')}
    </tbody></table></div>
    ${nx ? `<div class="btn-row spread"><span class="muted">${dfPassDone(n, i, e, P) ? '✓ Passage complet.' : ''}${e.pil === 'serie' && dfObsOn(n, e) ? ' N\'oubliez pas les piliers (👀) de fin de série.' : ''}</span><button class="btn primary" data-action="dfFp" data-k="${n}-${i}" data-p="${pi + 1}">Passage suivant : ${esc(dfPassName(e, nx))} ▶</button></div>` : ''}`;
  return h;
}
DF_VIEWS.fc = DF_VIEWS.fl = { view: dfFracView };
DF_LINE.fc = DF_LINE.fl = (n, sid, i, e) => { const x = dfX(n, sid, i); if (!x) return ''; const a = dfFracCells(x);
  return `<div class="muted">${a.length}/${dfRepCount(e)} répétitions · cibles ${a.length ? Math.round(avg(a.map(v => v / 2)) * 100) + ' %' : '—'}${Object.keys(x.pil || {}).length ? ' · piliers observés' : ''}</div>`; };

/* Piliers d'un coureur (observateur), pour un exercice */
function dfPilModal(n, sid, i){
  const e = dfEx(n, i), x = dfX(n, sid, i) || {}, keys = e.t === 'eval' ? [...Array.from({ length: e.nb || 1 }, (_, q) => 'c' + q), ...((x.pil || {}).fin ? ['fin'] : [])] : e.pil === 'rep' ? (() => { const a = []; for (let s = 0; s < (e.series || 1); s++) dfReps(e).forEach((_, k) => a.push(`s${s}r${k}`)); return a; })() : e.pil === 'serie' ? Array.from({ length: e.series || 1 }, (_, s) => `s${s}`) : ['fin'];
  const key = UI.dfPk && keys.includes(UI.dfPk) ? UI.dfPk : keys[0], o = (x.pil || {})[key] || {};
  const mates = sortedStudents().filter(s => s.id !== sid && dfPresent(n, s.id));
  const m = modal(`<h2>👀 Piliers de ${esc(nameOf(sid))}</h2>
    ${keys.length > 1 ? `<div class="lchips"><b>Passage</b>${keys.map(k => `<button class="chip ${k === key ? 'on' : ''}" data-pk="${k}">${k.replace(/^s(\d+)$/, (z, a) => 'Fin de la série ' + (+a + 1)).replace(/s(\d+)r(\d+)/, (z, a, b) => (e.series > 1 ? 'S' + (+a + 1) + '·' : '') + (+b + 1)).replace(/^c(\d+)$/, (z, a) => 'Course ' + (+a + 1)).replace(/^fin$/, 'Ensemble')}</button>`).join('')}</div>` : ''}
    <div class="lchips"><b>Observateur</b>${mates.map(s => `<button class="chip ${o.by === s.id ? 'on' : ''}" data-by="${s.id}">${esc(nameOf(s.id))}</button>`).join('')}</div>
    <p class="muted">🎯 Pilier${dfLessonPil(n).length > 1 ? 's' : ''} de la leçon : <b>${esc(dfPilNames(dfLessonPil(n)))}</b></p>
    ${dfPilForm(o, 'dfPilSet', `data-sid="${sid}" data-i="${i}" data-key="${key}"`, dfLessonPil(n))}
    <div class="btn-row spread" style="margin-top:12px"><span class="muted">${dfPilMean(o) != null ? 'Score : ' + Math.round(dfPilMean(o) * 100) + ' %' : ''}</span><button class="btn primary" data-x>Fermer</button></div>`, { wide: true });
  m.querySelector('[data-x]').onclick = () => { closeModal(); rerender(); };
  m.querySelectorAll('[data-pk]').forEach(b => b.onclick = () => { UI.dfPk = b.dataset.pk; dfPilModal(n, sid, i); });
  m.querySelectorAll('[data-by]').forEach(b => b.onclick = () => { dfSetX(n, sid, i, X => { X.pil = X.pil || {}; const P = X.pil[key] = X.pil[key] || {}; P.by = P.by === b.dataset.by ? null : b.dataset.by; }); dfPilModal(n, sid, i); });
}

/* =====================================================================
   GRILLE D'ARRIVÉE (3.1) : grandes tuiles, prénom en gros.
   Toucher la tuile = arrivée (le temps de l'élève s'arrête) · retoucher = il repart.
   Appui long = modifier le temps ou noter l'abandon.
   ===================================================================== */
function dfArrGrid(n, i, k, key, fin, rows){
  const nb = rows.length, cols = nb <= 8 ? 4 : nb <= 15 ? 5 : nb <= 30 ? 6 : nb <= 42 ? 7 : 8, rws = Math.max(1, Math.ceil(nb / cols));
  return `<div class="df-btiles df-arr df-fit" data-rows="${rws}" data-cols="${cols}" style="grid-template-columns:repeat(${cols},1fr);grid-template-rows:repeat(${rws},1fr)" title="Toucher = arrivée · retoucher = il repart · appui long = modifier le temps ou abandon">${rows.map(r => { const x = dfX(n, r.sid, i) || {}, cc = (x.c || [])[k] || {};
      return dfTile(r.sid, `${cc.t ? `<b class="df-tm df-at" style="${r.col ? 'color:' + r.col : ''}">${dfTs(cc.t)}</b>` : ''}<span class="meta">${x.ab ? '<b class="down">🚩 Abandon</b>' : r.meta || ''}</span>${r.extra || ''}`, {
        cls: `df-bt ${cc.t ? 'df-arrd' : ''} ${x.ab ? 'abd' : ''}`,
        attrs: `data-action="dfArr" data-lp="dfArrMenu" data-fin="${fin}" data-sid="${r.sid}" data-i="${i}" data-k="${k}" data-key="${key}" data-off="${r.off || 0}" data-tv="${r.tv || ''}"` }); }).join('')}</div>`;
}

/* =====================================================================
   ÉVALUATION 3 × 500 m (/12)
   ===================================================================== */
const DF_EV_TAB = [[110, 3], [105, 2.5], [100, 2], [95, 1.5], [90, 1], [85, 0.5]];
const dfEvPts = pct => { if (pct == null) return null; for (const [p, v] of DF_EV_TAB) if (pct >= p - 1e-9) return v; return 0; };
function dfEvScore(n, sid, i, e){
  const x = dfX(n, sid, i), ref = dfVmaRef(n, sid, i); if (!x) return null;
  const t = Array.from({ length: e.nb }, (_, k) => ((x.c || [])[k] || {}).t || null);
  const pts = t.map(v => v && ref ? dfEvPts(dfPctOf(e.d, v, ref.v)) : null);
  let reg = null; if (t.every(Boolean)) { let ded = 0; for (let k = 1; k < t.length; k++) ded += 0.5 * Math.floor(Math.abs(t[k] - t[k - 1]) / 4); reg = Math.max(0, 3 - ded); }
  const done = pts.every(v => v != null) && reg != null;
  return { t, pts, reg, ref, total: done ? pts.reduce((a, b) => a + b, 0) * (3 * 3 / (3 * e.nb)) + reg : null };
}
function dfEvalView(n, i, e){
  const k = UI.dfK != null && UI.dfK < e.nb ? UI.dfK : 0, g = dfSelG(n, i), key = `e${n}-${i}-${g ?? 'all'}-${k}`, list = dfExList(n, i, e), obs = dfObsOn(n, e);
  const head = `${dfGrpChips(n, i, e)}<div class="filters"><b>Course :</b>${Array.from({ length: e.nb }, (_, q) => `<button class="chip ${q === k ? 'on' : ''}" data-action="dfK" data-k="${q}">${q + 1}</button>`).join('')}</div>`;
  if (!isProf()) {   // tablette élève : seulement l'observation des piliers, course par course (pas de saisie des temps)
    if (!obs) return head + '<p class="card muted">Pas d\'observation des piliers dans cette évaluation.</p>';
    return `${head}<p class="muted df-arrhelp"><b>Course ${k + 1}</b> · touchez le coureur que vous observez pour noter ses piliers.</p>
      <div class="df-btiles df-arr df-fit" data-rows="${Math.ceil(list.length / (list.length <= 8 ? 4 : list.length <= 15 ? 5 : 6)) || 1}" data-cols="${list.length <= 8 ? 4 : list.length <= 15 ? 5 : 6}" style="grid-template-columns:repeat(${list.length <= 8 ? 4 : list.length <= 15 ? 5 : 6},1fr)">${list.map(s_ => { const x = dfX(n, s_.id, i) || {}, ok = !!((x.pil || {})['c' + k] && dfPilMean(x.pil['c' + k]) != null);
        return dfTile(s_.id, `<span class="meta">${ok ? '✅ piliers notés' : '👀 à observer'}</span>`, { cls: `df-bt ${ok ? 'df-arrd' : ''}`, attrs: `data-action="dfPilOpen" data-sid="${s_.id}" data-i="${i}" data-pk="c${k}"` }); }).join('')}</div>`;
  }
  return `${head}${dfChrHTML(key)}${dfArrGrid(n, i, k, key, 'dfFin', list.map(s_ => { const x = dfX(n, s_.id, i) || {}, cc = (x.c || [])[k] || {}, Sc = dfEvScore(n, s_.id, i, e) || {}, ref = dfVmaRef(n, s_.id, i), np = !!((x.pil || {})['c' + k]);
      return { sid: s_.id,
        meta: cc.t && Sc.pts && Sc.pts[k] != null ? `${fmtN(dfPctOf(e.d, cc.t, ref.v), 0)} % VMA → <b>${fmtN(Sc.pts[k], 1)} pt${Sc.pts[k] > 1 ? 's' : ''}</b>${Sc.total != null ? ` · total ${fmtN(Sc.total, 2)}/12` : ''}` : ref ? `3 pts : ${dfT(dfTime(e.d, ref.v, 110))}` : 'pas de VMA',
        extra: obs ? `<div class="btn-row df-jrow"><button class="btn small ${np ? 'green' : ''}" data-action="dfPilOpen" data-sid="${s_.id}" data-i="${i}" data-pk="c${k}">👀 Piliers</button></div>` : '' }; }))}`;
}
DF_VIEWS.eval = { view: dfEvalView };
DF_LINE.eval = (n, sid, i, e) => { const S_ = dfEvScore(n, sid, i, e); if (!S_) return ''; return `<div class="muted">${S_.t.map(t => dfT(t)).join(' · ')}${S_.total != null ? ` · <b>${fmtN(S_.total, 2)}/12</b>` : ''}</div>`; };

/* =====================================================================
   COURSE CHRONOMÉTRÉE : distance choisie, temps en minutes et secondes
   ===================================================================== */
/* temps court pour les tuiles : 2'10"6 */
const dfTs = s => { if (s == null || !isFinite(s)) return '—'; const m = Math.floor(s / 60), r = s - m * 60, sec = Math.floor(r), d = Math.round((r - sec) * 10) % 10; return `${m ? m + '\'' : ''}${m ? String(sec).padStart(2, '0') : sec}"${d}`; };
const dfMSs = s => { if (s == null || !isFinite(s)) return '—'; const m = Math.floor(s / 60), r = s - m * 60, rs = (Math.round(r * 10) / 10).toFixed(1).replace('.', ','); return m ? `${m} min ${r < 10 ? '0' : ''}${rs} s` : `${rs} s`; };
function dfChronoView(n, i, e){
  if (e.dep === 'af') return dfAfView(n, i, e);
  const nb = e.nb || 1, k = UI.dfK != null && UI.dfK < nb ? UI.dfK : 0, g = dfSelG(n, i), key = `c${n}-${i}-${g ?? 'all'}-${k}`, c = dfChr(key), list = dfExList(n, i, e);
  return `${dfGrpChips(n, i, e)}${nb > 1 ? `<div class="filters"><b>Course :</b>${Array.from({ length: nb }, (_, q) => `<button class="chip ${q === k ? 'on' : ''}" data-action="dfK" data-k="${q}">${q + 1}</button>`).join('')}</div>` : ''}
    ${dfChrHTML(key)}${dfArrGrid(n, i, k, key, 'dfFin', list.map(s_ => { const x = dfX(n, s_.id, i) || {}, cc = (x.c || [])[k] || {}, ref = dfVmaRef(n, s_.id, i), v = cc.t ? e.d / cc.t * 3.6 : null, pct = cc.t && ref ? dfPctOf(e.d, cc.t, ref.v) : null;
      return { sid: s_.id, meta: cc.t ? `<b>${fmtN(v, 1)} km/h</b>${pct != null ? ` · ${fmtN(pct, 0)} % VMA` : ''}` : ref ? `VMA ${fmtN(ref.v, 1)} · 100 % : ${dfT(dfTime(e.d, ref.v, 100))}` : 'pas de VMA' }; }))}`;
}

/* =====================================================================
   ALL FINISHERS : départs calculés pour que tout le monde arrive ensemble
   Temps visé de chaque coureur = distance à e.pct % de sa VMA (−10 % en petite forme).
   Le plus lent part au top ; chaque autre part avec (temps visé le plus long − son temps visé) de retard.
   Si chacun tient son temps visé, tout le monde franchit la ligne en même temps.
   ===================================================================== */
const dfAfPct = (n, sid, e) => (e.pct || (e.t === 'pelotons' ? 110 : 90)) - (dfForme(n, sid) ? 10 : 0);
function dfAfPlan(n, i, e, list){
  const R = list.map(s => { const ref = dfVmaRef(n, s.id, i), tv = ref ? dfTime(e.d, ref.v, dfAfPct(n, s.id, e)) : null; return { sid: s.id, tv: tv == null ? null : Math.round(tv) }; });
  const mx = Math.max(0, ...R.map(r => r.tv || 0));
  R.forEach(r => { r.off = r.tv == null ? 0 : mx - r.tv; });
  return { R: R.sort((a, b) => a.off - b.off || (nameOf(a.sid) > nameOf(b.sid) ? 1 : -1)), mx };
}
const dfAfEcart = (t, tv) => t == null || !tv ? null : (t - tv) / tv * 100;
const dfAfCol = p => p == null ? '' : Math.abs(p) <= 3 ? '#1E8E3E' : Math.abs(p) <= 6 ? '#F59E0B' : '#D0161B';
const dfSgn = v => (v > 0 ? '+' : v < 0 ? '−' : '±') + fmtN(Math.abs(v), 0);
function dfAfView(n, i, e){
  const nb = e.nb || 1, k = UI.dfK != null && UI.dfK < nb ? UI.dfK : 0, g = dfSelG(n, i), key = `c${n}-${i}-${g ?? 'all'}-${k}`, c = dfChr(key);
  const list = dfExList(n, i, e), P = dfAfPlan(n, i, e, list), el = dfChrNow(c);
  c.af = P.R.filter(r => !((dfX(n, r.sid, i) || {}).ab)).map(r => ({ sid: r.sid, off: r.off, nm: nameOf(r.sid) }));
  const arr = P.R.map(r => { const cc = (((dfX(n, r.sid, i) || {}).c || [])[k]) || {}; return { ...r, t: cc.t, at: cc.t != null ? (cc.af ?? r.off) + cc.t : null }; }).filter(r => r.at != null).sort((a, b) => a.at - b.at);
  const spread = arr.length > 1 ? arr[arr.length - 1].at - arr[0].at : null, noV = P.R.filter(r => r.tv == null);
  return `${dfGrpChips(n, i, e)}${nb > 1 ? `<div class="filters"><b>Course :</b>${Array.from({ length: nb }, (_, q) => `<button class="chip ${q === k ? 'on' : ''}" data-action="dfK" data-k="${q}">${q + 1}</button>`).join('')}</div>` : ''}
    <details class="card df-af df-afi"><summary><b>🏁 All finishers · ${fmtN(e.d, 0)} m à ${e.pct || 90} % de VMA</b> <span class="muted">(explications)</span></summary>
      <p class="muted" style="margin:6px 0 0">Les plus lents partent les premiers. Si chacun tient son temps visé, <b>tout le monde arrive ensemble</b>. Au top, le premier groupe part ; ensuite la tablette annonce les prénoms 10 s avant leur départ (« Léa et Tom, dans 10 secondes »), puis siffle au départ. Le temps de chacun est calculé depuis <b>son</b> départ.</p>
      ${noV.length ? `<p class="warn-card card" style="margin:8px 0 0">⚠️ Sans VMA (départ au top, sans temps visé) : ${noV.map(r => esc(nameOf(r.sid))).join(', ')}</p>` : ''}</details>
    ${dfChrHTML(key, `<button class="df-chrs" data-action="dfAfSay" data-key="${key}" title="Annoncer l'ordre des départs">📣</button>${dfVoiceBtn()}`)}<div class="df-afnext" data-afnext="${key}">${dfAfNextTxt(c, el)}</div>
    <details class="card scroll-x"><summary><b>📋 Ordre des départs</b> <span class="muted">(tableau)</span></summary>
      <table class="tbl df-aftbl"><thead><tr><th>Départ</th><th>Coureur</th><th>Temps visé</th><th>Arrivée</th><th>Écart</th></tr></thead><tbody>
      ${P.R.map(r => { const x = dfX(n, r.sid, i) || {}, cc = (x.c || [])[k] || {}, ec = dfAfEcart(cc.t, r.tv);
        return `<tr class="${x.ab ? 'abd' : ''}"><td><b>${r.off ? '+' + dfT(r.off) : 'au top'}</b></td><td class="nm">${band(r.sid)}${esc(nameOf(r.sid))}${dfForme(n, r.sid) ? ' 😓' : ''}</td><td>${r.tv ? dfT(r.tv) : '—'}</td>
          <td>${cc.t ? `<b>${dfMSs(cc.t)}</b>` : `<span data-afw="${key}" data-off="${r.off}">${dfAfWait(c, el, r.off)}</span>`}</td><td>${ec == null ? '' : `<b style="color:${dfAfCol(ec)}">${dfSgn(cc.t - r.tv)} s</b> <small>(${dfSgn(ec)} %)</small>`}</td></tr>`; }).join('')}</tbody></table></details>
    ${dfArrGrid(n, i, k, key, 'dfAfFin', P.R.map(r => { const x = dfX(n, r.sid, i) || {}, cc = (x.c || [])[k] || {}, ec = dfAfEcart(cc.t, r.tv);
      return { sid: r.sid, off: r.off, tv: r.tv, col: ec != null ? dfAfCol(ec) : '',
        meta: cc.t ? (ec != null ? `visé ${dfT(r.tv)} · <b style="color:${dfAfCol(ec)}">${dfSgn(cc.t - r.tv)} s</b>` : '') : `${r.tv ? `visé <b>${dfT(r.tv)}</b> · ${r.off ? '+' + dfT(r.off) : 'au top'}` : 'pas de VMA · au top'} · <span data-afw="${key}" data-off="${r.off}">${dfAfWait(c, el, r.off)}</span>` }; }))}
    ${arr.length ? `<details class="card df-afi"><summary><b>🏁 Ordre d'arrivée</b> <span class="muted">(${arr.length})${spread != null ? ' · écart ' + dfT(spread) : ''}</span></summary><ol class="df-afarr">${arr.map(r => { const ec = dfAfEcart(r.t, r.tv); return `<li>${band(r.sid)}<b>${esc(nameOf(r.sid))}</b> · ${dfMSs(r.t)}${ec != null ? ` · <b style="color:${dfAfCol(ec)}">${dfSgn(r.t - r.tv)} s</b>` : ''}</li>`; }).join('')}</ol>
      ${spread != null ? `<p class="df-afsp">Écart entre le premier et le dernier arrivé : <b>${dfT(spread)}</b>${spread <= 10 ? ' 🎉 la classe a très bien géré son allure !' : spread <= 30 ? ' 👍 allure plutôt bien gérée.' : ''}</p>` : ''}</details>` : ''}`;
}
function dfAfWait(c, el, off){ if (!c.run && !el) return off ? 'part à +' + dfT(off) : 'part au top'; const w = off - el; return w > 0 ? `⏳ part dans ${dfT(w)}` : `🏃 en course · ${dfT(-w)}`; }
function dfAfNextTxt(c, el){
  if (!c.af || !c.af.length) return ''; const up = c.af.filter(a => a.off > el + 0.05); if (!c.run) return el ? '' : `Au top : ${c.af.filter(a => !a.off).map(a => esc(a.nm)).join(', ') || '—'}`;
  if (!up.length) return '✓ Tout le monde est parti'; const o = up[0].off, who = up.filter(a => a.off === o).map(a => esc(a.nm)).join(', ');
  return `Prochain départ : <b>${who}</b> dans <b>${dfT(o - el)}</b>`;
}
/* appel des départs : « Léa et Tom, dans 10 secondes », puis coup de sifflet au départ */
const dfAnd = L => L.length > 1 ? L.slice(0, -1).join(', ') + ' et ' + L[L.length - 1] : (L[0] || '');
setInterval(() => { Object.entries(DFC).forEach(([key, c]) => { if (!c.run || !c.af) return; const el = dfChrNow(c), pv = c._afp ?? -1;
  const at = d => c.af.filter(a => a.off - d > 0.01 && a.off - d > pv && a.off - d <= el);
  const go = at(0).length > 0; if (go) dfSnd.whistle();                    // départ : coup de sifflet seul
  const soon = at(10); if (soon.length) dfSay(dfAnd(soon.map(a => a.nm)) + ', dans 10 secondes', go ? 0.9 : 0);   // la voix attend la fin du sifflet
  c._afp = el;
  const nx = document.querySelector(`[data-afnext="${key}"]`); if (nx) nx.innerHTML = dfAfNextTxt(c, el);
  document.querySelectorAll(`[data-afw="${key}"]`).forEach(sp => { sp.textContent = dfAfWait(c, el, +sp.dataset.off); }); }); }, 250);
DF_VIEWS.chrono = { view: dfChronoView };
DF_LINE.chrono = (n, sid, i, e) => { const x = dfX(n, sid, i); if (!x) return ''; const T = (x.c || []).filter(c => c && c.t).map(c => c.t);
  return `<div class="muted">${T.length ? T.map(t => `${dfMSs(t)} (${fmtN(e.d / t * 3.6, 1)} km/h)`).join(' · ') : '—'}</div>`; };
function dfTimeBox(title, cur){
  return new Promise(res => { const m0 = cur ? Math.floor(cur / 60) : '', s0 = cur ? r10(cur - Math.floor(cur / 60) * 60, 1) : '';
    const m = modal(`<h2>${esc(title)}</h2><div class="df-msin"><label><input type="text" inputmode="numeric" data-mm value="${m0}"> min</label><label><input type="text" inputmode="decimal" data-ss value="${String(s0).replace('.', ',')}"> s</label></div>
      <p class="muted">Exemple : 4 min 35,2 s. Laissez vide pour effacer.</p><div class="btn-row spread" style="margin-top:10px"><button class="btn" data-no>Annuler</button><button class="btn primary" data-ok>Valider</button></div>`);
    const num = el => { const v = parseFloat(String(el.value).replace(',', '.')); return isFinite(v) ? v : null; };
    m.querySelector('[data-mm]').focus();
    m.querySelector('[data-no]').onclick = () => { closeModal(); res(undefined); };
    m.querySelector('[data-ok]').onclick = () => { const a = num(m.querySelector('[data-mm]')), b = num(m.querySelector('[data-ss]')); closeModal();
      if (a == null && b == null) return res(null); const t = (a || 0) * 60 + (b || 0); res(t > 0 ? r10(t, 2) : null); }; });
}

/* ---------- Actions des exercices ---------- */
Object.assign(ACT, {
  dfSel: d => { const a = UI.dfSel = UI.dfSel || [], k = a.indexOf(d.sid); if (k >= 0) a.splice(k, 1); else a.push(d.sid); rerender(); },
  dfSelAll: () => { const n = curLesson(), L = dfExList(n, UI.ex, dfEx(n, UI.ex)).map(s => s.id); UI.dfSel = (UI.dfSel || []).length === L.length ? [] : L; rerender(); },
  dfPlot: d => { const n = curLesson(), i = UI.ex, k = +d.k; (UI.dfSel || []).forEach(sid => dfSetX(n, sid, i, o => { o.pn = k; delete o.laps; delete o.plot; delete o.vv; delete o.vt; })); UI.dfSel = []; toast(`✓ Plot ${k} · ${fmtN(k * dfPlotStep() / 100, 1)} km/h`); rerender(); },
  dfSetLaps: async () => { const n = curLesson(), i = UI.ex, v = await numberBox('Nombre de tours complets', null, { step: 1, min: 0, max: 40 }); if (v == null) return;
    (UI.dfSel || []).forEach(sid => dfSetX(n, sid, i, o => { const L = o.laps || []; o.laps = Array.from({ length: Math.round(v) }, (_, k) => L[k] ?? null); })); rerender(); },
  dfLapAdd: (d, el, force) => { const n = curLesson(), i = +d.i, e = dfEx(n, i), T = dfTimer(`${DF_TEST(e.t) ? 't' : 'q'}${n}-${i}`), t = T.run || T.acc ? r10(dfTNow(T), 2) : null;
    const x = dfX(n, d.sid, i) || {}, L = x.laps || [], last = [...L].reverse().find(v => v != null);
    if (x.pz && x.pz.length && x.pz[x.pz.length - 1][1] == null) return toast('⏸ ' + nameOf(d.sid) + ' est en pause');
    if (!force && t != null && last != null && t - last < dfLapMin()) { toast(`⚠️ ${nameOf(d.sid)} : passage trop rapide, ignoré (＋ pour forcer)`); return; }
    if (!force && t != null && last == null && L.length === 0 && t < dfLapMin() && DF_TEST(e.t)) { toast(`⚠️ ${nameOf(d.sid)} : trop tôt pour un tour complet`); return; }
    dfSetX(n, d.sid, i, o => { (o.laps = o.laps || []).push(t); dfBatsSync(o); }); beepShort(); if (navigator.vibrate) navigator.vibrate(30); rerender(); },
  dfLapForce: d => ACT.dfLapAdd(d, null, true),
  dfLapUndo: d => { const n = curLesson(); dfSetX(n, d.sid, +d.i, o => { (o.laps || []).pop(); dfBatsSync(o); }); rerender(); },
  dfBEnd: d => { const M = UI.dfBMode = UI.dfBMode || {}; M[d.key] = d.fin === '1' ? 'tours' : 'fin'; UI.dfSel = []; rerender(); },
  dfBLap: d => { const n = curLesson(), i = UI.ex; (UI.dfSel || []).forEach(sid => dfSetX(n, sid, i, o => { o.laps = o.laps || []; if (+d.d > 0) o.laps.push(null); else o.laps.pop(); dfBatsSync(o); })); rerender(); },
  dfBAb: () => { const n = curLesson(), i = UI.ex, S_ = UI.dfSel || [], on = !S_.every(sid => (dfX(n, sid, i) || {}).ab); S_.forEach(sid => dfSetX(n, sid, i, o => { if (on) o.ab = true; else delete o.ab; })); UI.dfSel = []; rerender(); },
  dfPlotEnd: d => { const n = curLesson(), i = UI.ex, q = +d.q; (UI.dfSel || []).forEach(sid => dfSetX(n, sid, i, o => { o.pq = q; delete o.plot; delete o.vv; delete o.vt; dfBatsSync(o); })); UI.dfSel = []; rerender(); },
  dfPause: d => { const n = curLesson(), i = +d.i, T = dfTimer(`q${n}-${i}`), t = r10(dfTNow(T), 1);
    dfSetX(n, d.sid, i, o => { const P = o.pz = o.pz || []; if (P.length && P[P.length - 1][1] == null) P[P.length - 1][1] = t; else P.push([t, null]); }); rerender(); },
  dfTabSel: d => { ROOT.dfTab = +d.k; save(); rerender(); },
  dfSer: d => { UI.dfSer = +d.s; rerender(); },
  dfK: d => { UI.dfK = +d.k; rerender(); },
  dfChr: d => { const c = dfChr(d.key); if (d.a === 'go') { c.t0 = performance.now() / 1000; c.run = true; c._afp = -1; dfAudioUnlock(); beepGo(); keepAwake(true);
      if (c.af) { const G = {}; c.af.filter(a => a.off > 0.01 && a.off <= 10).forEach(a => (G[a.off] = G[a.off] || []).push(a.nm));   // départs à moins de 10 s du top
        const T = Object.entries(G).sort((p, q) => p[0] - q[0]).map(([o, L]) => `${dfAnd(L)}, dans ${Math.round(+o)} seconde${Math.round(+o) > 1 ? 's' : ''}`); if (T.length) dfSay(T.join('. '), 0.4); } } else { c.run = false; keepAwake(false); } rerender(); },
  dfAfFin: d => { const c = dfChr(d.key); if (!c.run) return; const n = curLesson(), e = dfEx(n, +d.i), off = +d.off || 0, t = r10(dfChrNow(c) - off, 2);
    if (t <= 0) return toast(`⏳ ${nameOf(d.sid)} n'est pas encore parti`);
    if (e && t < e.d / (26 / 3.6)) return toast('⚠️ Temps impossible (plus de 26 km/h) : attendez l\'arrivée');
    dfSetX(n, d.sid, +d.i, o => { o.c = o.c || []; o.c[+d.k] = { ...(o.c[+d.k] || {}), t, af: off, ...(d.tv ? { tv: +d.tv } : {}) }; }); beepShort(); rerender(); },
  dfArr: d => { const now = Date.now(); if (UI._arrS === d.sid && now - (UI._arrT || 0) < 800) return; UI._arrS = d.sid; UI._arrT = now;
    const n = curLesson(), i = +d.i, k = +d.k, x = dfX(n, d.sid, i) || {}, cc = (x.c || [])[k] || {}, c = dfChr(d.key);
    if (x.ab) return toast('🚩 Abandon noté · appui long pour l\'annuler');
    if (cc.t) { if (!c.run) return toast('Appui long sur la tuile pour modifier le temps');
      dfSetX(n, d.sid, i, o => { delete o.c[k].t; }); toast(`↩ ${nameOf(d.sid)} repart`); return rerender(); }
    if (!c.run) return toast('▶ Lancez d\'abord le chrono');
    ACT[d.fin](d); },
  dfArrMenu: d => { const n = curLesson(), i = +d.i, k = +d.k, x = dfX(n, d.sid, i) || {}, cc = (x.c || [])[k] || {};
    const m = modal(`<h2>${esc(nameOf(d.sid))}</h2><p class="muted">${cc.t ? 'Temps : <b>' + dfMSs(cc.t) + '</b>' : 'Pas encore de temps'}${x.ab ? ' · 🚩 abandon noté' : ''}</p>
      <div class="res-list"><button class="btn big" data-m="t">⏱ ${cc.t ? 'Modifier le temps' : 'Saisir le temps'}</button>
      ${cc.t ? '<button class="btn" data-m="x">↩ Effacer le temps (il repart)</button>' : ''}
      <button class="btn ${x.ab ? '' : 'red'}" data-m="a">${x.ab ? '✓ Annuler l\'abandon' : '🚩 Abandon'}</button></div>
      <div class="btn-row spread" style="margin-top:10px"><span></span><button class="btn ghost" data-m="c">Fermer</button></div>`);
    m.querySelectorAll('[data-m]').forEach(b => b.onclick = () => { const w = b.dataset.m; closeModal();
      if (w === 't') return ACT.dfCTms(d);
      if (w === 'x') dfSetX(n, d.sid, i, o => { if (o.c && o.c[k]) delete o.c[k].t; });
      if (w === 'a') dfSetX(n, d.sid, i, o => { o.ab = !o.ab; if (!o.ab) delete o.ab; });
      rerender(); }); },
  dfAfSay: d => { dfAudioUnlock(); const c = dfChr(d.key); if (!c.af || !c.af.length) return; const G = {}; c.af.forEach(a => (G[a.off] = G[a.off] || []).push(a.nm));
    dfSay('Ordre des départs. ' + Object.entries(G).sort((a, b) => a[0] - b[0]).map(([o, L]) => (+o ? `À ${dfSayT(+o)} : ` : 'Au top : ') + L.join(', ')).join('. ') + '.'); toast('📣 Ordre des départs annoncé'); },
  dfFin: d => { const c = dfChr(d.key); if (!c.run) return; const t = r10(dfChrNow(c), 2), n = curLesson(), e = dfEx(n, +d.i);
    if (e && t < e.d / (26 / 3.6)) return toast('⚠️ Temps impossible (plus de 26 km/h) : attendez l\'arrivée');
    dfSetX(n, d.sid, +d.i, o => { o.c = o.c || []; o.c[+d.k] = { ...(o.c[+d.k] || {}), t }; }); beepShort(); rerender(); },
  dfCT: async d => { const n = curLesson(), i = +d.i, k = +d.k, cur = (((dfX(n, d.sid, i) || {}).c || [])[k] || {}).t;
    const v = await numberBox(`Temps de ${nameOf(d.sid)} · course ${k + 1} (secondes)`, cur, { step: 0.01, min: 0, max: 3600, unit: 's' }); if (v === undefined) return;
    dfSetX(n, d.sid, i, o => { o.c = o.c || []; o.c[k] = { ...(o.c[k] || {}), t: v }; }); rerender(); },
  dfJokPick: d => dfJokPick(d),
  dfCTms: async d => { const n = curLesson(), i = +d.i, k = +d.k, cur = (((dfX(n, d.sid, i) || {}).c || [])[k] || {}).t;
    const v = await dfTimeBox(`Temps de ${nameOf(d.sid)}${(dfEx(n, i).nb || 1) > 1 ? ' · course ' + (k + 1) : ''}`, cur); if (v === undefined) return;
    dfSetX(n, d.sid, i, o => { o.c = o.c || []; o.c[k] = { ...(o.c[k] || {}), t: v }; if (v == null) delete o.c[k].t; }); rerender(); },
  dfJokOk: d => { const n = curLesson(); dfSetX(n, d.sid, +d.i, o => { const c = o.c[+d.k]; c.ok = c.ok === (d.v === '1') ? null : d.v === '1'; }); rerender(); },
  dfJokCyc: d => { const n = curLesson(); dfSetX(n, d.sid, +d.i, o => { const c = o.c[+d.k]; c.ok = c.ok == null ? true : c.ok === true ? false : null; }); const y = scrollY; rerender(); scrollTo(0, y); },   // à valider → atteint → pas atteint
  dfNd: d => { const n = curLesson(), i = +d.i, k = +d.k, R = dfCtrRes(n, d.sid, i, dfEx(n, i), k), b = R ? R.pts : 0; dfSetX(n, d.sid, i, o => { const c = o.c[k]; c.nd = Math.max(0, (c.nd != null ? c.nd : b) + +d.d); }); rerender(); },
  dfCell: d => { const n = curLesson(), s = +d.s, k = +d.k; dfSetX(n, d.sid, +d.i, o => { o.r = o.r || []; const row = o.r[s] = o.r[s] || []; const v = row[k]; row[k] = v == null ? 2 : v === 2 ? 1 : v === 1 ? 0 : null; });
    if (dfEx(n, +d.i).pil === 'rep' && ((dfX(n, d.sid, +d.i).r || [])[s] || [])[k] === 2) { UI.dfPk = `s${s}r${k}`; }
    rerender(); },
  dfForme: d => { const n = curLesson(), v = !dfForme(n, d.sid); setRes(n, d.sid, r => { r.v.fo = v; }); rerender(); },
  dfPilOpen: d => { if (!dfLessonPil(curLesson()).length) return toast('Pas de pilier observé dans cette leçon'); if (!dfObs(dfEx(curLesson(), +d.i))) return toast('Pas d\'observation des piliers dans cet exercice'); UI.dfPk = d.pk || null; dfPilModal(curLesson(), d.sid, +d.i); },
  dfFp: d => { UI.dfFpK = d.k; UI.dfFp = d.p === 'all' ? 'all' : +d.p; UI.dfPk = null; rerender(); window.scrollTo(0, 0); },
  dfPilSet: d => { const n = curLesson(), i = +d.i; dfSetX(n, d.sid, i, X => { X.pil = X.pil || {}; const by = (X.pil[d.key] || {}).by; X.pil[d.key] = { ...dfPilApply({ ...(X.pil[d.key] || {}) }, d), ...(by ? { by } : {}) }; });
    UI.dfPk = d.key; dfPilModal(n, d.sid, i); },
  dfPlotsGuide: d => { const e = d && d.i != null && d.i !== '' ? dfEx(d.n ? +d.n : curLesson(), +d.i) : null; return e && dfProto(e) === 'vameval' ? dfVamGuide(e) : dfPlotsGuide(); },
  dfVamStop: d => { const n = curLesson(), i = +d.i, e = dfEx(n, i), x = dfX(n, d.sid, i) || {};
    if (x.vv != null) { dfSetX(n, d.sid, i, o => { delete o.vv; delete o.vt; }); toast('↩ ' + nameOf(d.sid) + ' : arrêt annulé'); return rerender(); }
    const v0 = e.v0 || 8, el = dfTNow(dfTimer(`t${n}-${i}`)), st = dfVamAt(el, v0);
    dfSetX(n, d.sid, i, o => { o.vv = st.done ?? r10(v0 - 0.5, 1); o.vt = r10(el, 1); o.v0 = v0; delete o.pn; }); beepShort();
    toast(`⏹ ${nameOf(d.sid)} : VMA ${fmtN(st.done ?? v0 - 0.5, 1)} km/h`); rerender(); },
  dfVamSet: d => { const n = curLesson(), i = UI.ex, e = dfEx(n, i), v = +d.v; (UI.dfSel || []).forEach(sid => dfSetX(n, sid, i, o => { o.vv = v; o.v0 = e.v0 || 8; delete o.vt; delete o.pn; })); UI.dfSel = []; toast(`✓ ${fmtN(v, 1)} km/h`); rerender(); },
});
