/* ANIMAÇÕES DOS EXERCÍCIOS: uma florzinha desenhada por código, sem fotos nem vídeos.
   Cada exercício tem a posição inicial (a) e a final (b); o resto do movimento é calculado.
   h = quadril, t = inclinação do tronco, m = mão, p = pé. M e L = ângulos do braço e da perna. */
const ANIMA = (() => {
  const C = { corpo: '#F8B8B9', membro: '#8b739f', fundo: '#c9bad3', apar: '#b5a5c2', peso: '#90AD6B', cabo: '#8b739f' };
  const rad = g => g * Math.PI / 180, n1 = v => Math.round(v * 10) / 10;
  const cano = (d, w = 6) => `<path d="${d}" stroke="${C.apar}" stroke-width="${w}"/>`;
  const chao = cano('M10 143H190', 3);
  const banco = (x, y, l) => cano(`M${x} ${y}h${l}`, 9) + cano(`M${x + 6} ${y + 4}V141M${x + l - 6} ${y + 4}V141`, 5);
  const cadeira = cano('M66 64L74 108H102', 9) + cano('M86 112V141', 6);
  const EM_PE = { h: [96, 82], t: 2, p: [98, 138] };
  const LISTA = [
    [/leg press/, { fig: cano('M34 72L62 122H84', 9) + cano('M66 124V141', 6) + cano('M100 141L152 66', 5), a: { h: [72, 112], t: -38, m: [72, 122], p: [102, 90] }, b: { p: [118, 78] }, placa: 1, e: -1 },
      'Costas e quadril encostados no banco. Desça até onde conseguir sem tirar o quadril, e não trave o joelho em cima.'],
    [/supino (na )?maquina|chest press|supino vertical/, { fig: cadeira, a: { h: [82, 102], t: -6, m: [92, 74], p: [112, 138] }, b: { m: [116, 68] }, alavanca: [120, 14] },
      'Costas apoiadas e ombros para trás. Empurre sem travar o cotovelo e volte devagar.'],
    [/remada baixa|remada sentad|remada (na )?maquina/, { fig: cano('M48 122H92', 9) + cano('M70 126V141', 6) + cano('M164 60V141M131 98L136 124', 6), a: { h: [70, 114], t: 10, m: [115, 88], p: [132, 112] }, b: { t: -4, m: [84, 94] }, cabo: [164, 90], pega: 1 },
      'Coluna reta. Puxe em direção ao umbigo, juntando as escápulas, sem jogar o corpo para trás.'],
    [/elevacao lateral/, { frente: 1, a: { m: [15, 38] }, b: { m: [39, 1] }, halter: 1 },
      'Suba os braços até a altura dos ombros, com o cotovelo levemente dobrado. Desça devagar.'],
    [/prancha/, { a: { h: [91, 118], t: -86, m: [33, 138], p: [148, 137] }, b: { h: [91, 116] }, e: 1, dur: 4 },
      'Corpo em linha reta, da cabeça ao calcanhar. Contraia o abdômen e continue respirando.'],
    [/elevacao pelvica|hip thrust|ponte|gluteo.*(banco|barra)/, { fig: banco(26, 108, 36), a: { h: [91, 126], t: -51, m: [92, 116], p: [128, 138] }, b: { h: [100, 101], t: -90, m: [98, 92] }, anilha: 1 },
      'Escápulas no banco. Suba o quadril apertando o glúteo até o tronco ficar reto, sem forçar a lombar.'],
    [/terra|stiff|romeno/, { a: { ...EM_PE, t: 4, m: [106, 82] }, b: { h: [82, 86], t: 72, m: [118, 114] }, halter: 1 },
      'Leve o quadril para trás com a coluna reta e o peso perto das pernas. Suba apertando o glúteo.'],
    [/puxada|pulldown/, { frente: 1, sentada: 1, fig: cano('M100 6V20', 5), a: { m: [20, -34] }, b: { m: [27, 3] }, barra: 1, caboTopo: 1 },
      'Puxe a barra até perto do peito, levando os cotovelos para baixo. Não puxe atrás da nuca.'],
    [/desenvolvimento/, { frente: 1, sentada: 1, a: { m: [30, -8] }, b: { m: [15, -37] }, halter: 1 },
      'Empurre para cima sem arquear a lombar. Desça até os cotovelos ficarem perto da altura dos ombros.'],
    [/extensora/, { fig: cadeira, a: { h: [80, 100], t: -8, m: [82, 108], L: [88, -6] }, b: { L: [88, 78] }, rolo: 1 },
      'Costas apoiadas. Estenda o joelho sem dar tranco e desça controlando.'],
    [/mesa flexora|flexora deitad/, { fig: banco(42, 110, 78), a: { h: [102, 102], t: -88, m: [54, 126], L: [92, 88] }, b: { L: [92, 172] }, rolo: 1, e: 1 },
      'Quadril encostado no banco o tempo todo. Dobre o joelho sem dar tranco e volte devagar.'],
    [/flexora/, { fig: cadeira, a: { h: [80, 100], t: -8, m: [82, 108], L: [88, 72] }, b: { L: [88, -28] }, rolo: 1 },
      'Dobre o joelho puxando o rolo, sem tirar o quadril do banco. Volte devagar.'],
    [/rosca(?! (de )?punho)/, { a: { ...EM_PE, M: [2, 8] }, b: { M: [8, 142] }, halter: 1 },
      'Cotovelos parados ao lado do corpo. Suba o peso sem balançar o tronco e desça devagar.'],
    [/agachamento|squat|agacho/, { a: { ...EM_PE, M: [22, 128] }, b: { h: [79, 110], t: 28, M: [26, 122] }, halter: 1 },
      'Pés na largura dos ombros. Desça como se fosse sentar, com a coluna reta e o joelho na direção do pé.'],
    [/supino inclinado/, { fig: cano('M36 72L82 122H102', 9) + cano('M70 118V141', 6), a: { h: [86, 112], t: -46, m: [74, 68], p: [118, 138] }, b: { m: [68, 46] }, halter: 1 },
      'Escápulas apoiadas no banco. Desça os halteres até perto do peito e empurre para cima.'],
    [/supino(?! declinado)/, { fig: banco(34, 116, 78), a: { h: [92, 106], t: -88, m: [58, 86], p: [124, 138] }, b: { m: [56, 66] }, anilhaMao: 1 },
      'Escápulas juntas e pés firmes no chão. Desça a barra até perto do peito e empurre sem dar tranco.'],
    [/remada(?! alta)/, { fig: banco(108, 114, 58), a: { h: [80, 86], t: 76, m: [112, 111], p: [78, 138], m2: [132, 109] }, b: { m: [98, 90] }, halter: 1, e: -1 },
      'Mão apoiada no banco e coluna reta. Puxe o cotovelo para trás, perto do corpo.'],
    [/triceps.*(polia|corda|barra|pulley|puxador|cabo)/, { fig: cano('M136 8V141M136 14H120', 6), a: { h: [92, 82], t: 6, p: [94, 138], M: [6, 112] }, b: { M: [4, 12] }, cabo: [120, 16], pega: 1 },
      'Cotovelos colados no corpo. Empurre para baixo até estender o braço e volte devagar.'],
    [/panturrilha|gemeos/, { fig: cano('M92 141H112', 6) + cano('M120 66V141', 5), a: { h: [98, 81], t: 0, m: [118, 74], p: [98, 138] }, b: { h: [98, 74], m: [118, 67], p: [100, 131] }, ponta: 1 },
      'Suba na ponta dos pés o máximo que der, segure um instante e desça devagar.'],
    [/^abdominal( reto| supra| curto)?$|crunch/, { a: { h: [92, 132], t: -88, m: [44, 122], p: [126, 138] }, b: { t: -58, m: [66, 98] } },
      'Tire só os ombros do chão, sem puxar o pescoço. Solte o ar ao subir.'],
    [/^flexao( de braco)?s?$|apoio de frente/, { a: { h: [92, 112], t: -76, m: [54, 139], p: [148, 137] }, b: { h: [92, 126], t: -86, m: [54, 139] }, e: 1 },
      'Corpo reto. Desça o peito em direção ao chão. Para facilitar, apoie os joelhos.'],
    [/afundo|passada|avanco|bulgaro/, { a: { h: [94, 86], t: 2, M: [0, 4], p: [116, 138], p2: [70, 136] }, b: { h: [94, 106], p: [116, 138], p2: [66, 137] }, halter: 1 },
      'Desça na vertical, com o joelho da frente na direção do pé. Tronco reto.'],
    [/abdutora|abducao/, { frente: 1, sentada: 1, a: { m: [16, 32], pf: 9 }, b: { pf: 34 } },
      'Costas apoiadas. Abra as pernas controlando e volte devagar, sem deixar o peso bater.'],
    [/cardio|caminhada|esteira|bicicleta|bike|corrida|eliptico/, { fig: cano('M54 141H142', 8) + cano('M138 138L146 74H132', 5), a: { h: [94, 78], t: 5, p: [116, 134], p2: [76, 132], m: [114, 66], m2: [80, 68] }, b: { p: [76, 132], p2: [116, 134], m: [80, 68], m2: [114, 66] }, dur: 1.7 },
      'Ritmo leve, em que você ainda consegue conversar. Comece e termine mais devagar.'],
  ];

  const passo = (p, g, c) => [p[0] + Math.sin(rad(g)) * c, p[1] + Math.cos(rad(g)) * c];
  function dobra(p, q, a, b, lado) {                                                // onde fica o joelho ou o cotovelo
    let dx = q[0] - p[0], dy = q[1] - p[1], d = Math.hypot(dx, dy) || .01; const m = Math.min(d, a + b - .1); q = [p[0] + dx / d * m, p[1] + dy / d * m]; dx = (q[0] - p[0]) / m; dy = (q[1] - p[1]) / m;
    const k = (a * a - b * b + m * m) / (2 * m), alt = Math.sqrt(Math.max(0, a * a - k * k)) * lado;
    return [[p[0] + dx * k + dy * alt, p[1] + dy * k - dx * alt], q];
  }
  const mist = (a, b, x) => Array.isArray(a) ? a.map((v, i) => v + ((b ?? a)[i] - v) * x) : a + ((b ?? a) - a) * x;
  const pose = (e, x) => Object.fromEntries(Object.keys(e.a).map(k => [k, mist(e.a[k], e.b[k], x)]));
  const traco = (...ps) => 'M' + ps.map(p => p.map(n1).join(' ')).join('L');

  function quadro(e, x) {
    const o = pose(e, x);
    if (e.frente) {
      const yo = e.sentada ? 62 : 44, yh = yo + 38, r = { tronco: traco([100, yo + 3], [100, yh]), cabeca: [100, yo - 17], maos: [], outros: [] };
      for (const s of [-1, 1]) {
        const om = [100 + s * 10, yo], [c, mao] = dobra(om, [100 + s * (10 + o.m[0]), yo + o.m[1]], 20, 20, s * (o.m[1] < 0 || e.barra ? -1 : 1) * (e.halter && !e.sentada ? -1 : 1));
        const [j, pe] = dobra([100 + s * 6, yh], [100 + s * (o.pf ?? (e.sentada ? 13 : 10)), 138], e.sentada ? 24 : 29, e.sentada ? 24 : 29, s);
        r['braco' + s] = traco(om, c, mao); r['perna' + s] = traco([100 + s * 6, yh], j, pe); r.maos.push(mao);
      }
      return r;
    }
    const om = [o.h[0] + Math.sin(rad(o.t)) * 38, o.h[1] - Math.cos(rad(o.t)) * 38], cab = [o.h[0] + Math.sin(rad(o.t)) * 55, o.h[1] - Math.cos(rad(o.t)) * 55];
    const braco = (m, M) => { if (M) { const c = passo(om, M[0], 20); return [c, passo(c, M[1], 20)]; } return dobra(om, m, 20, 20, e.e ?? -1); };
    const perna = (p, L) => { if (L) { const j = passo(o.h, L[0], 29); return [j, passo(j, L[1], 29)]; } return dobra(o.h, p, 29, 29, 1); };
    const [c, mao] = braco(o.m, o.M), [j, pe] = perna(o.p, o.L), r = { tronco: traco(o.h, om), cabeca: cab, braco1: traco(om, c, mao), perna1: traco(o.h, j, pe), maos: [mao], pe, h: o.h, outros: [] };
    if (o.p2) { const [j2, p2] = perna(o.p2); r.tras1 = traco(o.h, j2, p2); }
    if (o.m2) { const [c2, m2] = braco(o.m2); r.tras2 = traco(om, c2, m2); }
    return r;
  }

  const N = 20, tempos = Array.from({ length: N + 1 }, (_, i) => { const u = i / N; const v = (1 - Math.cos(u * 2 * Math.PI)) / 2; return v * v * (3 - 2 * v); });
  const FLOR = `<g fill="#F4E279">${[0, 60, 120, 180, 240, 300].map(g => `<ellipse cy="-10" rx="5.500" ry="6.500" transform="rotate(${g})"/>`).join('')}</g><circle r="9" fill="#fffaf0"/><g fill="#43325a"><circle cx="-3" cy="-1" r="1.300"/><circle cx="3.500" cy="-1" r="1.300"/></g><path d="M-2 3q2.300 2 4.600 0" stroke="#43325a" stroke-width="1.300"/>`;

  function desenho(nome, parado) {
    const achado = LISTA.find(([re]) => re.test(nome)); if (!achado) return null;
    const e = achado[1], qs = parado === undefined ? tempos.map(x => quadro(e, x)) : [quadro(e, parado)], q0 = qs[0], anda = qs.length > 1, dur = `dur="${e.dur ?? 3}s" repeatCount="indefinite"`;
    const linha = (f, cor, w) => { const ds = qs.map(f); return `<path d="${ds[0]}" stroke="${cor}" stroke-width="${w}">${anda && new Set(ds).size > 1 ? `<animate attributeName="d" ${dur} values="${ds.join(';')}"/>` : ''}</path>`; };
    const preso = (f, dentro) => { const ps = qs.map(q => f(q).map(n1).join(' ')); return `<g transform="translate(${ps[0]})">${anda && new Set(ps).size > 1 ? `<animateTransform attributeName="transform" type="translate" ${dur} values="${ps.join(';')}"/>` : ''}${dentro}</g>`; };
    const halter = `<path d="M-7 0H7" stroke="${C.cabo}" stroke-width="3"/><path d="M-7-4V4M7-4V4" stroke="${C.peso}" stroke-width="6"/>`, disco = `<circle r="13" fill="${C.peso}"/><circle r="3.500" fill="#fff"/>`;
    let s = chao + (e.fig ?? '') + (e.frente && e.sentada ? cano('M80 104H120', 9) + cano('M100 108V141', 6) : '');
    if (e.tras !== 0 && q0.tras1) s += linha(q => q.tras1, C.fundo, 8);
    if (q0.tras2) s += linha(q => q.tras2, C.fundo, 7);
    if (e.cabo) s += linha(q => traco(e.cabo, q.maos[0]), C.cabo, 1.5);
    if (e.alavanca) s += linha(q => traco(e.alavanca, q.maos[0]), C.apar, 5);
    if (e.caboTopo) s += linha(q => traco([100, 20], [100, q.maos[0][1]]), C.cabo, 1.5);
    if (e.placa) s += preso(q => q.pe, `<path d="M-12-13L10 15" stroke="${C.apar}" stroke-width="7"/><path d="M2-10L16 8" stroke="${C.peso}" stroke-width="8"/>`);
    if (e.rolo) s += preso(q => q.pe, `<circle cx="3" cy="-4" r="6" fill="${C.peso}"/>`);
    s += Object.keys(q0).filter(k => k.startsWith('perna')).map(k => linha(q => q[k], C.membro, 8)).join('') + linha(q => q.tronco, C.corpo, 16) + preso(q => q.cabeca, FLOR);
    if (e.barra) s += linha(q => { const y = q.maos[0][1]; return traco([q.maos[0][0] - 12, y + 3], [q.maos[0][0] - 2, y], [q.maos[1][0] + 2, y], [q.maos[1][0] + 12, y + 3]); }, C.peso, 5);
    if (e.anilhaMao) s += preso(q => q.maos[0], disco);
    if (e.anilha) s += preso(q => [q.h[0], q.h[1] - 13], disco);
    s += Object.keys(q0).filter(k => k.startsWith('braco')).map(k => linha(q => q[k], C.membro, 7)).join('');
    if (e.halter) s += q0.maos.map((_, i) => preso(q => q.maos[i], halter)).join('');
    if (e.pega) s += preso(q => q.maos[0], `<path d="M0-6V6" stroke="${C.peso}" stroke-width="5"/>`);
    return { dica: achado[2], svg: `<svg viewBox="4 0 192 150" fill="none" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Animação do movimento">${s.replace(/<(circle|ellipse)/g, '<$1 stroke="none"')}</svg>` };
  }
  /* Nomes sugeridos ao criar um treino: todos têm animação */
  const NOMES = ['Abdominal', 'Afundo com halteres', 'Agachamento com halter', 'Agachamento livre', 'Cadeira abdutora', 'Cadeira extensora', 'Cadeira flexora', 'Cardio na esteira', 'Desenvolvimento com halteres', 'Elevação lateral', 'Elevação pélvica', 'Flexão', 'Leg press', 'Levantamento terra', 'Mesa flexora', 'Panturrilha em pé', 'Prancha', 'Puxada na frente', 'Remada baixa', 'Remada com halter', 'Rosca direta', 'Rosca martelo', 'Stiff', 'Supino inclinado com halteres', 'Supino na máquina', 'Supino reto', 'Tríceps na polia'];
  return { desenho, NOMES };
})();
