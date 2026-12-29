/* Månen, tegnet i three.js. World.create(canvas) giver { setActivity, react, snap, frame ... } */
const World = (() => {
  const R = 10, T = THREE, V = (x, y, z) => new T.Vector3(x, y, z);
  const C = { moon: 0xefe3c8, moonD: 0xd9c8a4, navy: 0x14204a, gold: 0xe5ab45, white: 0xfbf6ea, coral: 0xf0684d, teal: 0x2f9fa8, water: 0x35b5bd, road: 0x4a4a6a, pink: 0xeda3a0, sage: 0x7fae8b, wood: 0x9b6a4a };
  const lin = c => new T.Color(c).convertSRGBToLinear();
  const M = {}, mat = (c, o) => { if (!o && M[c]) return M[c]; const p = { roughness: .85, ...o, color: lin(c) }; if (p.emissive) p.emissive = lin(p.emissive); const m = new T.MeshStandardMaterial(p); if (!o) M[c] = m; return m; };
  const mesh = (g, m, p, s) => { const o = new T.Mesh(g, typeof m === 'number' ? mat(m) : m); if (p) o.position.set(...p); if (s) typeof s === 'number' ? o.scale.setScalar(s) : o.scale.set(...s); o.castShadow = o.receiveShadow = true; return o; };
  const sph = (r, m, p, s) => mesh(new T.SphereGeometry(r, 28, 20), m, p, s);
  const box = (w, h, d, m, p) => mesh(new T.BoxGeometry(w, h, d), m, p);
  const cyl = (a, b, h, m, p, n = 24) => mesh(new T.CylinderGeometry(a, b, h, n), m, p);
  const tor = (r, t, m, p) => mesh(new T.TorusGeometry(r, t, 12, 40), m, p);
  const grp = (...k) => { const g = new T.Group(); k.forEach(x => g.add(x)); return g; };
  const ll = (la, lo) => { const a = la * Math.PI / 180, o = lo * Math.PI / 180; return V(Math.cos(a) * Math.sin(o), Math.sin(a), Math.cos(a) * Math.cos(o)); };
  const basis = (up, f) => { const z = f.clone().addScaledVector(up, -f.dot(up)); if (z.lengthSq() < 1e-8) z.set(up.y, up.z, up.x).addScaledVector(up, -(up.y * up.x + up.z * up.y + up.x * up.z)); z.normalize(); return new T.Quaternion().setFromRotationMatrix(new T.Matrix4().makeBasis(V().crossVectors(up, z), up, z)); };
  const ang = (a, b) => Math.acos(Math.min(1, Math.max(-1, a.dot(b))));
  const D2R = Math.PI / 180;

  const LAKE = ll(26, 40), LA = 17 * D2R, ROAD = -12, TRACK = ll(-54, 0), TA = 14.5 * D2R;
  /* stå-pladser, så Bobby aldrig står inde i et hus */
  const P = { home: ll(56, 200), bed: ll(49, 189), cafe: ll(27, 118), cafeS: ll(18.5, 113), lab: ll(30, 222), labS: ll(20.5, 218), shop: ll(8, 275), shopS: ll(-.5, 270), rack: ll(20, 285), rackS: ll(14, 288), mail: ll(38, 318), mailS: ll(33, 313), top: ll(88, 0), goal: ll(ROAD, 330), goalS: ll(ROAD + 1, 338), star: ll(62, 80), mat: ll(52, 262), desk: ll(44, 164), deskS: ll(40.5, 160), garden: ll(20, 172), gardenS: ll(13.5, 168) };
  const SOLID = [['home', 13], ['cafe', 12], ['lab', 12], ['shop', 10], ['desk', 5.5], ['garden', 9], ['rack', 6]];

  function sign(txt, w, h, bg, fg) {
    const c = document.createElement('canvas'); c.width = 512; c.height = Math.round(512 * h / w); const x = c.getContext('2d');
    x.fillStyle = bg; x.fillRect(0, 0, c.width, c.height); x.fillStyle = fg; let s = c.height * .62; x.textAlign = 'center'; x.textBaseline = 'middle';
    do x.font = `800 ${s--}px Lexend, sans-serif`; while (x.measureText(txt).width > 460); x.fillText(txt, 256, c.height / 2 + s * .04);
    const t = new T.CanvasTexture(c); t.anisotropy = 4; t.encoding = T.sRGBEncoding; const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshStandardMaterial({ map: t, roughness: .8 })); m.receiveShadow = true; return m;
  }
  function ring(axis, a1, a2, r, m, n = 160, wob) {
    const q = basis(axis, V(.3, .2, 1)), p = [], nn = [], ix = [], L = Math.max(1, Math.ceil((a2 - a1) / .03)), W = L + 1;
    for (let i = 0; i <= n; i++) for (let j = 0; j <= L; j++) { const t = i / n * Math.PI * 2, b = a1 + (a2 - a1) * j / L, v = V(Math.sin(b) * Math.sin(t), Math.cos(b), Math.sin(b) * Math.cos(t)).applyQuaternion(q); nn.push(v.x, v.y, v.z); p.push(v.x * r, v.y * r, v.z * r); }
    for (let i = 0; i < n; i++) for (let j = 0; j < L; j++) { const k = i * W + j; ix.push(k, k + 1, k + W, k + 1, k + W + 1, k + W); }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new T.Float32BufferAttribute(nn, 3)); g.setIndex(ix); const o = mesh(g, m); o.material = o.material.clone(); o.castShadow = false; return o;
  }

  const SHOE = new T.MeshStandardMaterial({ roughness: .6 }), FRAME = new T.MeshStandardMaterial({ roughness: .35, metalness: .15 });
  function makeBobby() {
    const g = grp(), body = grp(), suit = C.white, gold = mat(C.gold, { metalness: .35, roughness: .4 });
    const head = grp(sph(.43, suit), sph(.36, mat(0x101a3c, { roughness: .12, metalness: .3 }), [0, .01, .13], [1, .86, .92]), sph(.055, mat(0xffffff, { emissive: 0xffffff, emissiveIntensity: .6 }), [.14, .14, .44], [1, 1.5, .4]));
    const rim = tor(.335, .035, gold, [0, .01, .2]); rim.scale.y = .88; head.add(rim); [-1, 1].forEach(s => head.add(cyl(.1, .1, .08, gold, [s * .43, 0, 0]).rotateZ(Math.PI / 2)));
    const ant = grp(cyl(.012, .012, .22, C.navy, [0, .5, 0], 8), sph(.045, C.coral, [0, .63, 0])); head.add(ant); head.position.y = .82;
    const tor0 = sph(.3, suit, [0, .33, 0], [1, 1.1, .82]), pack = box(.4, .44, .2, C.navy, [0, .4, -.28]);
    const bib = box(.3, .2, .03, C.gold, [0, .38, .245]); const no = sign('1', .28, .18, '#e5ab45', '#14204a'); no.position.set(0, .38, .262); bib.castShadow = false;
    const limb = (x, y, len, r, end, ex) => { const l = grp(cyl(r, r * .92, len, suit, [0, -len / 2, 0], 14), sph(r * 1.02, suit), ex ? sph(r * 1.25, end, [0, -len, .05], [1, .8, 1.5]) : sph(r * 1.12, end, [0, -len, 0])); l.position.set(x, y, 0); return l; };
    const aL = limb(.29, .52, .34, .095, C.gold), aR = limb(-.29, .52, .34, .095, C.gold), lL = limb(.14, .1, .34, .115, SHOE, 1), lR = limb(-.14, .1, .34, .115, SHOE, 1);
    body.add(head, tor0, pack, bib, no, aL, aR, lL, lR); body.position.y = .46; g.add(body);
    /* cykel */
    const bike = grp(), w = z => { const k = grp(tor(.36, .035, C.navy)); for (let i = 0; i < 3; i++) { const s = cyl(.012, .012, .7, C.white, null, 6); s.rotation.z = i * Math.PI / 3; k.add(s); } k.add(mesh(new T.CircleGeometry(.3, 28), mat(C.gold, { side: T.DoubleSide, transparent: true, opacity: .55 }))); k.rotation.y = Math.PI / 2; const h = grp(k); h.position.set(0, .39, z); h.userData.k = k; return h; };
    const wf = w(.62), wb = w(-.55), rod = (a, b, r = .035) => { const A = V(...a), B = V(...b), o = cyl(r, r, A.distanceTo(B), FRAME, null, 10); o.position.copy(A).lerp(B, .5); o.quaternion.setFromUnitVectors(V(0, 1, 0), B.sub(A).normalize()); return o; };
    bike.add(wf, wb, rod([0, .39, -.55], [0, .8, -.2]), rod([0, .39, -.55], [0, .36, 0]), rod([0, .36, 0], [0, .85, -.22]), rod([0, .36, 0], [0, .85, .42]), rod([0, .8, -.2], [0, .88, .42]), rod([0, .39, .62], [0, .95, .4]), box(.13, .06, .3, C.navy, [0, .9, -.25]), box(.42, .05, .06, C.navy, [0, .97, .42]), box(.1, .05, .36, C.navy, [0, 1, .56])); g.add(bike); bike.visible = false;
    const buoy = grp(sph(.17, C.coral, [0, .28, -.75], [1, .8, 1.5])); g.add(buoy); buoy.visible = false;
    const bag = grp(box(.2, .4, .5, C.coral, [.52, .22, .1]), box(.21, .06, .5, C.gold, [.52, .3, .1]), tor(.08, .02, C.navy, [.52, .45, .1])); bag.children[2].rotation.y = Math.PI / 2; g.add(bag); bag.visible = false;
    const medal = grp(cyl(.1, .1, .03, gold, [0, .2, .3])); medal.children[0].rotation.x = Math.PI / 2; body.add(medal); medal.visible = false;
    return { g, body, head, aL, aR, lL, lR, bike, wf, wb, buoy, medal, ant, bag };
  }

  function create(canvas, calm) {
    const ren = new T.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: false }); ren.outputEncoding = T.sRGBEncoding; ren.shadowMap.enabled = true; ren.shadowMap.type = T.PCFSoftShadowMap; ren.setPixelRatio(Math.min(2, devicePixelRatio || 1));
    const sc = new T.Scene(), cam = new T.PerspectiveCamera(38, 1, .1, 400), glow = [];
    const hemi = new T.HemisphereLight(0xffffff, 0xcab48a, .6), sun = new T.DirectionalLight(0xffffff, 1); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -9, right: 9, top: 9, bottom: -9, near: 1, far: 60 }); sun.shadow.camera.updateProjectionMatrix(); sun.shadow.bias = -.0006; sun.shadow.normalBias = .03; sc.add(hemi, sun, sun.target);
    const put = (o, u, face, h = 0) => { o.position.copy(u).multiplyScalar(R + h); o.quaternion.copy(basis(u, (face || V(0, -1, 0)).clone().sub(face ? u : V()))); sc.add(o); return o; };

    /* månen selv */
    const pg = new T.IcosahedronGeometry(R, 40), pos = pg.attributes.position, col = [], c1 = lin(C.moon), c2 = lin(C.moonD), tmp = new T.Color(), v = V();
    for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).normalize(); const n = Math.sin(v.x * 5 + 1.3) * Math.sin(v.y * 6.1 + .4) * Math.sin(v.z * 5.3 + 2) + .35 * Math.sin(v.x * 13 + v.y * 9); tmp.copy(c1).lerp(c2, Math.max(0, Math.min(1, n * .8 + .15))); col.push(tmp.r, tmp.g, tmp.b); }
    pg.setAttribute('color', new T.Float32BufferAttribute(col, 3)); pg.computeVertexNormals(); { const nn = pg.attributes.normal; for (let i = 0; i < pos.count; i++) { v.fromBufferAttribute(pos, i).normalize(); nn.setXYZ(i, v.x, v.y, v.z); } }
    const moon = new T.Mesh(pg, new T.MeshStandardMaterial({ vertexColors: true, roughness: 1 })); moon.receiveShadow = true; sc.add(moon);
    const rnd = Brain.rng(42);
    const crater = (u, a) => { const o = grp(ring(u, 0, a, R + .012, C.moonD, 40)); const rim = tor(Math.sin(a) * R, .09 + a * .5, C.moon); rim.rotation.x = Math.PI / 2; rim.scale.z = .55; const h = grp(rim); put(h, u, null, (Math.cos(a) - 1) * R); sc.add(o); };
    /* sø */
    const water = mat(C.water, { roughness: .18, metalness: .1, emissive: 0x0d5f6b, emissiveIntensity: .35 }); sc.add(ring(LAKE, 0, LA * .5, R + .03, water, 90), ring(LAKE, LA * .5, LA, R + .03, water, 90), ring(LAKE, LA * .97, LA * 1.12, R + .025, 0xf7eed9, 90));
    { const rim = tor(Math.sin(LA * 1.12) * R, .2, C.moon); rim.rotation.x = Math.PI / 2; rim.scale.z = .7; put(grp(rim), LAKE, null, (Math.cos(LA * 1.12) - 1) * R); }
    const waves = [0, 1, 2].map(() => { const w = ring(LAKE, 0, .012, R + .045, 0xd8f7f2, 90); w.material.transparent = true; sc.add(w); return w; });
    const lq = basis(LAKE, V(.3, .2, 1)), onLake = (t, a) => V(Math.sin(a) * Math.sin(t), Math.cos(a), Math.sin(a) * Math.cos(t)).applyQuaternion(lq);
    for (let i = 0; i < 4; i++) put(grp(sph(.17, i % 2 ? C.gold : C.coral, [0, .12, 0]), cyl(.03, .03, .3, C.white, [0, .35, 0], 8)), onLake(i * Math.PI / 2, LA * .42), null, .02);
    /* vej */
    const pole = V(0, 1, 0), ra = (90 - ROAD) * D2R; sc.add(ring(pole, ra - .085, ra + .085, R + .02, C.road, 200), ring(pole, ra - .1, ra - .085, R + .022, C.white, 200), ring(pole, ra + .085, ra + .1, R + .022, C.white, 200));
    for (let i = 0; i < 48; i++) { const m = box(.07, .02, .5, C.gold); m.castShadow = false; const u = ll(ROAD, i * 7.5); put(m, u, ll(ROAD, i * 7.5 + 4), .025); }
    /* bane */
    sc.add(ring(TRACK, TA - .055, TA + .055, R + .02, C.coral, 120), ring(TRACK, TA - .003, TA + .003, R + .026, C.white, 120), ring(TRACK, TA - .06, TA - .053, R + .026, C.white, 120), ring(TRACK, TA + .053, TA + .06, R + .026, C.white, 120), ring(TRACK, 0, TA - .1, R + .015, C.sage, 60));
    /* huse */
    const windowM = mat(0xffe2a0, { emissive: 0xffb84d, emissiveIntensity: .2 }); glow.push(windowM);
    const home = grp(cyl(1.25, 1.35, .9, C.white, [0, .45, 0], 40), sph(1.25, C.white, [0, .9, 0], [1, .85, 1]), tor(1.26, .07, C.gold, [0, .9, 0]).rotateX(Math.PI / 2), box(.62, 1, .2, C.navy, [0, .5, 1.24]), sph(.05, C.gold, [.2, .5, 1.36]), cyl(.03, .03, 1.1, C.navy, [0, 2.4, 0], 8));
    [-.72, .72].forEach(a => { const p = grp(cyl(.24, .24, .1, windowM), tor(.25, .05, C.gold).rotateX(Math.PI / 2)); p.position.set(Math.sin(a) * 1.13, 1.18, Math.cos(a) * 1.13); p.rotation.set(Math.PI / 2, 0, -a, 'YXZ'); p.rotation.y = a; p.rotation.z = 0; home.add(p); });
    const flag = sign('B', .7, .45, '#f0684d', '#fbf6ea'); flag.material.side = T.DoubleSide; flag.position.set(.36, 2.7, 0); home.add(flag); put(home, P.home, P.bed);
    put(grp(box(.95, .22, 1.7, C.wood, [0, .22, 0]), box(.88, .16, 1.55, C.white, [0, .4, 0]), box(.9, .14, .95, C.coral, [0, .45, .32]), box(.6, .14, .3, C.gold, [0, .52, -.58]), box(.95, .6, .1, C.wood, [0, .4, -.86])), P.bed, ll(40, 183));
    const cafe = grp(box(2.1, 1.35, 1.5, C.pink, [0, .67, 0]), box(2.3, .14, 1.7, C.white, [0, 1.4, 0]), box(1.2, .55, .06, windowM, [-.25, .75, .75]), box(.45, .95, .06, C.navy, [.72, .47, .75]));
    for (let i = 0; i < 7; i++) { const s = box(.3, .05, .6, i % 2 ? C.white : C.coral, [-.9 + i * .3, 1.22, 1]); s.rotation.x = .45; cafe.add(s); }
    const s1 = sign('THE CARB BAR', 1.9, .36, '#14204a', '#fbf6ea'); s1.position.set(0, 1.72, .5); cafe.add(box(1.98, .42, .08, C.navy, [0, 1.72, .45]), s1); { const b = tor(.2, .13, C.gold, [0, 2.2, .3]); b.add(tor(.05, .06, C.wood)); cafe.add(b); } put(cafe, P.cafe, P.cafeS);
    const tbl = grp(cyl(.42, .42, .05, C.white, [0, .55, 0]), cyl(.04, .04, .55, C.navy, [0, .27, 0], 8), cyl(.07, .05, .12, C.coral, [.15, .63, .05]), tor(.07, .045, C.gold, [-.1, .61, .1]).rotateX(Math.PI / 2)); put(tbl, ll(13.5, 113), P.cafeS);
    const glass = mat(0x9fe3e0, { transparent: true, opacity: .55, roughness: .1, emissive: 0x2f9fa8, emissiveIntensity: .2 }); glow.push(glass);
    const lab = grp(cyl(1.15, 1.25, 1, C.teal, [0, .5, 0], 40), sph(1.1, glass, [0, 1, 0]), tor(1.13, .07, C.white, [0, 1, 0]).rotateX(Math.PI / 2), cyl(.3, .3, .7, C.white, [0, 1.3, 0]), cyl(.02, .02, .9, C.navy, [.6, 2, 0], 8), sph(.08, C.coral, [.6, 2.5, 0]), box(1.6, .36, .1, C.navy, [0, .55, 1.2])); const s2 = sign('ENGINE ROOM', 1.52, .3, '#14204a', '#fbf6ea'); s2.position.set(0, .55, 1.26); lab.add(s2); put(lab, P.lab, P.labS);
    put(cyl(.55, .6, .08, C.white, [0, 0, 0]), P.labS, null, .02); const scan = tor(.6, .025, mat(0x7ff0ea, { emissive: 0x7ff0ea, emissiveIntensity: 1 })); scan.castShadow = false; scan.rotation.x = Math.PI / 2; const scanG = put(grp(scan), P.labS); scanG.visible = false;
    const shop = grp(box(1.7, 1.1, 1.3, C.gold, [0, .55, 0]), box(1, .85, .06, C.navy, [0, .43, .65])); const roof = cyl(0, 1.35, .6, C.navy, [0, 1.4, 0], 4); roof.rotation.y = Math.PI / 4; const wh = tor(.32, .05, C.white, [.55, 1.35, .72]); shop.add(roof, wh); const s3 = sign('WORKSHOP', 1.1, .22, '#fbf6ea', '#14204a'); s3.position.set(-.1, .98, .69); shop.add(s3); put(shop, P.shop, P.shopS);
    { const gd = grp(box(2, .24, 1.5, C.wood, [0, .1, 0]), box(1.86, .1, 1.36, 0x5b3f33, [0, .2, 0])); for (let i = 0; i < 12; i++) { const x = -.72 + (i % 4) * .48, z = -.45 + Math.floor(i / 4) * .45, w = Math.floor(i / 4); gd.add(w === 0 ? grp(sph(.17, C.sage, [x, .36, z]), sph(.1, 0x5f9670, [x + .1, .46, z])) : w === 1 ? grp(sph(.1, C.coral, [x, .36, z]), cyl(0, .09, .3, C.sage, [x, .55, z], 7)) : grp(sph(.13, 0xa8446b, [x, .28, z]), cyl(0, .12, .28, C.sage, [x, .48, z], 7))); } const arch = grp(); [-.5, 0, .5].forEach(z => { const a = mesh(new T.TorusGeometry(1.02, .03, 8, 30, Math.PI), C.white, [0, .2, z * 1.4]); arch.add(a); }); gd.add(arch, box(.6, .5, .4, C.white, [1.5, .25, .3]), box(.5, .04, .34, C.navy, [1.5, .52, .3]), cyl(.13, .13, .16, C.coral, [1.5, .62, .3])); put(gd, P.garden, P.gardenS); }
    { const sh = grp(box(1.3, 1.15, .4, C.wood, [0, .57, 0])); for (let i = 0; i < 6; i++) { const x = -.4 + (i % 3) * .4, y = .32 + Math.floor(i / 3) * .5, k = [C.coral, C.teal, C.gold, C.pink, C.navy, C.sage][i]; sh.add(box(.34, .42, .04, 0x6e4632, [x, y + .03, .2]), sph(.09, k, [x - .06, y - .1, .26], [.8, .8, 1.5]), sph(.09, k, [x + .08, y - .1, .26], [.8, .8, 1.5])); } put(sh, P.rack, P.rackS); }
    const box1 = grp(cyl(.05, .05, .8, C.wood, [0, .4, 0], 8), box(.4, .34, .6, C.coral, [0, .95, 0]), box(.04, .3, .1, C.gold, [.24, 1.1, .1])); put(box1, P.mail, P.mailS);
    const desk = grp(box(1.1, .07, .55, C.wood, [0, .6, 0]), box(.07, .6, .5, C.wood, [-.48, .3, 0]), box(.07, .6, .5, C.wood, [.48, .3, 0]), box(.34, .04, .26, C.navy, [0, .66, .05]), sph(.1, windowM, [.4, .82, 0]), cyl(.02, .02, .2, C.navy, [.4, .7, 0], 8)); put(desk, P.desk, P.deskS);
    { const tele = grp(cyl(.1, .15, 1, C.white, [0, 1.1, 0]), tor(.15, .03, C.gold, [0, .6, 0]).rotateX(Math.PI / 2)); tele.children[0].rotation.x = tele.children[1].rotation.x = 0; const t2 = grp(tele); tele.rotation.x = .8; tele.position.set(0, .35, -.3); [-1, 0, 1].forEach(s => { const l = cyl(.025, .025, .9, C.wood, [s * .2, .42, s ? .1 : -.2], 6); l.rotation.z = -s * .4; t2.add(l); }); put(t2, ll(66, 88), P.star); }
    put(grp(box(.75, .04, 1.6, C.teal, [0, .03, 0])), P.mat, P.top); put(cyl(.75, .95, .35, C.moonD, [0, .1, 0], 9), P.top);
    /* mål */
    const goal = grp(box(.18, 2, .18, C.coral, [-1.25, 1, 0]), box(.18, 2, .18, C.coral, [1.25, 1, 0]), box(2.9, .56, .16, C.navy, [0, 2.1, 0])); [1, -1].forEach(s => { const m = sign('FINISH', 1.1, .46, '#14204a', '#e5ab45'); m.position.set(0, 2.1, s * .09); if (s < 0) m.rotation.y = Math.PI; goal.add(m); }); for (let i = 0; i < 24; i++) { const b = box(.2, .02, .2, i % 2 ^ (i > 11) ? C.navy : C.white, [-1.1 + (i % 12) * .2, .05, i > 11 ? .1 : -.1]); b.castShadow = false; goal.add(b); } put(goal, P.goal, ll(ROAD, 350));
    /* raketten: står kun fremme, når han rejser */
    const rk = grp(cyl(.42, .55, 1.5, C.white, [0, 1.35, 0], 28), cyl(.05, .42, .9, C.coral, [0, 2.55, 0], 28), cyl(.56, .42, .25, C.navy, [0, .5, 0], 24), cyl(1.05, 1.15, .12, C.moonD, [0, .06, 0], 28), cyl(.2, .2, .12, C.gold, [0, 1.65, .43])); rk.children[4].rotation.x = Math.PI / 2; const pw = cyl(.14, .14, .14, C.navy, [0, 1.65, .44]); pw.rotation.x = Math.PI / 2; rk.add(pw); for (let i = 0; i < 3; i++) { const f = box(.1, .8, .55, C.coral, [0, .65, .6]), h = grp(f); f.rotation.x = -.25; h.rotation.y = i * 2.094 + 1.05; rk.add(h); } put(rk, ll(ROAD, 60), ll(ROAD, 72)); rk.visible = false;
    /* træer, sten, lamper, kratere */
    const taken = [LAKE, TRACK, ...Object.values(P)], free = (u, a) => Math.abs(Math.asin(u.y) / D2R - ROAD) > a / D2R + 9 && ang(u, LAKE) > LA * 1.2 + a && ang(u, TRACK) > TA + .1 + a && Object.values(P).every(p => ang(u, p) > .19 + a);
    const rp = a => { for (let i = 0; i < 80; i++) { const z = rnd() * 2 - 1, t = rnd() * 6.283, u = V(Math.sqrt(1 - z * z) * Math.cos(t), z, Math.sqrt(1 - z * z) * Math.sin(t)); if (free(u, a) && taken.every(p => ang(p, u) > a + .05)) { taken.push(u); return u; } } };
    for (let i = 0; i < 9; i++) { const a = .05 + rnd() * .09, u = rp(a * 1.3); if (u) crater(u, a); }
    const crowns = [C.sage, C.pink, C.coral, C.teal, C.sage];
    for (let i = 0; i < 46; i++) { const u = rp(.03); if (!u) continue; const s = .6 + rnd() * .8, k = crowns[i % 5], t = rnd() < .5 ? grp(cyl(.06, .09, .7, C.wood, [0, .35, 0], 8), sph(.42, k, [0, .95, 0], [1, 1.15, 1]), sph(.25, k, [.28, .7, .1])) : grp(cyl(.05, .08, .4, C.wood, [0, .2, 0], 8), cyl(0, .42, .7, k, [0, .7, 0], 18), cyl(0, .32, .6, k, [0, 1.1, 0], 18)); t.scale.setScalar(s); put(t, u); }
    for (let i = 0; i < 26; i++) { const u = rp(.02); if (u) { const s = mesh(new T.IcosahedronGeometry(.12 + rnd() * .22, 1), C.moonD); s.scale.y = .7; put(s, u, null, .05); } }
    const bulb = mat(0xfff0c4, { emissive: 0xffc861, emissiveIntensity: .3 }); glow.push(bulb);
    for (let i = 0; i < 14; i++) put(grp(cyl(.03, .04, 1.1, C.navy, [0, .55, 0], 8), sph(.12, bulb, [0, 1.15, 0])), ll(ROAD + (i % 2 ? 7.6 : -7.6), i * 25.7 + 8));

    /* himmel */
    const sp = []; for (let i = 0; i < 900; i++) { const z = rnd() * 2 - 1, t = rnd() * 6.283, q = Math.sqrt(1 - z * z); sp.push(q * Math.cos(t) * 180, z * 180, q * Math.sin(t) * 180); }
    const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.Float32BufferAttribute(sp, 3)); const starM = new T.PointsMaterial({ color: 0xfff3d6, size: 1.5, transparent: true, depthWrite: false }); sc.add(new T.Points(sg, starM));
    const earth = grp(sph(13, mat(0x3d8fd1, { emissive: 0x1c4f8a, emissiveIntensity: .5 }))); { const e = Brain.rng(9), lm = mat(0x7db58c, { emissive: 0x2f6a4c, emissiveIntensity: .35 }), cm = mat(0xffffff, { emissive: 0x8fb6d8, emissiveIntensity: .3, transparent: true, opacity: .9 }); for (let c = 0; c < 7; c++) { const o = V(e() - .5, (e() - .5) * 1.1, e() - .5).normalize(); for (let i = 0; i < 6; i++) { const l = sph(2 + e() * 2.6, lm), d = o.clone().add(V(e() - .5, e() - .5, e() - .5).multiplyScalar(.75)).normalize(); l.position.copy(d).multiplyScalar(12.6); l.lookAt(0, 0, 0); l.scale.z = .22; earth.add(l); } } for (let i = 0; i < 16; i++) { const l = sph(1.6 + e() * 1.8, cm), d = V(e() - .5, (e() - .5) * 1.3, e() - .5).normalize(); l.position.copy(d).multiplyScalar(13.4); l.lookAt(0, 0, 0); l.scale.set(2, .55, .2); earth.add(l); } } earth.traverse(o => o.castShadow = o.receiveShadow = false); sc.add(earth);
    const sat = grp(box(.5, .5, .7, C.white), box(1.6, .04, .5, C.teal, [1.1, 0, 0]), box(1.6, .04, .5, C.teal, [-1.1, 0, 0])); sc.add(sat);
    const mets = [0, 1, 2, 3].map(i => { const m = cyl(.0, .07, 3, new T.MeshBasicMaterial({ color: 0xfff0c4, transparent: true }), null, 6); m.castShadow = false; m.userData.t = i * .7; sc.add(m); return m; });
    /* konfetti og sved */
    const conf = []; for (let i = 0; i < 70; i++) { const m = new T.Mesh(new T.PlaneGeometry(.11, .07), new T.MeshBasicMaterial({ color: lin([C.coral, C.gold, C.teal, C.white][i % 4]), side: T.DoubleSide })); m.visible = false; sc.add(m); conf.push({ m, v: V(), l: 0 }); }

    const b = makeBobby(); sc.add(b.g);
    const S = { u: P.bed.clone(), f: V(0, 1, 0), act: 'sleep', place: null, mode: 'stand', yaw: 0, pitch: .42, zoom: 1, tz: 1, jump: 0, wave: 0, spin: 0, sp: 0, cd: V(0, 0, 1), dx: 0, hour: 12, wx: 'clear', t: 0, look: null };
    /* hvert gøremål: hvor, hvilken måde, og en evt. bane rundt */
    const roadU = lo => ll(ROAD, lo), trq = basis(TRACK, V(.3, .2, 1)), onTr = t => V(Math.sin(TA) * Math.sin(t), Math.cos(TA), Math.sin(TA) * Math.cos(t)).applyQuaternion(trq);
    const inv = (q, u) => { const w = u.clone().applyQuaternion(q.clone().invert()); return Math.atan2(w.x, w.z); };
    const SWIM = { loop: t => onLake(t, LA * .62), near: u => inv(lq, u), sp: .55, mode: 'swim' }, BIKE = { loop: t => ll(ROAD, t / D2R), near: u => Math.atan2(u.x, u.z), sp: 2.7, mode: 'bike' }, RUN = { loop: onTr, near: u => inv(trq, u), sp: 1.5, mode: 'run' };
    const ACT = { swim: SWIM, bike: BIKE, run: RUN, rswim: { ...SWIM, sp: .8 }, rbike: { ...BIKE, sp: 3.5 }, rrun: { ...BIKE, sp: 1.9, mode: 'run' },
      travel: { at: ll(ROAD - 1, 69.5), mode: 'depart', face: ll(ROAD, 82) },
      sleep: { at: P.bed, mode: 'lie', face: ll(40, 183) }, nap: { at: P.bed, mode: 'lie', face: ll(40, 183) }, zen: { at: P.top, mode: 'zen' }, coffee: { at: P.cafeS, mode: 'eat', face: ll(13.5, 113) }, lab: { at: P.labS, mode: 'jog', face: ll(10, 217) }, garden: { at: P.gardenS, mode: 'fix', face: P.garden }, cook: { at: P.gardenS, mode: 'write', face: P.garden }, fix: { at: P.shopS, mode: 'fix', face: ll(-10, 269) }, mail: { at: P.mailS, mode: 'eat', face: P.mail }, study: { at: P.deskS, mode: 'write', face: P.desk }, shoes: { at: P.rackS, mode: 'eat', face: P.rack }, stretch: { at: P.mat, mode: 'stretch' }, diary: { at: P.deskS, mode: 'write', face: P.desk }, stars: { at: P.star, mode: 'gaze', face: ll(66, 88) }, party: { at: P.goalS, mode: 'party', face: ll(ROAD, 350) } };

    function setActivity(k, jump) { if (S.act === k && !jump) return; const swimOut = S.mode === 'swim'; S.act = k; S.on = false; S.th = null; const a = ACT[k]; if (jump) { S.snapCam = true; if (a.face) { S.u.copy(a.at); S.f.copy(a.face).sub(S.u).addScaledVector(S.u, -a.face.clone().sub(S.u).dot(S.u)).normalize(); } else if (a.loop) S.f.copy(a.loop(1.23)).sub(a.loop(1.2)).normalize(); S.u.copy(a.at || a.loop(1.2)); S.on = true; S.th = 1.2; } }
    function stepTo(g, dt, sp) {
      const d = ang(S.u, g); if (d < .03) return true;
      const ax = V().crossVectors(S.u, g); if (ax.lengthSq() < 1e-6) ax.set(1, 0, 0); ax.normalize(); const n = S.u.clone().applyAxisAngle(ax, Math.min(d, sp * dt / R));
      const push = (c, a) => { const e = ang(n, c); if (e < a && ang(g, c) > a * .98) { const side = V().crossVectors(c, n).normalize(); n.copy(c).applyAxisAngle(side, a); const tg = V().crossVectors(side.crossVectors(c, n), c).normalize(); const s = V().crossVectors(c, n).normalize(); const sg = Math.sign(s.clone().cross(n).dot(c) || 1) * (V().crossVectors(n, g).dot(c) >= 0 ? 1 : -1); n.applyAxisAngle(c, Math.abs(sg) * (V().crossVectors(n, g).dot(c) >= 0 ? 1 : -1) * sp * dt / R / Math.sin(a) * .9); } };
      push(LAKE, LA * 1.2); SOLID.forEach(([k, a]) => push(P[k], a * D2R));
      face(n.clone().sub(S.u), dt); S.u.copy(n).normalize(); return false;
    }
    const face = (d, dt) => { d.addScaledVector(S.u, -d.dot(S.u)); if (d.lengthSq() < 1e-10) return; d.normalize(); if (d.dot(S.f) < -.98) S.f.addScaledVector(V().crossVectors(S.u, S.f), .3); S.f.lerp(d, Math.min(1, dt * 7)).addScaledVector(S.u, -S.f.dot(S.u)); if (S.f.lengthSq() < 1e-4) S.f.copy(d); S.f.normalize(); };

    const k4 = [[0, 0x0a1030], [5, 0x141a48], [6.5, 0xe79a86], [8.5, 0x9fd4d6], [15.5, 0x8fcbd2], [18, 0xf0a77e], [19.6, 0x6b4a80], [21, 0x141a48], [24, 0x0a1030]], kc = k4.map(x => new T.Color(x[1])), bg = new T.Color();
    function sky() { const h = S.hour; let i = k4.findIndex(x => x[0] > h) - 1; if (i < 0) i = k4.length - 2; const f = (h - k4[i][0]) / (k4[i + 1][0] - k4[i][0]); bg.copy(kc[i]).lerp(kc[i + 1], f); if (S.wx === 'dust') bg.lerp(new T.Color(0xd9a27c), .25 * day()); if (S.wx === 'sol') bg.lerp(new T.Color(0xf4c66a), .4 * day()); sc.background = bg; }
    const day = () => { const h = S.hour; return Math.max(0, Math.min(1, Math.min((h - 5.5) / 2, (20.5 - h) / 2))); };

    function pose(dt) {
      const m = S.mode, t = S.t, g = (o, x = 0, y = 0, z = 0) => { const k = Math.min(1, dt * 12); o.rotation.x += (x - o.rotation.x) * k; o.rotation.y += (y - o.rotation.y) * k; o.rotation.z += (z - o.rotation.z) * k; };
      let by = .46, bz = 0, br = 0, hr = 0, hy = Math.sin(t * .7) * .25; const step = Math.sin(t * (m === 'run' ? 11 : m === 'jog' ? 12 : 8));
      b.bike.visible = m === 'bike'; b.buoy.visible = m === 'swim'; b.medal.visible = S.act === 'party'; rk.visible = S.act === 'travel'; b.bag.visible = m === 'depart'; if (m === 'depart' && S.wave <= 0 && t % 7 < .1) S.wave = 1.8; scanG.visible = m === 'jog';
      let aL = [0, 0, .25], aR = [0, 0, -.25], lL = [0], lR = [0];
      if (m === 'walk' || m === 'run' || m === 'jog') { const k = m === 'walk' ? .6 : 1; aL = [step * k, 0, .2]; aR = [-step * k, 0, -.2]; lL = [-step * k]; lR = [step * k]; by += Math.abs(Math.cos(t * (m === 'walk' ? 8 : 11))) * (m === 'walk' ? .05 : .16); br = m === 'run' ? .14 : 0; hy *= .4; }
      if (m === 'bike') { const w = t * 9; aL = [-1.25, 0, .05]; aR = [-1.25, 0, -.05]; lL = [-.75 + Math.sin(w) * .5]; lR = [-.75 - Math.sin(w) * .5]; by = .98; bz = -.22; br = .55; hr = -.4; hy = 0; b.wf.userData.k.children.concat(b.wb.userData.k.children).forEach(o => o.type); b.wf.userData.k.rotation.z -= dt * 9; b.wb.userData.k.rotation.z -= dt * 9; }
      if (m === 'swim') { const w = t * 4; by = .12 + Math.sin(t * 2) * .03; bz = -.4; br = 1.42; hr = -1; hy = Math.sin(w) * .4; b.aL.rotation.x = -w % 6.283; b.aR.rotation.x = (-w - Math.PI) % 6.283; aL = null; lL = [Math.sin(t * 13) * .25]; lR = [-Math.sin(t * 13) * .25]; }
      if (m === 'lie') { by = .66; bz = .12; br = -1.5; hr = .1; hy = 0; aL = [-.5, 0, .3]; aR = [-.5, 0, -.3]; }
      if (m === 'zen') { by = .5 + (calm ? 0 : Math.sin(t * 1.3) * .07); aL = [-.75, 0, .75]; aR = [-.75, 0, -.75]; lL = [-1.45, 0, -.75]; lR = [-1.45, 0, .75]; hy = 0; }
      if (m === 'eat') { const k = Math.max(0, Math.sin(t * 1.6)); aR = [-1 - k * 1.1, 0, .25 * k]; hr = .15 - k * .2; }
      if (m === 'fix') { by = .34; br = .4; aL = [-1.2 + step * .2, 0, 0]; aR = [-1.2 - step * .3, 0, 0]; lL = [-.5]; lR = [.3]; }
      if (m === 'write') { aR = [-1.1, 0, Math.sin(t * 9) * .12]; aL = [-.9, 0, 0]; hr = .35; hy = 0; br = .1; }
      if (m === 'stretch') { const k = Math.sin(t * .8); br = 0; aL = [0, 0, 2.6 + k * .2]; aR = [0, 0, -2.6 + k * .2]; b.body.rotation.z = k * .35; lL = [0, 0, .25]; lR = [0, 0, -.25]; } else b.body.rotation.z *= .85;
      if (m === 'gaze') { hr = -.5; hy = Math.sin(t * .3) * .2; }
      if (m === 'party') { aL = [0, 0, 2.5 + Math.sin(t * 7) * .3]; aR = [0, 0, -2.5 + Math.sin(t * 7) * .3]; by += Math.abs(Math.sin(t * 5)) * .25; if (!calm && Math.random() < dt * 12) burst(1); }
      if (S.wave > 0) { S.wave -= dt; if (aL && m !== 'lie') aR = [0, 0, -2.5 + Math.sin(t * 14) * .35]; }
      if (S.jump > 0) { S.jump = Math.max(0, S.jump - dt); by += Math.sin((1 - S.jump / .9) * Math.PI) * 1.1; }
      if (aL) { g(b.aL, ...aL); g(b.aR, ...aR); } g(b.lL, ...lL); g(b.lR, ...lR); g(b.head, hr, hy, 0); const q = Math.min(1, dt * 10); b.body.position.y += (by - b.body.position.y) * q; b.body.position.z += (bz - b.body.position.z) * q; b.body.rotation.x += (br - b.body.rotation.x) * q;
    }
    function burst(n) { const up = S.u; for (const c of conf) { if (n <= 0) break; if (c.l > 0) continue; n--; c.l = 1.6 + Math.random(); c.m.visible = true; c.m.position.copy(up).multiplyScalar(R + 1.8); c.v.copy(up).multiplyScalar(2 + Math.random() * 2.4).add(V(Math.random() - .5, Math.random() - .5, Math.random() - .5).multiplyScalar(3.4)); } }

    function tick(dt, still) {
      S.t += dt; const a = ACT[S.act];
      if (!still) {
        if (a.loop) {
          if (!S.on) { if (S.th == null) S.th = a.near(S.u) + .35; const inLake = a.mode === 'swim'; const g = a.loop(S.th); S.mode = inLake && ang(S.u, LAKE) < LA ? 'swim' : 'walk'; if (stepTo(g, dt, S.mode === 'swim' ? 1 : 2.4)) { S.on = true; } }
          else { S.mode = a.mode; const r = Math.sin(ang(a.loop(0), a.mode === 'swim' ? LAKE : S.act === 'run' ? TRACK : pole)) * R; S.th += a.sp * dt / r; const n = a.loop(S.th), n2 = a.loop(S.th + .03); S.u.lerp(n, Math.min(1, dt * 8)).normalize(); face(n2.clone().sub(n), dt); }
        } else if (!S.on) { S.mode = ang(S.u, LAKE) < LA ? 'swim' : 'walk'; if (stepTo(a.at, dt, 2.6)) { S.on = true; S.u.copy(a.at); } }
        else { S.mode = a.mode; if (a.face) face(a.face.clone().sub(S.u), dt); else if (S.act === 'zen' || S.act === 'party') face(S.cd.clone(), dt); }
      }
      const h = S.mode === 'swim' ? .03 : S.act === 'zen' && S.on ? .27 : .02; b.g.position.copy(S.u).multiplyScalar(R + h); b.g.quaternion.copy(basis(S.u, S.f)); pose(dt);
      /* kamera: følger kuglens krumning */
      S.zoom += (S.tz - S.zoom) * Math.min(1, dt * 5); S.cd.addScaledVector(S.u, -S.cd.dot(S.u)).normalize();
      if (!still && S.act !== 'zen' && S.act !== 'party') { const vw = S.on && /shoes|garden|cook|diary|study|stars|mail|lab/.test(S.act) ? 2 : S.on ? .85 : 1.3, w = S.f.clone().applyAxisAngle(S.u, vw), w2 = S.f.clone().applyAxisAngle(S.u, -vw), g = w.dot(S.cd) >= w2.dot(S.cd) - .02 ? w : w2; S.cd.lerp(g, S.snapCam ? 1 : 1 - Math.exp(-dt * .9)); S.snapCam = false; }
      if (S.cd.lengthSq() < 1e-4) S.cd.copy(S.f); S.cd.normalize();
      const asp = cam.aspect, dist = (asp < 1 ? 11.5 : 9.2) * S.zoom, d = S.cd.clone().applyAxisAngle(S.u, S.yaw), tgt = S.u.clone().multiplyScalar(R + .9);
      const far = Math.max(0, Math.min(1, (S.zoom - 1.6) / 2)); tgt.multiplyScalar(1 - far * .85);
      const cp = tgt.clone().addScaledVector(d, Math.cos(S.pitch) * dist).addScaledVector(S.u, Math.sin(S.pitch) * dist), first = !S.cp; S.cp = S.cp || cp.clone(); S.tg = S.tg || tgt.clone(); S.up = S.up || S.u.clone(); const k = first || still ? 1 : 1 - Math.exp(-dt * 5); S.cp.lerp(cp, k); S.tg.lerp(tgt, k); S.up.lerp(S.u, k).normalize(); if (S.cp.length() < R + 1) S.cp.setLength(R + 1);
      cam.position.copy(S.cp); cam.up.copy(S.up); cam.lookAt(S.tg);
      const right = V(1, 0, 0).applyQuaternion(cam.quaternion), dy = day(), arc = (S.hour - 6) / 14 * Math.PI, el = Math.max(.35, Math.sin(arc)); sun.position.copy(S.tg).addScaledVector(S.u, el * 20).addScaledVector(right, Math.cos(arc) * -14 - 4).addScaledVector(d, 7); sun.target.position.copy(S.u).multiplyScalar(R); sun.intensity = .4 + dy * .5; sun.color.set(0x9db4ff).lerp(new T.Color(S.hour > 17 || S.hour < 8 ? 0xffd2a8 : 0xfff4e0), dy); hemi.intensity = .42 + dy * .06; hemi.color.set(0x8c9cf0).lerp(new T.Color(0xffffff), dy); hemi.groundColor.set(0x3a3f78).lerp(new T.Color(0xd8bd94), dy);
      glow.forEach((m, i) => m.emissiveIntensity = m === glass ? .2 + (1 - dy) * .5 : .15 + (1 - dy) * 1.1); starM.opacity = 1 - dy * .85; sky();
      const back = V(0, 0, -1).applyQuaternion(cam.quaternion), cu = V(0, 1, 0).applyQuaternion(cam.quaternion); earth.position.copy(cam.position).addScaledVector(back, 150).addScaledVector(right, asp < 1 ? 17 : 46 * Math.min(1.2, asp / 1.6)).addScaledVector(cu, asp < 1 ? 28 : 27); earth.rotation.y = S.t * .03; earth.scale.setScalar(asp < 1 ? .62 : .8);
      sat.position.set(Math.cos(S.t * .12) * 30, 16, Math.sin(S.t * .12) * 30); sat.rotation.y = S.t * .2;
      waves.forEach((w, i) => { const q = (S.t * .1 + i / 3) % 1; w.scale.setScalar(1); w.material.opacity = 0; if (S.mode === 'swim' || 1) { w.material.opacity = (1 - q) * .45; const o = LA * .95 * q; w.geometry.dispose(); w.geometry = ring(LAKE, o, o + .012, R + .045, 0xffffff, 60).geometry; } });
      scan.position.y = .3 + (Math.sin(S.t * 2) + 1) * .6;
      mets.forEach((m, i) => { m.visible = S.wx === 'meteor' && !calm; if (!m.visible) return; m.userData.t += dt * .45; const q = m.userData.t % 1; m.position.copy(cam.position).addScaledVector(back, 60).addScaledVector(right, (i * 13 % 34) - 6 - q * 34).addScaledVector(cu, 24 - q * 20 - i * 2); m.quaternion.setFromUnitVectors(V(0, 1, 0), right.clone().multiplyScalar(34).addScaledVector(cu, 20).normalize()); m.material.opacity = Math.sin(q * Math.PI); });
      conf.forEach(c => { if (c.l <= 0) return; c.l -= dt; c.v.addScaledVector(S.u, -4 * dt); c.m.position.addScaledVector(c.v, dt); c.m.rotation.x += dt * 9; c.m.rotation.y += dt * 7; if (c.l <= 0) c.m.visible = false; });
    }
    function size(w, h) { ren.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); }
    const shift = () => { const w = canvas.clientWidth, h = canvas.clientHeight; if (S.dx || S.dy) cam.setViewOffset(w, h, S.dx, S.dy || 0, w, h); else cam.clearViewOffset(); };
    return {
      S, setActivity, burst, gear(s, b) { SHOE.color.copy(lin(s)); FRAME.color.copy(lin(b)); },
      resize() { size(canvas.clientWidth || 1, canvas.clientHeight || 1); shift(); }, offset(x, y) { S.dx = x; S.dy = y; shift(); },
      frame(dt, blind) { tick(dt); if (!blind) ren.render(sc, cam); },
      react(k) { S.wave = 2.2; if (k !== 'wave' && S.mode !== 'lie') S.jump = .9; if (k === 'gift' && !calm) burst(18); },
      travelling: () => !S.on,
      headXY() { const p = S.u.clone().multiplyScalar(R + (S.mode === 'bike' ? 2.4 : S.mode === 'lie' || S.mode === 'swim' ? 1.1 : 2.1)).project(cam); return [(p.x + 1) / 2 * canvas.clientWidth, (1 - p.y) / 2 * canvas.clientHeight, p.z < 1]; },
      hit(x, y) { const r = new T.Raycaster(); r.setFromCamera({ x: x / canvas.clientWidth * 2 - 1, y: 1 - y / canvas.clientHeight * 2 }, cam); return r.intersectObject(b.g, true).length > 0; },
      /* billede i 4:5 til Instagram */
      snap(w, h) { const pr = ren.getPixelRatio(), oc = S.cp, ot = S.tg, z = S.zoom, ozt = S.tz; ren.setPixelRatio(1); cam.clearViewOffset(); size(w, h); S.zoom = S.tz = Math.min(S.tz, 1) * .82; S.cp = S.tg = null; tick(.0001, true); ren.render(sc, cam); const c = document.createElement('canvas'); c.width = w; c.height = h; c.getContext('2d').drawImage(canvas, 0, 0); S.cp = oc; S.tg = ot; S.zoom = z; S.tz = ozt; ren.setPixelRatio(pr); this.resize(); return c; }
    };
  }
  return { create };
})();
