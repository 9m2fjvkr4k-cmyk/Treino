/* FUNCIONAMENTO
   1. Memória   2. Ajudantes   3. Telas   4. Janelas   5. O que cada botão faz   6. Partida */
{
'use strict';
/* ---------- 1. MEMÓRIA: tudo fica em S, e S fica guardado no aparelho ---------- */
const CHAVE = 'treino-e-comida';
let falhou = false;
const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
function inicial() {
  return { v: 1, meta: null, fichas: [], semana: Array(7).fill(null), alimentos: [],
    refeicoes: [], dias: {} };
}
function valido(o) {
  return !!o && o.v === 1 && Array.isArray(o.fichas) && o.fichas.every(f => f && Array.isArray(f.ex)) && Array.isArray(o.semana) && o.semana.length === 7
    && Array.isArray(o.alimentos) && Array.isArray(o.refeicoes) && o.refeicoes.every(r => r && Array.isArray(r.itens))
    && (o.pesos === undefined || (!!o.pesos && typeof o.pesos === 'object')) && !!o.dias && typeof o.dias === 'object' && Object.values(o.dias).every(d => d && Array.isArray(d.comida) && d.feito && typeof d.feito === 'object');
}
let S;
try { S = JSON.parse(localStorage.getItem(CHAVE)); } catch { falhou = true; }
if (!valido(S)) S = inicial();
/* A primeira versão vinha com 3 treinos de exemplo. Tira os que nunca foram editados nem usados */
const EXEMPLOS = { f0: 'Supino reto,Supino inclinado com halteres,Desenvolvimento de ombro,Elevação lateral,Tríceps na polia', f1: 'Puxada na frente,Remada baixa,Remada com halter,Rosca direta,Rosca martelo', f2: 'Agachamento,Leg press,Mesa flexora,Panturrilha em pé,Abdominal' };
S.fichas = S.fichas.filter(f => EXEMPLOS[f.id] !== f.ex.map(e => e.nome).join() || Object.values(S.dias).some(d => d.ficha === f.id || f.ex.some(e => d.feito[e.id])));
S.semana = S.semana.map(id => S.fichas.some(f => f.id === id) ? id : null);
/* Coloca, uma vez só, o cardápio e os treinos do dados.js. O que a pessoa criou ou editou continua lá */
const ANTIGAS = ["Pão com ovo e banana:220", "Tapioca com queijo:270", "Cuscuz com ovo:240", "Arroz, feijão, frango e salada:518", "Macarrão com carne moída:410", "Peixe com macaxeira:398", "Iogurte com aveia e morango:296", "Banana com pasta de amendoim:100", "Vitamina de banana com aveia:300", "Omelete com salada e pão:340", "Frango com batata-doce:440", "Sanduíche de atum:245", "Pão integral com ovo e mamão:240", "Tapioca com dois ovos:140", "Iogurte com aveia e banana:265", "Cuscuz com ovo e queijo:175", "Arroz, feijão, frango e salada:480", "Frango com batata-doce e brócolis:365", "Arroz integral, feijão-preto e patinho:460", "Macarrão com carne moída e legumes:415", "Iogurte com maçã:300", "Banana com pasta de amendoim:85", "Vitamina de banana com morango:306", "Pão integral com queijo minas:55", "Ovos com pão integral e salada:340", "Frango com batata e brócolis:354", "Carne moída com mandioca e salada:320", "Lentilha com arroz e frango:290", "Tilápia com batata-doce e brócolis:395", "Atum com mandioca e salada:364"];
if (!S.pacote) {
  S.fichas.push(...TREINOS.map(([nome, ex], i) => ({ id: 't' + i, nome, ex: ex.map(([n, s, r], j) => ({ id: `t${i}e${j}`, nome: n, series: s, reps: r })) })));
  S.semana = S.semana.map((id, i) => id ?? (SEMANA[i] === null ? null : 't' + SEMANA[i]));
  S.meta ??= META;
}
if ((S.pacote ?? 0) < 3) {
  const gramas = ([id, qtd]) => [id, qtd * ALIMENTOS.find(a => a[0] === id)[4]];
  S.refeicoes = S.refeicoes.filter(r => !ANTIGAS.includes(`${r.nome}:${r.itens.reduce((t, i) => t + i[1], 0)}`));
  S.refeicoes.unshift(...REFEICOES.map(([nome, tipo, itens], i) => ({ id: 'q' + i, nome, tipo, itens: itens.map(gramas) })));
  S.pacote = 3;
}
function salvar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(S)); falhou = false; } catch { falhou = true; }
}

/* ---------- 2. AJUDANTES ---------- */
const $ = s => document.querySelector(s);
const esc = t => String(t ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const chave = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const data = k => { const [a, m, d] = k.split('-').map(Number); return new Date(a, m - 1, d); };
const soma = (k, n) => { const d = data(k); d.setDate(d.getDate() + n); return chave(d); };
const hoje = () => chave(new Date());
const num = t => { const n = parseFloat(String(t).replace(',', '.')); return Number.isFinite(n) && n >= 0 ? n : NaN; };
const mil = n => Math.round(n).toLocaleString('pt-BR');
const semAcento = t => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const DIAS = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
const CORES = ['--rosa', '--amarelo', '--verde', '--azul', '--roxo'];            // anilhas da semana
const CORES_TIPO = ['--amarelo', '--verde', '--rosa', '--azul'];                  // café, almoço, lanche, jantar

const todos = () => [...S.alimentos, ...ALIMENTOS.map(([id, nome, kcal, pn, pg]) => ({ id, nome, kcal, pn, pg }))];
const alimento = id => todos().find(a => a.id === id);
const kcalItens = itens => itens.reduce((t, [id, g]) => t + (alimento(id)?.kcal ?? 0) * g / 100, 0);
/* Escreve 100 g de arroz como "4 colheres de sopa cheias" */
const qtdTexto = q => { const n = Math.round(q * 100) / 100, i = Math.floor(n); return n - i === .5 ? (i ? i + ' ' : '') + '½' : n.toLocaleString('pt-BR'); };
const plural = t => t.split(' ').map((p, i, l) => p === 'de' || l[i - 1] === 'de' ? p : p.endsWith('r') ? p + 'es' : p + 's').join(' ');
const medida = (a, g) => `${qtdTexto(g / a.pg)} ${Math.round(g / a.pg * 100) >= 200 ? plural(a.pn) : a.pn}`;
/* O que pode entrar no lugar de um alimento: lista de [código, gramas] */
function opcoesDeTroca(r, i) {
  const [id, g] = r.itens[i], usados = [id, ...itensDe(r).map(x => x[0])];           // a conta parte sempre do alimento original
  if (VERDURAS[id]) return Object.keys(VERDURAS).filter(x => !usados.includes(x)).map(x => [x, VERDURAS[x] * alimento(x).pg]);
  const alvo = kcalItens([[id, g]]), leve = r.tipo === TIPOS[0] || r.tipo === TIPOS[2];
  const ids = new Set(TROCAS.filter(l => l.includes(id) && !(leve && l.includes('patinho'))).flat());   // sem carne no café e no lanche
  return [...ids].filter(x => !usados.includes(x)).map(x => {
    const a = alimento(x), passo = a.pg <= 30 || x === 'ovo' ? 1 : .5;             // só dá meia porção do que é fácil dividir
    return [x, Math.max(passo, Math.round(alvo / (a.kcal * a.pg / 100) / passo) * passo) * a.pg];
  }).filter(i => Math.abs(kcalItens([i]) - alvo) <= Math.max(25, alvo * .2));
}
const itensDe = r => r.itens.map((item, i) => S.trocas?.[r.id]?.[i] ?? item);
const lerDia = k => S.dias[k] ?? { foi: false, feito: {}, comida: [] };
const dia = k => (S.dias[k] ??= { foi: false, feito: {}, comida: [] });
const fichaDoDia = k => { const d = lerDia(k); const id = d.ficha === undefined ? S.semana[data(k).getDay()] : d.ficha; return S.fichas.find(f => f.id === id); };
function ultimaCarga(exId, antes) {
  const k = Object.keys(S.dias).filter(k => k < antes && S.dias[k].feito[exId]?.kg).sort().pop();
  return k && S.dias[k].feito[exId].kg;
}

const pesos = () => Object.entries(S.pesos ?? {}).filter(([, kg]) => Number.isFinite(kg)).sort(([a], [b]) => a < b ? -1 : 1);   // do mais antigo ao mais novo
const kgTexto = n => n.toLocaleString('pt-BR', { minimumFractionDigits: 1, maximumFractionDigits: 1 });
const dataCurta = k => data(k).toLocaleDateString('pt-BR', { day: 'numeric', month: 'short', ...(k.slice(0, 4) !== hoje().slice(0, 4) && { year: 'numeric' }) });
let aba = 'inicio', parte = 'diario', sel = hoje(), diaAberto = sel, filtro = 'Todas', mes = sel.slice(0, 7), relogio, novaAnilha;
function avisar(texto, desfazer) {
  clearTimeout(relogio);
  const el = $('#aviso'); el.hidden = false; el.textContent = texto;
  if (desfazer) { const b = document.createElement('button'); b.textContent = 'Desfazer'; b.onclick = () => { S = JSON.parse(desfazer); salvar(); el.hidden = true; desenhar(); }; el.append(b); }
  relogio = setTimeout(() => { el.hidden = true; }, desfazer ? 7000 : 3000);
}
function mudar(fn, texto, podeDesfazer) { const antes = podeDesfazer && JSON.stringify(S); fn(); salvar(); desenhar(); if (texto) avisar(texto, antes); }

/* ---------- 3. TELAS ---------- */
const opcoes = (lista, atual) => lista.map(([v, t]) => `<option value="${esc(v)}" ${v === atual ? 'selected' : ''}>${esc(t)}</option>`).join('');
const opFichas = atual => opcoes([['', 'Descanso'], ...S.fichas.map(f => [f.id, f.nome])], atual ?? '');

/* Topo de cada tela. Com setas = true, dá para andar de um dia para o outro */
const nomeDia = k => k === hoje() ? 'Hoje' : k === soma(hoje(), -1) ? 'Ontem' : k === soma(hoje(), 1) ? 'Amanhã' : DIAS[data(k).getDay()];
const porExtenso = k => data(k).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
const cabeca = (titulo, texto, setas) => `<div class="topo"><div><h1>${titulo}</h1><p>${texto}</p></div><div>${sel === hoje() ? '' : `<button class="hj" data-a="ir" data-v="${hoje()}">Ir para hoje</button>`}${setas ? `<button class="seta" data-a="ir" data-v="${soma(sel, -1)}" aria-label="Dia anterior">‹</button><button class="seta" data-a="ir" data-v="${soma(sel, 1)}" aria-label="Próximo dia">›</button>` : ''}</div></div>`;
const AVISO_SALVAR = () => falhou ? '<section><p class="erro">Este navegador não está deixando salvar. O que você marcar some ao fechar. Saia da navegação privada e abra de novo.</p></section>' : '';

const TELAS = {
  inicio() {
    const h = hoje(), d = lerDia(sel), futuro = sel > h, dom = soma(sel, -data(sel).getDay());
    const semana = [0, 1, 2, 3, 4, 5, 6].map(i => soma(dom, i));
    const [a, m] = mes.split('-').map(Number), vazios = new Date(a, m - 1, 1).getDay(), n = new Date(a, m, 0).getDate();
    const ks = Array.from({ length: n }, (_, i) => `${mes}-${String(i + 1).padStart(2, '0')}`), idas = ks.filter(k => lerDia(k).foi).length;
    return `<header class="hero lilas">${cabeca(nomeDia(sel), porExtenso(sel), false)}
      <div class="barra">${semana.map((k, i) => `<button data-a="ir" data-v="${k}" ${k === sel ? 'aria-current="date"' : ''} aria-label="${DIAS[i]}, dia ${+k.slice(8)}${lerDia(k).foi ? ', foi à academia' : ''}"><div class="vao">${lerDia(k).foi ? `<i class="${k === novaAnilha ? 'nova' : ''}" style="--cor:var(${CORES[i % 5]})"></i>` : '<u></u>'}</div><span>${DIAS[i].slice(0, 3)}</span></button>`).join('')}</div>
      <button class="foi ${d.foi ? 'sim' : ''}" data-a="foi" aria-pressed="${d.foi}" ${futuro ? 'disabled' : ''}>${futuro ? 'Esse dia ainda não chegou' : d.foi ? '✓ Fui à academia' : sel === h ? 'Fui à academia hoje' : 'Fui à academia nesse dia'}</button>
    </header>${AVISO_SALVAR()}
    <section><div class="topo"><h2>${new Date(a, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase())}</h2><div><button class="seta" data-a="mes" data-v="-1" aria-label="Mês anterior">‹</button><button class="seta" data-a="mes" data-v="1" aria-label="Próximo mês">›</button></div></div>
      <div class="cal">${DIAS.map(d => `<b>${d.slice(0, 3)}</b>`).join('')}${'<span></span>'.repeat(vazios)}${ks.map((k, i) => `<button data-a="ir" data-v="${k}" class="${lerDia(k).foi ? 't' : ''} ${k === h ? 'h' : ''}" ${k === sel ? 'aria-current="date"' : ''} aria-label="Dia ${i + 1}${lerDia(k).foi ? ', foi à academia' : ''}">${i + 1}</button>`).join('')}</div>
      <div class="kcal total"><span class="num">${idas}</span><span>${idas === 1 ? 'ida' : 'idas'} à academia no mês</span></div>
      <p class="fraca">Esqueceu de marcar? Toque no dia e use o botão lá em cima.</p></section>`;
  },

  treino() {
    const d = lerDia(sel), f = fichaDoDia(sel);
    const lista = f && (f.ex.map(e => { const x = d.feito[e.id] ?? {}, u = ultimaCarga(e.id, sel);
      return `<div class="ex"><div class="topo"><h3>${esc(e.nome)}</h3><span class="fraca">${e.series} × ${esc(e.reps)}</span></div>
      <div class="sr">${Array.from({ length: e.series }, (_, i) => `<button data-a="serie" data-v="${esc(e.id)}" data-i="${i + 1}" aria-pressed="${i < (x.n ?? 0)}" aria-label="Série ${i + 1} de ${esc(e.nome)}">${i + 1}</button>`).join('')}
      ${/\d\s*(min|s)\b/.test(e.reps) ? '' : `<label class="kg"><input id="kg-${esc(e.id)}" data-c="kg" data-v="${esc(e.id)}" inputmode="decimal" value="${esc(x.kg)}" placeholder="${esc(u)}" aria-label="Carga em ${esc(e.nome)}">kg</label>`}</div>
      ${u ? `<p class="fraca" style="margin-top:6px">Última vez: ${esc(u)} kg</p>` : ''}</div>`; }).join('') || '<p style="margin-top:12px">Esta ficha ainda não tem exercícios.</p>');
    return `<header class="hero rosa">${cabeca('Treino', nomeDia(sel) + ', ' + porExtenso(sel), true)}</header>${AVISO_SALVAR()}
    <section>${!S.fichas.length ? `<h2>Monte seu primeiro treino</h2><p style="margin-top:8px">Dê um nome, como "Treino A", e coloque os exercícios com séries e repetições. Depois escolha em que dias da semana ele cai.</p><div class="acoes"><button class="bt" data-a="editarFicha">Criar treino</button></div>`
      : `<label>Treino deste dia<select id="ficha-dia" data-c="fichaDia">${opFichas(f?.id)}</select></label>
      ${f ? lista : '<p style="margin-top:14px">Dia de descanso. Se for treinar, escolha um treino acima.</p>'}
      <div class="acoes">${f ? `<button class="bt2" data-a="editarFicha" data-v="${esc(f.id)}">Editar este treino</button>` : ''}<button class="bt2" data-a="editarFicha">Criar outro treino</button></div>`}</section>
    ${S.fichas.length ? `<section><h2 style="margin-bottom:12px">Minha semana</h2><div class="sem">${[1, 2, 3, 4, 5, 6, 0].map(i => `<label>${DIAS[i]}<select id="sem-${i}" data-c="semana" data-v="${i}">${opFichas(S.semana[i])}</select></label>`).join('')}</div></section>` : ''}`;
  },

  comida() {
    const d = lerDia(sel), total = d.comida.reduce((t, c) => t + c.kcal, 0);
    const diario = () => `<section><div class="topo"><h2>Calorias do dia</h2><button class="lk" data-a="meta">${S.meta ? 'Mudar meta' : 'Definir meta'}</button></div>
      <div class="kcal"><span class="num">${mil(total)}</span><span>kcal${S.meta ? ` de ${mil(S.meta)}` : ' registradas'}</span></div>
      ${S.meta ? `<div class="med"><i style="width:${Math.min(100, total / S.meta * 100)}%"></i></div>` : ''}
      ${TIPOS.map((t, i) => { const c = d.comida.filter(c => c.tipo === t);
        return `<div class="gr"><div class="topo" style="background:var(${CORES_TIPO[i]})"><h3>${t}${c.length ? ` <small>${mil(c.reduce((s, x) => s + x.kcal, 0))} kcal</small>` : ''}</h3><button data-a="comer" data-v="${i}" aria-label="Adicionar em ${t}">Adicionar</button></div>
        ${c.map(x => `<div class="lin"><div class="g">${esc(x.nome)}${x.m || x.g ? `<div class="fraca">${esc(x.m ?? mil(x.g) + ' g')}</div>` : ''}</div><span>${mil(x.kcal)}</span><button class="x" data-a="tirar" data-v="${esc(x.id)}" aria-label="Excluir ${esc(x.nome)}">×</button></div>`).join('')}</div>`; }).join('')}
    </section>`;
    const ideias = () => `<section><div class="fil">${['Todas', ...TIPOS].map(t => `<button data-a="filtro" data-v="${t}" aria-pressed="${filtro === t}">${t}</button>`).join('')}</div>
      <p class="fraca" style="margin-top:8px">As opções prontas de cada momento têm calorias parecidas. Uma de cada, no dia, soma perto de ${mil(META)} kcal. As medidas são de comida já pronta.</p>
      ${S.refeicoes.filter(r => filtro === 'Todas' || r.tipo === filtro).map(r => `<div class="ref"><div class="topo" style="margin:0"><h3>${esc(r.nome)}</h3><button class="lk" data-a="editarRef" data-v="${esc(r.id)}" aria-label="Editar ${esc(r.nome)}">Editar</button></div>
      <p><span class="selo" style="background:var(${CORES_TIPO[TIPOS.indexOf(r.tipo)]})">${esc(r.tipo)}</span> ${mil(kcalItens(itensDe(r)))} kcal</p>
      <div class="itens">${itensDe(r).map(([id, g], i) => { const a = alimento(id); return `<div><span class="g">${S.trocas?.[r.id]?.[i] ? '<b class="trocado">Trocado</b> ' : ''}${a ? `${esc(a.nome)}: ${esc(medida(a, g))}` : 'Alimento excluído'}</span>${a && alimento(r.itens[i][0]) && opcoesDeTroca(r, i).length ? `<button class="lk" data-a="trocar" data-v="${esc(r.id)}" data-i="${i}" aria-label="Trocar ${esc(a.nome)}">Trocar</button>` : ''}</div>`; }).join('')}</div>
      <div class="acoes"><button class="bt2" data-a="comiRef" data-v="${esc(r.id)}" aria-label="Comi: ${esc(r.nome)}">Comi isso ${sel === hoje() ? 'hoje' : 'em ' + data(sel).toLocaleDateString('pt-BR', { day: 'numeric', month: 'numeric' })}</button>${S.trocas?.[r.id] ? `<button class="lk" data-a="original" data-v="${esc(r.id)}">Voltar ao original</button>` : ''}</div></div>`).join('') || '<p style="margin-top:14px">Nenhuma refeição aqui ainda.</p>'}
      <div class="acoes"><button class="bt" data-a="editarRef">Nova refeição</button></div></section>`;
    return `<header class="hero lilas">${cabeca('Comida', nomeDia(sel) + ', ' + porExtenso(sel), true)}
      <div class="par"><button data-a="parte" data-v="diario" aria-pressed="${parte === 'diario'}">O que comi</button><button data-a="parte" data-v="ideias" aria-pressed="${parte === 'ideias'}">Ideias de refeições</button></div></header>${AVISO_SALVAR()}
    ${parte === 'diario' ? diario() : ideias()}`;
  },

  peso() {
    const l = pesos(), u = l.at(-1), p = l[0], dif = u && Math.round((u[1] - p[1]) * 10) / 10;
    return `<header class="hero azul"><h1>Peso</h1><p>Anote só quando quiser</p></header>${AVISO_SALVAR()}
    <section>${!u ? '<h2>Nenhum peso anotado</h2><p style="margin-top:8px">Quando quiser, anote o primeiro. Com dois ou mais, aparece um gráfico da sua evolução.</p>'
      : `<div class="kcal"><span class="num">${kgTexto(u[1])}</span><span>kg em ${dataCurta(u[0])}</span></div>
      ${l.length > 1 ? `<p>${dif === 0 ? 'Igual a' : `${kgTexto(Math.abs(dif))} kg a ${dif < 0 ? 'menos' : 'mais'} que em`} ${dataCurta(p[0])}</p>` : ''}`}
      <div class="acoes"><button class="bt" data-a="anotarPeso">Anotar peso</button></div></section>
    ${l.length > 1 ? `<section><h2>Evolução</h2><svg id="grafico" role="img" aria-label="Gráfico do peso, de ${kgTexto(p[1])} kg em ${dataCurta(p[0])} a ${kgTexto(u[1])} kg em ${dataCurta(u[0])}. Os valores estão na lista abaixo."></svg>
      <p class="fraca" id="ponto" aria-live="polite">Toque no gráfico para ver cada dia. É normal o peso variar um pouco de um dia para o outro.</p></section>` : ''}
    ${u ? `<section><h2>Anotações</h2>${[...l].reverse().map(([k, kg]) => `<div class="lin"><button class="ed" data-a="anotarPeso" data-v="${esc(k)}" aria-label="Editar ${kgTexto(kg)} kg de ${dataCurta(k)}"><span>${dataCurta(k)}</span><b>${kgTexto(kg)} kg</b></button><button class="x" data-a="tirarPeso" data-v="${esc(k)}" aria-label="Excluir peso de ${dataCurta(k)}">×</button></div>`).join('')}</section>` : ''}`;
  },

  mais: () => `<header class="hero rosa"><h1>Mais</h1><p>Fichas, alimentos e backup</p></header>
    <section><h2>Minhas fichas de treino</h2>
      ${S.fichas.map(f => `<div class="lin"><div class="g">${esc(f.nome)}<div class="fraca">${f.ex.length} ${f.ex.length === 1 ? 'exercício' : 'exercícios'}</div></div><button class="lk" data-a="editarFicha" data-v="${esc(f.id)}" aria-label="Editar ${esc(f.nome)}">Editar</button></div>`).join('') || '<p style="margin-top:4px">Nenhuma ficha criada ainda.</p>'}
      <div class="acoes"><button class="bt2" data-a="editarFicha">Nova ficha</button></div></section>
    <section><h2>Meus alimentos</h2><p class="fraca" style="margin-top:4px">Cadastre pelo rótulo o que não estiver na lista.</p>
      ${S.alimentos.map(x => `<div class="lin"><div class="g">${esc(x.nome)}<div class="fraca">${mil(x.kcal)} kcal em 100 g</div></div><button class="x" data-a="tirarAlimento" data-v="${esc(x.id)}" aria-label="Excluir ${esc(x.nome)}">×</button></div>`).join('')}
      <div class="acoes"><button class="bt2" data-a="novoAlimento">Cadastrar alimento</button></div></section>
    <section><h2>Backup</h2><p style="margin-top:4px">Tudo fica só neste aparelho. Guarde uma cópia de vez em quando, para não perder se trocar de celular ou apagar o app.</p>
      <div class="acoes"><button class="bt" data-a="copiar">Copiar backup</button>${self === top ? '<button class="bt2" data-a="arquivo">Salvar em arquivo</button>' : ''}<button class="bt2" data-a="restaurar">Restaurar</button></div>
      <p class="fraca" style="margin-top:22px">As calorias são médias aproximadas. Preparo, marca e tamanho da porção mudam o valor.</p></section>`,
};
/* Desenha a linha do peso. Dias sem anotação não contam: a linha só liga os que existem */
function desenharGrafico(marcado) {
  const svg = $('#grafico'); if (!svg) return;
  const l = pesos(), W = svg.clientWidth, H = 220, E = 40, D = 14, T = 14, B = 28, dia1 = +data(l[0][0]), dias = +data(l.at(-1)[0]) - dia1;
  const vs = l.map(x => x[1]), meio = (Math.max(...vs) + Math.min(...vs)) / 2, faixa = Math.max(4, (Math.max(...vs) - Math.min(...vs)) * 1.2);
  const passo = [1, 2, 5, 10, 20, 50, 100].find(p => faixa / p <= 4) ?? 100, y0 = Math.floor((meio - faixa / 2) / passo) * passo, y1 = Math.ceil((meio + faixa / 2) / passo) * passo;
  const x = k => E + (data(k) - dia1) / dias * (W - E - D), y = v => T + (y1 - v) / (y1 - y0) * (H - T - B);
  const marcas = Array.from({ length: Math.round((y1 - y0) / passo) + 1 }, (_, i) => y0 + i * passo), m = l[marcado];
  svg.innerHTML = marcas.map(v => `<line class="gr0" x1="${E}" x2="${W - D}" y1="${y(v)}" y2="${y(v)}"/><text x="${E - 8}" y="${y(v) + 4}" text-anchor="end">${v}</text>`).join('')
    + `<text x="${E}" y="${H - 6}">${dataCurta(l[0][0])}</text><text x="${W - D}" y="${H - 6}" text-anchor="end">${dataCurta(l.at(-1)[0])}</text>`
    + (m ? `<line class="mira" x1="${x(m[0])}" x2="${x(m[0])}" y1="${T}" y2="${H - B}"/>` : '')
    + `<polyline class="ln" points="${l.map(([k, v]) => `${x(k)},${y(v)}`).join(' ')}"/>`
    + l.map(([k, v], i) => l.length <= 40 || i === l.length - 1 || i === marcado ? `<circle class="pt" cx="${x(k)}" cy="${y(v)}" r="${i === marcado ? 7 : 5}"/>` : '').join('');
  svg.onpointerdown = svg.onpointermove = e => {
    const px = e.clientX - svg.getBoundingClientRect().left;
    const i = l.reduce((melhor, [k], j) => Math.abs(x(k) - px) < Math.abs(x(l[melhor][0]) - px) ? j : melhor, 0);
    if (i !== marcado) { desenharGrafico(i); $('#ponto').textContent = `${dataCurta(l[i][0])}: ${kgTexto(l[i][1])} kg`; }
  };
}
addEventListener('resize', () => desenharGrafico());
function desenhar() {
  $('#tela').innerHTML = TELAS[aba](); desenharGrafico();
  document.querySelectorAll('nav button').forEach(b => b.dataset.v === aba ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
}

/* ---------- 4. JANELAS que sobem de baixo ---------- */
const J = $('#janela');
let aoEnviar = null, rascunho = null;
function abrir(titulo, corpo, enviar) {
  aoEnviar = enviar;
  J.innerHTML = `<div class="topo"><h2 id="titulo-janela">${esc(titulo)}</h2><button class="x" data-a="fechar" aria-label="Fechar">×</button></div>${corpo}`;
  if (!J.open) J.showModal();
  J.scrollTop = 0;
}
const erro = t => { $('#erro').textContent = t; return false; };
const ERRO = '<p class="erro" id="erro" role="alert"></p>';

function janelaComer(tipo) {
  abrir('Adicionar em ' + TIPOS[tipo].toLowerCase(), `<form><input id="busca" type="search" placeholder="Buscar alimento" aria-label="Buscar alimento" autocomplete="off"><div class="res" id="res"></div></form>
    <div class="acoes"><button class="bt2" data-a="avulso">Digitar só as calorias</button><button class="bt2" data-a="novoAlimento">Cadastrar alimento</button></div>`, () => false);
  rascunho = { tipo }; buscar('');
}
function buscar(q) {
  const l = todos().filter(a => semAcento(a.nome).includes(semAcento(q.trim())));
  $('#res').innerHTML = l.map(a => `<button type="button" data-a="escolher" data-v="${esc(a.id)}"><span>${esc(a.nome)}</span><span class="fraca">${mil(a.kcal * a.pg / 100)} kcal por ${esc(a.pn)}</span></button>`).join('')
    || '<p>Nada com esse nome. Cadastre o alimento ou digite só as calorias.</p>';
}
function janelaQuantidade(a) {
  const tipo = rascunho.tipo; rascunho = { tipo, a };
  abrir(a.nome, `<form><div class="duas"><label>Quantidade (${esc(a.pn)})<input id="porcoes" inputmode="decimal" value="1"></label><label>Ou em gramas<input id="gramas" inputmode="decimal" value="${a.pg}"></label></div>
    <div class="kcal"><span class="num" id="conta">${mil(a.kcal * a.pg / 100)}</span><span>kcal</span></div>${ERRO}<button class="bt">Adicionar</button></form>`, () => {
    const g = num($('#gramas').value); if (!g) return erro('Digite quanto você comeu.');
    mudar(() => dia(sel).comida.push({ id: novoId(), tipo: TIPOS[tipo], nome: a.nome, g, m: medida(a, g), kcal: a.kcal * g / 100 }), 'Adicionado'); });
}
function janelaAvulso() {
  const { tipo } = rascunho;
  abrir('Digitar calorias', `<form><label>O que você comeu<input id="av-nome" maxlength="60"></label><label>Calorias (kcal)<input id="av-kcal" inputmode="decimal"></label>${ERRO}<button class="bt">Adicionar</button></form>`, () => {
    const nome = $('#av-nome').value.trim(), kcal = num($('#av-kcal').value);
    if (!nome) return erro('Escreva o que você comeu.'); if (Number.isNaN(kcal)) return erro('Digite as calorias em número.');
    mudar(() => dia(sel).comida.push({ id: novoId(), tipo: TIPOS[tipo], nome, kcal }), 'Adicionado'); });
}
function janelaAlimento() {
  abrir('Cadastrar alimento', `<form><label>Nome<input id="al-nome" maxlength="60"></label><div class="duas"><label>Porção do rótulo (g ou ml)<input id="al-g" inputmode="decimal"></label><label>Calorias da porção<input id="al-k" inputmode="decimal"></label></div>${ERRO}<button class="bt">Cadastrar</button></form>`, () => {
    const nome = $('#al-nome').value.trim(), g = num($('#al-g').value), k = num($('#al-k').value);
    if (!nome) return erro('Dê um nome ao alimento.'); if (!g || Number.isNaN(k)) return erro('Preencha a porção e as calorias em número.');
    mudar(() => S.alimentos.push({ id: novoId(), nome, kcal: k / g * 100, pn: 'porção', pg: g }), 'Alimento cadastrado'); });
}
function janelaMeta() {
  abrir('Meta de calorias', `<form><p>Use o número que seu nutricionista passou. Para ficar sem meta, deixe em branco.</p><label>Calorias por dia<input id="mt" inputmode="numeric" value="${S.meta ?? ''}"></label>${ERRO}<button class="bt">Salvar meta</button></form>`, () => {
    const t = $('#mt').value.trim().replace(/\.(?=\d{3}$)/, ''), n = num(t); if (t && !n) return erro('Digite só o número, por exemplo 2000.');
    mudar(() => { S.meta = t ? n : null; }, t ? 'Meta salva' : 'Sem meta'); });
}
function janelaPeso(k) {
  abrir(k ? 'Editar peso' : 'Anotar peso', `<form><div class="duas"><label>Peso (kg)<input id="pe-kg" inputmode="decimal" value="${k ? String(S.pesos[k]).replace('.', ',') : ''}"></label><label>Dia<input id="pe-dia" type="date" max="${hoje()}" value="${esc(k ?? hoje())}"></label></div>${ERRO}<button class="bt">Salvar peso</button></form>`, () => {
    const kg = num($('#pe-kg').value), d = $('#pe-dia').value;
    if (!(kg >= 20 && kg <= 400)) return erro('Digite o peso em quilos, por exemplo 65,5.');
    if (!/^\d{4}-\d\d-\d\d$/.test(d) || d > hoje()) return erro('Escolha um dia até hoje.');
    mudar(() => { S.pesos ??= {}; if (k) delete S.pesos[k]; S.pesos[d] = Math.round(kg * 10) / 10; }, 'Peso salvo', true); });
}
/* Ficha: enquanto edita, o que foi digitado fica no rascunho */
function lerFicha() { rascunho.nome = $('#fi-nome').value; rascunho.ex.forEach((e, i) => { e.nome = $(`#ex-n${i}`).value; e.series = $(`#ex-s${i}`).value; e.reps = $(`#ex-r${i}`).value; }); }
function janelaFicha() {
  const r = rascunho;
  abrir(r.id ? 'Editar ficha' : 'Nova ficha', `<form><label>Nome da ficha<input id="fi-nome" maxlength="60" value="${esc(r.nome)}"></label>
    <div class="exf fraca"><span>Exercício</span><span>Séries</span><span>Repet.</span></div>
    ${r.ex.map((e, i) => `<div class="exf"><input id="ex-n${i}" aria-label="Exercício ${i + 1}" value="${esc(e.nome)}"><input id="ex-s${i}" aria-label="Séries" inputmode="numeric" value="${esc(e.series)}"><input id="ex-r${i}" aria-label="Repetições" value="${esc(e.reps)}"><button type="button" class="x" data-a="tirarEx" data-i="${i}" aria-label="Tirar exercício ${i + 1}">×</button></div>`).join('')}
    <button type="button" class="bt2" data-a="maisEx">Adicionar exercício</button>${ERRO}<button class="bt">Salvar ficha</button>${r.id ? '<button type="button" class="erro" data-a="apagarFicha">Excluir ficha</button>' : ''}</form>`, () => {
    lerFicha(); const ex = r.ex.filter(e => e.nome.trim());
    if (!r.nome.trim()) return erro('Dê um nome à ficha.');
    for (const e of ex) { e.nome = e.nome.trim(); e.series = parseInt(e.series, 10); if (!(e.series >= 1 && e.series <= 12)) return erro(`Séries de ${e.nome}: use um número de 1 a 12.`); }
    mudar(() => { const f = { id: r.id || novoId(), nome: r.nome.trim(), ex }; const i = S.fichas.findIndex(x => x.id === f.id); i < 0 ? S.fichas.push(f) : S.fichas[i] = f; }, 'Ficha salva'); });
}
function lerRef() { rascunho.nome = $('#re-nome').value; rascunho.tipo = $('#re-tipo').value; rascunho.itens = rascunho.itens.map((_, i) => [$(`#it-a${i}`).value, $(`#it-g${i}`).value]); }
const unidade = id => { const a = alimento(id); return a ? 'Medida: ' + a.pn : ''; };
function janelaRef() {
  const r = rascunho, lista = todos().map(a => [a.id, a.nome]).sort((a, b) => a[1].localeCompare(b[1], 'pt-BR'));
  abrir(r.id ? 'Editar refeição' : 'Nova refeição', `<form><label>Nome<input id="re-nome" maxlength="60" value="${esc(r.nome)}"></label><label>Momento<select id="re-tipo">${opcoes(TIPOS.map(t => [t, t]), r.tipo)}</select></label>
    <div class="itf fraca"><span>Alimento</span><span>Quantos</span></div>
    ${r.itens.map(([id, g], i) => `<div class="itf"><select id="it-a${i}" aria-label="Alimento ${i + 1}">${opcoes(alimento(id) ? lista : [[id, id ? 'Alimento excluído' : 'Escolha'], ...lista], id)}</select><input id="it-g${i}" aria-label="Quantidade" inputmode="decimal" value="${esc(g)}"><button type="button" class="x" data-a="tirarItem" data-i="${i}" aria-label="Tirar alimento ${i + 1}">×</button><span class="fraca" id="it-u${i}">${esc(unidade(id))}</span></div>`).join('')}
    <button type="button" class="bt2" data-a="maisItem">Adicionar alimento</button>${ERRO}<button class="bt">Salvar refeição</button>${r.id ? '<button type="button" class="erro" data-a="apagarRef">Excluir refeição</button>' : ''}</form>`, () => {
    lerRef(); if (!r.nome.trim()) return erro('Dê um nome à refeição.');
    const itens = r.itens.filter(([id]) => id).map(([id, q]) => [id, num(q) * (alimento(id)?.pg ?? 1)]);
    if (!itens.length) return erro('Adicione pelo menos um alimento.'); if (itens.some(([, g]) => !g)) return erro('Preencha a quantidade de cada alimento.');
    mudar(() => { if (S.trocas) delete S.trocas[r.id]; const f = { id: r.id || novoId(), nome: r.nome.trim(), tipo: r.tipo, itens }; const i = S.refeicoes.findIndex(x => x.id === f.id); i < 0 ? S.refeicoes.push(f) : S.refeicoes[i] = f; }, 'Refeição salva'); });
}
function janelaTroca(r, i) {
  const [id, g] = r.itens[i], a = alimento(id), lista = opcoesDeTroca(r, i);
  if (S.trocas?.[r.id]?.[i]) lista.unshift([id, g]);                               // já trocado: oferece o original de volta
  abrir('Trocar ' + a.nome.toLowerCase(), `<p>No lugar de ${esc(medida(a, g))} (${mil(kcalItens([[id, g]]))} kcal):</p><div class="res">${lista.map(([x, gr]) => { const b = alimento(x);
    return `<button data-a="escolherTroca" data-v="${x}" data-i="${gr}"><span>${esc(b.nome)}<br><span class="fraca">${esc(medida(b, gr))}</span></span><span class="fraca">${mil(kcalItens([[x, gr]]))} kcal</span></button>`; }).join('')}</div>`, null);
  rascunho = { r, i };
}
function janelaRestaurar() {
  abrir('Restaurar backup', `<form><p>Isso troca tudo o que está no app pelo conteúdo do backup.</p><label>Arquivo de backup<input type="file" id="bk-arq" accept=".json,application/json,text/plain"></label><label>Ou cole o texto<textarea id="bk-txt" rows="4"></textarea></label>${ERRO}<button class="bt">Restaurar</button></form>`, () => {
    let o; try { o = JSON.parse($('#bk-txt').value); } catch { /* tratado abaixo */ }
    if (!valido(o)) return erro('Esse texto não é um backup completo do app. Copie de novo e tente outra vez.');
    mudar(() => { S = o; }, 'Backup restaurado', true); });
}

/* ---------- 5. O QUE CADA BOTÃO FAZ ---------- */
const copiaDe = o => JSON.parse(JSON.stringify(o));
const ACOES = {
  aba(v) { aba = v; if (v === 'inicio') { sel = hoje(); mes = sel.slice(0, 7); } desenhar(); scrollTo(0, 0); },
  ir(v) { sel = v; mes = v.slice(0, 7); desenhar(); },
  parte(v) { parte = v; desenhar(); scrollTo(0, 0); },
  mes(v) { const [a, m] = mes.split('-').map(Number); mes = chave(new Date(a, m - 1 + Number(v), 1)).slice(0, 7); desenhar(); },
  filtro(v) { filtro = v; desenhar(); },
  foi() { novaAnilha = sel; mudar(() => { const d = dia(sel); d.foi = !d.foi; }); novaAnilha = null; },
  serie(v, i) { mudar(() => { const x = (dia(sel).feito[v] ??= {}); x.n = x.n === +i ? +i - 1 : +i; }); },
  anotarPeso(v) { janelaPeso(v); },
  tirarPeso(v) { mudar(() => { delete S.pesos[v]; }, 'Excluído', true); },
  comer(v) { janelaComer(+v); },
  escolher(v) { janelaQuantidade(alimento(v)); },
  avulso: janelaAvulso, novoAlimento: janelaAlimento, meta: janelaMeta, restaurar: janelaRestaurar,
  tirar(v) { mudar(() => { const d = dia(sel); d.comida = d.comida.filter(c => c.id !== v); }, 'Excluído', true); },
  tirarAlimento(v) { mudar(() => { S.alimentos = S.alimentos.filter(a => a.id !== v); }, 'Alimento excluído', true); },
  comiRef(v) { const r = S.refeicoes.find(r => r.id === v); mudar(() => dia(sel).comida.push({ id: novoId(), tipo: r.tipo, nome: r.nome, kcal: kcalItens(itensDe(r)), ...(S.trocas?.[r.id] && { m: 'Com troca: ' + Object.values(S.trocas[r.id]).map(([id]) => alimento(id)?.nome).join(', ') }) }), 'Adicionado em ' + r.tipo.toLowerCase(), true); },
  trocar(v, i) { janelaTroca(S.refeicoes.find(r => r.id === v), +i); },
  escolherTroca(v, g) { const { r, i } = rascunho; J.close(); mudar(() => {
    const t = ((S.trocas ??= {})[r.id] ??= {}), [id0] = r.itens[i];
    if (v === id0) delete t[i]; else t[i] = [v, +g];                               // voltou ao alimento original
    if (!Object.keys(t).length) delete S.trocas[r.id];
  }, 'Trocado', true); },
  original(v) { mudar(() => { delete S.trocas[v]; }, 'Voltou ao original', true); },
  editarFicha(v) { rascunho = v ? copiaDe(S.fichas.find(f => f.id === v)) : { nome: '', ex: [{ id: novoId(), nome: '', series: 3, reps: '10' }] }; janelaFicha(); },
  maisEx() { lerFicha(); rascunho.ex.push({ id: novoId(), nome: '', series: 3, reps: '10' }); janelaFicha(); $(`#ex-n${rascunho.ex.length - 1}`).focus(); },
  tirarEx(_, i) { lerFicha(); rascunho.ex.splice(i, 1); janelaFicha(); },
  apagarFicha() { const { id } = rascunho; J.close(); mudar(() => { S.fichas = S.fichas.filter(f => f.id !== id); S.semana = S.semana.map(x => x === id ? null : x); }, 'Ficha excluída', true); },
  editarRef(v) { const r = S.refeicoes.find(r => r.id === v); rascunho = r ? copiaDe({ ...r, itens: itensDe(r) }) : { nome: '', tipo: TIPOS.includes(filtro) ? filtro : TIPOS[0], itens: [['', '']] }; if (v) rascunho.itens = rascunho.itens.map(([id, g]) => [id, String(+(g / (alimento(id)?.pg ?? 1)).toFixed(2)).replace('.', ',')]); janelaRef(); },
  maisItem() { lerRef(); rascunho.itens.push(['', '']); janelaRef(); $(`#it-a${rascunho.itens.length - 1}`).focus(); },
  tirarItem(_, i) { lerRef(); rascunho.itens.splice(i, 1); janelaRef(); },
  apagarRef() { const { id } = rascunho; J.close(); mudar(() => { S.refeicoes = S.refeicoes.filter(r => r.id !== id); }, 'Refeição excluída', true); },
  fechar() { J.close(); },
  async copiar() { try { await navigator.clipboard.writeText(JSON.stringify(S)); avisar('Copiado. Cole no app Notas.'); } catch { abrir('Backup', `<p>Selecione tudo, copie e cole no app Notas.</p><textarea rows="8" readonly aria-label="Texto do backup">${esc(JSON.stringify(S))}</textarea>`, null); } },
  async arquivo() {
    const f = new File([JSON.stringify(S)], `backup-treino-${hoje()}.json`, { type: 'application/json' });
    if (/iPhone|iPad/.test(navigator.userAgent) && navigator.canShare?.({ files: [f] })) { try { await navigator.share({ files: [f] }); } catch (e) { if (e.name !== 'AbortError') avisar('Não deu para salvar. Use Copiar backup.'); } return; }
    const a = document.createElement('a'); a.href = URL.createObjectURL(f); a.download = f.name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  },
};
document.addEventListener('click', e => { if (e.target === J) return J.close(); const b = e.target.closest('[data-a]'); if (b) ACOES[b.dataset.a](b.dataset.v, b.dataset.i); });
document.addEventListener('submit', e => { e.preventDefault(); if (aoEnviar?.() !== false) J.close(); });
document.addEventListener('input', e => {
  const { id, value } = e.target, a = rascunho?.a;
  if (id === 'busca') buscar(value);
  if (id === 'porcoes') $('#gramas').value = Math.round((num(value) || 0) * a.pg);
  if (id === 'gramas') $('#porcoes').value = String(+((num(value) || 0) / a.pg).toFixed(2)).replace('.', ',');
  if (id === 'porcoes' || id === 'gramas') $('#conta').textContent = mil(a.kcal * (num($('#gramas').value) || 0) / 100);
  if (e.target.dataset.c === 'kg') { (dia(sel).feito[e.target.dataset.v] ??= {}).kg = value.trim(); salvar(); }
});
document.addEventListener('change', async e => {
  const { c, v } = e.target.dataset, valor = e.target.value || null;
  if (c === 'fichaDia') mudar(() => { dia(sel).ficha = valor; });
  if (e.target.id.startsWith('it-a')) $('#it-u' + e.target.id.slice(4)).textContent = unidade(valor);
  if (c === 'semana') mudar(() => { S.semana[+v] = valor; }, 'Semana atualizada');
  if (e.target.id === 'bk-arq' && e.target.files[0]) $('#bk-txt').value = await e.target.files[0].text();
});

/* ---------- 6. PARTIDA ---------- */
/* Se o app ficou aberto de um dia para o outro, pula para o dia novo */
document.addEventListener('visibilitychange', () => { const h = hoje(); if (!document.hidden && h !== diaAberto) { if (sel === diaAberto) sel = h; diaAberto = h; mes = h.slice(0, 7); if (!J.open) desenhar(); } });
function partida(d) { if (d && TELAS[d.aba]) aba = d.aba; desenhar(); }
try { self.claude?.hot?.snapshot(() => ({ aba })); } catch { /* só existe na versão de teste */ }
self.claude?.hot?.ready ? self.claude.hot.ready(partida) : partida();
/* Liga o modo sem internet e pede ao aparelho para não apagar os dados */
try { if (self === top) { navigator.serviceWorker?.register('sw.js').catch(() => {}); navigator.storage?.persist?.().catch(() => {}); } } catch { /* sem modo offline aqui */ }
}
