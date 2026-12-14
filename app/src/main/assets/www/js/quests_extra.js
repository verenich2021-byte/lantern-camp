/* quests_extra.js — +15 квестов, убирающих «пустоту»: 5 побочных, 5 микро-квестов, 5 сюжетных вставок + повторяемый «d_chat» (гарантия активной цели).
   Формат: {id, type, stages:[{t, who|loc|obj|item, n, hr:[от,до], scene, topic}], trig:{d,dmax,hr,rel,flag,q}, reward:{rel,items,flags}, onComplete}
   Название/описание/этапы — в lang: q.<id>.{t,d,s[]}; сцены — scenes.<id>. Слоты времени: утро 6–12, день 12–17, вечер 17–21, ночь 21–2. */
(function () {
  const X = [
    // ---------- 5 побочных (доступны с 1-го дня) ----------
    { id: 's4', type: 'side', trig: { d: 1 }, stages: [{ t: 'pickup', item: 'firewood', n: 3 }], reward: { rel: { viktor: 4 } }, done: 's4_done' },
    { id: 's5', type: 'side', trig: { d: 1 }, stages: [{ t: 'pickup', item: 'flower', n: 3 }, { t: 'talk', who: 'dasha', scene: 's5_dasha' }], reward: { rel: { dasha: 4 } } },
    { id: 's6', type: 'side', trig: { d: 1 }, stages: [{ t: 'talk', who: 'artem', scene: 's6_artem' }, { t: 'talk', who: 'lena', scene: 's6_lena' }], reward: { rel: { artem: 2, lena: 3 } } },
    { id: 's7', type: 'side', trig: { d: 2 }, stages: [{ t: 'pickup', item: 'berries', n: 3 }, { t: 'talk', who: 'dasha', scene: 's7_dasha' }], reward: { rel: { dasha: 5 } } },
    { id: 's8', type: 'side', trig: { d: 1, hr: [20, 2] }, stages: [{ t: 'use', obj: 'pier_end', hr: [20, 3], scene: 's8_pier' }], reward: { rel: { sonya: 3 }, flags: ['stars_seen'] } },
    // ---------- 5 микро-квестов (находка / разговор / действие) ----------
    { id: 'mq1', type: 'micro', trig: { d: 1, hr: [6, 12] }, stages: [{ t: 'visit', loc: 'trail', hr: [6, 12] }, { t: 'visit', loc: 'plaza' }], reward: { rel: { viktor: 3 } } },
    { id: 'mq2', type: 'micro', trig: { d: 1, hr: [11, 20] }, stages: [{ t: 'chat', who: 'artem', topic: 'food' }], reward: { rel: { artem: 3 }, items: ['coin'] } },
    { id: 'mq3', type: 'micro', trig: { d: 2, hr: [16, 21] }, stages: [{ t: 'use', obj: 'pier_end', hr: [17, 21], scene: 'mq3_pier' }], reward: { rel: { sonya: 3 } } },
    { id: 'mq4', type: 'micro', trig: { d: 1, hr: [21, 2] }, stages: [{ t: 'use', obj: 'fire', hr: [21, 3] }], reward: { rel: { kirill: 2 }, flags: ['insomnia'] } },
    { id: 'mq5', type: 'micro', trig: { d: 2 }, stages: [{ t: 'pickup', item: 'feather', n: 1 }, { t: 'chat', who: 'kirill' }], reward: { rel: { kirill: 3 }, items: ['shell'] } },
    // ---------- 5 сюжетных вставок между главами (короткие сцены с выбором) ----------
    { id: 'ins1', type: 'insert', trig: { d: 1, dmax: 2, hr: [17, 2] }, stages: [{ t: 'use', obj: 'fire', hr: [17, 3], scene: 'ins1' }], reward: { flags: ['ins1_done'] } },
    { id: 'ins2', type: 'insert', trig: { d: 3, hr: [20, 2], q: { m2: 'any' } }, stages: [{ t: 'visit', loc: 'tents', hr: [20, 3], scene: 'ins2' }], reward: { flags: ['ins2_done'] } },
    { id: 'ins3', type: 'insert', trig: { d: 4, hr: [17, 2] }, stages: [{ t: 'use', obj: 'fire', hr: [17, 3], scene: 'ins3' }], reward: { flags: ['ins3_done'] } },
    { id: 'ins4', type: 'insert', trig: { d: 5, hr: [8, 18] }, stages: [{ t: 'talk', who: 'sonya', scene: 'ins4' }], reward: { flags: ['ins4_done'] } },
    { id: 'ins5', type: 'insert', trig: { d: 6, hr: [17, 23] }, stages: [{ t: 'visit', loc: 'canteen', hr: [17, 23], scene: 'ins5' }], reward: { flags: ['ins5_done'] } },
    // ---------- Повторяемый квест-«страховка»: если активных нет, выдаётся снова ----------
    { id: 'd_chat', type: 'side', rep: true, stages: [{ t: 'chat', who: '*' }], reward: {}, onComplete: who => { if (who && G.Game.S.rel[who] != null) G.Game.addRel(who, 2); } }
  ];
  X.forEach(d => G.Quests.DEF.push(d));
})();
