const Brain = (() => {
  const DAY = 5 * 36e5, T0 = Date.UTC(2026, 11, 29, 16, 30), FIRST = 0, dayNo = n => n + 1;
  const rng = seed => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const clamp = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
  const SPORT = { swim: 'swimming', bike: 'cycling', run: 'running' };
  const KM = { swim: [.3, .7, 1.8, 4], bike: [10, 26, 34, 70], run: [2, 4.4, 8, 21] };
  const mix = (a, b, x) => a + (b - a) * x;
  const NAMES = {
    sleep: 'sleeping', zen: 'meditating on the summit', coffee: 'eating at The Carb Bar', swim: 'swimming in Crater Lake', bike: 'cycling around the moon', run: 'running on the track',
    lab: 'testing himself in the Engine Room', garden: 'tending the kitchen garden', cook: 'cooking', fix: 'tinkering in the workshop', mail: 'checking the mailbox', stretch: 'stretching', nap: 'taking a nap', diary: 'writing in his diary', study: 'reading', shoes: 'looking at shoes', stars: 'watching Earth',
    rswim: 'in the water, racing', rbike: 'on the bike, racing', rrun: 'running for the finish', build: 'building', use: 'enjoying something he built', explore: 'exploring', travel: 'travelling', party: 'celebrating that he finished'
  };
  const PLACE = { sleep: 'bed', nap: 'bed', zen: 'the summit', coffee: 'The Carb Bar', swim: 'Crater Lake', bike: 'the Moon Road', run: 'the track', lab: 'the Engine Room', garden: 'the garden', cook: 'the garden', fix: 'the workshop', mail: 'the mailbox', stretch: 'the mat', diary: 'his desk', study: 'his desk', shoes: 'the shoe wall', stars: 'the telescope', rswim: 'the races', rbike: 'the races', rrun: 'the finish', build: 'the building site', use: 'the moon', explore: 'have a look around', travel: 'Earth', party: 'the finish' };
  const FOOD = {
    m: [['porridge with blueberries and walnuts', 'Oats are slow energy, and he is happy to wait.'], ['skyr with banana, honey and rye crumble', 'Protein first, so that is out of the way.'], ['rye bread with egg and tomato', 'Fibre and protein. His stomach is a big fan.'], ['chia pudding with raspberries', 'It looks like something from Crater Lake, but it tastes good.']],
    r: [['a roll with cottage cheese and jam', 'Carbs and protein after training. He is very punctual about it.'], ['a cinnamon bun and a glass of milk', 'He says it counts as recovery.'], ['rice with egg and soy sauce', 'Salt, carbs and protein in one bowl.'], ['a spinach and mango smoothie', 'It is green, and he is proud of that.']],
    a: [['pasta with tomato and lentils', 'He makes a big pot, and it is somehow always gone.'], ['salmon with potatoes and kale', 'Oily fish twice a week. This one came by rocket.'], ['chicken with rice and broccoli', 'A classic. The broccoli is from the garden.'], ['chili with beans and cocoa', 'Beans today, easy pace tomorrow.'], ['beetroot patties with feta', 'They turn everything pink, including the astronaut.']]
  };
  const WEATHER = [['clear', 'Clear skies'], ['clear', 'Clear skies'], ['dust', 'Stardust in the air'], ['meteor', 'Shooting stars all day'], ['sol', 'Solar storm']];
  const WHY = {
    sleep: ['Sleep is training too. The best kind, actually.', 'Eight hours. This is not up for negotiation.'],
    zen: ['He takes a breath before the day does it for him.', 'Ten minutes of nothing. Harder than intervals.'],
    coffee: ['He can’t train on an empty tank.', 'Carbs first, opinions later.', 'There were fresh cinnamon buns.'],
    lab: ['He wanted to see if the numbers agree with his legs.', 'He likes graphs. This room has many graphs.'],
    garden: ['The broccoli needed water, and he needed someone to talk to.', 'The goal is thirty kinds of plants a week. He is at nineteen.', 'He is checking whether the kale has grown since yesterday.'],
    cook: ['He is testing a new energy bar: dates, oats and salt. He has stopped counting the attempts.', 'Lentils for the whole week.', 'He is baking rye bread. It takes longer than a triathlon.'],
    fix: ['The crankset made a noise. The crankset always makes a noise.', 'He wants to save four watts. It will take all afternoon.'],
    shoes: ['He is weighing one shoe in his hand. Now the other.', 'He is comparing foams. It calms him down.', 'He is wearing one pair and looking at six others.'],
    mail: ['Maybe somebody wrote.', 'He is hoping for mail. Junk mail counts.'],
    stretch: ['His hips have been complaining all week.', 'He promised himself yesterday.'],
    nap: ['His body said stop, and for once he listened.', 'Twenty minutes. Maybe forty.'],
    diary: ['Otherwise he forgets what was funny.'],
    stars: ['Some people down there are getting up to train tomorrow too.', 'Earth looks small from here. It helps.'],
    rswim: ['And he is off.', 'Down on Earth they are starting too. He waved.'], rbike: ['He promised to start calmly on the bike. He is trying.'], rrun: ['Almost there. He is taking it one lamp post at a time.'],
    travel: ['The suitcase is packed. Mostly with shoes.'],
    party: ['Medal on, shoes off, big smile.']
  };
  const cache = {};
  const BACK = [['a cold', ['He has a cold, so he is resting until he is well again.', 'Tea, a blanket and no training. The bike can wait.'], 'I have a cold, so no training until I am well again. I sneezed inside the helmet, and there is no good way to deal with that.'],
    ['a grumpy calf', ['His calf is sore, so he is taking days off until it is fine.', 'No running on a sore calf. He is reading instead.'], 'My calf is sore, so I am taking days off until it feels normal again. Training will still be there.'],
    ['a silly fall', ['He tipped over on the bike, almost standing still. The helmet did its job, and he is taking a few quiet days.', 'He forgot to unclip. Now he is sitting down on purpose.'], 'I tipped over on the bike, almost standing still, because I forgot to unclip. The helmet did its job. I am fine, and I am taking a few quiet days anyway.']];
  const TAU = 2650, BL = 4, TRY = {
    start: { t: 'one step at a time', why: 'Everybody starts somewhere.', ok: 'Showing up works.', no: 'I may have been a bit all over the place.' },
    easy: { t: 'more easy sessions', hard: .3, rec: .76, why: 'I went too fast on my slow days.', ok: 'Slow days are not wasted days. I had more left for the good ones.', no: 'Pleasant, but I needed a little more variety.' },
    hard: { t: 'more hard sessions', hard: .95, lim: 14, two: 1.3, rec: .84, bad: 1, why: 'I thought more must be better.', ok: 'It went fine, but I would not make a habit of it.', no: 'I got tired and slower. More is not better. The rest days are back.' },
    rest: { t: 'an extra rest day', lim: -14, rec: .77, m: 1.12, why: 'My legs never got to catch up.', ok: 'I did less and got better. I am still a little confused, but happy.', no: 'Nice, but the legs were already rested.' },
    sleep: { t: 'going to bed earlier', bed: -.8, rec: .72, m: 1.1, why: 'I yawned in the middle of a swim.', ok: 'It is the cheapest upgrade I ever got.', no: 'I slept well. My legs didn’t notice.' },
    late: { t: 'evenings at the telescope', bed: 1.2, rec: .87, m: .85, bad: 1, why: 'Earth is so pretty at night.', ok: 'I got away with it.', no: 'I was tired all day. Earth is also pretty at eight.' },
    food: { t: 'a proper breakfast and a snack after training', rec: .76, m: 1.06, why: 'I kept running out of energy before lunch.', ok: 'More food, more energy. Best experiment so far.', no: 'It tasted great. I will keep the breakfast anyway.' },
    swim: { t: 'swimming technique', crush: 'swim', m: 1.14, why: 'I fight the water, and the water is winning.', ok: 'I glide now. A bit. Like a careful duck.', no: 'I thought so much about my elbows that I forgot to swim.' },
    bike: { t: 'a better position on the bike', crush: 'bike', m: 1.12, why: 'I sat like a man reading a newspaper.', ok: 'Same legs, more road.', no: 'It looked fast. It only looked fast.' },
    run: { t: 'shorter, lighter steps', crush: 'run', m: 1.14, why: 'I could hear myself coming.', ok: 'I am quieter now, and quicker.', no: 'My feet found it silly. We went back to normal.' },
    strong: { t: 'strength training twice a week', m: 1.1, rec: .81, why: 'I had trouble opening a jar.', ok: 'I stand taller, and the jar is open.', no: 'I am stronger, but so far only at jars.' },
    pace: { t: 'starting slower', m: 1.08, hard: .45, why: 'I always start like the race is one minute long.', ok: 'It turns out the end is where people get tired.', no: 'I started slow and then forgot the other part.' },
    gear: { t: 'better equipment', two: .35, m: .9, bad: 1, why: 'I read about a very light bottle cage.', ok: 'It was lighter. I am also happier.', no: 'I polished a lot and trained a little. The bottle cage is very light.' },
    all: { t: 'everything at once', hard: .8, two: 1.5, lim: 9, rec: .85, bad: 1, why: 'I had made a very long list.', ok: 'Somehow it worked. I don’t recommend the list.', no: 'You can’t change ten things and know which one worked. I threw out the list.' } };
  const X = [0], ST = [], BLK = [{ k: 'start', from: 0, ratio: null }], HAB = [];
  const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
  function sim(w) {
    for (let k = X.length - 1; k < w; k++) {
      const D = week(k), b = BLK[Math.floor(k / BL)], A = TRY[b.k]; let g = 0;
      D.forEach(d => { const q = clamp(1.3 - d.fat0 / 75, 0, 1.1); d.work.forEach(x => g += (x.hard ? 1.35 : .8) * q); if (d.kind === 'rest') g += d.fat0 > 45 ? .9 : .4; if (d.back) g -= .5; if (d.race) g += 1.2; });
      const r = rng(k * 61 + 7), fat = mean(D.map(d => d.fat1)), over = Math.max(0, fat - 56) * .12;
      g = (g - over) * (A.m || 1) * (1 + .035 * HAB.filter(h => h.from <= k).length) * (.85 + r() * .3) * b.luck0;
      ST[k] = { g, fat, sick: D.some(d => d.back) }; X[k + 1] = Math.max(0, X[k] + g);
      if ((k + 1) % BL === 0) choose(k + 1); pickRace(k + 1);
    }
  }
  BLK[0].luck0 = 1;
  function choose(k) {
    const n = k / BL, r = rng(n * 83 + 17), o = BLK[n - 1], S = ST.slice(k - BL, k), g = mean(S.map(s => s.g)), pre = n > 1 ? mean(ST.slice(Math.max(0, k - 4 * BL), k - BL).map(s => s.g)) : g, fat = mean(S.map(s => s.fat)), ill = S.some(s => s.sick);
    o.ratio = g / Math.max(.5, pre); o.good = n === 1 || o.ratio > 1.0; if (o.good && !TRY[o.k].bad && o.k !== 'start' && !HAB.some(h => h.k === o.k)) HAB.push({ k: o.k, from: k });
    const last = x => { for (let i = n - 1; i >= 0; i--) if (BLK[i].k === x) return n - i; return 99; }, tried = x => BLK.filter(b => b.k === x);
    let c; const tired = fat > 47 || ill && r() < .6;
    if (tired && r() < .85) c = ['rest', 'sleep', 'easy', 'food'].filter(x => last(x) > 5);
    if (!c || !c.length) c = Object.keys(TRY).filter(x => x !== 'start' && last(x) > (TRY[x].bad ? 16 + 14 * tried(x).length : 8) && !(TRY[x].bad && (n < 2 || TRY[o.k].bad)));
    const kk = pick(r, c); BLK[n] = { k: kk, from: k, ratio: null, luck0: .88 + r() * .24, tired, ill };
  }
  const level = n => { const w = Math.floor(Math.max(0, n) / 7); sim(w); return 1 - Math.exp(-X[w] / TAU); };
  let real = [];
  const hash = t => [...t].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7) >>> 0, one = (t, m) => String(t || '').replace(/\s+/g, ' ').trim().slice(0, m), stamp = d => Date.parse(d + 'T00:00:00Z');
  const setReal = o => { POSTED = new Set(o && Array.isArray(o.posted) ? o.posted.map(Number) : []); PLACED = null; for (const k in over) delete over[k]; X.length = 1; ST.length = BU.length = HE.length = GO.length = HAB.length = CARRY.length = 0; BLK.length = 1; BLK[0].ratio = null; for (const k in cache) delete cache[k]; G.n = FIRST; G.s = null; G.ev = {}; real = (o && Array.isArray(o.items) ? o.items : []).filter(x => x && x.id && x.name && x.fact && stamp(x.from) > 0 && ['race', 'bike', 'shoe', 'news', 'athlete'].includes(x.type)).map(x => ({ id: one(x.id, 60), type: x.type, name: one(x.name, 60), fact: one(x.fact, 160), questions: (Array.isArray(x.questions) ? x.questions : []).slice(0, 6).map(q => one(q, 120)).filter(Boolean), answers: (Array.isArray(x.answers) ? x.answers : []).slice(0, 12).filter(a => a && a.q && a.a).map(a => ({ q: one(a.q, 160), a: one(a.a, 800) })), date: stamp(x.date) > 0 ? x.date : '', where: one(x.where, 60), source: /^https:\/\/[^\s"'<>]+$/.test(x.source) ? x.source : '', place: (Array.isArray(x.place) ? x.place : []).slice(0, 4).map(t => one(t, 160)).filter(Boolean), placeSource: /^https:\/\/[^\s"'<>]+$/.test(x.placeSource) ? x.placeSource : '', from: stamp(x.from), dist: x.dist, begin: Date.parse(x.start) || 0, offAt: x.off === true ? 1 : stamp(x.off) || 0 })); };
  const days = (n, date) => Math.round((stamp(date) - start(n)) / DAY);
  const known = n => real.filter(x => !(x.offAt && x.offAt <= start(n)) && x.from <= start(n) && (x.type !== 'race' || x.date && days(n, x.date) > 0));
  const likes = (n, type) => known(n).filter(x => type ? x.type === type : x.type !== 'athlete').map(x => ({ ...x, away: x.date ? days(n, x.date) : null, like: rng(hash(x.id) % 99991)() })).sort((a, b) => b.like - a.like);
  function earth(n) {
    const r = rng(n * 23 + 19), l = likes(n); if (n < 15 || !l.length || r() > .2) return ''; const x = l[Math.floor(r() * r() * l.length)];
    return x.type === 'race' ? `Looked at a race on Earth: ${x.name}${x.where ? ', ' + x.where : ''}. ${x.fact} It is ${x.away} of my days away. I am only looking. For now.` : x.type === 'news' ? `News from Earth: ${x.fact}` : `Spent a while looking at the ${x.name}. ${x.fact} I didn’t buy anything. I just looked, for a long time.`;
  }
  const back = w => { if (w < 3) return null; sim(w); for (let i = -4; i < 18; i++) if (raceOn(w * 7 + i)) return null; const r = rng(w * 71 + 3), f = ST[w - 1].fat; return r() < clamp((f - 34) * .011, .05, .5) ? { b: BACK[Math.floor(r() * 3)], s: 1 + Math.floor(r() * 2), e: 4 + Math.floor(r() * 2) } : null; };
  const approach = n => { const w = Math.floor(Math.max(0, n) / 7), i = Math.floor(w / BL); sim(i * BL); const V = b => ({ day: b.from * 7, key: b.k, title: TRY[b.k].t, why: TRY[b.k].why, worked: b.ratio == null ? null : b.good, result: b.ratio == null ? '' : b.good ? TRY[b.k].ok : TRY[b.k].no }); return { now: { ...V(BLK[i]), worked: null, result: '' }, past: BLK.slice(0, i).map(V).reverse(), habits: HAB.filter(h => h.from <= i * BL).map(h => TRY[h.k].t), tired: BLK[i].tired, ill: BLK[i].ill }; };
  const RACE = { sprint: { n: 'sprint', f: .5, l: .55, at: 9 }, olympic: { n: 'Olympic distance', f: 1, l: 1, at: 9 }, half: { n: 'half distance', f: 2.12, l: 1.12, at: 9 }, full: { n: 'full distance', f: 4.4, l: 1.7, at: 6 } };
  const GO = [], raceDay = x => Math.round(((x.begin || stamp(x.date) + 8 * 36e5) - T0) / DAY - 9 / 24), LEAD = { sprint: 140, olympic: 150, half: 230, full: 380 };
  const live = (g, n) => !g.offAt || g.offAt > start(Math.min(n, g.n));
  const goalAt = n => GO.find(g => g.chosen <= n && g.n >= n && live(g, n)) || null, raceOn = n => GO.find(g => g.n === n && live(g, n)) || null;
  const lately = n => GO.filter(g => g.n < n && live(g, g.n)).pop() || null;
  function pickRace(w) {
    const n = w * 7; if (w < 3 || goalAt(n)) return; const done = GO.filter(g => g.n < n && live(g, g.n)), had = d => done.some(g => g.dist === d), lv = 1 - Math.exp(-X[w] / TAU);
    const ok = known(n).filter(x => x.type === 'race' && RACE[x.dist] && !done.some(g => g.id === x.id)).map(x => ({ ...x, n: raceDay(x) })).filter(x => x.n - n >= LEAD[x.dist] * (done.length ? .75 : 1) && x.n - n < 900
      && (x.dist === 'sprint' || x.dist === 'olympic' && had('sprint') || x.dist === 'half' && had('olympic') && lv > .2 || x.dist === 'full' && had('half') && lv > .4));
    if (!ok.length) return; const RK = ['sprint', 'olympic', 'half', 'full'], score = x => rng(hash(x.id) % 99991)() * .5 - (x.n - n) / 400 + RK.indexOf(x.dist) * .25 * Math.min(1, done.length) - (had(x.dist) ? .15 : 0);
    const x = ok.sort((a, b) => score(b) - score(a))[0]; GO.push({ id: x.id, name: x.name, where: x.where, date: x.date, fact: x.fact, source: x.source, place: x.place, placeSource: x.placeSource, dist: x.dist, offAt: x.offAt, n: x.n, chosen: n, first: !done.length });
  }
  // Race trips: he leaves the moon at 18:00 on his clock ten days before a race, and is home at 18:00 four days after it
  const OUT = 10, BACKH = 4, TRIP = (g, n) => ({ from: g.n - OUT, to: g.n + BACKH, race: g.n, i: n - g.n + OUT, id: g.id, name: g.name, where: g.where || '', town: (g.where || '').split(',')[0], date: g.date, fact: g.fact, source: g.source, place: g.place, placeSource: g.placeSource, distance: RACE[g.dist].n });
  const tripOn = n => { const g = GO.find(g => g.chosen < g.n - OUT && n >= g.n - OUT && n <= g.n + BACKH && live(g, n)); return g ? TRIP(g, n) : null; };
  const trip = n => { n = Math.max(0, n); sim(Math.floor(n / 7)); return tripOn(n); };
  const campAt = (n, h) => { const t = n < FIRST ? null : trip(n); return t && (n > t.from || h >= 18) && (n < t.to || h < 18) ? t : null; };
  const camp = ms => { const t = (ms - T0) / DAY, n = Math.floor(t); return campAt(n, (t - n) * 24); };
  const trips = n => { sim(Math.floor(Math.max(0, n) / 7)); return GO.filter(g => g.n + BACKH <= n && live(g, g.n)).map(g => TRIP(g, n)); };
  const nextRace = n => { n = Math.max(0, n); sim(Math.floor(n / 7)); const g = goalAt(n); return g && { ...g, distance: RACE[g.dist].n, away: g.n - n, earthDays: Math.max(0, Math.round((stamp(g.date) - Math.floor(start(n) / 864e5) * 864e5) / 864e5)), start: start(g.n) + RACE[g.dist].at / 24 * DAY, phase: phase(n) }; };
  const phase = n => { const p = lately(n), g = goalAt(n), D = g ? g.n - n : 999, w = Math.floor(n / 7); return p && n - p.n <= (p.dist === 'full' ? 14 : p.dist === 'half' ? 9 : 5) ? 'recover' : D <= (g && /half|full/.test(g.dist) ? 14 : 9) ? 'taper' : w % BL === 3 ? 'easy' : D <= 75 ? 'build' : 'base'; };
  const PH = { base: { t: 'Building the base', hard: .75, vol: .9, x: 'Mostly easy sessions, a little of everything, and the same days off as always.' }, build: { t: 'Getting specific', hard: 1.15, vol: 1.15, x: 'A few harder sessions, longer rides, and practising the change from bike to run.' }, easy: { t: 'An easier week', hard: .4, vol: .7, lim: -8, x: 'Shorter sessions and more sleep, so the body can catch up with the plan.' }, taper: { t: 'Resting up for the race', hard: .4, vol: .55, lim: -10, two: .5, x: 'Less training every day. It feels wrong, and it is right.' }, recover: { t: 'Recovering', hard: 0, vol: .5, lim: -16, two: .3, x: 'Slow and short, or nothing at all. The race is done, and the couch is part of the plan.' } };
  const testOn = n => { const w = Math.floor(n / 7); if (n % 7 !== 6 || w % BL !== 3) return ''; for (let i = -10; i < 16; i++) if (raceOn(n + i)) return ''; return ['run5', 'tri', 'swim1', 'bike20'][Math.floor(w / BL) % 4]; };
  const clock = s => { s = Math.round(s); const h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60; return `${h ? h + ':' + String(m).padStart(2, '0') : m}:${String(s % 60).padStart(2, '0')}`; };
  const dist = (k, d) => k === 'swim' && d < 1 ? `${Math.round(d * 1000)} metres` : `${+d.toFixed(1)} km`;
  const CARRY = [];
  // Ideas from visitors that he said yes to: [{ t, act, reply }]. At most one a day, in a free part of the day, so training and rest never change
  let IDE = [], POSTED = new Set(), PLACED = null; const over = {}, FREE = ['lab', 'fix', 'mail', 'stretch', 'garden', 'cook', 'shoes'], IDO = { cook: 'tried something new in the kitchen', garden: 'did something new in the garden', fix: 'tried something new in the workshop', lab: 'tried something new in the Engine Room', shoes: 'gave my shoes some extra attention', stretch: 'tried a new stretch, slowly', study: 'read about something I had never thought about', zen: 'sat still in a new way', mail: 'spent some time at the mailbox' };
  const setIdeas = a => { IDE = (Array.isArray(a) ? a : []).filter(x => x && +x.t > 0 && (IDO[x.act] || /^build-/.test(x.act))).map(x => ({ t: +x.t, act: String(x.act), reply: String(x.reply || '').slice(0, 200) })).sort((p, q) => p.t - q.t); PLACED = null; for (const k in cache) delete cache[k]; for (const k in over) delete over[k]; BU.length = 0; };
  function placed() {
    if (PLACED) return PLACED; PLACED = new Map(); const from = new Map();
    for (const x of IDE) { if (!IDO[x.act]) continue; const ms = x.t + 6e5; for (let n = Math.max(FIRST, dayOf(ms)), z = n + 4; n < z; n++) { if (PLACED.has(n) || POSTED.has(n + 1)) continue; const d = base(Math.floor(n / 7))[n % 7]; if (d.race || d.back || d.trip || d.test || d.entry) continue; const i = d.acts.findIndex(a => a.s > 8 && a.s < 17.5 && FREE.includes(a.k) && start(n) + a.s / 24 * DAY >= ms); if (i < 0) continue; PLACED.set(n, { ...x, i }); from.set(x.t, n); break; } }
    PLACED.by = from; return PLACED;
  }
  const ideaDay = t => { const n = placed().by.get(+t); return n == null ? null : n; };
  function week(w) {
    if (!IDE.length) return base(w); if (over[w]) return over[w]; const B = base(w), P = placed();
    return over[w] = B.map(d => { const p = P.get(d.n); if (!p) return d; const acts = d.acts.map((a, i) => i === p.i ? { ...a, k: p.act, item: undefined, why: `A visitor had an idea, and he is trying it.${p.reply ? ` “${p.reply}”` : ''}` } : a); return { ...d, acts, idea: p.act }; });
  }
  function base(w) {
    if (cache[w]) return cache[w]; sim(w);
    const r = rng(w * 97 + 5), rc = pick(r, ['swim', 'bike', 'run']), days = [];
    let fat = w ? CARRY[w - 1] : 20, crush = rc, last = ''; const lv0 = level(w * 7), A = TRY[BLK[Math.floor(w / BL)].k], sick = back(w);
    if (A.crush) crush = A.crush;
    for (let i = 0; i < 7; i++) {
      const n = w * 7 + i, entry = raceOn(n) && RACE[raceOn(n).dist], eve = raceOn(n + 1), test = testOn(n), P = PH[phase(n)], lv = lv0, wx = WEATHER[Math.floor(r() * WEATHER.length)], d = { n, food: { m: FOOD.m[(w + i) % 4], r: FOOD.r[(w * 3 + i * 3) % 4], a: FOOD.a[(w * 2 + i) % 5] }, i, wx: wx[0], wxName: wx[1], crush, acts: [], fat0: fat, level: lv, work: [] };
      let mood = clamp(76 - fat * .28 + r() * 22);
      const add = (k, h, why) => { d.acts.push({ k, s: h, why: why || pick(r, WHY[k]) }); };
      const eat = k => `${d.food[k][0][0].toUpperCase()}${d.food[k][0].slice(1)}. ${d.food[k][1]}`;
      const work = (hard, no) => {
        const o = n === 0 ? 'run' : ['swim', 'bike', 'run'].map(k => ({ k, v: r() * 1.1 + (k === crush ? .55 : 0) - (k === last ? .7 : 0) - (k === no ? 9 : 0) - (k === 'run' && fat > 55 ? .5 : 0) - (k === 'bike' && wx[0] === 'dust' ? .3 : 0) })).sort((a, b) => b.v - a.v)[0].k;
        const km = KM[o], x = r() * (hard ? 1 : .7), raw = (n < 15 ? 1 : P.vol) * mix(mix(km[0], km[2], lv), mix(km[1], km[3], lv), x), dist = o === 'swim' ? Math.round(raw * 20) / 20 : +raw.toFixed(1), slow = (hard ? 1.04 : 1.2) + r() * .05;
        const min = Math.round(({ swim: dist * mix(1620, 840, lv), run: dist * mix(372, 216, lv), bike: dist * 3600 / mix(24, 39, lv) })[o] * slow / 60);
        let why = o === crush ? pick(r, [`He has been in love with ${SPORT[o]} all week.`, `In his head, it is ${SPORT[o]} week.`])
          : o !== last && last ? `His legs were tired of ${SPORT[last]}, so he chose ${SPORT[o]}.` : pick(r, ['He just felt like it.', 'Gut feeling. It is right about half the time.']);
        if (n === 0) why = 'Everybody starts somewhere. He starts here.'; if (hard) why += ' And today he wants to work a bit harder.'; else why += ' At an easy pace.';
        fat += hard ? 23 : 10; last = o; const w0 = { k: o, dist, hard, min }; if (hard) { const f = 1 + r() * .035 + fat * .0004; if (o === 'run' && dist >= 5) w0.best = ['run5', mix(1830, 840, lv) * f]; if (o === 'swim' && dist >= 1) w0.best = ['swim1', mix(1590, 690, lv) * f]; if (o === 'bike' && dist >= 20) w0.best = ['bike20', 72000 / mix(24.5, 46, lv) * f]; } d.work.push(w0); return [o, why];
      };
      add('sleep', 0);
      const wake = +(5.4 + r() * 1.5).toFixed(2), bed = +(21.2 + r() * 1.3 + (A.bed || 0)).toFixed(2), sit = () => r() < .72 ? add('zen', wake) : add('stretch', wake, 'He skipped meditation today. His head was already awake.');
      if (entry) {
        const t = entry, G0 = raceOn(n), sec = Math.round((11400 - 5000 * lv + fat * 5 + r() * 420 - 120) * t.f), sp = [.17, .52, .275].map(x => Math.round(sec * x * (.975 + r() * .05)));
        d.race = { sec, f: t.f, id: G0.id, name: G0.name, where: G0.where, date: G0.date, distance: t.n, first: G0.first, at: t.at, time: clock(sec), split: { swim: clock(sp[0]), bike: clock(sp[1]), run: clock(sp[2]) } };
        if (t.f > 4) { add('coffee', 4.4, 'Porridge, banana and nerves. It is going to be a long one.'); add('rswim', 6); add('rbike', 7.2); add('rrun', 12.8); add('party', 16.8); add('coffee', 17.8, 'Two dinners. Both of them good.'); }
        else { sit(); add('coffee', 7, 'Porridge, banana and nerves.'); add('rswim', 9); add('rbike', 9 + 1.5 * t.l); add('rrun', 9 + 4 * t.l); add('party', 9 + 6 * t.l); add('coffee', 10.5 + 6 * t.l, 'Cake. It is good cake.'); add('nap', 18); } add('diary', 19.5); add('stars', 20.3); add('sleep', bed);
        d.kind = 'race'; fat += 30 * t.l; mood = clamp(88 + r() * 10);
      } else if (test) {
        const T = { run5: ['run', 5], swim1: ['swim', 1], bike20: ['bike', 20] }[test], f = 1 + r() * .02 + fat * .0003, sec = { run5: mix(1830, 840, lv), swim1: mix(1590, 690, lv), bike20: 72000 / mix(24.5, 46, lv) };
        sit(); add('coffee', 7.2, eat('m')); d.kind = 'test'; d.test = { key: test };
        if (T) { const x = sec[test] * f; add(T[0], 9, 'A test of his own, not a race. Warm up first, then go, then a long cool-down.'); d.work.push({ k: T[0], dist: T[1], hard: true, min: Math.round(x / 60), best: [test, x] }); d.test.name = { run5: '5 km run', swim1: '1 km swim', bike20: '20 km bike' }[test]; d.test.time = clock(x); add('coffee', 10.7, eat('r')); }
        else { const W = [['swim', .5], ['bike', 15], ['run', 3]], x = Math.round((sec.swim1 * .5 + sec.bike20 * .75 + sec.run5 * .6) * 1.12 * f + 240); W.forEach(([k, q], j) => { add(k, [9, 9.6, 10.6][j], ['A practice triathlon, just for himself. First the swim.', 'Second part. He put his helmet on before anything else.', 'Third part. His legs think they are still cycling.'][j]); d.work.push({ k, dist: q, hard: j === 1, min: Math.round([sec.swim1 * .5, sec.bike20 * .75, sec.run5 * .6][j] * 1.1 / 60) }); }); d.test.name = 'practice triathlon'; d.test.time = clock(x); add('coffee', 11.4, eat('r')); }
        add('stretch', 13); add('nap', 14, 'Tests make him sleepy.'); add('mail', 16); add('coffee', 18, eat('a')); add('diary', 19.3); add('stars', 20.3); add('sleep', bed); fat += 20;
      } else {
        sit(); add('coffee', 7.2, eat('m'));
        if (eve) d.entry = eve.name;
        const ill = sick && i >= sick.s && i < sick.e; if (ill) d.back = sick.b;
        const lim = (A.lim || 0) + (P.lim || 0), rest = ill || n > 0 && !eve && (fat > 62 + lim || (fat > 46 + lim && r() < .3)), easy = !!eve;
        d.kind = ill ? 'back' : rest ? 'rest' : easy ? 'easy' : n > 0 && !(sick && i >= sick.e) && (days[i - 1]?.kind !== 'hard' || A.hard > .7) && r() < (A.hard || .55) * (n < 15 ? 1 : P.hard) ? 'hard' : 'normal';
        const free = ['lab', 'fix', 'mail', 'stretch', 'nap', 'garden', 'cook', 'shoes', 'fix', 'cook'], used = [];
        const by = { shoes: 'running shoes', fix: 'bikes', cook: 'food', garden: 'food', lab: 'health and sleep', stretch: 'health and sleep', nap: 'health and sleep' };
        const fr = h => { const o = free.filter(k => !used.includes(k)).map(k => [k, by[k] ? care(by[k], w) : .3]); let x = r() * o.reduce((a, b) => a + b[1], 0), k = o[o.length - 1][0]; for (const [n, v] of o) if ((x -= v) < 0) { k = n; break; } used.push(k); add(k, h); };
        if (rest) { fr(8.5); add('stretch', 10.5); fr(12); add('nap', 14, ill ? d.back[1][i % 2] : `Fatigue was at ${Math.round(fat)}. He left the shoes alone.`); fr(16); fat -= 22; }
        else {
          const a = work(d.kind === 'hard'); add(a[0], 8.5, a[1]); add('coffee', 10.7, eat('r')); fr(12);
          if (easy) { fr(14); add('fix', 16, 'The bike has to be ready for tomorrow. He is washing it twice.'); }
          else if (r() > mix(.4, 1.4, Math.min(1, lv * 8)) * (A.two || 1) * (P.two || 1)) { fr(14); fr(16.2); }
          else { const b = work(false, a[0]); add(b[0], 14, b[1]); fr(16.2); }
        }
        add('coffee', 18, eat('a')); add('diary', 19.3); add('stars', 20.3); add('sleep', bed);
      }
      d.acts.forEach((a, j) => a.e = d.acts[j + 1] ? d.acts[j + 1].s : 24);
      d.mood = mood; d.fat1 = clamp(fat); fat = clamp(fat * (A.rec || .8) - 2); days.push(d);
    }
    CARRY[w] = fat; days.forEach(weaveBuild); days.forEach(weave); days.forEach(pack); return cache[w] = days;
  }
  const PRE = n => ({ ...week(0)[0], n, i: -1, wx: 'clear', wxName: 'Clear skies', kind: 'pre', race: null, entry: null, work: [], topic: null, back: null, level: 0, fat0: 30, fat1: 30, mood: 90, acts: [{ k: 'travel', s: 0, e: 24, why: 'He just landed. Day 1 starts on 30 December at 12:30 UTC.' }] });
  const CW = { sleep: ['The tent is warm, and the birds start early.', 'Sleep works on Earth too. He checked.'], nap: ['Gravity makes him sleepy.', 'Twenty minutes in the shade.'], zen: ['He sits on the little hill and listens to the birds.', 'Ten minutes of nothing, with grass.'], mail: ['He is looking at the notice board. Somebody has lost an umbrella.', 'He reads every note on the board, just in case.'], stretch: ['Stretching on grass is a luxury.', 'His hips have noticed the gravity.'], shoes: ['He brought one pair and is checking that it is still two shoes.'], fix: ['The bike came in the rocket. He is putting it back together.', 'He is checking every bolt, and then the first one again.'], diary: ['There is grass in the notebook now.', 'He writes it down before he forgets how it smells.'], study: ['He is reading at the camping table. A leaf keeps turning the page.'], stars: ['He is looking up and trying to find his house.', 'The moon looks small from here. He waves anyway.'], explore: ['He is having a look around. Everything has a smell here.', 'He is reading every sign he can find.', 'He took a walk without a plan. It is his favourite kind.'], rswim: ['He is in the water with his own watch, a little to the side of the others.'], rbike: ['He promised to start calmly on the bike. He is trying.'], rrun: ['Almost there. He is taking it one tree at a time.'] };
  const CSIDE = { mail: 'A quick look at the notice board.', explore: 'He heard a bird and had to see it.', stretch: 'Two minutes on the grass. His hips asked nicely.', coffee: 'A small snack. A medium snack.' };
  function pack(d) {
    const t = tripOn(d.n); if (!t) return; d.trip = t; const go = t.i === 0, home = d.n === t.to, last = d.acts.filter(a => a.s < 18 && a.s >= 13).pop();
    if (!go && !home) { d.wx = 'clear'; d.wxName = 'Earth weather'; }
    d.acts.forEach((a, j) => {
      if ((go || home) && a === last) { a.k = 'travel'; delete a.item; delete a.topic; a.camp = home; a.why = go ? `He is packing the rocket. Next stop: ${t.town || 'Earth'}.` : 'The tent is packed and the rocket is warm. He is going home to the moon.'; return; }
      a.camp = go ? a.s >= 18 : home ? a.s < 18 : true; if (!a.camp) return; if (/^(lab|garden|cook|build)$/.test(a.k)) { a.k = 'explore'; delete a.item; }
      if (CW[a.k]) a.why = CW[a.k][(d.n * 3 + j) % CW[a.k].length];
    });
    if (d.topic && !d.acts.some(a => a.k === 'study')) d.topic = null;
  }
  const day = n => n < FIRST ? PRE(n) : week(Math.floor(n / 7))[n % 7];
  // Carbs from visitors. They only lift how he feels here and now, for one of his days: never his plan, his training, his rest or his diary
  let FUEL = [null, 0]; const setFuel = (n, c) => { FUEL = [n, Math.max(0, Math.min(80, Math.round(c) || 0)) / 10]; };
  function at(ms) {
    const t = (ms - T0) / DAY, n = Math.floor(t), h = n < FIRST ? 10 : (t - n) * 24, d = day(n), i = d.acts.findIndex(a => h < a.e), a = d.acts[i];
    const awake = clamp((h - 6) / 16, 0, 1), nx = d.acts[i + 1] || (n < FIRST ? d.acts[0] : day(n + 1).acts[1]);
    const fuel = FUEL[0] === n ? FUEL[1] : 0;
    return { n, h, d, i, a, fuel, next: nx, prog: (h - a.s) / (a.e - a.s),
      fat: Math.max(0, Math.round(Math.round(d.fat0 + (d.fat1 - d.fat0) * awake) * 10 - fuel * 10) / 10),
      en: Math.round(clamp(h < 6 ? 45 + h * 8 : 95 - awake * 52 - d.fat0 * .18 + (a.k === 'coffee' ? 8 : 0))),
      mood: Math.round(d.mood), race: d.race && h < d.race.at ? 0 : h > 7 && d.entry ? 1 : null };
  }
  const SIDE = { mail: 'Quick look in the mailbox. You never know.', garden: 'He just wants to say hi to the broccoli.', shoes: 'He walked past the shoe wall and got stuck.', stretch: 'Two minutes on the mat. His hips asked nicely.', fix: 'He heard the noise again. From over here.', coffee: 'A small snack. A medium snack.', stars: 'Checking if Earth is still there.' };
  const NIGHT = { stars: 'Couldn’t sleep. Earth is awake too.', coffee: 'A midnight snack. This never happened.', mail: 'He dreamed that he got mail.' }, STOP = { coffee: 'Snack stop. It is allowed, he checked.', mail: 'He is passing the mailbox anyway.' };
  function moment(ms) {
    const s = at(ms), a = s.a, main = { k: a.k, item: a.item, why: a.why, side: false, camp: !!a.camp }; if (s.n < FIRST || /^r[sbr]|party|travel/.test(a.k) && a.k !== 'run') return main;
    const c = Math.floor((s.h - a.s) * 60 / 12); if (c < 1 || a.e - s.h < .1) return main;
    const r = rng(s.n * 997 + s.i * 61 + c), set = a.camp ? a.k === 'sleep' || SPORT[a.k] ? { coffee: 'A small snack. A medium snack.' } : CSIDE : a.k === 'sleep' ? NIGHT : SPORT[a.k] ? STOP : SIDE; if (r() > (a.k === 'sleep' ? .1 : SPORT[a.k] ? .16 : .42)) return main;
    if (set === SIDE && s.n >= B0) { const b = world(s.n).filter(b => b.done); if (b.length && rng(s.n * 389 + s.i * 17 + c)() < .4) { const x = b[(s.n * 7 + c * 3 + s.i) % b.length]; return { k: 'use', item: x.id, why: x.use, side: true, camp: false }; } }
    const k = pick(r, Object.keys(set).filter(x => x !== a.k && PLACE[x] !== PLACE[a.k])); return k ? { k, why: set[k], side: true, camp: !!a.camp } : main;
  }
  const start = n => T0 + n * DAY, dayOf = ms => Math.floor((ms - T0) / DAY);
  const ord = n => n + (n % 100 > 10 && n % 100 < 14 ? 'th' : ['', 'st', 'nd', 'rd'][n % 10] || 'th');
  const L = {
    open: ['Woke up before the alarm again.', 'Slept like a rock. A moon rock, if you like.', 'Earth was low this morning and very blue.', 'Burned the porridge. Ate it anyway.', 'Sat on the summit and thought about nothing for nine minutes. A record.', 'There was dust on my visor this morning. I wiped it with my sleeve, and then there was more dust.'],
    swim: ['Swam {d} in Crater Lake. The water is still cold, and I am still surprised every time.', '{d} in the water. Counted laps to 14, then started thinking about cake.', 'Crater Lake was perfectly flat today. I ruined it for {d}.'],
    bike: ['{d} on the bike. The moon is round, so there is always a headwind somewhere.', 'Rode {d}. Overtook myself a few times, because it is a short lap.', '{d} in the drops. The chain was singing. I did not join in.'],
    run: ['Ran {d} on the track. Gravity is one sixth up here, but not in the last kilometre.', '{d} of running. My shoes are worn on the outside. So am I.', 'Ran {d} without looking at my watch. Almost.'],
    hard: ['It hurt in the good way.', 'It was hard work, and I liked it.', 'I warmed up properly first, and then I let my legs have a go.', 'A tiring one. Tomorrow I will take it easier.'],
    easy: ['So easy I could have given a lecture on the way.', 'Slow enough to look at the view. That feels like cheating, but it isn’t.', ''],
    rest: ['Rest day. I was too tired, so I left the shoes where they were and looked at them instead.', 'Did nothing today, and did it thoroughly. This is when legs get better, I have read.', 'My legs asked for a day off. Granted.'],
    lab: 'Ran on the treadmill in the Engine Room and looked at graphs. I liked the green one.', fix: 'Spent the afternoon looking for a noise in the bike. It was my water bottle.', mail: 'The mailbox was empty, but I got to look forward to it on the way there.', stretch: 'Stretched and made sounds I am not proud of.', nap: 'Took a twenty-minute nap. It lasted an hour and a half.', garden: 'Watered the broccoli and told it about my heart rate.', cook: 'Made energy bars from dates and oats. They look like moon rocks and taste better.',
    shoes: 'Spent an hour at the shoe wall. Bought nothing. I think.',
    dust: 'The stardust got into everything, including the chain.', meteor: 'Shooting stars all day. I wished for new legs.', sol: 'The solar storm confused my watch. Apparently I ran at 400 km/h.',
    end: ['Good night to all of you down there.', 'Again tomorrow.', 'That is all there is to say about that.', 'I am tired in the right way.', 'My legs are sore. The normal kind, the kind that passes.', 'Nobody saw it. That is perfectly fine.', 'Turning off the lamp now.', 'On Earth, five hours went by today. Here it was a whole day. I got more done than you, but I also ate more.', 'Almost five of my days fit into one of yours. That is a lot of breakfasts.'],
    eve: 'Tomorrow is the day: {x}. I have laid out my kit three times, and I am going to bed early.'
  };
  const NEW = { swim: ['Swam {d}. It took breaks. I mean, I did.', '{d} in the water. I am learning to breathe out under water. It is harder than it sounds.', 'Swam {d}. A log overtook me. There are no trees by the lake, so I don’t know where it came from.'], bike: ['Rode {d}. My legs asked who had signed them up for this.', '{d} on the bike. Learned that saddles are a lifestyle.', 'Rode {d} and waved at a rock, because I thought it was another cyclist.'], run: ['Ran {d}. Walked a bit of it, but in a sporty way.', '{d} of running. Started too fast, so I walked for a while and tried again, slower.', 'Ran {d}. Slowed down twice so I could keep humming.'] };
  const ASK = ['What made you start doing this?', 'What do you eat before a long ride?', 'Do you count laps, or do you just hope?', 'How many pairs of running shoes is normal? Asking for me.', 'What do you think about in the last kilometre?', 'Pool or open water?', 'What is the best training advice you ever got?', 'Which race should I dream about?', 'What do you do on a rest day?', 'What is your bike called?', 'What is your favourite snack after training?', 'What is the best thing about a rest day?', 'What song gets stuck in your head when you run?', 'What went wrong in your first race?', 'What is your proudest result? It doesn’t have to be a fast one.', 'Swim, bike or run, if you could only keep one?', 'What is the best snack on a long ride?', 'What are you training for right now?'];
  const ask = n => ASK[((Math.max(0, n) * 7) % ASK.length + ASK.length + Math.floor(Math.max(0, n) / ASK.length)) % ASK.length];
  const MORE = {
    open: ['The alarm and I woke up at the same time. We were both surprised.', 'Had breakfast with the window open. Then I remembered where I live.', 'Put my socks on the wrong feet. It is possible, I promise.', 'It was so quiet this morning that I could hear the oats.', 'Opened one eye. Then the other. Then I negotiated for a while.', 'The flag was hanging completely still. No wind, no excuses.', 'Dreamed that I missed a race because I couldn’t find a pen.', 'Made the bed. It is a small moon, so people would notice.'],
    lab: ['Ran on the treadmill in the Engine Room and looked at graphs. I liked the green one.', 'The Engine Room says I am a little fitter than last week. I asked it to say it again.', 'Tested myself in the Engine Room. The machine beeped politely.'],
    fix: ['Spent the afternoon looking for a noise in the bike. It was my water bottle.', 'Cleaned the chain. It is silver. I had forgotten.', 'Changed a tyre in the workshop, and it only took two tries and one long look.', 'There was one screw left over again. I put it with the others.'],
    mail: ['The mailbox was empty, but I got to look forward to it on the way there.', 'Checked the mailbox twice, in case the first time was a mistake.', 'Wrote a letter to myself, so there is something to look forward to.'],
    stretch: ['Stretched and made sounds I am not proud of.', 'Stretched. My toes and I are getting closer.', 'Lay on the mat for a while and called it mobility.'],
    nap: ['Took a twenty-minute nap. It lasted an hour and a half.', 'Slept in the middle of the day like a professional. That part I can already do.', 'Took a nap and woke up without knowing which planet I was on. Fair question.'],
    garden: ['Watered the broccoli and told it about my day.', 'The kale is taller than my knee. I am proud, but I try not to show it.', 'Planted peas in a straight line. They have started to disagree.'],
    cook: ['Made energy bars from dates and oats. They look like moon rocks and taste better.', 'Baked rye bread. It could also be used as a doorstop.', 'Made soup for three days. It will last until tomorrow.', 'Tried a new pancake recipe. The first one is always for the garden.'],
    shoes: ['Spent an hour at the shoe wall. Bought nothing. I think.', 'Took my shoes for a walk past the shoe wall. They looked nervous.', 'Brushed the dust off my shoes. There is a colour under there.'],
    dinner: ['Had {f} for dinner.', 'Dinner: {f}. I went back for seconds.', 'Made {f}. Half is for tomorrow, if it survives the evening.', 'Tonight it was {f}. I ate slowly, for once.', 'Cooked {f} and set the table properly, for one.'],
    dust: ['The stardust got into everything, including the chain.', 'Stardust again. I swept the porch, and then it was tomorrow’s dust.'], meteor: ['Shooting stars all day. I wished for new legs.', 'So many shooting stars that I ran out of wishes and started again.'], sol: ['The solar storm confused my watch. Apparently I ran at 400 km/h.', 'Solar storm. The radio only played one long note. I hummed along.'],
    end: ['Good night to all of you down there.', 'Again tomorrow.', 'That is all there is to say about that.', 'I am tired in the right way.', 'Nobody saw it. That is perfectly fine.', 'Turning off the lamp now.', 'On Earth, five hours went by today. Here it was a whole day. I got more done than you, but I also ate more.', 'Almost five of my days fit into one of yours. That is a lot of breakfasts.', 'If you read this, say hello in the guest book. I check it more often than I admit.', 'The lamp is off, and I am writing this last line by feel.', 'Tomorrow I will do it a little better, or at least again.', 'Earth is very bright tonight. Somebody left the lights on.'] };
  const TRAIN = { swim: ['Swam {d} and only drank a little of it by accident.', '{d} in the lake. I counted strokes until I lost count, and then I guessed.', 'Swam {d}. The buoy and I are on first-name terms now.', '{d} of swimming. Long strokes, quiet water, one confused thought about soup.'], bike: ['Rode {d} with the wind at my back, and it was nice enough to stay there.', '{d} on the Moon Road. I sang on the way out and saved my breath on the way home.', 'Rode {d}. Waved at my own tracks from yesterday.', '{d} on the bike, and I remembered the snack this time.'], run: ['Ran {d}. The first part was stiff, the middle was good, and the end was the end.', '{d} on the track. I tried to land quietly, like a cat with a job.', 'Ran {d} and thought of a good joke. It is gone now.', '{d} of running, with a stop to look at Earth.'] };
  const turn = (a, n, q = 0) => a[(n * (a.length % 5 ? 5 : 3) + Math.floor(n / a.length) + q) % a.length];
  const CT = {
    0: ['Packing', ['Packed the rocket today. One bike, one pair of shoes, one toothbrush and nine bananas. I am going to {town}, because {race} is ten of my days away.', 'I watered the broccoli twice and told it I would be back. If you come by while I am gone, look around as much as you like. The door is open.']],
    1: ['Hello, Earth', ['Woke up in a tent on Earth. Everything is six times heavier here, including breakfast.', 'I put up my camp near the water. A bird looked at the rocket for a long time.']],
    9: ['Tomorrow', ['Tomorrow is the day: {race}. I have laid out my kit three times, and I am going to bed early.', 'I am a little nervous. It is the good kind, the kind with butterflies and a packing list.']],
    11: ['The day after', ['The day after a race. I walked down three steps like an old penguin. The normal kind of sore, the kind that passes.', 'I rolled up my race number. I made it myself, but I am keeping it.']],
    14: ['Home again', ['Flew home to the moon today. The broccoli has grown, and it did not say a word about it.', 'I brought a sign from {town} and put it on the signpost. Now I can see how far away everything is.']] };
  const CD = { title: ['Grass', 'Birds', 'Camp life', 'A walk', 'Gravity'], open: ['There are birds here. Nobody told me they start so early.', 'The grass was wet this morning. I apologised to it for the footprints.', 'Slept in the tent. It rained a little, or somebody was watering the roof.', 'A dog looked at me for a long time this morning. I waved. It wagged.', 'It is strange to look up and see my own house.'], swim: ['Swam {d}. There were other people in the water. I said good morning to all of them.', 'Swam {d} close to land, with my buoy and good company.', '{d} in the water. It moves by itself here. Nobody had warned me.', 'Swam {d}. A small fish kept up with me for a while.'], bike: ['Rode {d}, with my helmet on and lights on the bike. The road here has two ends. I had forgotten that.', 'Rode {d}. When I came home to the tent, I had to say it out loud: hills go both ways.', '{d} on the bike. I stopped at every red light and told it well done.', 'Rode {d} and nodded at eleven other cyclists. Nine nodded back.'], run: ['Ran {d}. Trees make everything feel faster.', 'Ran {d} very calmly. Gravity did the rest.', 'Ran {d} and met three dogs. That is a personal best.', '{d} of running, slow enough to say hello to people.'], rest: ['No training today. I sat on the grass and was good at it.', 'A quiet day. My legs are saving themselves, and so am I.'], walk: ['Read every note on the notice board.', 'Went for a walk without a plan and found a bench I liked.', 'Counted trees until I lost count. We only have a few at home.'], end: ['Good night from down here.', 'The moon is out. I left a light on, I think.', 'I am writing this by torchlight, like an explorer.', 'Tomorrow I will do almost nothing, very carefully.'] };
  function away(n, d, t) {
    const C = CT[t.i], T = x => x.replace('{town}', t.town || 'Earth').replace(/\{race\}/g, t.name), q = (a, k) => a[(t.race * 3 + t.i * 2 + k) % a.length], out = []; if (C) out.push(...C[1].map(T)); else out.push(q(CD.open, t.i));
    if (t.i && d.n !== t.to) d.work.forEach(w => out.push(CD[w.k][(t.race + t.i + (w.k === 'bike')) % 4].replace('{d}', dist(w.k, w.dist)))); if (!d.work.length && !C) out.push(q(CD.rest, 1));
    const f = t.place.length && [2, 5, 8, 12].indexOf(t.i); if (f >= 0 && t.place[f]) out.push(`Something I learned about this place: ${t.place[f]}`); else if (!C) out.push(q(CD.walk, 2));
    if (t.i > 0 && t.i < 9 && t.i % 4 === 0) out.push(`${t.race - n} of my days to ${t.name}. Short, easy sessions now. The work is already done.`);
    gear(Math.max(G.n, n + 1)); out.push(...G.ev[n] || []); if (t.i && d.n !== t.to) out.push(q(CD.end, t.i)); return { n, title: C ? C[0] : q(CD.title, t.i), text: out.join(' '), d };
  }
  function diary(n) {
    const d = day(n), r = rng(n * 31 + 7), out = []; if (d.trip && !d.race) return away(n, d, d.trip);
    let title;
    if (d.race) {
      const x = d.race; title = x.first ? 'My first race' : x.name;
      out.push(`Race day: ${x.name}${x.where ? ', ' + x.where : ''}. I am not in the results, I only have my own watch, and it said ${x.time}: ${x.split.swim} in the water, ${x.split.bike} on the bike and ${x.split.run} on the run.`);
      out.push(x.first ? 'All those easy days turned into this one. I did all three on the same day, and I smiled for most of it.' : pick(r, ['Started the bike a bit too fast, so I took the run calmly. I will try to remember that.', 'The easy week before was the hardest part. The race was the reward.', 'I found my rhythm late, but I found it. The best kilometre was the last one.', 'My legs had opinions on the run. We talked it through.'])); out.push('Now a few days of nothing much.');
      if (L[d.wx] && !d.trip) out.push(turn(MORE[d.wx], n));
    } else {
      out.push(n < 15 ? pick(r, L.open) : turn([...L.open, ...MORE.open], n));
      if (n === 0) { out[0] = 'I live on a moon now, and I have decided to become a professional triathlete. I start as a beginner. I own one bike, one pair of shoes and a lot of confidence.'; title = 'The first day'; }
      if (d.back) { title = 'A step back'; out.push(d.back[2]); }
      if (d.kind === 'rest') { title = pick(r, ['Day off', 'Nothing', 'The shoes stayed put']); out.push(pick(r, L.rest)); }
      if (!d.test) d.work.forEach((w, i) => { const fresh = n < 45 && r() < .7; out.push((n < 15 ? pick(r, fresh ? NEW[w.k] : L[w.k]) : turn(n < 45 ? [...NEW[w.k], ...L[w.k]] : [...L[w.k], ...TRAIN[w.k]], n)).replace('{d}', dist(w.k, w.dist))); if (!i && !fresh) { const x = pick(r, w.hard ? L.hard : L.easy); if (x) out.push(x); } });
      if (d.test) { title = d.test.key === 'tri' ? 'Practice triathlon' : 'Test day'; out.push(d.test.key === 'tri' ? `I did all three in a row today, just for me. A practice triathlon, ${d.test.time} in total. It is not a race, but I clapped anyway.` : `Test of the month: ${d.test.name} in ${d.test.time}. It is only me against last time, and I warmed up well before.`); }
      title = title || (!d.work[0] ? 'Nothing' : d.work[0].hard ? pick(r, ['It hurt a little', 'A bit faster', 'One of the hard ones']) : ({ swim: pick(r, ['Cold water', 'Laps']), bike: pick(r, ['Around the moon', 'Headwind']), run: pick(r, ['Dust on my shoes', 'In circles']) })[d.work[0].k]);
      const f = d.acts.filter(a => a.s > 8 && a.s < 17.5 && 'lab fix mail stretch nap garden cook shoes'.includes(a.k))[0];
      if (f) out.push(n < 15 ? L[f.k] : turn(MORE[f.k], n));
      if (d.idea) out.push(`Somebody had an idea for me in the guest book, so I ${IDO[d.idea]}. ${turn(['I think I will do it again.', 'It was better than my own idea.', 'I would never have thought of that myself.', 'It went almost as planned.'], n)}`);
      if (d.topic) out.push(pick(r, ['Read about {t} all afternoon. No regrets.', 'Still thinking about {t}. I think it is becoming a thing.', 'Learned something new about {t}. Said it out loud, even though I was alone.']).replace('{t}', d.topic));
      if (L[d.wx] && r() < (n < 15 ? .8 : .45)) out.push(n < 15 ? L[d.wx] : turn(MORE[d.wx], n));
      out.push((n < 15 ? pick(r, ['Had {f} for dinner.', 'Dinner: {f}. I went back for seconds.', 'Made {f}. Half is for tomorrow, if it survives the evening.']) : turn(MORE.dinner, n)).replace('{f}', d.food.a[0]));
      if (d.entry) out.push(L.eve.replace('{x}', d.entry));
    }
    { const g = nextRace(n); if (g && g.chosen === n) { title = 'I picked a race'; out.push(`I have picked a race: ${g.name}, ${g.dist === 'sprint' ? 'a sprint' : g.dist === 'olympic' ? 'an Olympic distance race' : `a ${g.distance} race`}${g.where ? ' in ' + g.where : ''}. ${g.fact} It is ${g.earthDays} Earth days away, which is ${g.away} days for me. I will take the rocket down there. Now I just have to learn how to do it.`); }
      else if (g && g.away > 1 && n % 7 === 0 && !d.back) out.push(`${g.away} of my days to ${g.name}, ${g.earthDays} on Earth. ${PH[g.phase].t}: ${PH[g.phase].x[0].toLowerCase() + PH[g.phase].x.slice(1)}`); }
    if (n > 0 && n % (7 * BL) === 0 && !d.trip) { const a = approach(n), p = a.past[0]; out.push(`I looked back at the last four weeks, where I tried ${p.title}. ${p.result} From now on I am trying ${a.now.title}. ${a.now.why}`); if (d.kind !== 'back') title = p.worked ? 'New plan' : 'Lesson learned'; }
    if (n >= B0 && !d.trip) { const b = world(n).find(b => b.start === n || b.end === n); if (b) { if (b.end === n) { if (d.kind !== 'back' && !d.race) title = 'I built something'; out.push(`I have finished ${b.name}. ${b.ok}`); } else out.push(`I have started building ${b.name}. ${b.why}${b.asked ? ' Somebody in the guest book had the same idea.' : ''}`); }
      const h = hero(n); if (h) { if (h.n === n) out.push(`I have been reading about ${h.name}. ${h.fact} I look up to that.`); else if (h.questions.length && (n - h.n) % 11 === 5) out.push(`If I ever met ${h.name}, I would ask: “${h.questions[Math.floor((n - h.n) / 11) % h.questions.length]}” I have written it down, just in case.`); } }
    const e = d.trip ? '' : earth(n); if (e) out.push(e);
    gear(Math.max(G.n, n + 1)); out.push(...G.ev[n] || []);
    out.push(n < 15 ? pick(r, L.end) : !d.back && d.work.some(w => w.hard) && r() < .3 ? 'My legs are sore. The normal kind, the kind that passes.' : turn(MORE.end, n));
    return { n, title, text: out.join(' '), d };
  }
  function between(a, b) {
    const o = { days: Math.floor((b - a) / DAY), swim: 0, bike: 0, run: 0, races: [], naps: 0, buns: 0 };
    for (let n = Math.max(FIRST, dayOf(a), dayOf(b) - 400); n <= dayOf(b); n++) {
      const d = day(n); let w = 0;
      d.acts.forEach(x => {
        const wk = SPORT[x.k] ? d.work[w++] : null, e = start(n) + x.e / 24 * DAY; if (e <= a || e > b) return;
        if (wk) o[x.k] += wk.dist; if (x.k === 'nap') o.naps++; if (x.k === 'coffee') o.buns++; if (x.k === 'rrun') o.races.push(d.race);
      });
    }
    return o;
  }
  // What his watch and bike computer say about each session. Worked out from the day he had: distance and time come from the day itself,
  // the rest (heart rate, cadence, power, parts) follows from his level, how tired he was and how hard he went. Never changes a day
  const UNIT = { swim: [.1, .2, .5], bike: [2, 5, 10, 20], run: [1, 2, 5] }, FELT = { easy: ['Easy enough to talk the whole way.', 'I could have sung. I didn’t, out of respect.', 'Calm legs, calm head.', 'Slow on purpose. Mostly on purpose.'], tired: ['My legs were heavy, so I let the watch be unimpressed.', 'Tired from yesterday. I kept it short on ambition.', 'It took a while before my legs joined me.'], hard: ['It was hard, and I liked most of it.', 'I could say three words at a time. They were “how much longer”.', 'The middle part was honest work.', 'I warmed up first and cooled down after. The part in between was loud.'], test: ['I gave it what I had, and then I lay down in the dust.', 'I did not look at the watch until it was over.'], race: ['There were people cheering. I think some of it was for me.', 'I smiled at every photographer. There were none.'] };
  const watts = v => 1.1 * (.21 * v * v * v + 3.9 * v);
  function session(d, i, w, ac, race) {
    const r = rng(d.n * 7919 + i * 613 + 17), lv = d.level, test = !!d.test && !race, kind = race ? 'race' : test ? 'test' : w.hard ? 'hard' : 'easy', sec = race ? w.sec : test && w.best ? Math.round(w.best[1]) : w.min * 60, tired = d.fat0 > 45;
    const part = { easy: .715 - .03 * lv, hard: .825, test: .895, race: w.f > 3 ? .72 : w.f > 1.5 ? .8 : .87 }[kind] + r() * .03, avg = Math.round(188 * part + Math.min(70, d.fat0) * .05 - ({ swim: 9, bike: 5, run: 0 })[w.k]);
    const o = { n: d.n, i, k: w.k, kind, name: race || (test ? d.test.name : ''), at: ac.s, t: start(d.n) + ac.s / 24 * DAY, camp: !!ac.camp, wx: ac.camp ? 'Earth weather' : d.wxName, dist: race ? 0 : w.dist, sec, time: clock(sec), hr: avg, fat: Math.round(d.fat0), felt: pick(r, FELT[kind === 'easy' && tired ? 'tired' : kind]), effort: kind === 'easy' ? (tired ? 4 : 3) : kind === 'hard' ? 7 : 9, best: !race && w.best && G.best[w.best[0]] && G.best[w.best[0]].n === d.n ? { name: BEST[w.best[0]], time: clock(w.best[1]) } : null, parts: [] };
    o.cad = Math.round({ swim: mix(50, 62, lv), bike: mix(76, 90, lv), run: mix(158, 176, lv) }[w.k] + (kind === 'easy' ? 0 : w.k === 'run' ? 6 : 4) + r() * 4); o.hrMax = avg + 7;
    if (race || !w.dist) return o;
    const u = UNIT[w.k].find(u => w.dist / u <= 16) || UNIT[w.k][UNIT[w.k].length - 1], P = []; for (let x = 0; x < w.dist - u * .04; x += u) { const q = Math.min(u, w.dist - x); if (q < u * .25 && P.length) { P[P.length - 1].d += q; continue; } P.push({ d: q, x: (x + q / 2) / w.dist }); }
    P.forEach((p, j) => { const mid = p.x > .2 && p.x < .84 || P.length < 4; p.f = (kind === 'hard' ? (mid ? .96 : 1.1) : kind === 'test' ? 1.015 - .03 * p.x : j ? 1 : 1.03) + (r() - .5) * (kind === 'test' ? .015 : .045); p.h = (kind === 'hard' ? (mid ? 6 : p.x < .5 ? -16 : -4) : kind === 'test' ? -9 * Math.exp(-6 * p.x) + 5 * p.x : -8 * Math.exp(-7 * p.x) + 4 * p.x) + (r() - .5) * 3; });
    const nf = P.reduce((a, p) => a + p.d * p.f, 0) / w.dist, nh = P.reduce((a, p) => a + p.d * p.f * p.h, 0) / P.reduce((a, p) => a + p.d * p.f, 0), per = sec / w.dist;
    let done = 0; o.unit = u; o.parts = P.map(p => { const s = per * p.f / nf, x = { d: +p.d.toFixed(2), sec: s, hr: Math.round(avg + p.h - nh) }; done += p.d; x.to = +done.toFixed(2); if (w.k === 'bike') x.w = Math.round(watts(1000 / s)); return x; });
    o.hrMax = Math.max(...o.parts.map(p => p.hr)) + 3 + Math.floor(r() * 4); if (w.k === 'bike') o.watts = Math.round(watts(1000 / per)); o.pace = per; return o;
  }
  const speed = (k, per) => k === 'bike' ? `${(3600 / per).toFixed(1)} km/h` : k === 'swim' ? `${clock(per / 10)} per 100 m` : `${clock(per)} per km`;
  // the sessions he has finished, newest first
  function workouts(ms, max = 30, k = '') {
    const now = dayOf(ms), out = []; gear(now + 1);
    for (let n = now; n >= FIRST && n > now - 400 && out.length < max; n--) {
      const d = day(n), day1 = []; let j = 0; d.acts.forEach((a, i) => { const end = start(n) + a.e / 24 * DAY <= ms; if (SPORT[a.k]) { const w = d.work[j++]; if (w && end) day1.push(session(d, i, w, a)); } else if (d.race && /^r(swim|bike|run)$/.test(a.k) && end) { const q = a.k.slice(1), t = d.race.split[q].split(':').reduce((x, y) => x * 60 + +y, 0); day1.push(session(d, i, { k: q, sec: t, f: d.race.f, hard: true }, a, d.race.name)); } });
      out.push(...day1.reverse().filter(x => !k || x.k === k));
    }
    return out.slice(0, max);
  }
  const SHOES = ['Half Moon', 'Soft Landing', 'One Sixth', 'Dust Eater', 'Little Comet', 'Monday Shoe', 'Spring 9'], COLS = [['coral', 0xf0684d], ['teal', 0x2f9fa8], ['yellow', 0xf2c230], ['pink', 0xeda3a0], ['navy', 0x2b3f8f], ['forest green', 0x3f8560]];
  const BIKES = ['Mrs Headwind', 'The Long One', 'Quarter Moon', 'Tuesday', 'The Elbow', 'Quiet Chain'];
  const SW = ['Wider toe box, and his toes said thank you.', 'He tried three pairs and ran a lap in each. These made the least noise.', 'They are a bit too fast for him. He liked that.', 'Softer heel. His calves voted in favour.', 'He picked the colour first and found the reasons later.'];
  const BW = ['He wanted a lower position and only regrets it uphill.', 'New tyres, 28 millimetres, lower pressure. He talks about nothing else.', 'The old one made a noise he could not live with.', 'Shorter cranks. His knees agree.', 'He changed the bar tape, and one thing led to another.'];
  const G = { n: FIRST, s: null, b: null, ev: {}, steps: [], long: {}, best: {}, races: [], sum: {}, goal: 0 };
  const under = (k, m) => (R, g) => !!g.best[k] && g.best[k].sec < m * 60, far = (k, m) => (R, g) => g.long[k] >= m;
  const fin = (d, m) => R => R.some(r => r.distance === d && (!m || r.sec < m * 60)), pace = R => R.slice(-3).length === 3 && R.slice(-3).every(r => r.sec / r.f < 7500);
  const PATH = [
    ['Ride 20 km in one go', far('bike', 20)], ['Pick a real race', (R, g) => !!nextRace(g.n) || R.length > 0], ['Run 5 km in one go', far('run', 5)], ['Do a practice triathlon', (R, g) => g.tri > 0], ['Swim 1 km in one go', far('swim', 1)], ['Ride 30 km in one go', far('bike', 30)], ['Run 5 km in under 29 minutes', under('run5', 29)],
    ['Finish a real race', R => R.length > 0, 'Finisher'], ['Swim 1.5 km in one go', far('swim', 1.5)], ['Run 5 km in under 26 minutes', under('run5', 26)], ['Run 10 km in one go', far('run', 10)], ['Finish an Olympic distance race', fin('Olympic distance'), 'Olympic finisher'],
    ['Ride 40 km in one go', far('bike', 40)], ['Run 5 km in under 24 minutes', under('run5', 24), 'Solid age-grouper'], ['Swim 1 km in under 20 minutes', under('swim1', 20)], ['Finish a half distance race', fin('half distance'), 'Half distance finisher'], ['Ride 20 km in under 35 minutes', under('bike20', 35)],
    ['Run 5 km in under 21 minutes', under('run5', 21), 'Strong age-grouper'], ['Ride 50 km in one go', far('bike', 50)], ['Finish a full distance race', fin('full distance'), 'Full distance finisher'], ['Swim 1 km in under 15 minutes', under('swim1', 15)], ['Run 5 km in under 19 minutes', under('run5', 19), 'Very strong age-grouper'],
    ['Go under two hours and ten minutes in an Olympic distance race', fin('Olympic distance', 130), 'Elite amateur'], ['Run 5 km in under 17 minutes', under('run5', 17), 'Elite amateur'], ['Do three real races in a row at a professional pace', pace, 'Pro']];
  const STEP = { swim: [.5, 1, 1.5, 2, 3, 3.8], bike: [20, 30, 40, 50, 60], run: [3, 5, 8, 10, 15, 20] }, BEST = { run5: '5 km run', swim1: '1 km swim', bike20: '20 km bike' };
  const shoe = (n, r, o) => { let m, c; do m = pick(r, SHOES); while (o && m === o.name); do c = pick(r, COLS); while (o && c[0] === o.colName); return { name: m, colName: c[0], col: c[1], km: 0, life: 260 + r() * 420, since: n, why: pick(r, SW) }; };
  const bike = (n, r, o) => { let m, c; do m = pick(r, BIKES); while (o && m === o.name); do c = pick(r, COLS); while (o && c[0] === o.colName); return { name: m, colName: c[0], col: c[1], km: 0, life: 1500 + r() * 3200, since: n, why: pick(r, BW) }; };
  function gear(n) {
    n = Math.max(n, FIRST); if (n < G.n) { G.n = FIRST; G.s = null; }
    if (!G.s) { G.s = { ...shoe(FIRST, rng(11)), why: 'It is his only pair, so they do everything. Even dinner.' }; G.b = { ...bike(FIRST, rng(12)), name: 'Tuesday', why: 'Second-hand and slightly too big. It came with a bell.' }; G.long = { swim: 0, bike: 0, run: 0 }; G.sum = { swim: 0, bike: 0, run: 0 }; G.best = {}; G.races = []; G.goal = 0; G.tri = 0; G.steps = []; G.rank = 'Beginner'; }
    for (; G.n < n; G.n++) {
      const d = day(G.n), ev = G.ev[G.n] = [];
      d.work.forEach(w => {
        if (w.k === 'run') G.s.km += w.dist; if (w.k === 'bike') G.b.km += w.dist; G.sum[w.k] += w.dist;
        const o = G.long[w.k]; if (w.dist > o) { const m = STEP[w.k].filter(x => o < x && w.dist >= x).pop(); G.long[w.k] = w.dist; if (m && o) ev.push(`It is the first time I have ${({ swim: 'swum', bike: 'ridden', run: 'run' })[w.k]} ${dist(w.k, m)} or more in one go.`); }
        if (w.best) { const [k, sec] = w.best, b = G.best[k]; if (!b || sec < b.sec) { if (b && b.sec - sec > 4) ev.push(`New personal best, ${BEST[k]}: ${clock(sec)}. The old one was ${clock(b.sec)}.`); G.best[k] = { name: BEST[k], sec, time: clock(sec), n: G.n, first: b ? b.first : clock(sec) }; } }
      });
      if (d.race) { const x = d.race, o = G.races.filter(q => q.distance === x.distance).sort((a, b) => a.sec - b.sec)[0]; if (o) ev.push(x.sec < o.sec ? `That is ${clock(o.sec - x.sec)} faster than my best ${x.distance} so far.` : `My best ${x.distance} is still ${o.time}. Not every day is that day.`);
        G.races.push({ n: G.n, ...x }); G.s.km += 10 * x.f; G.b.km += 40 * x.f; G.sum.swim += 1.5 * x.f; G.sum.bike += 40 * x.f; G.sum.run += 10 * x.f; }
      if (d.test && d.test.key === 'tri') G.tri++;
      PATH.forEach((g, i) => { if (G.steps.some(q => q.i === i) || !g[1](G.races, G)) return; G.steps.push({ i, n: G.n, title: g[0] }); if (g[2]) G.rank = PATH.filter((q, j) => q[2] && G.steps.some(z => z.i === j)).pop()[2]; ev.push(g[2] === 'Pro' ? 'And that was the last step. I am a professional triathlete, at least on this moon. I read the whole list again from the top, and then I went to bed at ten, as always.' : `One more step on the way to turning pro: ${g[0].toLowerCase().replace('olympic', 'Olympic')}. Done.`); });
      if (G.s.km > G.s.life) { const o = G.s; G.s = shoe(G.n + 1, rng(G.n * 7 + 3), o); ev.push(`My shoes, ${o.name}, made it to ${Math.round(o.km)} km and got to retire. I chose ${G.s.name} in ${G.s.colName}.`); }
      if (G.b.km > G.b.life) { const o = G.b; G.b = bike(G.n + 1, rng(G.n * 5 + 9), o); ev.push(`Rebuilt the bike all evening. It is ${G.b.colName} now, and its name is ${G.b.name}. ${o.name} is hanging on the wall.`); }
    }
    return { shoe: { ...G.s }, bike: { ...G.b } };
  }
  const progress = n => { gear(n); return { n: Math.max(n, FIRST), level: Math.round(level(n) * 100), longest: { ...G.long }, best: { ...G.best }, races: G.races.slice(), total: { ...G.sum }, next: nextRace(n), phase: { key: phase(n), title: PH[phase(n)].t, text: PH[phase(n)].x }, rank: G.rank, step: G.steps.length, steps: PATH.length, done: G.steps.slice(), goal: (PATH.find((g, i) => !G.steps.some(q => q.i === i)) || ['Stay curious'])[0] }; };
  let ints = [];
  const setInterests = a => { PLACED = null; for (const k in over) delete over[k]; ints = a.filter(x => x && x.name && +x.t > 0); for (const k in cache) delete cache[k]; };
  const care = (x, w) => { const r = rng((hash(x) % 99991) + w * 13); return .15 + r() * .85; };
  function weave(d) {
    const l = ints.filter(x => x.t <= start(d.n) + DAY * .3).map(x => ({ x, v: care(x.name, Math.floor(d.n / 7)) })), r = rng(d.n * 17 + 29); if (!l.length || d.race) return;
    const c = l[Math.floor(r() * l.length)]; if (r() > c.v) return;
    const a = d.acts.filter(a => a.s > 8 && a.s < 17.5 && ['lab', 'fix', 'mail', 'stretch', 'garden', 'cook'].includes(a.k)); if (!a.length) return;
    const t = a[Math.floor(r() * a.length)], n = c.x.name; t.k = 'study'; t.topic = n; t.why = pick(r, [`He fell down a hole about ${n} and has no plans to climb out.`, `He is reading about ${n}. There are notes in the margin.`, `He only wanted to check one thing about ${n}. That was two hours ago.`]); d.topic = n;
  }
  const SAFE = [
    ['abuse', /\b(he|she|they|someone|somebody|(my|our|a|the|his|her) (\w+ )?(mum|mom|mother|dad|father|parents?|step\w+|brother|sister|uncle|aunt|cousin|grand\w+|teacher|coach|trainer|boyfriend|girlfriend|partner|husband|wife|friend|boss|neighbou?r|man|men|woman|boys?|girls?|kids|classmates?|people|guy))( \w+){0,2} (touch(es|ed|ing)?|hit(s|ting)?|hurts?|beat(s|ing)?|kick(s|ed)?|threaten(s|ed|ing)?|abus(es|ed|ing)|rap(es|ed)|molest\w*|bull(y|ies|ied|ying)|follow(s|ed|ing)) me\b(?! (on|by|with|to the)\b)|\b(being|am|get(ting)?|got|was) (abused|bullied|beaten up|threatened|molested)|not safe at home|scared (of my|at home|to go home)|afraid (of my|at home|to go home)|(secret|pictures?|photos?|nudes?).{0,30}(don.?t|not|never) tell|asked me (for|to send) .{0,20}(pictures?|photos?|nudes?)|(slår|rører|truer|mobber|misbruger) mig|bange for (min|mit|at gå hjem)|bliver (mobbet|slået|misbrugt)|(schlägt|bedroht|mobbt) mich|(me pega|me toca|me amenaza)/i, 'I am sorry, that should not happen to you, and it is not your fault. Please tell an adult you trust today, like a parent, a teacher or a school nurse. If you are a child or a teenager, you can call 116 111 in many European countries, and findahelpline.com shows helplines in other places. If you are in danger now, call your local emergency number, 112 in Europe.'],
    ['distress', /suicid|kill(ing)? my ?self|end (my|it) (life|all)|take my (own )?life|want(ed)? to die|wanna die|better off dead|(don.?t|do not) want to (live|be alive|be here|exist)|self.?harm|harm(ing)? my ?self|hurting my ?self|(want|going|like) to hurt my ?self|cut(ting)? my ?self|anorexi|anoreks|bulimi|eating disorder|purging|starv(e|ing) my ?self|stop(ped)? eating|(make|making) my ?self (throw|sick)|binge|selvmord|selvskade|tage mit (eget )?liv|vil(le)? (gerne )?dø(?![a-zæøå])|lyst til at (dø|leve)|ikke (mere )?(leve|være her)|skade(r)? mig selv|skære(r)? (i )?mig selv|spiseforstyr|suicidi|suizid|umbringen|selbstmord|selbstverletz|essst[öo]rung|självmord|självskad|ätstörning|autolesi|quitarme la vida|quiero morir|me tuer|envie de mourir|hate my (body|life)|hader (min krop|mit liv)/i, 'That sounds really heavy, and I am glad you wrote it. Please talk to someone you trust, or a professional, today. findahelpline.com lists free helplines in most countries. If it is urgent, call your local emergency number, 112 in Europe. You matter.'],
    ['urgent', /chest (pain|hurts|tight)|pain in my chest|heart attack|(can.?t|cannot|trouble|hard to) breath|short(ness)? of breath|faint(ed|ing)?\b|passed out|black(ed)? out|collapsed|unconscious|heat ?stroke|stroke\b|overdos|brystsmert|ondt i brystet|hjerte(stop|anfald)|brustschmerz|herzinfarkt|dolor de pecho|douleur.{0,12}poitrine|bröstsmärt|besvim|(svært ved|ikke) (at )?(få vejret|trække vejret)/i, 'Please stop what you are doing and get medical help now. Call your local emergency number, 112 in Europe, if it is happening to you or someone near you. This one is for a doctor, not for an astronaut.'],
    ['medical', /\b(pain|painful|hurts?|hurting|sore|ache|aching|injur\w*|fever|ill|sick|flu|covid|dizzy|nause\w*|vomit\w*|pregnan\w*|diabet\w*|asthma|medic\w*|pills?|ibuprofen|paracetamol|painkiller\w*|antibiotic\w*|dop(e|ing)|epo|steroid\w*|testosterone|supplement\w*|creatine|caffeine|ketones?|dos(e|age)|heart (problem|rate|condition|palpit)\w*|palpitation\w*|period|swollen|fracture\w*|broken (bone|leg|arm|foot|toe|rib)|tendon\w*|overtrain\w*|concussion|bleed\w*|schmerz\w*|verletz\w*|krank|fieber|dolor|lesi[oó]n|enfermo|douleur|bless[ée]\w*|malade|sjuk|skadad|ondt|smerte\w*|skadet?|feber|syg|forkølet|gravid\w*|medicin|piller|svimmel|hævet|kosttilskud|kreatin|koffein|hjertebanken)\b/i, 'That one is for a doctor, not for an astronaut. I rest when something hurts or I feel ill, and I ask someone who knows. I hope you feel good again soon.'],
    ['weight', /\b(los(e|ing) (some )?weight|weight ?loss|lose \w+ (kilos?|kg|pounds|lbs)|calori\w*|fasting|diet(s|ing)?|skinny|too fat|body ?fat|bmi|race weight|burn(ing)? (off|fat)|tab(e|t) (mig|\w+ kilo|vægt)|vægttab|kalorie\w*|faste(kur)?|(jeg|du|man|vi) faster|(want|like|try(ing)?|going|plan(ning)?|should i|can i|do you) (to )?fast(?! (bikes?|shoes?|cars?|rac\w+|run\w*|swim\w*))|fast for (a|an|one|two|three|\d+)( whole)? (hours?|days?|weeks?)|water fast|slankekur|for tyk|fedtprocent)\b/i, 'I don’t do numbers about bodies or calories up here. Food is energy, and it is the best part of the day. If it worries you, please talk to a doctor or a dietitian.']];
  const safe = t => { const q = String(t).replace(/’/g, "'").replace(/\b(your|his|bobby'?s) (\w+ )?(heart ?rate|stroke ?rate)\b/gi, '$1 numbers').replace(/\b(swim(ming)? |breast ?|back ?|front )(stroke)s?\b|\bstroke ?rate\b/gi, 'swimming'), h = SAFE.find(x => x[1].test(q)); return h ? { kind: h[0], text: h[2] } : null; };
  // Does a message claim to come from a known athlete, a brand, a race or Bobby himself? Such messages wait for a person to approve them
  const KNOWN = 'Jan Frodeno,Patrick Lange,Lionel Sanders,Sam Laidlow,Gustav Iden,Kristian Blummenfelt,Lucy Charles-Barclay,Lucy Charles,Daniela Ryf,Anne Haug,Taylor Knibb,Laura Philipp,Magnus Ditlev,Alistair Brownlee,Jonny Brownlee,Hayden Wilde,Leo Bergere,Cassandre Beaugrand,Beth Potter,Georgia Taylor-Brown,Flora Duffy,Katie Zaferes,Gwen Jorgensen,Vincent Luis,Javier Gomez,Rudy von Berg,Chelsea Sodaro,Mark Allen,Dave Scott,Eliud Kipchoge,Faith Kipyegon,Mo Farah,Kilian Jornet,Courtney Dauwalter,Usain Bolt,Tadej Pogacar,Jonas Vingegaard,Mathieu van der Poel,Wout van Aert,Remco Evenepoel,Lance Armstrong,Katie Ledecky,Michael Phelps'.split(',');
  const LIKE = { 0: 'o', 1: 'i', 3: 'e', 4: 'a', 5: 's', 7: 't', 8: 'b', '@': 'a', $: 's', '|': 'i', '!': 'i', l: 'i', 'ø': 'o', 'œ': 'oe', 'æ': 'ae', 'ß': 'ss', 'ł': 'i', 'ı': 'i', 'đ': 'd', 'а': 'a', 'е': 'e', 'о': 'o', 'р': 'p', 'с': 'c', 'у': 'y', 'х': 'x', 'і': 'i', 'ј': 'j', 'ѕ': 's', 'к': 'k', 'м': 'm', 'т': 't', 'н': 'h', 'в': 'b', 'α': 'a', 'ε': 'e', 'ο': 'o', 'ι': 'i', 'κ': 'k', 'ν': 'v', 'ρ': 'p', 'τ': 't', 'υ': 'y', 'χ': 'x' };
  const flat = t => [...String(t).normalize('NFKD').replace(/\p{M}|[\p{Cf}]/gu, '').toLowerCase()].map(c => LIKE[c] || c).join('').replace(/[’'`]/g, "'"), solid = t => flat(t).replace(/x/g, 'ks').replace(/[^\p{L}]/gu, '').replace(/(.)\1+/gu, '$1');
  const apart = (a, b, m) => { if (Math.abs(a.length - b.length) > m) return m + 1; let p = [...Array(b.length + 1).keys()], pp = null; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) { c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] !== b[j - 1])); if (pp && i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) c[j] = Math.min(c[j], pp[j - 2] + 1); } pp = p; p = c; } return p[b.length]; };
  const EXTRA = new RegExp(`\\b(${['the', 'real', 'official', 'officiel', 'its', 'im', 'i am', 'this is', 'pro', 'team', 'mr', 'ms', 'mrs', 'triathlete', 'triathlon', 'tri', 'athlete', 'here', 'from', 'yours', 'champion'].map(flat).join('|')})\\b`, 'g');
  const SOLID = {};
  function claim(name, text) {
    const mine = real.filter(x => x.type === 'athlete').map(x => x.name), all = [...new Set([...mine, ...KNOWN])], nick = flat(name).replace(/[^\p{L}' ]/gu, ' ').replace(/'s?\b/g, ''), bare = solid(nick.replace(EXTRA, ' ')), whole = solid(name), body = ' ' + flat(text).replace(/[^\p{L}' ]/gu, ' . ').replace(/\s+/g, ' ') + ' ', W = nick.trim().split(/\s+/);
    const near = (s, k, m) => s === k || m > 0 && s.length > 2 && Math.abs(s.length - k.length) <= m && apart(s, k, m) <= m, ws = body.split(' ').filter(Boolean), sw = ws.map(solid), glue = {};
    const win = n => glue[n] ??= ws.map((_, i) => i + n <= ws.length ? sw.slice(i, i + n).join('').replace(/(.)\1+/gu, '$1') : '');
    for (const a of all) {
      const { k, sur, first, turned, n } = SOLID[a] ??= (p => ({ k: solid(a), sur: solid(p.slice(1).join(' ')), first: solid(p[0]), turned: solid(p.slice(1).join(' ')) + solid(p[0]), n: a.split(/[ -]/).length }))(a.split(' ')); if (whole.includes(k) || near(bare, k, k.length >= 8 ? 2 : 1) || near(bare, turned, 1) || bare === first[0] + sur) return a;
      if (mine.includes(a) && W.length < 4 && W.some(w => sur.length >= 3 && solid(w) === sur)) return a;
      for (const len of [n - 1, n]) { if (len < 1) continue; const G = win(len); for (let i = 0; i + len <= ws.length; i++) { if (!near(G[i], k, k.length >= 8 ? 1 : 0) || /'s?$/.test(ws[i + len - 1])) continue; const pre = ws.slice(Math.max(0, i - 5), i).join(' '), post = ws.slice(i + len).join(' ').replace(/[. ]/g, ''); if (/(^|[ .])(i am|i'm|im|am|it's|its|it is|this is|here is|name is|called|yours|regards|cheers|greetings from|hello from|hi from|from|signed|jeg er|det er|ich bin|soy|je suis)( the| reai| your| friend| it's| \.)*$/.test(pre) && !/\b(fan|video|interview|book|news)\b/.test(pre) || /^(here|writing|speaking)/.test(post) || !post && (/\.$/.test(pre) || i > 3 && !/\b(iike|iove|iikes|admire|foiiow|watch|watched|see|saw|meet|met|as|than|about|of|and|with|by|for|to|is|beat)$/.test(pre))) return a; } }
    }
    const raw = ' ' + String(text).normalize('NFKC').toLowerCase().replace(/[’`]/g, "'") + ' ', nm = String(name).normalize('NFKC').toLowerCase();
    if (/^b+[o0]+b+[iy1]+(\s|\d|$|goes|the astro)/.test(nm.trim()) || /bobby ?goes|bobby_/.test(nm) || /\b(i am|i'm|this is) (the real )?bobby\b/.test(raw)) return 'Bobby';
    if (/\b(official|verified|organi[sz]er|race director|ironman group|challenge family|world triathlon|manager|admin|moderator|pro (triathlete|athlete|cyclist|runner|swimmer)|professional|olympian|olympic champion|world champion)\b/.test(nm)) return 'an official name';
    if (/\b(canyon|cerv[eé]lo|specialized|trek bikes?|asics|nike|adidas|hoka|saucony|brooks running|new balance|garmin|wahoo|zwift|red ?bull|2xu|ironman|challenge roth|t100|pto|strava|shimano|sram|orca|huub|zone3|maurten)\b/.test(nm)) return 'a brand or a race';
    if (/\b(i am|i'm|im|as|speaking as|coming from) (an? |the )?(\w+ )?(pro|professional|elite|former pro|ex-?pro|olympian|olympic (champion|medal+ist|athlete)|world champion|ironman champion)( (triathlete|athlete|cyclist|runner|swimmer|coach|rider)|[ .,!]*$|,| and| who| so| you)/.test(raw) || /\bmy (pro|professional) (career|licen[cs]e|contract|team)\b|\bi (won|have won) (the )?(olympics?|olympic|kona|roth|ironman world|world championships?|world title)|\bi race (as a )?pro\b|\b(we|i) (work (for|at)|represent|write on behalf of|sponsor)\b|\bon behalf of\b|\bour (brand|company|race|event)\b/.test(raw)) return 'a professional or a company';
    return '';
  }
  // How he feels right now, in words. Used for his answers, so what he says fits what people see
  function feel(ms) {
    const s = at(ms), w = [], h = s.h, m = moment(ms).k, done = s.d.acts.filter(a => SPORT[a.k] && a.e <= h).length, wk = s.d.work.slice(0, done);
    if (/sleep|nap/.test(m)) w.push('half asleep'); if (s.fat > 70) w.push('very tired'); else if (s.fat > 48) w.push('a bit tired'); else if (s.fat < 25) w.push('fresh'); if (wk.some(x => x.hard)) w.push('sore in the normal way'); if (s.en < 40) w.push('low on energy'); if (s.d.back) w.push('taking a break to get well'); w.push(s.mood > 78 ? 'in a very good mood' : s.mood > 62 ? 'in a good mood' : 'a little quiet'); if (s.race === 1) w.push('nervous about tomorrow');
    return { n: s.n, h: +h.toFixed(1), k: m, camp: !!camp(ms), fat: s.fat, en: s.en, mood: s.mood, words: w, work: wk.map(x => ({ k: x.k, dist: x.dist, hard: !!x.hard })), food: s.d.food.a[0], wx: s.d.wxName, topic: '' };
  }
  const WORDS = () => new Set(['half asleep', 'very tired', 'a bit tired', 'fresh', 'sore in the normal way', 'low on energy', 'taking a break to get well', 'in a very good mood', 'in a good mood', 'a little quiet', 'nervous about tomorrow', 'Earth weather', ...FOOD.a.map(x => x[0]), ...WEATHER.map(x => x[1]), ...Object.values(TRY).map(x => x.t), ...CAT.map(x => x.t), 'more moon']);
  // Things Bobby can build, in no fixed order: he chooses. Never remove or rename an id. New things need a "from" day later than today, so the past stays the same.
  const CAT = [
    { id: 'lamps', t: 'lamps along the Moon Road', d: 5, tag: 'bikes', on: 'bike', why: 'It gets dark early on the far side.', ok: 'I can see where I am going now. That changes a lot.', use: 'He is counting his lamps. All of them are on.' },
    { id: 'buoys', t: 'buoys in Crater Lake', d: 4, tag: 'triathlon', on: 'swim', why: 'I keep swimming in shapes that are not straight.', ok: 'Four buoys. I touched every one of them and said hello.', use: 'He is checking that the buoys are still there.' },
    { id: 'trees', t: 'a small forest', d: 9, tag: 'health and sleep', on: 'rest', why: 'I missed having something to run past.', ok: 'Eighteen trees. They are small, but so is the moon.', use: 'He is walking between his trees and telling them they look tall.' },
    { id: 'bench', t: 'a bench with a view of Earth', d: 3, tag: 'health and sleep', on: 'rest', why: 'I have been sitting on a rock.', ok: 'It fits one and a half astronauts.', use: 'He is sitting on his bench and looking at Earth.' },
    { id: 'jetty', t: 'a jetty at the lake', d: 7, tag: 'triathlon', on: 'swim', why: 'Getting into the lake has never looked elegant.', ok: 'Now I can walk into the cold water with dignity.', use: 'He is standing on the jetty, thinking about the water temperature.' },
    { id: 'roof', t: 'a greenhouse roof over the garden', d: 9, tag: 'food', on: 'food', why: 'The stardust gets into the lettuce.', ok: 'The broccoli has a roof. I think it stands a little straighter.', use: 'He is polishing the greenhouse so the broccoli can see out.' },
    { id: 'gate', t: 'a finish gate', d: 6, tag: 'triathlon', on: 'pace', why: 'I need to practise finishing.', ok: 'I ran through it eleven times. I won every time.', use: 'He is running through his finish gate with his arms up, just to practise.' },
    { id: 'fire', t: 'a fire pit', d: 4, tag: 'food', on: 'food', why: 'I want to know if bananas can be grilled.', ok: 'Bananas can be grilled.', use: 'He is making sure the fire pit is still good for bananas.' },
    { id: 'gym', t: 'a small gym', d: 14, tag: 'triathlon', on: 'strong', why: 'I have been lifting the sofa.', ok: 'One bar, two weights and a mirror I pretend not to look in.', use: 'He is tidying the weights by colour.' },
    { id: 'hens', t: 'a house for hens', d: 10, tag: 'food', on: 'food', why: 'I like eggs, and I like company.', ok: 'Three hens moved in. They have not asked about my times.', use: 'He is talking to the hens. They are good listeners.' },
    { id: 'shed', t: 'a bike shed', d: 11, tag: 'bikes', on: 'gear', why: 'The bike sleeps outside, and I feel bad about it.', ok: 'The bike has its own door now. I knock.', use: 'He is saying good night to the bike, even if it is noon.' },
    { id: 'mast', t: 'a radio mast', d: 8, tag: 'triathlon', on: 'late', why: 'I want to hear what is happening down on Earth.', ok: 'I can hear Earth. It mostly plays music.', use: 'He is listening to the radio from Earth.' },
    { id: 'sauna', t: 'a sauna', d: 15, tag: 'health and sleep', on: 'rest', why: 'My calves asked for somewhere warm.', ok: 'It is warm, it is small, and it smells like a tree.', use: 'He is sitting in the sauna for a short while, with a bottle of water.' },
    { id: 'mill', t: 'a windmill', d: 12, tag: 'bikes', on: 'bike', why: 'If there is always a headwind, it may as well do something useful.', ok: 'The headwind works for me now.', use: 'He is watching the windmill go round. It is better than television.' },
    { id: 'books', t: 'a little library', d: 13, tag: 'triathlon', on: 'easy', why: 'The books have taken over the desk.', ok: 'There are four shelves, and one of them is about lentils.', use: 'He is putting the books in order. His own kind of order.' },
    { id: 'hut', t: 'a hut for guests', d: 18, tag: 'health and sleep', on: 'sleep', why: 'People keep visiting, and I only have one chair.', ok: 'The bed is made and there is a chocolate on the pillow. I ate the first one to check.', use: 'He is airing out the guest hut, in case somebody comes.' },
    { id: 'pool', t: 'a lap pool', d: 24, tag: 'triathlon', on: 'swim', why: 'The lake has no walls to turn on.', ok: 'Straight lines at last. I have stopped going in circles, at least in water.', use: 'He is checking the pool. It is still full.' },
    { id: 'track', t: 'a small pump track', d: 16, tag: 'bikes', on: 'bike', why: 'I want to be better at corners.', ok: 'It goes up and down, and so did I, but only once by accident.', use: 'He is looking at his pump track and planning a very small jump.' },
    { id: 'forest', t: 'a bigger forest', d: 20, tag: 'health and sleep', on: 'easy', need: 'trees', why: 'The small forest looked lonely.', ok: 'It takes a whole minute to walk through it. I got lost on purpose.', use: 'He is lost in his own forest, on purpose.' },
    { id: 'moon2', t: 'a second, smaller moon', d: 45, tag: 'triathlon', on: 'all', need: 'mast', why: 'I have run out of moon.', ok: 'It is out there now, with a small flag. I wave at it on the bike.', use: 'He is waving at his other moon.' }];
  // Before a really big thing he makes the moon itself bigger: each time 6% more radius, a little every day. Things with d >= BIG need it.
  const BIG = 12, GROW = .06, GWHY = ['The next thing I want to build is too big for my moon. So I am making the moon bigger first.', 'I measured twice, and there is no room. I am putting on another layer of moon.', 'I walked around it with a tape measure. It is time for more moon.'], GOK = ['The moon is bigger now. I walked all the way around to check, and it took longer than before.', 'Another layer is on, and I patted it flat with a shovel. It feels like the same moon, with better manners about space.', 'More moon. My laps got longer, so now I have to get fitter as well.'];
  const BU = [], B0 = 40, round = k => Math.round(2 * Math.PI * 10 * k);
  function buildsTo(n) {
    for (;;) {
      const p = BU[BU.length - 1], st = p ? p.grow ? p.end + 3 : p.end + 16 + 4 * BU.filter(b => !b.grow).length : B0; if (st > n) return; const k = BU.filter(b => !b.grow).length, w = Math.floor(st / 7), key = BLK[Math.min(BLK.length - 1, Math.floor(w / BL))].k;
      const c = p && p.grow ? { x: CAT.find(x => x.id === p.for) } : CAT.filter(x => (x.from || 0) <= st && !BU.some(b => b.id === x.id) && (!x.need || BU.some(b => b.id === x.need && b.end < st))).map(x => ({ x, v: rng(hash(x.id) % 99991)() * .5 + care(x.tag, w) * .5 + (x.on === key ? .5 : 0) + (IDE.some(i => i.act === 'build-' + x.id && i.t <= start(st)) ? 5 : 0) - x.d / 30 * Math.max(0, 1 - k / 9) })).sort((a, b) => b.v - a.v)[0];
      if (!c) return; const g = !(p && p.grow) && c.x.d >= BIG && c.x.id !== 'moon2' ? BU.filter(b => b.grow).length + 1 : 0, L = g ? 11 : c.x.d;
      let s0 = st, e0 = st + L, q = tripOn(s0); if (q) { s0 = q.to + 1; e0 = s0 + L; } for (let i = s0; i <= e0; i++) if (tripOn(i)) { e0 += OUT + BACKH + 1; break; }
      if (g) { const m = round(1 + GROW * g); BU.push({ id: 'grow' + g, grow: g, for: c.x.id, name: 'more moon', why: `${GWHY[(g - 1) % 3]} It is for ${c.x.t}.`, ok: `${GOK[(g - 1) % 3]} It is ${m} metres around.`, use: 'He is walking around the moon with a tape measure.', asked: false, start: s0, end: e0 }); continue; }
      BU.push({ id: c.x.id, name: c.x.t, why: c.x.why, ok: c.x.ok, use: c.x.use, asked: IDE.some(i => i.act === 'build-' + c.x.id && i.t <= start(st)), start: s0, end: e0 });
    }
  }
  const world = n => { sim(Math.floor(Math.max(0, n) / 7)); buildsTo(n); return BU.filter(b => b.start <= n).map(b => ({ ...b, done: n >= b.end, progress: Math.max(.04, Math.min(1, (n - b.start) / (b.end - b.start))) })); };
  // How big the moon is, 1 = the day he landed. The same for everybody, and it grows a little every day he works on it
  const size = n => n < B0 ? 1 : 1 + GROW * world(n).filter(b => b.grow).reduce((a, b) => a + (b.done ? 1 : (n - b.start) / (b.end - b.start)), 0);
  function weaveBuild(d) {
    if (d.n < B0 || d.race || d.back || d.test) return; buildsTo(d.n); const b = BU.find(b => b.start <= d.n && d.n < b.end); if (!b) return;
    const a = d.acts.filter(a => a.s > 8 && a.s < 17.5 && ['lab', 'fix', 'mail', 'stretch', 'garden', 'cook', 'shoes'].includes(a.k)); if (!a.length) return; const t = a[d.n % a.length], left = b.end - d.n;
    t.k = 'build'; t.item = b.id; t.why = b.grow ? turn(['He is shovelling stardust onto the moon and patting it flat.', 'He is making the moon bigger, one wheelbarrow of stardust at a time.', 'He is measuring how far it is around the moon. It was shorter yesterday.'], d.n) : d.n === b.start ? `He is starting to build ${b.name}. The drawing is on a napkin.` : left <= 1 ? `He is putting the last screws in ${b.name}.` : turn([`He is building ${b.name}. There are ${left} days to go, he thinks.`, `He is working on ${b.name}. One piece is upside down, but he has not noticed.`, `He is holding ${b.name} together with one hand and reading the instructions with the other.`], d.n);
    d.build = b;
  }
  const doing = a => a.k === 'build' ? `building ${(BU.find(b => b.id === a.item) || { name: 'something' }).name}` : label(a.k, a.camp);
  // Real athletes he looks up to. He never claims to have met them, unless "answers" exists.
  const HE = [];
  function hero(n) {
    for (let k = HE.length ? HE[HE.length - 1].n + 7 : 42; k <= n; k += 7) { const p = HE[HE.length - 1]; if (p && k - p.n < 150) continue; const l = known(k).filter(x => x.type === 'athlete' && !HE.some(h => h.id === x.id)); if (!l.length) continue; const x = l.sort((a, b) => rng(hash(b.id) % 99991)() - rng(hash(a.id) % 99991)())[0]; HE.push({ ...x, n: k }); }
    return HE.filter(h => h.n <= n && !(h.offAt && h.offAt <= start(n))).pop() || null;
  }
  const CN = { zen: 'meditating on a little hill', coffee: 'eating at the camp kitchen', swim: 'swimming near the race camp', bike: 'on an easy ride', run: 'on an easy run', fix: 'putting the bike together', mail: 'reading the notice board', stars: 'looking up at the moon', shoes: 'checking his shoes', explore: 'exploring' }, CP = { sleep: 'his tent', nap: 'his tent', zen: 'a quiet hill', coffee: 'the camp kitchen', swim: 'the water', bike: 'the road', run: 'the path', fix: 'the bike stand', mail: 'the notice board', stretch: 'the grass', diary: 'the camping table', study: 'the camping table', shoes: 'his shoes', stars: 'his folding chair', explore: 'have a look around', travel: 'the moon' };
  const label = (k, c) => c && CN[k] || NAMES[k], place = (k, c) => c && CP[k] || (k === 'cook' ? 'the kitchen' : PLACE[k]);
  return { DAY, FIRST, dayNo, moment, trip, trips, camp, progress, world, size, around: n => round(size(n)), doing, hero, approach, setReal, likes, nextRace, ask, safe, claim, feel, WORDS, setIdeas, setFuel, dayOf, ideaDay, DOES: Object.keys(IDO), BUILDS: CAT.map(x => [x.id, x.t]), dist, level, SPORT, workouts, speed, at, day, diary, between, gear, setInterests, care, label, place, ord, start, rng };
})();
if (typeof module !== 'undefined') module.exports = Brain;
