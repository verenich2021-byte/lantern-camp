/* customization.js — векторные АНИМЕ-персонажи (мир / портрет / HUD / спрайт в диалоге, 6 поз) + редактор с живым предпросмотром */
G.Char = {
  cache: {},
  POSES: ['neutral', 'happy', 'sad', 'angry', 'surprised', 'thinking'],
  defaults() {
    return { name: 'Алекс', pron: 'they', body: 1, skin: 1, hair: 0, hairC: 1, eyes: 0, eyeC: 3, top: 0, topC: 3, bottom: 0, botC: 2, cap: false, glasses: false, phones: false, voice: 1, mouth: 1, brow: 0, eyeHl: 0 };
  },
  // Поза по эмоции реплики (и по тексту: «…» у спокойной реплики = задумчивость). Тег [pose:xxx] обрабатывается в диалоге
  poseFor(emo, text) {
    if (emo === 'shy') return 'thinking';
    if (this.POSES.includes(emo)) return emo === 'neutral' && text && /…|\.\.\./.test(text) ? 'thinking' : emo;
    return 'neutral';
  },

  /* Генерация SVG (viewBox 100×140). o.emo — выражение лица, o.pose — поза рук/головы, o.portrait — кадр на голову, o.noShadow */
  svg(a, o) {
    o = o || {};
    const C = G.C, U = G.U, emo = o.emo || 'neutral', pose = this.POSES.includes(o.pose) ? o.pose : 'neutral';
    const skin = C.SKIN[a.skin] || C.SKIN[1], sk2 = U.shade(skin, -0.16), sk3 = U.shade(skin, 0.14), ol = U.shade(skin, -0.55);
    const hair = C.HAIR[a.hairC] || C.HAIR[0], h2 = U.shade(hair, -0.34), h3 = U.shade(hair, 0.3);
    const top = C.TOP[a.topC] || C.TOP[0], t2 = U.shade(top, -0.24), t3 = U.shade(top, 0.22);
    const bot = C.BOT[a.botC] || C.BOT[0], b2 = U.shade(bot, -0.28), b3 = U.shade(bot, 0.2);
    const eye = C.EYE[a.eyeC] || C.EYE[0], ei1 = U.shade(eye, -0.5), ei2 = U.shade(eye, 0.35);
    const w = [12, 14, 16][a.body] || 14, id = 'c' + Math.random().toString(36).slice(2, 7), dark = '#26202a';
    const f1 = n => Math.round(n * 10) / 10;
    let s = `<defs>
<radialGradient id="${id}s" cx=".4" cy=".3" r=".9"><stop offset="0" stop-color="${sk3}"/><stop offset="1" stop-color="${sk2}"/></radialGradient>
<linearGradient id="${id}t" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${t3}"/><stop offset="1" stop-color="${t2}"/></linearGradient>
<linearGradient id="${id}b" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${b3}"/><stop offset="1" stop-color="${b2}"/></linearGradient>
<linearGradient id="${id}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${h3}"/><stop offset=".45" stop-color="${hair}"/><stop offset="1" stop-color="${h2}"/></linearGradient>
<linearGradient id="${id}i" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${ei1}"/><stop offset=".55" stop-color="${eye}"/><stop offset="1" stop-color="${ei2}"/></linearGradient>
<radialGradient id="${id}k" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#ff7d8e" stop-opacity=".75"/><stop offset="1" stop-color="#ff7d8e" stop-opacity="0"/></radialGradient>
</defs><g stroke-linejoin="round" stroke-linecap="round">`;
    if (!o.portrait && !o.noShadow) s += `<ellipse cx="50" cy="131" rx="24" ry="4.6" fill="rgba(0,0,0,.3)"/>`;

    // ----- Причёска: задняя и передняя части -----
    const cap = `M27 40 C23 6 77 6 73 40 C72 32 70 27 65 25 C64 31 60 33 57 28 C55 33 50 34 47 28 C45 33 40 32 37 26 C32 28 29 33 27 40Z`;
    const mir = p => p.replace(/([MCLQ])([^MCLQZ]+)/g, (m, c, nums) => c + nums.trim().split(/[ ,]+/).map((n, i) => i % 2 === 0 ? f1(100 - parseFloat(n)) : n).join(' ') + ' ');
    const hs = a.hair; let back = '', front = '';
    const hf = p => `<path d="${p}" fill="url(#${id}h)" stroke="${h2}" stroke-width=".8"/>`;
    if (hs === 1) { back = hf('M25 34 C21 60 23 67 32 67 L68 67 C77 67 79 60 75 34Z'); front = hf('M27 40 C23 52 25 61 31 63 L35 55 C33 50 33 44 34 36Z') + hf(mir('M27 40 C23 52 25 61 31 63 L35 55 C33 50 33 44 34 36Z')); }
    else if (hs === 2) { back = hf('M66 20 C88 16 94 46 85 66 C82 72 75 71 77 64 C80 50 76 36 64 30Z') + `<circle cx="68" cy="22" r="3.2" fill="#e4572e" stroke="${ol}" stroke-width=".6"/>`; }
    else if (hs === 3) { back = hf('M42 10 C40 -2 60 -2 58 10Z') + `<circle cx="50" cy="8" r="8.5" fill="url(#${id}h)" stroke="${h2}" stroke-width=".8"/><path d="M44 4 Q50 0 56 5" stroke="${h3}" stroke-width="1.6" fill="none" opacity=".7"/>`; }
    else if (hs === 4) { [[31, 20, 9], [41, 12, 9.5], [52, 10, 9.5], [62, 13, 9], [70, 22, 8.5], [26, 32, 8], [74, 33, 8]].forEach(c => { back += `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="url(#${id}h)" stroke="${h2}" stroke-width=".8"/>`; }); front = [[31, 39, 5.5], [69, 39, 5.5]].map(c => `<circle cx="${c[0]}" cy="${c[1]}" r="${c[2]}" fill="url(#${id}h)" stroke="${h2}" stroke-width=".8"/>`).join(''); }
    else if (hs === 6) { back = hf('M24 30 C17 70 19 100 28 106 L72 106 C81 100 83 70 76 30Z'); front = hf('M27 40 C21 70 23 90 30 95 L37 86 C34 70 34 52 34 38Z') + hf(mir('M27 40 C21 70 23 90 30 95 L37 86 C34 70 34 52 34 38Z')); }
    else if (hs === 7) { const tl = 'M32 22 C13 22 7 48 13 76 C15 83 23 80 21 73 C18 56 24 42 35 33Z'; back = hf(tl) + hf(mir(tl)) + `<circle cx="31" cy="23" r="3" fill="#f3a712" stroke="${ol}" stroke-width=".6"/><circle cx="69" cy="23" r="3" fill="#f3a712" stroke="${ol}" stroke-width=".6"/>`; }
    if (hs === 5 && !a.cap) front = hf('M27 40 L23 21 L33 27 L34 8 L43 22 L50 4 L57 22 L66 8 L67 27 L77 21 L73 40 C71 33 68 29 64 28 L58 33 L52 28 L46 33 L40 28 C33 29 29 33 27 40Z');
    else front = hf(cap) + (hs === 0 ? hf('M27 40 L24 50 L31 46Z') + hf('M73 40 L76 50 L69 46Z') : '') + front;
    // блики и пряди (объём)
    front += `<path d="M35 21 Q50 13 65 21" stroke="#fff" stroke-width="2.6" fill="none" opacity=".28"/><path d="M41 15 Q47 12.5 53 13.5" stroke="#fff" stroke-width="1.4" fill="none" opacity=".5"/><path d="M38 26 Q40 20 44 17 M52 26 Q55 19 60 16 M64 27 Q67 22 69 19" stroke="${h2}" stroke-width=".8" fill="none" opacity=".55"/>`;

    // ----- Ноги и низ -----
    const bt = a.bottom, lw = w - 3.5, lx = 50 - w + 2.2, legSkin = bt === 1 || bt === 2;
    [lx, 50 + 1.3].forEach(x => {
      s += `<rect x="${x}" y="98" width="${lw}" height="30" rx="5" fill="${legSkin ? 'url(#' + id + 's)' : 'url(#' + id + 'b)'}" stroke="${legSkin ? ol : b2}" stroke-width=".9"/>`;
      s += `<path d="M${x - 1.5} 127 Q${x + lw / 2} 123 ${x + lw + 1.5} 127 L${x + lw + 2} 131 Q${x + lw / 2} 134 ${x - 2} 131Z" fill="#2c2430" stroke="#14101a" stroke-width=".8"/><ellipse cx="${x + lw / 2 - 1}" cy="128" rx="3" ry="1.1" fill="rgba(255,255,255,.22)"/>`;
    });
    if (bt === 1) s += `<path d="M${50 - w + 1} 94 L${50 + w - 1} 94 L${50 + w} 111 Q50 114 ${50 - w} 111Z" fill="url(#${id}b)" stroke="${b2}" stroke-width=".8"/>`;
    if (bt === 2) { s += `<path d="M${50 - w - 1} 93 L${50 + w + 1} 93 C${50 + w + 9} 106 ${50 + w + 8} 112 ${50 + w + 7} 115 Q50 120 ${50 - w - 7} 115 C${50 - w - 8} 112 ${50 - w - 9} 106 ${50 - w - 1} 93Z" fill="url(#${id}b)" stroke="${b2}" stroke-width=".8"/>`; for (let i = -3; i <= 3; i++) s += `<path d="M${50 + i * 4.2} 96 Q${50 + i * 5.2} 108 ${50 + i * 6.2} 117" stroke="${b2}" stroke-width=".8" fill="none" opacity=".6"/>`; }
    if (bt === 3) [lx, 51.3].forEach(x => { s += `<rect x="${x - .4}" y="115" width="${lw + .8}" height="5" rx="2.5" fill="${b3}" stroke="${b2}" stroke-width=".6"/>`; });
    if (bt === 0 || bt === 3) s += `<path d="M50 99 L50 124" stroke="${b2}" stroke-width=".9" opacity=".55"/>`;

    // ----- Задняя причёска рисуется под телом -----
    s = s.replace('<g stroke-linejoin="round" stroke-linecap="round">', '<g stroke-linejoin="round" stroke-linecap="round">' + back);

    // ----- Торс (одежда с аниме-деталями) -----
    const tp = a.top;
    s += `<rect x="45" y="55" width="10" height="12" rx="4" fill="${sk2}"/>`;
    s += `<path d="M${50 - w + 4} 63 Q50 59 ${50 + w - 4} 63 Q${50 + w + 1} 66 ${50 + w} 77 L${50 + w - 1} 101 Q50 104 ${50 - w + 1} 101 L${50 - w} 77 Q${50 - w - 1} 66 ${50 - w + 4} 63Z" fill="url(#${id}t)" stroke="${t2}" stroke-width=".9"/>`;
    s += `<path d="M${50 - w + 3} 90 Q${50 - 3} 94 ${50 - w + 6} 99 M${50 + w - 3} 90 Q${50 + 3} 94 ${50 + w - 6} 99 M${50 - 4} 70 Q${50 - 2} 76 ${50 - 6} 82" stroke="${t2}" stroke-width=".9" fill="none" opacity=".55"/>`;   // складки
    if (tp === 0) s += `<path d="M44 63 Q50 70 56 63" fill="${sk2}" stroke="${t2}" stroke-width=".8"/><path d="M50 78 l2.2 4.4 4.8.7-3.5 3.4.8 4.8-4.3-2.3-4.3 2.3.8-4.8-3.5-3.4 4.8-.7z" fill="${t3}" opacity=".85"/>`;
    if (tp === 1) s += `<path d="M42 62 Q50 72 58 62 Q57 58 50 58 Q43 58 42 62Z" fill="${t2}" stroke="${t2}" stroke-width=".6"/><path d="M47 65 L46 76 M53 65 L54 76" stroke="#f4f1de" stroke-width="1.1" fill="none"/><circle cx="46" cy="77" r="1" fill="#f4f1de"/><circle cx="54" cy="77" r="1" fill="#f4f1de"/><path d="M${50 - w + 4} 88 Q50 93 ${50 + w - 4} 88 L${50 + w - 5} 97 Q50 100 ${50 - w + 5} 97Z" fill="${t2}" opacity=".7"/>`;
    if (tp === 2) s += `<path d="M42 62 L50 70 L58 62 L55 60 L50 64 L45 60Z" fill="#fbfbf6" stroke="${t2}" stroke-width=".7"/><path d="M50 66 L47 71 L50 69 L53 71Z" fill="#d8315b"/><circle cx="50" cy="69.5" r="1.4" fill="#b02348"/>` + [78, 85, 92].map(y => `<circle cx="50" cy="${y}" r=".9" fill="#f4f1de"/>`).join('');
    if (tp === 3) s += `<path d="M50 62 L50 101" stroke="${t2}" stroke-width="1.4"/><path d="M43 62 L50 72 L57 62 L55 59 L50 64 L45 59Z" fill="#f4f1de" stroke="${t2}" stroke-width=".7"/><path d="M${50 - w + 1} 62 L50 74 L${50 + w - 1} 62" stroke="${t2}" stroke-width="1" fill="none" opacity=".6"/><circle cx="${50 + w - 5}" cy="86" r="1.6" fill="#f3a712"/>`;
    if (tp === 4) s += `<path d="M${50 - w + 4} 63 Q50 74 ${50 + w - 4} 63 L${50 + w - 4} 58 Q50 70 ${50 - w + 4} 58Z" fill="${sk2}" opacity=".0"/><path d="M42 63 Q50 76 58 63" fill="${sk2}"/>`;

    // ----- Руки: поза = точки плеча, локтя и кисти -----
    const A = {
      neutral: [[50 - w + 2, 68, 50 - w - 3, 83, 50 - w - 2, 97], [50 + w - 2, 68, 50 + w + 3, 83, 50 + w + 2, 97]],
      happy: [[50 - w + 2, 68, 50 - w - 3, 83, 50 - w - 2, 97], [50 + w - 2, 68, 50 + w + 9, 70, 50 + w + 12, 52]],
      sad: [[50 - w + 2, 69, 50 - w + 1, 84, 46, 97], [50 + w - 2, 69, 50 + w - 1, 84, 54, 97]],
      angry: [[50 - w + 2, 68, 50 - w - 2, 83, 57, 84], [50 + w - 2, 68, 50 + w + 2, 89, 43, 88]],
      surprised: [[50 - w + 2, 68, 50 - w - 9, 72, 50 - w - 8, 52], [50 + w - 2, 68, 50 + w + 9, 72, 50 + w + 8, 52]],
      thinking: [[50 - w + 2, 68, 50 - w - 2, 84, 53, 91], [50 + w - 2, 68, 50 + w + 4, 82, 54, 63]]
    }[pose];
    const sl = tp === 4 ? 0 : tp === 0 ? 0.5 : tp === 2 ? 0.8 : 1;   // длина рукава
    let arms = '';
    (pose === 'angry' ? [A[1], A[0]] : A).forEach(r => {
      const [sx, sy, ex, ey, hx, hy] = r;
      const sleeve = sl >= 1 ? `M${sx} ${sy} L${ex} ${ey} L${f1(ex + (hx - ex) * .8)} ${f1(ey + (hy - ey) * .8)}` : sl > 0 ? `M${sx} ${sy} L${f1(sx + (ex - sx) * sl * 1.1)} ${f1(sy + (ey - sy) * sl * 1.1)}` : '';
      arms += `<path d="M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}" stroke="${ol}" stroke-width="8.4" fill="none"/><path d="M${sx} ${sy} L${ex} ${ey} L${hx} ${hy}" stroke="url(#${id}s)" stroke-width="7" fill="none"/>`;
      if (sleeve) arms += `<path d="${sleeve}" stroke="${t2}" stroke-width="9.2" fill="none"/><path d="${sleeve}" stroke="${top}" stroke-width="7.8" fill="none"/>`;
      arms += `<circle cx="${hx}" cy="${hy}" r="4.1" fill="url(#${id}s)" stroke="${ol}" stroke-width=".8"/>`;
    });
    const armsFront = pose === 'thinking' || pose === 'surprised' || pose === 'happy';
    if (!armsFront) s += arms;

    // ----- Голова (наклон по позе) -----
    const tilt = { thinking: -5, sad: 3, angry: 0, happy: 2, surprised: 0, neutral: 0 }[pose], dy = pose === 'sad' ? 1.5 : 0;
    s += `<g transform="translate(0 ${dy}) rotate(${tilt} 50 62)">`;
    s += `<circle cx="28.2" cy="43" r="3.6" fill="url(#${id}s)" stroke="${ol}" stroke-width=".7"/><circle cx="71.8" cy="43" r="3.6" fill="url(#${id}s)" stroke="${ol}" stroke-width=".7"/>`;
    const face = 'M28.5 34 C28.5 16 71.5 16 71.5 34 C71.5 50 62 60 50 60 C38 60 28.5 50 28.5 34Z';
    s += `<path d="${face}" fill="url(#${id}s)" stroke="${ol}" stroke-width=".9"/>`;
    s += `<path d="M30 40 C32 54 42 60 50 60 C58 60 68 54 70 40 C66 52 58 57 50 57 C42 57 34 52 30 40Z" fill="${sk2}" opacity=".35"/>`;   // мягкая тень скулы
    s += `<ellipse cx="35.5" cy="49" rx="5" ry="2.8" fill="url(#${id}k)" opacity="${emo === 'shy' || emo === 'happy' ? 1 : .55}"/><ellipse cx="64.5" cy="49" rx="5" ry="2.8" fill="url(#${id}k)" opacity="${emo === 'shy' || emo === 'happy' ? 1 : .55}"/>`;
    s += `<path d="M49.4 46 Q50 47.4 51 46.4" stroke="${ol}" stroke-width=".9" fill="none" opacity=".8"/>`;

    // Глаза: 4 формы × блики 3 вида
    const ev = a.eyes || 0, hl = a.eyeHl || 0;
    const dims = [{ rx: 6.2, ry: 7.4, fl: [-7.4, -3] }, { rx: 6.6, ry: 6, fl: [-7.8, -4.4] }, { rx: 6.2, ry: 6.8, fl: [-7, 0.6] }, { rx: 6, ry: 6.2, fl: [-7, -1.8] }][ev];
    const rot = { sad: -9, angry: 9, neutral: 0, happy: 0, surprised: 0, shy: -3 }[emo] || 0, sc = emo === 'surprised' ? 1.1 : 1, gx = emo === 'shy' ? 1.3 : 0;
    [[41, 1], [59, -1]].forEach(([cx, sd]) => {
      const { rx, ry, fl } = dims, ir = rx * .72, iy = ry * .88;
      s += `<g transform="translate(${cx} 41) scale(${sd * sc} ${sc}) rotate(${rot})">`;
      s += `<ellipse rx="${rx}" ry="${ry}" fill="#fdfbff" stroke="${dark}" stroke-width=".6"/>`;
      s += `<g clip-path="url(#${id}c${sd})"><ellipse cx="${gx}" cy=".6" rx="${ir}" ry="${iy}" fill="url(#${id}i)" stroke="${ei1}" stroke-width=".7"/><ellipse cx="${gx}" cy=".8" rx="${ir * .46}" ry="${iy * .5}" fill="#0c0a10"/>`;
      if (hl === 0) s += `<circle cx="${gx - 2}" cy="-2.4" r="2" fill="#fff"/><circle cx="${gx + 2}" cy="2.6" r="1" fill="#fff" opacity=".9"/>`;
      else if (hl === 1) s += `<ellipse cx="${gx - 2.2}" cy="-2" rx="1.6" ry="2.4" fill="#fff"/><path d="M${gx + 2} 1.4 l.6 1.5 1.5.6-1.5.6-.6 1.5-.6-1.5-1.5-.6 1.5-.6z" fill="#fff"/><circle cx="${gx + 2.4}" cy="-3" r=".7" fill="#fff"/>`;
      else s += `<ellipse cx="${gx - 2}" cy="-1.8" rx="1.2" ry="2.8" fill="#fff"/><ellipse cx="${gx + 1.8}" cy="-1.2" rx=".8" ry="1.8" fill="#fff" opacity=".85"/><circle cx="${gx + 2}" cy="3" r=".8" fill="#fff" opacity=".8"/>`;
      s += `<ellipse cx="${gx}" cy="${iy - 2}" rx="${ir * .75}" ry="1.6" fill="${ei2}" opacity=".5"/></g>`;
      if (ev === 3) s += `<path d="M${-rx - 1} ${-ry * .1} Q0 ${-ry * 1.3} ${rx + 1} ${-ry * .1} L${rx + 1} ${-ry - 2} L${-rx - 1} ${-ry - 2}Z" fill="${sk2}" opacity=".85"/>`;
      s += `<path d="M${-rx - .4} -.2 Q0 ${-ry * 1.28} ${rx + .4} -.2" stroke="${dark}" stroke-width="2" fill="none"/><path d="M${-rx - .4} -.2 L${fl[0]} ${fl[1]}" stroke="${dark}" stroke-width="1.5" fill="none"/>`;
      s += `<path d="M${-rx * .7} ${ry * .8} Q0 ${ry * 1.06} ${rx * .7} ${ry * .8}" stroke="${ol}" stroke-width=".6" fill="none" opacity=".6"/></g>`;
    });
    // clipPath для радужки (по форме глаза)
    s = s.replace('</defs>', `<clipPath id="${id}c1"><ellipse rx="${dims.rx}" ry="${dims.ry}"/></clipPath><clipPath id="${id}c-1"><ellipse rx="${dims.rx}" ry="${dims.ry}"/></clipPath></defs>`);

    // Брови: 3 типа × выражение
    const B = { neutral: [31, 31], happy: [29.5, 30], sad: [28.6, 32.8], angry: [33, 28.6], surprised: [26.6, 27], shy: [29.8, 31.6] }[emo] || [31, 31];
    const bw = [1.5, 1.2, 2.5][a.brow || 0], bc = U.shade(hair, -0.15), arc = (a.brow || 0) === 1 ? 0 : 1.6;
    const brow = (cx, sd) => `<path d="M${f1(cx - 5 * sd)} ${B[1]} Q${cx} ${f1(Math.min(B[0], B[1]) - arc)} ${f1(cx + 5 * sd)} ${B[0]}" stroke="${bc}" stroke-width="${bw}" fill="none"/>`;
    s += brow(41, 1) + brow(59, -1);

    // Рот: neutral/улыбка/грусть + выражения
    const m0 = ['<path d="M46 52 Q50 52.8 54 52" stroke="#8a4a4a" stroke-width="1.3" fill="none"/>', '<path d="M45.5 51.5 Q50 55.5 54.5 51.5" stroke="#8a4a4a" stroke-width="1.4" fill="none"/>', '<path d="M46 53.4 Q50 50.6 54 53.4" stroke="#8a4a4a" stroke-width="1.4" fill="none"/>'][a.mouth == null ? 1 : a.mouth];
    const mo = {
      neutral: m0,
      happy: '<path d="M44.5 50.6 Q50 59 55.5 50.6Z" fill="#8a2f3a" stroke="#6a2230" stroke-width=".8"/><path d="M46.6 55 Q50 52.8 53.4 55 Q50 57 46.6 55Z" fill="#ff8c9a"/>',
      sad: '<path d="M46 54 Q50 50.2 54 54" stroke="#8a4a4a" stroke-width="1.5" fill="none"/>',
      angry: '<path d="M45.5 53.6 Q50 50.6 54.5 53.6" stroke="#8a3a3a" stroke-width="1.8" fill="none"/>',
      surprised: '<ellipse cx="50" cy="53" rx="2.8" ry="3.6" fill="#7a2a34" stroke="#5a1c26" stroke-width=".7"/>',
      shy: '<path d="M46.5 52.6 Q48 54 50 52.6 Q52 54 53.5 52.6" stroke="#8a4a4a" stroke-width="1.3" fill="none"/>'
    }[emo] || m0;
    s += `<g class="mouth" style="transform-box:fill-box;transform-origin:50% 40%">${mo}</g>`;
    if (emo === 'shy') s += `<path d="M62 30 q2 3 0 5 q-2-2 0-5z" fill="#9ad8ff" opacity=".8"/>`;
    if (emo === 'angry') s += `<path d="M64 24 l3-2 -1 3 3 1-4 1z" fill="#e4572e" opacity=".9"/>`;

    s += front;
    // Аксессуары (комбинируются)
    if (a.phones) s += `<path d="M27 40 C25 4 75 4 73 40" stroke="#2d2d34" stroke-width="3.4" fill="none"/><rect x="22.5" y="35" width="8" height="14" rx="4" fill="#2d2d34" stroke="#14101a" stroke-width=".7"/><rect x="69.5" y="35" width="8" height="14" rx="4" fill="#2d2d34" stroke="#14101a" stroke-width=".7"/><rect x="24.5" y="37.5" width="4" height="9" rx="2" fill="#f3a712"/><rect x="71.5" y="37.5" width="4" height="9" rx="2" fill="#f3a712"/>`;
    if (a.cap) { const cc = C.TOP[(a.topC + 3) % 10], c2 = U.shade(cc, -0.28); s += `<path d="M26.5 31 C24 4 76 4 73.5 31Z" fill="${cc}" stroke="${c2}" stroke-width=".9"/><path d="M33 14 Q50 5 67 14" stroke="#fff" stroke-width="2" fill="none" opacity=".3"/><path d="M24 32 Q50 24 76 32 Q81 39 66 38 Q50 33 34 38 Q19 39 24 32Z" fill="${c2}" stroke="${U.shade(cc, -0.5)}" stroke-width=".8"/><circle cx="50" cy="8" r="2" fill="${c2}"/>`; }
    if (a.glasses) s += `<circle cx="41" cy="41" r="8.4" fill="rgba(190,225,255,.18)" stroke="#2a2630" stroke-width="1.5"/><circle cx="59" cy="41" r="8.4" fill="rgba(190,225,255,.18)" stroke="#2a2630" stroke-width="1.5"/><path d="M49.4 40 Q50 38.6 50.6 40 M32.6 39 L28.5 37.5 M67.4 39 L71.5 37.5" stroke="#2a2630" stroke-width="1.3" fill="none"/><path d="M36 37 L39 34" stroke="#fff" stroke-width="1.2" opacity=".6"/>`;
    s += `</g>`;   // конец группы головы
    if (armsFront) s += arms;
    s += `</g>`;
    const vb = o.portrait ? '22 6 56 56' : '0 0 100 140';
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}" width="100%" height="100%">${s}</svg>`;
  },

  // Картинка для рисования на canvas (кэшируется по внешности и эмоции)
  image(a, emo) {
    const key = JSON.stringify(a) + (emo || '');
    let im = this.cache[key];
    if (!im) {
      const svg = this.svg(a, { emo }).replace('width="100%" height="100%"', 'width="200" height="280"');
      im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
      this.cache[key] = im;
      if (Object.keys(this.cache).length > 80) delete this.cache[Object.keys(this.cache)[0]];
    }
    return im;
  }
};

/* ---------------- Редактор персонажа ---------------- */
G.Custom = {
  el: null, cb: null, pose: 'neutral',
  // Описание опций: chip — выбор из названий, sw — цветовая палитра
  OPTS: [
    { k: 'body', t: 'chip', n: 3, l: 'cust.body', p: 'body' }, { k: 'skin', t: 'sw', c: 'SKIN', l: 'cust.skin' },
    { k: 'hair', t: 'chip', n: 8, l: 'cust.hair', p: 'hair' }, { k: 'hairC', t: 'sw', c: 'HAIR', l: 'cust.hairC' },
    { k: 'eyes', t: 'chip', n: 4, l: 'cust.eyes', p: 'eyes' }, { k: 'eyeC', t: 'sw', c: 'EYE', l: 'cust.eyeC' },
    { k: 'eyeHl', t: 'chip', n: 3, l: 'cust.eyeHl', p: 'hl' }, { k: 'brow', t: 'chip', n: 3, l: 'cust.brow', p: 'brow' }, { k: 'mouth', t: 'chip', n: 3, l: 'cust.mouth', p: 'mouth' },
    { k: 'top', t: 'chip', n: 5, l: 'cust.top', p: 'top' }, { k: 'topC', t: 'sw', c: 'TOP', l: 'cust.topC' },
    { k: 'bottom', t: 'chip', n: 4, l: 'cust.bottom', p: 'bottom' }, { k: 'botC', t: 'sw', c: 'BOT', l: 'cust.botC' }
  ],
  open(cb) {
    this.cb = cb; this.close(true);
    const el = this.el = document.createElement('div'); el.className = 'overlay custom-screen show';
    document.getElementById('ui').appendChild(el);
    this.render();
    el.addEventListener('click', e => this.click(e));
    el.addEventListener('input', e => {
      if (e.target.id === 'cu-name') { G.custom.name = e.target.value.slice(0, 14) || '—'; this.preview(); }
    });
    el.addEventListener('change', e => {
      if (e.target.id === 'cu-pron') G.custom.pron = e.target.value;
      if (e.target.id === 'cu-voice') G.custom.voice = +e.target.value;
    });
  },
  close(silent) {
    if (this.el) { this.el.remove(); this.el = null; }
    if (!silent) { G.Save.saveCustom(); G.Char.cache = {}; if (G.UI) G.UI.refreshAvatar(); if (this.cb) this.cb(); }
  },
  render() {
    const t = k => G.I18n.t(k), a = G.custom;
    let h = `<div class="glass panel cust"><h2>${t('cust.title')}</h2><div class="cust-body">
<div class="cust-prev"><div class="cp-full" id="cp-full"></div><div class="cp-por" id="cp-por"></div><div class="cp-emo" id="cp-emo"></div>
<div class="chips poses">${G.Char.POSES.map(p => `<button class="chip ${this.pose === p ? 'on' : ''}" data-pose="${p}">${t('pose.' + p)}</button>`).join('')}</div></div>
<div class="cust-opts">
<label>${t('cust.name')}<input id="cu-name" type="text" maxlength="14" value="${G.U.esc(a.name)}"></label>
<label>${t('cust.pron')}<select id="cu-pron">${['he', 'she', 'they'].map(p => `<option value="${p}" ${a.pron === p ? 'selected' : ''}>${t('pron.' + p)}</option>`).join('')}</select></label>
<label>${t('cust.voice')}<select id="cu-voice">${[0, 1, 2].map(v => `<option value="${v}" ${a.voice === v ? 'selected' : ''}>${t('voice.' + v)}</option>`).join('')}</select></label>`;
    this.OPTS.forEach(o => {
      h += `<div class="opt"><span>${t(o.l)}</span><div class="chips">`;
      if (o.t === 'chip') for (let i = 0; i < o.n; i++) h += `<button class="chip ${a[o.k] === i ? 'on' : ''}" data-k="${o.k}" data-v="${i}">${t(o.p + '.' + i)}</button>`;
      else G.C[o.c].forEach((c, i) => { h += `<button class="sw ${a[o.k] === i ? 'on' : ''}" data-k="${o.k}" data-v="${i}" style="background:${c}"></button>`; });
      h += `</div></div>`;
    });
    h += `<div class="opt"><span>${t('cust.acc')}</span><div class="chips">${['cap', 'glasses', 'phones'].map(k => `<button class="chip ${a[k] ? 'on' : ''}" data-tg="${k}">${t('acc.' + k)}</button>`).join('')}</div></div>
</div></div><div class="row"><button class="btn" data-a="rand">🎲 ${t('cust.random')}</button><button class="btn primary" data-a="done">${t('cust.done')}</button></div></div>`;
    this.el.innerHTML = h; this.preview();
  },
  preview() {
    if (!this.el) return;
    const a = G.custom, f = this.el.querySelector('#cp-full'); if (!f) return;
    const emo = { neutral: 'neutral', happy: 'happy', sad: 'sad', angry: 'angry', surprised: 'surprised', thinking: 'shy' }[this.pose];
    f.innerHTML = G.Char.svg(a, { pose: this.pose, emo });
    this.el.querySelector('#cp-por').innerHTML = G.Char.svg(a, { portrait: true, emo: 'happy' });
    this.el.querySelector('#cp-emo').textContent = a.name + ' · ' + G.I18n.t('pron.' + a.pron);
  },
  click(e) {
    const b = e.target.closest('button'); if (!b) return;
    G.Audio.sfx('click');
    const a = G.custom;
    if (b.dataset.pose) { this.pose = b.dataset.pose; this.render(); }
    else if (b.dataset.k) { a[b.dataset.k] = +b.dataset.v; this.render(); }
    else if (b.dataset.tg) { a[b.dataset.tg] = !a[b.dataset.tg]; this.render(); }
    else if (b.dataset.a === 'rand') {
      const r = n => (Math.random() * n) | 0;
      Object.assign(a, { body: r(3), skin: r(8), hair: r(8), hairC: r(10), eyes: r(4), eyeC: r(8), eyeHl: r(3), brow: r(3), mouth: r(3), top: r(5), topC: r(10), bottom: r(4), botC: r(8), cap: Math.random() < 0.25, glasses: Math.random() < 0.25, phones: Math.random() < 0.25 });
      this.render();
    } else if (b.dataset.a === 'done') this.close();
  }
};
