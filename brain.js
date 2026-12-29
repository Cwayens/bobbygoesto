/* Bobbys hoved: hele hans liv er en ren funktion af klokken. Alle, der kigger, ser den samme Bobby,
   og han lever videre, når ingen kigger. 1 Bobby-dag = 24 minutter, 1 Bobby-uge = 2 t 48 min. */
const Brain = (() => {
  const DAY = 24 * 60e3, BIRTH = Date.UTC(2026, 11, 22);
  const rng = seed => { let a = (seed * 2654435761) >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  const pick = (r, a) => a[Math.floor(r() * a.length)];
  const clamp = (x, a = 0, b = 100) => Math.max(a, Math.min(b, x));
  const WD = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const SPORT = { swim: 'swimming', bike: 'cycling', run: 'running' };
  const KM = { swim: [1.6, 3.8], bike: [32, 95], run: [6, 19] };
  const NAMES = {
    sleep: 'sleeping', zen: 'meditating on the summit', coffee: 'eating at The Carb Bar', swim: 'swimming in Crater Lake', bike: 'cycling around the moon', run: 'running on the track',
    lab: 'testing himself in the Engine Room', garden: 'tending the kitchen garden', cook: 'cooking', fix: 'tinkering in the workshop', mail: 'checking the mailbox', stretch: 'stretching', nap: 'taking a nap', diary: 'writing in his diary', study: 'reading', shoes: 'looking at shoes', stars: 'watching Earth',
    rswim: 'in the water, racing', rbike: 'on the bike, racing', rrun: 'running for the finish', party: 'celebrating that he finished'
  };
  const PLACE = { sleep: 'bed', nap: 'bed', zen: 'the summit', coffee: 'The Carb Bar', swim: 'Crater Lake', bike: 'the Moon Road', run: 'the track', lab: 'the Engine Room', garden: 'the garden', cook: 'the garden', fix: 'the workshop', mail: 'the mailbox', stretch: 'the mat', diary: 'his desk', study: 'his desk', shoes: 'the shoe wall', stars: 'the telescope', rswim: 'the races', rbike: 'the races', rrun: 'the finish', party: 'the finish' };
  const FOOD = {
    m: [['porridge with blueberries and walnuts', 'Oats are slow energy, and he is happy to wait.'], ['skyr with banana, honey and rye crumble', 'Protein first, so that is out of the way.'], ['rye bread with egg and tomato', 'Fibre and protein. His stomach is a big fan.'], ['chia pudding with raspberries', 'It looks like something from Crater Lake, but it tastes good.']],
    r: [['a roll with cottage cheese and jam', 'Carbs and protein after training. He is very punctual about it.'], ['a cinnamon bun and a glass of milk', 'He says it counts as recovery.'], ['rice with egg and soy sauce', 'Salt, carbs and protein in one bowl.'], ['a spinach and mango smoothie', 'It is green, and he is proud of that.']],
    a: [['pasta with tomato and lentils', 'Lentils have iron, and iron is what he is after.'], ['salmon with potatoes and kale', 'Oily fish twice a week. This one came by rocket.'], ['chicken with rice and broccoli', 'A classic. The broccoli is from the garden.'], ['chili with beans and cocoa', 'Beans today, easy pace tomorrow.'], ['beetroot patties with feta', 'Beetroot has nitrate. It also turns everything pink.']]
  };
  const WEATHER = [['clear', 'Clear skies'], ['clear', 'Clear skies'], ['dust', 'Stardust in the air'], ['meteor', 'Shooting stars all day'], ['sol', 'Solar storm']];
  const WHY = {
    sleep: ['Sleep is training too. The best kind, actually.', 'Eight hours. This is not up for negotiation.'],
    zen: ['He takes a breath before the day does it for him.', 'Ten minutes of nothing. Harder than intervals.'],
    coffee: ['He can’t train on an empty tank.', 'Carbs first, opinions later.', 'There were fresh cinnamon buns.'],
    lab: ['He wanted to see if the numbers agree with his legs.', 'Lactate never lies. Bobby sometimes does.'],
    garden: ['The broccoli needed water, and he needed someone to talk to.', 'The goal is thirty kinds of plants a week. He is at nineteen.', 'He is checking whether the kale has grown since yesterday.'],
    cook: ['He is testing a new energy bar: dates, oats and salt. Attempt number 31.', 'Lentils for the whole week.', 'He is baking rye bread. It takes longer than a triathlon.'],
    fix: ['The crankset made a noise. The crankset always makes a noise.', 'He wants to save four watts. It will take all afternoon.'],
    shoes: ['He is weighing one shoe in his hand. Now the other.', 'He is comparing foams. It calms him down.', 'He is wearing one pair and looking at six others.'],
    mail: ['Maybe somebody wrote.', 'He is hoping for mail. Junk mail counts.'],
    stretch: ['His hips have been complaining since Wednesday.', 'He promised himself yesterday.'],
    nap: ['His body said stop, and for once he listened.', 'Twenty minutes. Maybe forty.'],
    diary: ['Otherwise he forgets what was funny.'],
    stars: ['Some people down there are getting up to train tomorrow too.', 'Earth looks small from here. It helps.'],
    rswim: ['The gun went off at nine.'], rbike: ['He promised to hold back on the bike. The promise lasted ten minutes.'], rrun: ['Now it is just his legs against his head.'],
    party: ['Medal on, shoes off, cake in hand.']
  };
  const cache = {};

  function week(w) {
    if (cache[w]) return cache[w];
    const r = rng(w * 97 + 5), crush = pick(r, ['swim', 'bike', 'run']), days = [];
    let fat = 24 + r() * 14, fit = 50 + r() * 14, last = '', entry = null;
    for (let i = 0; i < 7; i++) {
      const n = w * 7 + i, wx = WEATHER[Math.floor(r() * WEATHER.length)], d = { n, food: { m: FOOD.m[(w + i) % 4], r: FOOD.r[(w * 3 + i * 3) % 4], a: FOOD.a[(w * 2 + i) % 5] }, wd: WD[i], i, wx: wx[0], wxName: wx[1], crush, acts: [], fat0: fat, fit, work: [] };
      let mood = clamp(76 - fat * .28 + r() * 22);
      const add = (k, h, why) => { d.acts.push({ k, s: h, why: why || pick(r, WHY[k]) }); };
      const eat = k => `${d.food[k][0][0].toUpperCase()}${d.food[k][0].slice(1)}. ${d.food[k][1]}`;
      const work = (hard, no) => {
        const o = ['swim', 'bike', 'run'].map(k => ({ k, v: r() * 1.1 + (k === crush ? .55 : 0) - (k === last ? .7 : 0) - (k === no ? 9 : 0) - (k === 'run' && fat > 55 ? .5 : 0) - (k === 'bike' && wx[0] === 'dust' ? .3 : 0) })).sort((a, b) => b.v - a.v)[0].k;
        const km = KM[o], x = r() * (hard ? 1 : .55), dist = +(km[0] + x * (km[1] - km[0])).toFixed(1);
        let why = o === crush ? pick(r, [`He has been in love with ${SPORT[o]} all week.`, `In his head, it is ${SPORT[o]} week.`])
          : o !== last && last ? `His legs were tired of ${SPORT[last]}, so he chose ${SPORT[o]}.` : pick(r, ['He just felt like it.', 'Gut feeling. It is right about half the time.']);
        if (hard) why += ' And it had to hurt a little.'; else why += ' At an easy pace.';
        fat += hard ? 23 : 10; fit += hard ? 1.8 : .9; last = o; d.work.push({ k: o, dist, hard }); return [o, why];
      };
      add('sleep', 0);
      const wake = +(5.4 + r() * 1.5).toFixed(2), bed = +(21.2 + r() * 1.5).toFixed(2), sit = () => r() < .72 ? add('zen', wake) : add('stretch', wake, 'He skipped meditation today. His head was already awake.');
      if (i === 6 && entry) {
        const q = fit - fat * .35 + r() * 22 - 11, t = entry, sec = Math.round((8900 - q * 27 + r() * 260) * t.f);
        d.race = { sec, place: clamp(Math.round(4.2 - (q - 52) / 5), 1, 8), name: t.n, time: `${Math.floor(sec / 3600)}:${String(Math.floor(sec / 60) % 60).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}` };
        sit(); add('coffee', 7, 'Porridge, banana and nerves.'); add('rswim', 9); add('rbike', 9 + 1.5 * t.l); add('rrun', 9 + 4 * t.l); add('party', 9 + 6 * t.l); add('coffee', 10.5 + 6 * t.l, 'Cake. He earned it.'); add('nap', 18); add('diary', 19.5); add('stars', 20.3); add('sleep', bed);
        d.kind = 'race'; fat += 30 * t.l; mood = clamp(96 - d.race.place * 5);
      } else {
        sit(); add('coffee', 7.2, eat('m'));
        if (i === 5) { /* lørdag morgen: vil han køre løb i morgen? */
          const x = r(), go = fat < 72 && (x < .78 || crush === 'run' && x < .9); entry = go ? fat > 55 || x < .2 ? { n: 'sprint', f: .5, l: .55 } : fit > 60 && x > .55 ? { n: 'half distance', f: 2.12, l: 1.12 } : { n: 'Olympic distance', f: 1, l: 1 } : null;
          d.entry = entry ? entry.n : null; }
        const rest = !(i === 5 && entry) && (fat > 66 || (fat > 50 && r() < .3)), easy = i === 5 && !!entry;
        d.kind = rest ? 'rest' : easy ? 'easy' : r() < .5 ? 'hard' : 'normal';
        const free = ['lab', 'fix', 'mail', 'stretch', 'nap', 'garden', 'cook', 'shoes', 'fix', 'cook'], used = [];
        const by = { shoes: 'running shoes', fix: 'bikes', cook: 'food', garden: 'food', lab: 'health and sleep', stretch: 'health and sleep', nap: 'health and sleep' };
        const fr = h => { const o = free.filter(k => !used.includes(k)).map(k => [k, by[k] ? care(by[k], w) : .3]); let x = r() * o.reduce((a, b) => a + b[1], 0), k = o[o.length - 1][0]; for (const [n, v] of o) if ((x -= v) < 0) { k = n; break; } used.push(k); add(k, h); };
        if (rest) { fr(8.5); add('stretch', 10.5); fr(12); add('nap', 14, `Fatigue was at ${Math.round(fat)}. He left the shoes alone.`); fr(16); fat -= 22; }
        else {
          const a = work(d.kind === 'hard'); add(a[0], 8.5, a[1]); add('coffee', 10.7, eat('r')); fr(12);
          if (easy) { fr(14); add('fix', 16, 'The bike has to be ready for tomorrow. He is washing it twice.'); }
          else { const b = work(false, a[0]); add(b[0], 14, b[1]); fr(16.2); }
        }
        add('coffee', 18, eat('a')); add('diary', 19.3); add('stars', 20.3); add('sleep', bed);
      }
      d.acts.forEach((a, j) => a.e = d.acts[j + 1] ? d.acts[j + 1].s : 24);
      d.mood = mood; d.fat1 = clamp(fat); fat = clamp(fat * .8 - 2); fit = clamp(fit); days.push(d);
    }
    days.forEach(weave); return cache[w] = days;
  }
  const day = n => week(Math.floor(n / 7))[((n % 7) + 7) % 7];
  function at(ms) {
    const t = (ms - BIRTH) / DAY, n = Math.floor(t), h = (t - n) * 24, d = day(n), i = d.acts.findIndex(a => h < a.e), a = d.acts[i];
    const awake = clamp((h - 6) / 16, 0, 1), nx = d.acts[i + 1] || day(n + 1).acts[1];
    return { n, h, d, i, a, next: nx, prog: (h - a.s) / (a.e - a.s),
      fat: Math.round(d.fat0 + (d.fat1 - d.fat0) * awake),
      en: Math.round(clamp(h < 6 ? 45 + h * 8 : 95 - awake * 52 - d.fat0 * .18 + (a.k === 'coffee' ? 8 : 0))),
      mood: Math.round(d.mood), race: d.race && h < 9 ? 0 : d.i === 5 && h > 7 && d.entry ? 1 : null };
  }
  const start = n => BIRTH + n * DAY, dayOf = ms => Math.floor((ms - BIRTH) / DAY);
  const ord = n => n + (['', 'st', 'nd', 'rd'][n] || 'th');

  const L = {
    open: ['Woke up before the alarm again.', 'Slept like a rock. A moon rock, if you like.', 'Earth was low this morning and very blue.', 'Burned the porridge. Ate it anyway.', 'Sat on the summit and thought about nothing for nine minutes. A record.', 'There was dust on my visor this morning. I wiped it with my sleeve, and then there was more dust.'],
    swim: ['Swam {d} km in Crater Lake. The water is still cold, and I am still surprised every time.', '{d} km in the water. Counted laps to 14, then started thinking about cake.', 'Crater Lake was perfectly flat today. I ruined it for {d} km.'],
    bike: ['{d} km on the bike. The moon is round, so there is always a headwind somewhere.', 'Rode {d} km. Overtook myself a few times, because it is a short lap.', '{d} km in the drops. The chain was singing. I did not join in.'],
    run: ['Ran {d} km on the track. Gravity is one sixth up here, but not in the last kilometre.', '{d} km of running. My shoes are worn on the outside. So am I.', 'Ran {d} km without looking at my watch. Almost.'],
    hard: ['It hurt in the good way.', 'My heart rate went somewhere I don’t visit often.', 'Halfway through I promised myself I would stop. I broke the promise.'],
    easy: ['So easy I could have given a lecture on the way.', 'Zone 2. It feels like cheating, but it isn’t.', ''],
    rest: ['Rest day. I was too tired, so I left the shoes where they were and looked at them instead.', 'Did nothing today, and did it thoroughly.', 'My legs asked for a day off. Granted.'],
    lab: 'Took a drop from my finger in the Engine Room. The number was fine. The finger was offended.', fix: 'Spent the afternoon looking for a noise in the bike. It was my water bottle.', mail: 'The mailbox was empty, but I got to look forward to it on the way there.', stretch: 'Stretched and made sounds I am not proud of.', nap: 'Took a twenty-minute nap. It lasted an hour and a half.', garden: 'Watered the broccoli and told it about my heart rate.', cook: 'Made energy bars from dates and oats. They look like moon rocks and weigh the same.',
    shoes: 'Spent an hour at the shoe wall. Bought nothing. I think.',
    dust: 'The stardust got into everything, including the chain.', meteor: 'Shooting stars all day. I wished for new legs.', sol: 'The solar storm confused my watch. Apparently I ran at 400 km/h.',
    end: ['Good night to all of you down there.', 'Again tomorrow.', 'That is all there is to say about that.', 'I am tired in the right way.', 'Nobody saw it. That is perfectly fine.', 'Turning off the lamp now.'],
    eve: 'I signed up for a race tomorrow, {x}. I have laid out my kit three times.'
  };
  function diary(n) {
    const d = day(n), r = rng(n * 31 + 7), out = [];
    let title;
    if (d.race) {
      const p = d.race.place;
      title = p === 1 ? 'I won' : p <= 3 ? 'On the podium' : p <= 6 ? 'Finished' : 'A long Sunday';
      out.push(`Sunday race, ${d.race.name}. Swim, bike and run in ${d.race.time}. Finished ${ord(p)} out of 8.`);
      out.push(p === 1 ? 'I waited for someone to say it was a mistake. Nobody did.' : p <= 3 ? 'I stood on the box and didn’t know what to do with my arms.' : p <= 6 ? 'Rode too hard and paid for it on the run. The diary says the same about last time.' : 'Everything went wrong in the right order. But I never walked. Fine, a little.');
      if (L[d.wx]) out.push(L[d.wx]);
    } else {
      out.push(pick(r, L.open));
      if (d.kind === 'rest') { title = pick(r, ['Day off', 'Nothing', 'The shoes stayed put']); out.push(pick(r, L.rest)); }
      d.work.forEach((w, i) => { out.push(pick(r, L[w.k]).replace('{d}', w.dist)); if (!i) { const x = pick(r, w.hard ? L.hard : L.easy); if (x) out.push(x); } });
      title = title || (d.work[0].hard ? pick(r, ['It hurt a little', 'High heart rate', 'One of the hard ones']) : ({ swim: pick(r, ['Cold water', 'Laps']), bike: pick(r, ['Around the moon', 'Headwind']), run: pick(r, ['Dust on my shoes', 'In circles']) })[d.work[0].k]);
      const f = d.acts.filter(a => a.s > 8 && a.s < 17.5 && 'lab fix mail stretch nap garden cook shoes'.includes(a.k))[0];
      if (f) out.push(L[f.k]);
      if (d.topic) out.push(pick(r, ['Read about {t} instead of stretching. No regrets.', 'Still thinking about {t}. I think it is becoming a thing.', 'Learned something new about {t}. Said it out loud, even though I was alone.']).replace('{t}', d.topic));
      if (L[d.wx] && r() < .8) out.push(L[d.wx]);
      out.push(pick(r, ['Had {f} for dinner.', 'Dinner: {f}. I went back for seconds.', 'Made {f}. Half is for tomorrow, if it survives the evening.']).replace('{f}', d.food.a[0]));
      if (d.i === 5 && d.entry) out.push(L.eve.replace('{x}', d.entry)); if (d.i === 5 && !d.entry) out.push('Didn’t sign up for anything tomorrow. Nobody objected, as nobody else lives here.');
    }
    gear(Math.max(G.n, n + 1)); if (G.ev[n]) out.push(G.ev[n]);
    out.push(pick(r, L.end));
    return { n, title, text: out.join(' '), d };
  }
  /* Hvad er der sket mellem to tidspunkter? Kun det, der er helt overstået. */
  function between(a, b) {
    const o = { days: Math.floor((b - a) / DAY), swim: 0, bike: 0, run: 0, races: [], naps: 0, buns: 0 };
    for (let n = Math.max(0, dayOf(a), dayOf(b) - 400); n <= dayOf(b); n++) {
      const d = day(n); let w = 0;
      d.acts.forEach(x => {
        const wk = SPORT[x.k] ? d.work[w++] : null, e = start(n) + x.e / 24 * DAY; if (e <= a || e > b) return;
        if (wk) o[x.k] += wk.dist; if (x.k === 'nap') o.naps++; if (x.k === 'coffee') o.buns++; if (x.k === 'rrun') o.races.push(d.race);
      });
    }
    return o;
  }
  /* Sko og cykler. Han slider dem ned, og han vælger selv nye. */
  const SHOES = ['Half Moon', 'Soft Landing', 'One Sixth', 'Dust Eater', 'Little Comet', 'Monday Shoe', 'Spring 9'], COLS = [['coral', 0xf0684d], ['teal', 0x2f9fa8], ['yellow', 0xf2c230], ['pink', 0xeda3a0], ['navy', 0x2b3f8f], ['forest green', 0x3f8560]];
  const BIKES = ['Mrs Headwind', 'The Long One', 'Quarter Moon', 'Tuesday', 'The Elbow', 'Quiet Chain'];
  const SW = ['Wider toe box, and his toes said thank you.', 'He tried three pairs and ran a lap in each. These made the least noise.', 'They are a bit too fast for him. He liked that.', 'Softer heel. His calves voted in favour.', 'He picked the colour first and found the reasons later.'];
  const BW = ['He wanted a lower position and only regrets it uphill.', 'New tyres, 28 millimetres, lower pressure. He talks about nothing else.', 'The old one made a noise he could not live with.', 'Shorter cranks. His knees agree.', 'He changed the bar tape, and one thing led to another.'];
  const G = { n: 0, s: null, b: null, ev: {} };
  const shoe = (n, r, o) => { let m, c; do m = pick(r, SHOES); while (o && m === o.name); do c = pick(r, COLS); while (o && c[0] === o.colName); return { name: m, colName: c[0], col: c[1], km: 0, life: 260 + r() * 420, since: n, why: pick(r, SW) }; };
  const bike = (n, r, o) => { let m, c; do m = pick(r, BIKES); while (o && m === o.name); do c = pick(r, COLS); while (o && c[0] === o.colName); return { name: m, colName: c[0], col: c[1], km: 0, life: 1500 + r() * 3200, since: n, why: pick(r, BW) }; };
  function gear(n) {
    if (n < G.n) { G.n = 0; G.s = G.b = null; }
    if (!G.s) { G.s = shoe(0, rng(11)); G.b = bike(0, rng(12)); }
    for (; G.n < n; G.n++) { const d = day(G.n); d.work.forEach(w => { if (w.k === 'run') G.s.km += w.dist; if (w.k === 'bike') G.b.km += w.dist; }); if (d.race) { const f = d.race.sec / 7600; G.s.km += 10 * f; G.b.km += 40 * f; }
      if (G.s.km > G.s.life) { const o = G.s; G.s = shoe(G.n + 1, rng(G.n * 7 + 3), o); G.ev[G.n] = `My shoes, ${o.name}, made it to ${Math.round(o.km)} km and got to retire. I chose ${G.s.name} in ${G.s.colName}.`; }
      if (G.b.km > G.b.life) { const o = G.b; G.b = bike(G.n + 1, rng(G.n * 5 + 9), o); G.ev[G.n] = `Rebuilt the bike all evening. It is ${G.b.colName} now, and its name is ${G.b.name}. ${o.name} is hanging on the wall.`; } }
    return { shoe: { ...G.s }, bike: { ...G.b } };
  }
  /* Interesser, som ejeren giver ham. Hvornår og hvor meget han dyrker dem, vælger han selv. */
  let ints = [];
  const hash = t => [...t].reduce((a, c) => Math.imul(a, 31) + c.charCodeAt(0) | 0, 7) >>> 0;
  const setInterests = a => { ints = a.filter(x => x && x.name && +x.t > 0); for (const k in cache) delete cache[k]; };
  const care = (x, w) => { const r = rng((hash(x) % 99991) + w * 13); return .15 + r() * .85; };
  function weave(d) {
    const l = ints.filter(x => x.t <= start(d.n) + DAY * .3).map(x => ({ x, v: care(x.name, Math.floor(d.n / 7)) })), r = rng(d.n * 17 + 29); if (!l.length || d.race) return;
    const c = l[Math.floor(r() * l.length)]; if (r() > c.v) return;
    const a = d.acts.filter(a => a.s > 8 && a.s < 17.5 && ['lab', 'fix', 'mail', 'stretch', 'garden', 'cook'].includes(a.k)); if (!a.length) return;
    const t = a[Math.floor(r() * a.length)], n = c.x.name; t.k = 'study'; t.topic = n; t.why = pick(r, [`He fell down a hole about ${n} and has no plans to climb out.`, `He is reading about ${n}. There are notes in the margin.`, `He only wanted to check one thing about ${n}. That was two hours ago.`]); d.topic = n;
  }
  const label = k => NAMES[k], place = k => PLACE[k];
  return { DAY, BIRTH, SPORT, at, day, diary, between, gear, setInterests, care, label, place, ord, start, dayOf, rng };
})();
if (typeof module !== 'undefined') module.exports = Brain;
