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
function gravar() {
  try { localStorage.setItem(CHAVE, JSON.stringify(S)); falhou = false; } catch { falhou = true; }
}
function salvar() { gravar(); marcar(); }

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
/* As flores do jardim: uma cor e uma altura para cada dia da semana */
const PETALAS = ['#F8B8B9', '#A0AEDF', '#F4E279', '#ffffff', '#F8B8B9', '#A0AEDF', '#F4E279'], ALTURAS = [10, -6, 26, 4, 30, -4, 16];
const ROSTO = '<circle cx="-3.500" cy="-1" r="1.300"/><circle cx="3.500" cy="-1" r="1.300"/><path d="M-2.500 2.500q2.500 2.500 5 0" fill="none" stroke="#43325a" stroke-width="1.300" stroke-linecap="round"/>';
const FOLHAS = y => `<path d="M30 ${y}q-15-3-17-14q14 0 17 14zM30 ${y}q15-3 17-14q-14 0-17 14z" fill="#90AD6B"/>`;
function flor(i) {
  const y = ALTURAS[i], petalas = i % 3 === 1 ? 8 : i % 3 === 2 ? 6 : 5, raio = 360 / petalas;
  const p = Array.from({ length: petalas }, (_, n) => `<ellipse cy="-13" rx="${petalas === 8 ? 5.5 : petalas === 6 ? 7.5 : 9}" ry="10" transform="rotate(${n * raio})"/>`).join('');
  return `<path d="M30 ${y}Q${i % 2 ? 24 : 36} ${(y + 128) / 2} 30 128" fill="none" stroke="#90AD6B" stroke-width="4" stroke-linecap="round"/>${FOLHAS(112)}<g transform="translate(30 ${y})"><g fill="${PETALAS[i]}">${p}</g><circle r="9.500" fill="${PETALAS[i] === '#F4E279' ? '#fffaf0' : '#F4E279'}"/><g fill="#43325a">${ROSTO}</g></g>`;
}
const SOL = `<g fill="#F4E279">${Array.from({ length: 10 }, (_, n) => `<rect x="-2" y="-27" width="4" height="8" rx="2" transform="rotate(${n * 36})"/>`).join('')}<circle r="16"/></g><g fill="#43325a" transform="scale(1.300)">${ROSTO}</g>`;
const LUA = `<path d="M6-20A20 20 0 1 0 20 8A17 17 0 0 1 6-20z" fill="#F4E279"/><g fill="#fff"><circle cx="20" cy="-14" r="2"/><circle cx="-24" cy="-20" r="1.600"/><circle cx="26" cy="-2" r="1.300"/></g>`;
const BROTO = `<path d="M30 128V108" stroke="#90AD6B" stroke-width="4" stroke-linecap="round"/><g transform="translate(9 32) scale(.7)">${FOLHAS(112)}</g>`;
const BOTAO_DE_FLOR = `<path d="M30 128V88" stroke="#90AD6B" stroke-width="4" stroke-linecap="round"/>${FOLHAS(114)}<path d="M30 90c-13-2-13-19 0-27c13 8 13 25 0 27z" fill="#F8B8B9"/><path d="M30 91c-9 0-13-6-12-13q8 1 12 8q4-7 12-8c1 7-3 13-12 13z" fill="#90AD6B"/>`;
const CORES_TIPO = ['--amarelo', '--claro', '--rosa', '--azul'];                  // café, almoço, lanche, jantar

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
const itensDe = r => r.itens;
delete S.trocas;   // versões antigas deixavam trocar o alimento; agora as trocas são só para consulta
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
let aba = 'inicio', parte = 'diario', visao = 'semana', sel = hoje(), diaAberto = sel, filtro = 'Todas', mes = sel.slice(0, 7), relogio, novaFlor;
function avisar(texto, desfazer) {
  clearTimeout(relogio);
  const el = $('#aviso'); el.hidden = false; el.textContent = texto;
  if (desfazer) { const b = document.createElement('button'); b.textContent = 'Desfazer'; b.onclick = () => { S = JSON.parse(desfazer); salvar(); el.hidden = true; desenhar(); }; el.append(b); }
  relogio = setTimeout(() => { el.hidden = true; }, desfazer ? 7000 : 3000);
}
function mudar(fn, texto, podeDesfazer) { const antes = podeDesfazer && JSON.stringify(S); fn(); salvar(); desenhar(); if (texto) avisar(texto, antes); }

const totalIdas = () => Object.values(S.dias).filter(d => d.foi).length;
const amigosDe = n => AMIGOS.filter(a => n >= a[1]);
const botaoFoi = d => { const h = hoje(); return `<button class="foi ${d.foi ? 'sim' : ''}" data-a="foi" aria-pressed="${d.foi}" ${sel > h ? 'disabled' : ''}>${sel > h ? 'Esse dia ainda não chegou' : d.foi ? 'Treinei ♥' : sel === h ? 'Treinei hoje' : 'Treinei nesse dia'}</button>`; };
/* Chuva de corações e florzinhas ao marcar o treino */
function festa(el) {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const c = el.getBoundingClientRect();
  for (let i = 0; i < 26; i++) {
    const p = document.createElement('i'), lado = (Math.random() - .5) * c.width * 1.1, sobe = 120 + Math.random() * 260, giro = (Math.random() - .5) * 500;
    p.className = 'petala'; p.style.cssText = `left:${c.left + c.width / 2 - 11}px;top:${c.top}px;background-image:var(${i % 2 ? '--florzinha' : '--coracao-cheio'})`;
    document.body.append(p);
    p.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: `translate(${lado}px,${-sobe}px) rotate(${giro / 2}deg)`, opacity: 1, offset: .45, easing: 'ease-in' }, { transform: `translate(${lado * 1.3}px,${160 - sobe * .3}px) rotate(${giro}deg)`, opacity: 0 }],
      { duration: 1400 + Math.random() * 700, easing: 'cubic-bezier(.2,.8,.4,1)' }).onfinish = () => p.remove();
  }
}

/* Chegou amigo novo? Mostra a tela de chegada, uma vez só */
function recompensa() {
  const novos = amigosDe(totalIdas()).filter(a => !(S.vistos ?? []).includes(a[0])), fila = [];
  const a = novos.at(-1);
  if (a) { S.vistos = [...(S.vistos ?? []), ...novos.map(x => x[0])]; fila.push(cartao(a)); }
  if (!fila.length) return; salvar();
  const mostra = () => { const c = fila.shift(); if (!c) { if (aba === 'mes') desenhar(); return; } chegada(c); $('#chegada').addEventListener('close', () => setTimeout(mostra, 250), { once: true }); };
  setTimeout(() => { if (!J.open && !$('#chegada').open) mostra(); }, 1100);
}
const cartao = a => ({ n: a[1], unidade: a[1] === 1 ? 'treino' : 'treinos', conta: 'e ganhei um amigo novo no meu jardim', nome: a[0], frase: a[2], desenho: a[4] });

/* Tela inteira de chegada, no formato de story. O mesmo desenho serve para a imagem de compartilhar */
const acaso = n => { let x = n * 7919 + 13; return () => (x = (x * 16807) % 2147483647) / 2147483647; };
function cenario(c) {
  const d = acaso(c.nome.length + 3), raios = Array.from({ length: 12 }, (_, i) => `<path d="M0 0L-161-2600H161z" transform="rotate(${i * 30})"/>`).join('');
  const nuvem = (x, y, e) => `<path transform="translate(${x} ${y}) scale(${e})" d="M18 38a14 14 0 0 1 2-27.800A18 18 0 0 1 54 12a13 13 0 0 1 8 26z" fill="#fff" opacity=".9"/>`;
  const confete = Array.from({ length: 34 }, (_, i) => { const cor = ['#F8B8B9', '#F4E279', '#A0AEDF', '#ffffff', '#90AD6B'][i % 5], x = 10 + d() * 340, y = 20 + d() * 440;
    return `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${(d() * 360).toFixed(0)})"><g class="cai" style="animation-delay:${(-d() * 6).toFixed(1)}s">${i % 3 ? `<rect x="-4" y="-2.500" width="8" height="5" rx="2" fill="${cor}"/>` : `<path transform="scale(.6) translate(-12 -12)" d="M12 21C5 15.500 2 12 2 8a5 5 0 0 1 10-1.600A5 5 0 0 1 22 8c0 4-3 7.500-10 13z" fill="${cor}"/>`}</g></g>`; }).join('');
  const flores = [[-6, 0], [44, 2], [92, 4], [214, 3], [262, 1], [310, 5]].map(([x, f], i) => `<g transform="translate(${x} ${i % 2 ? 566 : 552})">${flor(f)}</g>`).join('');
  return `<defs><linearGradient id="ceuC" x1="0" y1="0" x2="0" y2="1"><stop stop-color="#CCB5D5"/><stop offset=".75" stop-color="#F8DDE4"/></linearGradient></defs><rect x="-2000" y="-1000" width="4360" height="3000" fill="#F8DDE4"/><rect x="-2000" y="-1000" width="4360" height="1000" fill="#CCB5D5"/><rect x="-2000" y="-1" width="4360" height="641" fill="url(#ceuC)"/>
    <g transform="translate(180 322)"><g class="gira" fill="#fff" opacity=".28">${raios}</g><circle r="118" fill="#fff" opacity=".55"/></g>${nuvem(4, 168, 1.1)}${nuvem(272, 212, 1)}
    <ellipse cx="180" cy="1522" rx="2300" ry="1000" fill="#D2DB98"/>${confete}<g transform="translate(180 322)"><g class="pula2"><g transform="scale(5)">${c.desenho}</g></g></g>${flores}`;
}
let foto = null;
function chegada(c) {
  const el = $('#chegada');
  el.innerHTML = `<div class="palco"><svg class="cenario" viewBox="0 0 360 640" aria-hidden="true">${cenario(c)}</svg>
    <div class="topo2"><p>Completei</p><h2>${c.n}</h2><p>${esc(c.unidade)}</p></div><div class="base2"><p>${esc(c.conta)}</p><h3 class="${c.nome.length > 13 ? 'longo' : ''}">${esc(c.nome)}</h3></div>
    </div><div class="botoes2"><p class="recado">${esc(c.frase)}</p><button class="bt" data-a="compartilhar" hidden>Compartilhar</button><button class="bt2" data-a="fecharChegada">Fechar</button><p>Toque na tela para esconder os botões e tirar o print</p></div>`;
  el.classList.add('limpa'); if (!el.open) el.showModal();
  clearTimeout(chegada.t); chegada.t = setTimeout(() => el.classList.remove('limpa'), 4500);
  foto = null; fazerFoto(c).then(f => { if (f && navigator.canShare?.({ files: [f] })) { foto = f; const b = $('#chegada [data-a=compartilhar]'); if (b) b.hidden = false; } }).catch(() => {});
}
/* Monta a imagem 1080 x 1920 */
async function fazerFoto(c) {
  if (!navigator.canShare) return null;
  const img = new Image(); img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 360 640">${cenario(c)}</svg>`);
  await img.decode(); await document.fonts.ready;
  const k = document.createElement('canvas'); k.width = 1080; k.height = 1920; const x = k.getContext('2d'); x.drawImage(img, 0, 0, 1080, 1920);
  x.textAlign = 'center'; x.fillStyle = '#43325a';
  x.font = '800 66px Texto'; x.fillText('Completei', 540, 205);
  x.font = '600 350px Fofa'; x.fillText(c.n, 540, 490);
  x.font = '800 76px Texto'; x.fillText(c.unidade, 540, 585);
  x.font = '800 52px Texto'; x.fillText(c.conta, 540, 1392);
  let tam = 120; do { x.font = `600 ${tam -= 4}px Fofa`; } while (tam > 44 && x.measureText(c.nome).width > 900);
  x.fillText(c.nome, 540, 1400 + tam);
  return new Promise(ok => k.toBlob(b => ok(b && new File([b], 'meu-jardim.png', { type: 'image/png' })), 'image/png'));
}

/* ACOMPANHAMENTO DA COMIDA
   Perto da meta = entre 85% e 110% dela. Comer de menos também aparece, porque não é vantagem. */
function situacao(k) {
  const d = lerDia(k), total = d.comida.reduce((t, c) => t + c.kcal, 0), p = S.meta ? total / S.meta : 0, aberto = k > hoje() || (k === hoje() && new Date().getHours() < 21);
  if (!d.comida.length) return { tipo: 'vazio', total, titulo: 'Nada anotado', texto: k === hoje() ? 'Anote o que comer e veja a plantinha crescer.' : 'Sem anotação neste dia, e tudo bem.' };
  if (!S.meta) return { tipo: 'certo', total, titulo: 'Anotado!', texto: 'Defina uma meta para acompanhar por aqui.' };
  if (p < .85) return aberto ? { tipo: 'cresce', total, titulo: 'A caminho da meta', texto: `Faltam ${mil(S.meta - Math.round(total))} kcal. Coma tudo o que está previsto.` }
    : { tipo: 'pouco', total, titulo: 'Ficou abaixo da meta', texto: 'Comer de menos também faz falta para o corpo e para o treino. Se acontecer muito, conte ao seu nutri.' };
  if (p <= 1.1) return { tipo: 'certo', total, titulo: 'Meta atingida!', texto: 'Na medida. Sua plantinha está feliz.' };
  return { tipo: 'mais', total, titulo: p <= 1.35 ? 'Passou um pouquinho' : 'Passou da meta', texto: 'Acontece com todo mundo. Amanhã siga normal, sem pular refeição para compensar.' };
}
const VASO = '<path d="M-15 20h30l-4 19h-22z" fill="#CCB5D5"/><rect x="-18" y="14" width="36" height="8" rx="3" fill="#b9a0c4"/>';
const CARA = '<g fill="#43325a"><circle cx="-3.500" cy="-1" r="1.400"/><circle cx="3.500" cy="-1" r="1.400"/></g><path d="M-2.500 2.500q2.500 2.500 5 0" fill="none" stroke="#43325a" stroke-width="1.300" stroke-linecap="round"/>';
const petalas = cor => [0, 60, 120, 180, 240, 300].map(g => `<ellipse cy="-13" rx="7.500" ry="9" fill="${cor}" transform="rotate(${g})"/>`).join('');
const PLANTA = {
  vazio: `<path d="M-9 14q9-7 18 0z" fill="#90AD6B"/>${VASO}`,
  cresce: `<path d="M0 15V-4" stroke="#90AD6B" stroke-width="4" stroke-linecap="round"/><path d="M0 4q-13-1-15-12q13 0 15 12zM0 4q13-1 15-12q-13 0-15 12z" fill="#90AD6B"/><path d="M0-3c-9-2-9-13 0-19c9 6 9 17 0 19z" fill="#F8B8B9"/>${VASO}`,
  pouco: `<path d="M0 15q0-20 12-22" fill="none" stroke="#90AD6B" stroke-width="4" stroke-linecap="round"/><path d="M1 8q-13 1-16 9q12 2 16-9z" fill="#D2DB98"/><g transform="translate(15 -4) rotate(50) scale(.85)">${petalas('#A0AEDF')}<circle r="9" fill="#F4E279"/>${CARA}</g>${VASO}`,
  certo: `<path d="M0 15V-10" stroke="#90AD6B" stroke-width="4" stroke-linecap="round"/><path d="M0 10q-13-1-15-10q13 0 15 10zM0 10q13-1 15-10q-13 0-15 10z" fill="#90AD6B"/><g transform="translate(0 -16)">${petalas('#F8B8B9')}<circle r="9.500" fill="#F4E279"/>${CARA}</g>${VASO}`,
  mais: `<ellipse cy="39" rx="27" ry="5" fill="#A0AEDF"/><path d="M0 15V-10" stroke="#90AD6B" stroke-width="4" stroke-linecap="round"/><path d="M0 10q-13-1-15-10q13 0 15 10zM0 10q13-1 15-10q-13 0-15 10z" fill="#90AD6B"/><g transform="translate(0 -16)">${petalas('#F4E279')}<circle r="9.500" fill="#fffaf0"/>${CARA}</g>${VASO}<g fill="#A0AEDF"><path d="M-25-14q5 7 0 9q-5-2 0-9zM25-6q5 7 0 9q-5-2 0-9z"/></g>`,
};
const planta = (tipo, classe) => `<svg class="${classe}" viewBox="-32 -42 64 88" aria-hidden="true">${PLANTA[tipo]}</svg>`;
/* Quais grupos do prato colorido apareceram no dia: sozinho, pelo que foi anotado, ou marcados à mão */
function gruposDoDia(k) {
  const d = lerDia(k), ids = new Set(d.comida.flatMap(c => c.ids ?? S.refeicoes.find(r => r.nome === c.nome)?.itens.map(i => i[0]) ?? todos().filter(a => a.nome === c.nome).map(a => a.id)));
  return GRUPOS.map(([, , , cods], i) => cods.some(c => ids.has(c)) ? 'auto' : d.grupos?.includes(i) ? 'mao' : '');
}

/* Faixa do título de cada aba, com um desenho. Com setas = true, dá para andar de um dia para o outro */
const olhinhos = (y, d = 4) => `<g fill="#43325a"><circle cx="${-d}" cy="${y}" r="1.600"/><circle cx="${d}" cy="${y}" r="1.600"/></g><path d="M-2.500 ${y + 3}q2.500 2.500 5 0" fill="none" stroke="#43325a" stroke-width="1.400" stroke-linecap="round"/>`;
const SELOS = {
  mes: `<rect x="-17" y="-13" width="34" height="31" rx="7" fill="#fff"/><path d="M-17-6a7 7 0 0 1 7-7h20a7 7 0 0 1 7 7z" fill="#F8B8B9"/><path d="M-8-17v7M8-17v7" stroke="#43325a" stroke-width="3" stroke-linecap="round"/>${olhinhos(4, 6)}`,
  treino: `<path d="M-12 0h24" stroke="#A0AEDF" stroke-width="16"/><g fill="#CCB5D5"><rect x="-17" y="-14" width="8" height="28" rx="3.500"/><rect x="9" y="-14" width="8" height="28" rx="3.500"/></g><g fill="#fff"><rect x="-21" y="-8" width="5" height="16" rx="2.500"/><rect x="16" y="-8" width="5" height="16" rx="2.500"/></g>${olhinhos(-1)}`,
  comida: `<path d="M0-9q-5-6-1-11" fill="none" stroke="#90AD6B" stroke-width="3" stroke-linecap="round"/><path d="M1-12q8-9 14-4q-5 8-14 4z" fill="#90AD6B"/><path d="M0-8q8-6 14 0q6 8 0 18q-6 10-14 6q-8 4-14-6q-6-10 0-18q6-6 14 0z" fill="#F8B8B9"/>${olhinhos(1)}`,
  peso: `<rect x="-18" y="-15" width="36" height="33" rx="9" fill="#fff"/><path d="M-10-3a10 9 0 0 1 20 0z" fill="#F4E279"/><path d="M0-3l4-6" stroke="#43325a" stroke-width="2" stroke-linecap="round"/>${olhinhos(5, 5)}`,
  mais: `<g fill="#F4E279">${[0, 45, 90, 135].map(g => `<rect x="-4.500" y="-19" width="9" height="38" rx="3.500" transform="rotate(${g})"/>`).join('')}<circle r="14"/></g><circle r="9.500" fill="#fffaf0"/>${olhinhos(-1, 3.5)}`,
};
const faixa = (nome, cor, titulo, texto, setas) => `<header class="hero faixa ${cor}"><div class="tit"><svg viewBox="-23 -23 46 46" aria-hidden="true">${SELOS[nome]}</svg><h1>${titulo}</h1></div>
  ${setas ? `<div class="dias"><button class="seta" data-a="ir" data-v="${soma(sel, -1)}" aria-label="Dia anterior">‹</button><b>${nomeDia(sel)}, ${porExtenso(sel)}</b><button class="seta" data-a="ir" data-v="${soma(sel, 1)}" aria-label="Próximo dia">›</button></div>${sel === hoje() ? '' : `<button class="hj" data-a="ir" data-v="${hoje()}">Voltar para hoje</button>`}` : `<p>${texto}</p>`}`;

/* ---------- 3. TELAS ---------- */
const opcoes = (lista, atual) => lista.map(([v, t]) => `<option value="${esc(v)}" ${v === atual ? 'selected' : ''}>${esc(t)}</option>`).join('');
const opFichas = atual => opcoes([['', 'Descanso'], ...S.fichas.map(f => [f.id, f.nome])], atual ?? '');

/* Topo de cada tela. Com setas = true, dá para andar de um dia para o outro */
const nomeDia = k => k === hoje() ? 'Hoje' : k === soma(hoje(), -1) ? 'Ontem' : k === soma(hoje(), 1) ? 'Amanhã' : DIAS[data(k).getDay()];
const porExtenso = k => data(k).toLocaleDateString('pt-BR', { day: 'numeric', month: 'long' });
const cabeca = (titulo, texto, setas) => `<div class="topo"><div><h1>${titulo}</h1><p>${texto}</p></div><div>${sel === hoje() ? '' : `<button class="hj" data-a="ir" data-v="${hoje()}">Ir para hoje</button>`}${setas ? `<button class="seta" data-a="ir" data-v="${soma(sel, -1)}" aria-label="Dia anterior">‹</button><button class="seta" data-a="ir" data-v="${soma(sel, 1)}" aria-label="Próximo dia">›</button>` : ''}</div></div>`;
const AVISO_SALVAR = () => falhou ? '<section><p class="erro">Este navegador não está deixando salvar. O que você marcar some ao fechar. Saia da navegação privada e abra de novo.</p></section>' : '';

const TELAS = {
  /* Início: a saudação, o jardim da semana e os amigos, tudo numa tela só */
  inicio() {
    const h = hoje(), d = lerDia(sel), dom = soma(sel, -data(sel).getDay()), semana = [0, 1, 2, 3, 4, 5, 6].map(i => soma(dom, i)), flores = semana.filter(k => lerDia(k).foi).length, turma = amigosDe(totalIdas()), noCeu = turma.filter(a => a[3] === 'ceu'), noChao = turma.filter(a => a[3] === 'chao').reverse();
    const bicho = (a, i) => `<button data-a="album" data-v="${a[0]}" aria-label="${a[0]}" style="animation-delay:${-(i * 1.7 % 5).toFixed(1)}s"><svg viewBox="-20 -20 40 40" aria-hidden="true">${a[4]}</svg></button>`;
    const hora = new Date().getHours(), noite = hora < 5 || hora >= 18, oi = (noite ? 'Boa noite' : hora < 12 ? 'Bom dia' : 'Boa tarde') + (S.nome ? ', ' + esc(S.nome) : '');
    /* Quanto mais amigos, menor cada um, para caber todo mundo sem rolar */
    const tam = !noChao.length ? 'zero' : noChao.length <= 6 ? 'g' : noChao.length <= 12 ? 'm' : noChao.length <= 21 ? 'p' : 'pp';
    return `<header class="hero cena ${noite ? 'noite' : ''} cena-${tam}"><div class="oi"><div><h1>${sel === h ? oi : nomeDia(sel)}</h1><p>${DIAS[data(sel).getDay()]}, ${porExtenso(sel)}</p>${sel === h ? (S.nome ? '' : '<button class="nome" data-a="nome">Colocar meu nome</button>') : `<button class="nome" data-a="ir" data-v="${h}">Voltar para hoje</button>`}</div><svg viewBox="-30 -30 60 60" aria-hidden="true">${noite ? LUA : SOL}</svg></div>
      ${falhou ? '<p class="erro">Este navegador não está deixando salvar. Saia da navegação privada e abra de novo.</p>' : ''}
      <div class="bando" data-t="${{ zero: 84, g: 66 }[tam] ?? 48}" style="--l:${noCeu.length <= 6 ? 1 : noCeu.length <= 13 ? 2 : 3}">${noCeu.map(bicho).join('')}</div>
      <div class="jardim">${turma.some(a => a[3] === 'arco') ? `<svg class="arco" viewBox="-20 -20 40 40" aria-hidden="true">${turma.find(a => a[3] === 'arco')[4]}</svg>` : ''}${semana.map((k, i) => `<button data-a="ir" data-v="${k}" ${k === sel ? 'aria-current="date"' : ''} aria-label="${DIAS[i]}, dia ${+k.slice(8)}${lerDia(k).foi ? ', treinou' : ''}"><svg viewBox="0 -32 60 160" aria-hidden="true"><g class="${k === novaFlor ? 'nova' : ''}">${lerDia(k).foi ? flor(i) : k === h ? BOTAO_DE_FLOR : BROTO}</g></svg><span>${DIAS[i].slice(0, 3)}</span></button>`).join('')}</div>
      <div class="turma ${tam}" data-t="${{ g: 88, m: 76, p: 66 }[tam] ?? 58}" style="--n:${noChao.length}">${noChao.map(bicho).join('')}</div>
      <div class="pe">${botaoFoi(d)}<p class="conta"><b>${flores}</b> ${flores === 1 ? 'flor' : 'flores'}<br>na semana</p></div>
    </header>`;
  },

  /* Mês: o calendário com os check-ins */
  mes() {
    const h = hoje(), [a, m] = mes.split('-').map(Number), vazios = new Date(a, m - 1, 1).getDay(), n = new Date(a, m, 0).getDate();
    const ks = Array.from({ length: n }, (_, i) => `${mes}-${String(i + 1).padStart(2, '0')}`), idas = ks.filter(k => lerDia(k).foi).length, noAno = Object.keys(S.dias).filter(k => k.startsWith(a + '-') && S.dias[k].foi).length;
    return `${faixa('mes', 'amarelo', 'Check-ins', 'Seus treinos')}</header>${AVISO_SALVAR()}
    <section><div class="topo"><h2>${new Date(a, m - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase())}</h2><div><button class="seta" data-a="mes" data-v="-1" aria-label="Mês anterior">‹</button><button class="seta" data-a="mes" data-v="1" aria-label="Próximo mês">›</button></div></div>
      <div class="cal">${DIAS.map(d => `<b>${d.slice(0, 3)}</b>`).join('')}${'<span></span>'.repeat(vazios)}${ks.map((k, i) => `<button data-a="ir" data-v="${k}" class="${lerDia(k).foi ? 't' : ''} ${k === h ? 'h' : ''}" ${k === sel ? 'aria-current="date"' : ''} aria-label="Dia ${i + 1}${lerDia(k).foi ? ', treinou' : ''}">${i + 1}</button>`).join('')}</div>
      <div class="kcal total"><span class="num">${idas}</span><span>${idas === 1 ? 'treino' : 'treinos'} no mês</span></div></section>
    ${sel < h ? `<section><h2 style="margin-bottom:12px">${nomeDia(sel)}, ${porExtenso(sel)}</h2>${botaoFoi(lerDia(sel))}</section>` : '<p class="lembrete">Esqueceu de marcar um dia? Toque nele no calendário.</p>'}
    <section><h2>Meu ano de ${a}</h2><div class="med" style="margin-top:12px"><i style="width:${Math.min(100, noAno / META_ANO * 100)}%"></i></div><p>${noAno >= META_ANO ? `<b>${noAno} treinos.</b> Você chegou na sua meta!` : `<b>${noAno}</b> de ${META_ANO} treinos`}</p></section>
    <section><h2>Amigos do jardim</h2><p style="margin-top:4px">Treinando, novos amigos chegam. Se você descansar, ninguém vai embora. Toque num amigo para ver a chegada dele de novo.</p>
      <div class="album">${AMIGOS.slice(0, amigosDe(totalIdas()).length + 4).map(a => { const falta = a[1] - totalIdas(); return `<${falta > 0 ? 'div class="falta"' : `button data-a="album" data-v="${a[0]}"`}><svg viewBox="-20 -20 40 40" aria-hidden="true">${a[4]}</svg><b>${falta > 0 ? '?' : a[0]}</b><span>${falta > 0 ? `${falta === 1 ? 'falta' : 'faltam'} ${falta}` : 'ver'}</span></${falta > 0 ? 'div' : 'button'}>`; }).join('')}</div>${AMIGOS.length - amigosDe(totalIdas()).length > 4 ? `<p class="fraca" style="text-align:center;margin-top:16px">E mais ${AMIGOS.length - amigosDe(totalIdas()).length - 4} surpresas pelo caminho</p>` : ''}</section>`;
  },

  treino() {
    const d = lerDia(sel), f = fichaDoDia(sel);
    const lista = f && (f.ex.map(e => { const x = d.feito[e.id] ?? {}, u = ultimaCarga(e.id, sel);
      const an = ANIMA.desenho(semAcento(e.nome), matchMedia('(prefers-reduced-motion:reduce)').matches ? 1 : undefined), tempo = /\d\s*(min|s)\b/.test(e.reps);
      return `<section class="ex"><div class="anim">${an ? an.svg : `<svg viewBox="0 40 60 90" aria-hidden="true">${BOTAO_DE_FLOR}</svg>`}</div>
      <div class="inf"><h3>${esc(e.nome)}</h3><p>${tempo && +e.series === 1 ? `<b>${esc(e.reps)}</b>` : `<b>${e.series} ${+e.series === 1 ? 'série' : 'séries'}</b> de <b>${esc(e.reps)}</b>${tempo ? '' : ' repetições'}`}</p>
      ${tempo ? '' : `<label class="kg">Carga<input id="kg-${esc(e.id)}" data-c="kg" data-v="${esc(e.id)}" inputmode="decimal" value="${esc(x.kg)}" placeholder="${esc(u)}" aria-label="Carga em ${esc(e.nome)}">kg</label>${u ? `<p class="fraca">Última vez: ${esc(u)} kg</p>` : ''}`}</div>
      <p class="dica">${an ? an.dica : 'Ainda não tem animação para este exercício.'} <a href="https://www.youtube.com/results?search_query=${encodeURIComponent('como fazer ' + e.nome + ' execução correta')}" target="_blank" rel="noopener">Ver em vídeo</a></p></section>`; }).join('') || '<section><p>Esta ficha ainda não tem exercícios.</p></section>');
    return `${faixa('treino', 'rosa', 'Treino', '', true)}</header>${AVISO_SALVAR()}
    <section>${!S.fichas.length ? `<svg class="vazio" viewBox="0 0 60 128" aria-hidden="true">${BOTAO_DE_FLOR}</svg><h2>Monte seu primeiro treino</h2><p style="margin-top:8px">Dê um nome, como "Treino A", e coloque os exercícios com séries e repetições. Depois escolha os dias dele na aba Mais.</p><div class="acoes"><button class="bt" data-a="editarFicha">Criar treino</button></div></section>`
      : `<label>Treino deste dia<select id="ficha-dia" data-c="fichaDia">${opFichas(f?.id)}</select></label>
      ${f ? '</section>' + lista : '<p style="margin-top:14px">Dia de descanso. Se for treinar, escolha um treino acima.</p></section>'}
      <div class="acoes solta">${f ? `<button class="bt2" data-a="editarFicha" data-v="${esc(f.id)}">Editar este treino</button>` : ''}<button class="bt2" data-a="editarFicha">Criar outro treino</button></div>`}`;
  },

  comida() {
    const d = lerDia(sel), total = d.comida.reduce((t, c) => t + c.kcal, 0);
    const st = situacao(sel), gs = gruposDoDia(sel), tem = gs.filter(Boolean).length, falta = GRUPOS.filter((_, i) => !gs[i]).map(g => g[1]);
    const dom = soma(sel, -data(sel).getDay()), [am, mm] = mes.split('-').map(Number), nomeMes = new Date(am, mm - 1, 1).toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^./, c => c.toUpperCase());
    const quais = visao === 'semana' ? [0, 1, 2, 3, 4, 5, 6].map(i => soma(dom, i)) : Array.from({ length: new Date(am, mm, 0).getDate() }, (_, i) => `${mes}-${String(i + 1).padStart(2, '0')}`);
    const dias = quais.map(situacao), certos = dias.filter(x => x.tipo === 'certo').length, anotados = dias.filter(x => x.tipo !== 'vazio').length;
    const diario = () => `<section><div class="topo"><h2>O que comi</h2><b>${mil(total)} kcal</b></div>
      ${TIPOS.map((t, i) => { const c = d.comida.filter(c => c.tipo === t);
        return `<div class="gr"><div class="topo" style="background:var(${CORES_TIPO[i]})"><h3>${t}${c.length ? ` <small>${mil(c.reduce((s, x) => s + x.kcal, 0))} kcal</small>` : ''}</h3><button data-a="comer" data-v="${i}" aria-label="Adicionar em ${t}">Adicionar</button></div>
        ${c.map(x => `<div class="lin"><div class="g">${esc(x.nome)}${x.m || x.g ? `<div class="fraca">${esc(x.m ?? mil(x.g) + ' g')}</div>` : ''}</div><span>${mil(x.kcal)}</span><button class="x" data-a="tirar" data-v="${esc(x.id)}" aria-label="Excluir ${esc(x.nome)}">×</button></div>`).join('')}</div>`; }).join('')}
    </section>
    <section><div class="topo"><h2>Minha meta do dia</h2><button class="lk" data-a="meta">${S.meta ? 'Mudar' : 'Definir'}</button></div>
      <div class="metad">${planta(st.tipo, 'planta')}<div><div class="kcal"><span class="num">${mil(total)}</span><span>kcal${S.meta ? ` de ${mil(S.meta)}` : ''}</span></div><h3>${st.titulo}</h3><p>${st.texto}</p></div></div>
      ${S.meta ? `<div class="regua" role="img" aria-label="${mil(total)} de ${mil(S.meta)} quilocalorias"><i style="width:${Math.min(100, total / S.meta / 1.5 * 100)}%"></i><b></b></div><div class="regua-t"><span>0</span><span>na meta</span></div>` : ''}</section>
    <section><h2>Prato colorido</h2><p style="margin-top:4px">${tem === GRUPOS.length ? '<b>Completo!</b> Seu dia teve de tudo um pouco.' : tem ? `${tem} de ${GRUPOS.length}. Que tal ${falta[0]}?` : 'Vai se completando com o que você anota.'}</p>
      <div class="prato">${GRUPOS.map(([n, , cor], i) => `<button data-a="grupo" data-v="${i}" aria-pressed="${!!gs[i]}" ${gs[i] === 'auto' ? 'disabled' : ''} style="--cor:${cor}"><i>${gs[i] ? '✓' : ''}</i>${n}</button>`).join('')}</div>
      <p class="fraca" style="margin-top:10px">Comeu e não apareceu? Toque para marcar.</p></section>
    <section><div class="topo"><h2>${visao === 'semana' ? 'Minha semana' : nomeMes}</h2>${visao === 'mes' ? '<div><button class="seta" data-a="mes" data-v="-1" aria-label="Mês anterior">‹</button><button class="seta" data-a="mes" data-v="1" aria-label="Próximo mês">›</button></div>' : ''}</div>
      <div class="par claro"><button data-a="visao" data-v="semana" aria-pressed="${visao === 'semana'}">Semana</button><button data-a="visao" data-v="mes" aria-pressed="${visao === 'mes'}">Mês</button></div>
      <div class="semanac">${visao === 'mes' ? DIAS.map(x => `<b>${x.slice(0, 3)}</b>`).join('') + '<span></span>'.repeat(new Date(am, mm - 1, 1).getDay()) : ''}${quais.map((k, i) => `<button data-a="ir" data-v="${k}" ${k === sel ? 'aria-current="date"' : ''} aria-label="${porExtenso(k)}: ${dias[i].titulo}">${planta(dias[i].tipo, dias[i].tipo === 'vazio' ? 'mini apagada' : 'mini')}<span>${visao === 'mes' ? i + 1 : DIAS[i].slice(0, 3)}</span></button>`).join('')}</div>
      <p style="margin-top:12px">${anotados ? `<b>${certos}</b> ${certos === 1 ? 'dia' : 'dias'} na meta, de <b>${anotados}</b> ${anotados === 1 ? 'anotado' : 'anotados'}.` : 'Cada dia que você anota vira uma plantinha.'} Toque num dia para ver.</p></section>`;
    const ideias = () => `<section><div class="fil">${['Todas', ...TIPOS].map(t => `<button data-a="filtro" data-v="${t}" aria-pressed="${filtro === t}">${t}</button>`).join('')}</div>
      <p class="fraca" style="margin-top:8px">As opções prontas de cada momento têm calorias parecidas. Uma de cada, no dia, soma perto de ${mil(META)} kcal. As medidas são de comida já pronta.</p>
      ${S.refeicoes.filter(r => filtro === 'Todas' || r.tipo === filtro).map(r => `<div class="ref"><div class="topo" style="margin:0"><h3>${esc(r.nome)}</h3><button class="lk" data-a="editarRef" data-v="${esc(r.id)}" aria-label="Editar ${esc(r.nome)}">Editar</button></div>
      <p><span class="selo" style="background:var(${CORES_TIPO[TIPOS.indexOf(r.tipo)]})">${esc(r.tipo)}</span> ${mil(kcalItens(itensDe(r)))} kcal</p>
      <div class="itens">${itensDe(r).map(([id, g], i) => { const a = alimento(id); return `<div><span class="g">${a ? `${esc(a.nome)}: ${esc(medida(a, g))}` : 'Alimento excluído'}</span>${a && alimento(r.itens[i][0]) && opcoesDeTroca(r, i).length ? `<button class="lk" data-a="trocar" data-v="${esc(r.id)}" data-i="${i}" aria-label="Ver trocas para ${esc(a.nome)}">Ver trocas</button>` : ''}</div>`; }).join('')}</div>
      <div class="acoes"><button class="bt2" data-a="comiRef" data-v="${esc(r.id)}" aria-label="Comi: ${esc(r.nome)}">Comi isso ${sel === hoje() ? 'hoje' : 'em ' + data(sel).toLocaleDateString('pt-BR', { day: 'numeric', month: 'numeric' })}</button></div></div>`).join('') || '<p style="margin-top:14px">Nenhuma refeição aqui ainda.</p>'}
      <div class="acoes"><button class="bt" data-a="editarRef">Nova refeição</button></div></section>`;
    return `${faixa('comida', 'verdinho', 'Alimentação', '', true)}
      <div class="par"><button data-a="parte" data-v="diario" aria-pressed="${parte === 'diario'}">O que comi</button><button data-a="parte" data-v="ideias" aria-pressed="${parte === 'ideias'}">Ideias de refeições</button></div></header>${AVISO_SALVAR()}
    ${parte === 'diario' ? diario() : ideias()}`;
  },

  peso() {
    const l = pesos(), u = l.at(-1), p = l[0], dif = u && Math.round((u[1] - p[1]) * 10) / 10;
    return `${faixa('peso', 'azul', 'Peso', 'Anote só quando quiser')}</header>${AVISO_SALVAR()}
    <section>${!u ? '<svg class="vazio" viewBox="0 0 60 128" aria-hidden="true">' + BOTAO_DE_FLOR + '</svg><h2>Nenhum peso anotado</h2><p style="margin-top:8px">Quando quiser, anote o primeiro. Com dois ou mais, aparece um gráfico da sua evolução.</p>'
      : `<div class="kcal"><span class="num">${kgTexto(u[1])}</span><span>kg em ${dataCurta(u[0])}</span></div>
      ${l.length > 1 ? `<p>${dif === 0 ? 'Igual a' : `${kgTexto(Math.abs(dif))} kg a ${dif < 0 ? 'menos' : 'mais'} que em`} ${dataCurta(p[0])}</p>` : ''}`}
      <div class="acoes"><button class="bt" data-a="anotarPeso">Anotar peso</button></div></section>
    ${l.length > 1 ? `<section><h2>Evolução</h2><svg id="grafico" role="img" aria-label="Gráfico do peso, de ${kgTexto(p[1])} kg em ${dataCurta(p[0])} a ${kgTexto(u[1])} kg em ${dataCurta(u[0])}. Os valores estão na lista abaixo."></svg>
      <p class="fraca" id="ponto" aria-live="polite">Toque no gráfico para ver cada dia. É normal o peso variar um pouco de um dia para o outro.</p></section>` : ''}
    ${u ? `<section><h2>Anotações</h2>${[...l].reverse().map(([k, kg]) => `<div class="lin"><button class="ed" data-a="anotarPeso" data-v="${esc(k)}" aria-label="Editar ${kgTexto(kg)} kg de ${dataCurta(k)}"><span>${dataCurta(k)}</span><b>${kgTexto(kg)} kg</b></button><button class="x" data-a="tirarPeso" data-v="${esc(k)}" aria-label="Excluir peso de ${dataCurta(k)}">×</button></div>`).join('')}</section>` : ''}`;
  },

  mais: () => `${faixa('mais', 'lilas', 'Mais', 'Fichas, semana e alimentos')}</header>
    <section><div class="lin" style="border:0;padding:0"><div class="g"><h2>Seu nome</h2><p>${S.nome ? esc(S.nome) : 'Ainda não colocado'}</p></div><button class="bt2" data-a="nome">Mudar</button></div></section>
    <section><h2>Minhas fichas de treino</h2>
      ${S.fichas.map(f => `<div class="lin"><div class="g">${esc(f.nome)}<div class="fraca">${f.ex.length} ${f.ex.length === 1 ? 'exercício' : 'exercícios'}</div></div><button class="lk" data-a="editarFicha" data-v="${esc(f.id)}" aria-label="Editar ${esc(f.nome)}">Editar</button></div>`).join('') || '<p style="margin-top:4px">Nenhuma ficha criada ainda.</p>'}
      <div class="acoes"><button class="bt2" data-a="editarFicha">Nova ficha</button></div></section>
    ${S.fichas.length ? `<section><h2 style="margin-bottom:12px">Minha semana</h2><div class="sem">${[1, 2, 3, 4, 5, 6, 0].map(i => `<label>${DIAS[i]}<select id="sem-${i}" data-c="semana" data-v="${i}">${opFichas(S.semana[i])}</select></label>`).join('')}</div></section>` : ''}
    <section><h2>Meus alimentos</h2><p class="fraca" style="margin-top:4px">Cadastre o que não estiver na lista.</p>
      ${S.alimentos.map(x => `<div class="lin"><div class="g">${esc(x.nome)}<div class="fraca">${mil(x.kcal)} kcal em 100 g</div></div><button class="x" data-a="tirarAlimento" data-v="${esc(x.id)}" aria-label="Excluir ${esc(x.nome)}">×</button></div>`).join('')}
      <div class="acoes"><button class="bt2" data-a="novoAlimento">Cadastrar alimento</button></div></section>
    ${linhaBackup()}
    <p class="bk fraca" style="font-weight:400">As calorias são médias aproximadas. Preparo, marca e tamanho da porção mudam o valor.</p>`,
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
document.fonts?.ready.then(() => esparramar());
addEventListener('resize', () => { desenharGrafico(); esparramar(); });
/* Esparrama os amigos pelo gramado e pelo céu, sem fileiras. Cada um começa num ponto só dele e
   vai se afastando dos vizinhos até ninguém ficar em cima de ninguém. Os da frente ficam um pouco maiores */
function esparramar() {
  /* a saudação fica sempre em 1 linha: se o nome for comprido, a letra diminui */
  const oi = $('.oi h1'); if (oi) { oi.style.fontSize = ''; let f = parseFloat(getComputedStyle(oi).fontSize); while (oi.scrollWidth > oi.clientWidth && f > 18) oi.style.fontSize = --f + 'px'; }
  document.querySelectorAll('.turma, .bando').forEach(el => {
    const bs = [...el.children], n = bs.length, W = el.clientWidth, H = el.clientHeight; if (!n || !H) return;
    const chao = el.classList.contains('turma'), t = Math.min(+el.dataset.t, Math.sqrt(W * H / n) * (chao ? .84 : .9), H * .95), m = t * .52;
    const ps = bs.map(b => { const r = acaso(AMIGOS.findIndex(a => a[0] === b.dataset.v) + 5); r(); r(); return n === 1 ? { x: W / 2, y: H / 2 } : { x: m + r() * (W - 2 * m), y: m + r() * (H - 2 * m) }; });
    const longe = Math.min(t * 1.6, Math.sqrt((W - m) * (H - m) / n) * 1.12);
    for (let v = 0; v < 400; v++) for (let i = 0; i < n; i++) {
      const p = ps[i];
      for (let j = 0; j < i; j++) { const q = ps[j], dx = p.x - q.x || .1, dy = p.y - q.y || .1, d = Math.hypot(dx, dy); if (d < longe) { const f = (longe - d) / d * .22; p.x += dx * f; p.y += dy * f; q.x -= dx * f; q.y -= dy * f; } }
      for (const q of ps) { q.x = Math.min(W - m, Math.max(m, q.x)); q.y = Math.min(H - m, Math.max(m, q.y)); }
    }
    bs.forEach((b, i) => { const { x, y } = ps[i], s = chao ? t * (.92 + .16 * y / H) : t; b.style.cssText += `;left:${(x - s / 2).toFixed(1)}px;top:${(y - s / 2).toFixed(1)}px;width:${s.toFixed(1)}px;height:${s.toFixed(1)}px;z-index:${Math.round(y)}`; });
  });
}
function desenhar() {
  document.documentElement.dataset.aba = aba;
  $('#tela').innerHTML = TELAS[aba](); desenharGrafico(); esparramar();
  /* a faixa do relógio do iPhone acompanha a cor do topo de cada aba */
  const topo = $('.hero'); if (topo) { const cor = topo.classList.contains('noite') ? '#B7C2E7' : topo.classList.contains('cena') ? '#DDCDE4' : getComputedStyle(topo).getPropertyValue('--topo').trim(); $('meta[name="theme-color"]').content = cor; $('#relogio').style.backgroundColor = cor; }
  document.querySelectorAll('nav button').forEach(b => b.dataset.v === aba ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'));
}

/* ---------- BACKUP AUTOMÁTICO ----------
   Tudo continua guardado no aparelho, e uma cópia vai sozinha para a nuvem (Supabase) alguns segundos depois de cada mudança.
   A chave abaixo pode ser pública: quem protege os dados é a senha, junto com as regras criadas no banco (cada conta só enxerga o que é dela). */
const NUVEM = 'https://zvmqjhytbhumssoldqqp.supabase.co', CHAVE_PUBLICA = 'sb_publishable_R07vBGDmsvOMG9rCBo0N7g_8p3YoGvy';
const CHAVE_SESSAO = 'treino-e-comida-sessao', temNuvem = /(\.github\.io|^localhost)$/.test(location.hostname);
let N = null, enviando = false, deNovo = false, espera, mudancas = 0, daNuvem = null;
try { N = temNuvem ? JSON.parse(localStorage.getItem(CHAVE_SESSAO)) : null; } catch { /* sem sessão guardada */ }
const guardarSessao = () => { try { N ? localStorage.setItem(CHAVE_SESSAO, JSON.stringify(N)) : localStorage.removeItem(CHAVE_SESSAO); } catch { /* sem espaço */ } };
const temAlgo = o => Object.values(o.dias).some(d => d.foi || d.comida.length || Object.keys(d.feito).length) || Object.keys(o.pesos ?? {}).length > 0 || o.alimentos.length > 0;
/* compara o conteúdo, sem ligar para a ordem */
const igual = (a, b) => { const f = x => x && typeof x === 'object' ? Array.isArray(x) ? x.map(f) : Object.fromEntries(Object.keys(x).filter(k => x[k] !== undefined).sort().map(k => [k, f(x[k])])) : x; return JSON.stringify(f(a)) === JSON.stringify(f(b)); };

async function pedir(caminho, corpo, preferir) {
  const r = await fetch(NUVEM + caminho, { method: corpo ? 'POST' : 'GET', cache: 'no-store', signal: AbortSignal.timeout?.(25000), body: corpo && JSON.stringify(corpo),
    headers: { apikey: CHAVE_PUBLICA, 'Content-Type': 'application/json', ...(N?.acesso && !caminho.startsWith('/auth/v1/token') && { Authorization: 'Bearer ' + N.acesso }), ...(preferir && { Prefer: preferir }) } });
  const t = await r.text(); let j = null; try { j = t ? JSON.parse(t) : null; } catch { /* resposta sem JSON */ }
  if (!r.ok) throw Object.assign(new Error('nuvem'), { status: r.status, codigo: j?.error_code ?? j?.code ?? j?.error });
  return j;
}
const abrirSessao = (j, email) => { N = { ...N, email: email ?? N?.email, acesso: j.access_token, renova: j.refresh_token, vence: Date.now() + (j.expires_in ?? 3600) * 1000 }; delete N.erro; guardarSessao(); };
async function renovar() {
  try { const quem = N; const j = await pedir('/auth/v1/token?grant_type=refresh_token', { refresh_token: N.renova }); if (N === quem) abrirSessao(j); }
  catch (e) { throw [400, 401, 403].includes(e.status) ? Object.assign(e, { sair: true }) : e; }
}

/* Chamada a cada mudança no app */
function marcar() { mudancas++; if (!N) return; N.pendente = true; guardarSessao(); clearTimeout(espera); espera = setTimeout(sincronizar, 2500); }

async function sincronizar() {
  if (!N || N.erro === 'entrar') return;
  if (enviando) { deNovo = true; return; }
  enviando = true; clearTimeout(espera);
  const conta = N.email, mesma = () => N?.email === conta;
  try {
    if (N.vence - Date.now() < 60000) await renovar();
    const LER = '&order=atualizado_em.desc&limit=1';
    let r; try { [r] = await pedir('/rest/v1/backup?select=atualizado_em' + LER); }
    catch (e) { if (e.status !== 401) throw e; await renovar(); [r] = await pedir('/rest/v1/backup?select=atualizado_em' + LER); }
    if (!mesma()) return;
    /* a nuvem mudou por outro aparelho, ou é a primeira vez neste aqui */
    if (r && r.atualizado_em !== N.ultimo) {
      const [c] = await pedir('/rest/v1/backup?select=dados,atualizado_em' + LER);
      if (!mesma()) return;
      if (!valido(c?.dados)) throw new Error('backup estranho');
      if (igual(c.dados, S)) { N.ultimo = c.atualizado_em; N.pendente = false; }
      else if (!temAlgo(S) || (N.ultimo && !N.pendente)) trazer(c);
      else { daNuvem = c; N.erro = 'escolher'; escolher(); return; }
    }
    if (N.pendente || !r) {
      const antes = mudancas, [g] = await pedir('/rest/v1/backup?on_conflict=user_id,dia&select=atualizado_em', { dia: hoje(), dados: S }, 'resolution=merge-duplicates,return=representation');
      if (!mesma()) return;
      N.ultimo = g.atualizado_em; N.pendente = mudancas !== antes; if (N.pendente) deNovo = true;
    }
    N.hora = Date.now(); delete N.erro;
  } catch (e) {
    if (mesma()) N.erro = e.sair ? 'entrar' : ['42P01', 'PGRST205', '42501'].includes(e.codigo) ? 'banco' : 'rede';
  } finally {
    enviando = false; guardarSessao();
    if (aba === 'mais' && !J.open) desenhar();
    if (deNovo) { deNovo = false; if (N?.erro === undefined) espera = setTimeout(sincronizar, 1500); }
  }
}
function trazer(c) {
  S = c.dados; gravar(); N.ultimo = c.atualizado_em; N.pendente = false; N.hora = Date.now(); delete N.erro; guardarSessao();
  if ((S.pacote ?? 0) < 3) return location.reload();   // backup de uma versão antiga: recarrega para atualizar
  if (!J.open) desenhar(); avisar('Seus dados chegaram da nuvem');
}
const resumo = o => { const n = Object.values(o.dias).filter(d => d.foi).length, u = Object.keys(o.dias).filter(k => o.dias[k].foi || o.dias[k].comida.length).sort().pop(); return `${n} ${n === 1 ? 'treino' : 'treinos'}${u ? `, anotado até ${porExtenso(u)}` : ''}`; };
function escolher() {
  if (J.open || !daNuvem) return;
  abrir('Qual você quer usar?', `<p>O que está neste aparelho é diferente do que está na nuvem. Escolha qual vale. O outro será trocado por ele.</p>
    <div class="opc"><button class="bt" data-a="usarNuvem">Usar o da nuvem<small>${resumo(daNuvem.dados)}</small></button><button class="bt2" data-a="usarAparelho">Usar o deste aparelho<small>${resumo(S)}</small></button></div>`, null);
}
function janelaEntrar() {
  abrir('Ligar o backup', `<form><p>Use o e-mail e a senha que você criou no Supabase, em Users.</p><label>E-mail<input id="nu-email" type="email" autocomplete="username" autocapitalize="none" value="${esc(N?.email)}"></label>
    <label>Senha<input id="nu-senha" type="password" autocomplete="current-password"></label>${ERRO}<button class="bt" id="nu-ok">Entrar</button></form>`, () => {
    const email = $('#nu-email').value.trim().toLowerCase(), password = $('#nu-senha').value, b = $('#nu-ok');
    if (!email || !password) return erro('Preencha o e-mail e a senha.');
    b.disabled = true; b.textContent = 'Entrando...'; erro('');
    pedir('/auth/v1/token?grant_type=password', { email, password }).then(j => {
      if (N && N.email !== email) N = null;
      abrirSessao(j, email); J.close(); desenhar(); sincronizar().then(() => { if (N && !N.erro) avisar('Backup automático ligado'); });
    }).catch(e => { if (!$('#nu-ok')) return; b.disabled = false; b.textContent = 'Entrar';
      erro(e.codigo === 'email_not_confirmed' ? 'Falta confirmar esse e-mail no Supabase.' : e.status === 429 ? 'Muitas tentativas. Espere um pouco e tente de novo.' : e.status === 400 ? 'E-mail ou senha não conferem.' : e.status ? 'O Supabase respondeu com um erro. Tente daqui a pouco.' : 'Não consegui conectar. Veja se tem internet.'); });
    return false; });
}
const quando = t => { const d = new Date(t), k = chave(d); return `${k === hoje() ? 'hoje' : k === soma(hoje(), -1) ? 'ontem' : porExtenso(k)}, ${d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}`; };
/* Na aba Mais: com tudo certo, é só uma linha. O quadro aparece quando precisa de alguma coisa */
function linhaBackup() {
  if (!temNuvem) return '<p class="bk fraca">O backup automático funciona no app do iPhone.</p>';
  const ultimo = N?.hora ? `Último backup: ${quando(N.hora)}` : 'Ainda não fez nenhum backup';
  const quadro = (t, p, a, b) => `<section><h2>${t}</h2><p style="margin-top:4px">${p}</p><div class="acoes"><button class="bt" data-a="${a}">${b}</button></div></section>`;
  if (!N) return quadro('Backup automático', 'Entre uma vez só. Depois, tudo o que você anotar é guardado sozinho.', 'entrar', 'Ligar o backup');
  if (N.erro === 'entrar') return quadro('Backup parado', `Precisa entrar de novo. Seus dados continuam neste aparelho. ${ultimo}.`, 'entrar', 'Entrar de novo');
  if (N.erro === 'escolher') return quadro('Backup esperando você', 'Falta escolher entre os dados deste aparelho e os da nuvem.', 'verEscolha', 'Escolher');
  if (N.erro === 'banco') return quadro('Falta preparar o Supabase', 'A conta entrou, mas o lugar de guardar os dados ainda não foi criado lá.', 'tentarBackup', 'Tentar de novo');
  if (N.erro === 'rede' && Date.now() - (N.hora ?? 0) > 2 * 864e5) return quadro('Backup parado', `Não estou conseguindo falar com o Supabase. Seus dados continuam neste aparelho. ${ultimo}.`, 'tentarBackup', 'Tentar de novo');
  return `<p class="bk fraca">${enviando && !N.hora ? 'Fazendo o primeiro backup...' : ultimo}${N.erro === 'rede' ? '. O próximo vai quando a internet voltar' : ''} <button class="lk" data-a="sairNuvem">Sair</button></p>`;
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
    mudar(() => dia(sel).comida.push({ id: novoId(), tipo: TIPOS[tipo], ids: [a.id], nome: a.nome, g, m: medida(a, g), kcal: a.kcal * g / 100 }), 'Adicionado'); });
}
function janelaAvulso() {
  const { tipo } = rascunho;
  abrir('Digitar calorias', `<form><label>O que você comeu<input id="av-nome" maxlength="60"></label><label>Calorias (kcal)<input id="av-kcal" inputmode="decimal"></label>${ERRO}<button class="bt">Adicionar</button></form>`, () => {
    const nome = $('#av-nome').value.trim(), kcal = num($('#av-kcal').value);
    if (!nome) return erro('Escreva o que você comeu.'); if (Number.isNaN(kcal)) return erro('Digite as calorias em número.');
    mudar(() => dia(sel).comida.push({ id: novoId(), tipo: TIPOS[tipo], nome, kcal }), 'Adicionado'); });
}
function janelaAlimento() {
  abrir('Cadastrar alimento', `<form><label>Nome<input id="al-nome" maxlength="60"></label><div class="duas"><label>Porção (g ou ml)<input id="al-g" inputmode="decimal"></label><label>Calorias da porção<input id="al-k" inputmode="decimal"></label></div><p class="fraca">Se tiver rótulo, copie de lá. Se for caseiro, use um valor aproximado.</p>${ERRO}<button class="bt">Cadastrar</button></form>`, () => {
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
/* Sugestões de exercícios: aparecem embaixo do campo, ao tocar nele ou digitar */
function sugerir(campo) {
  document.querySelectorAll('.sug').forEach(x => { x.innerHTML = ''; });
  const i = campo.id.slice(4), t = semAcento(campo.value.trim()), palavras = t.split(/\s+/).filter(Boolean), exato = ANIMA.NOMES.some(n => semAcento(n) === t);
  const l = exato ? [] : ANIMA.NOMES.filter(n => palavras.every(p => semAcento(n).includes(p)));
  const tem = t && ANIMA.desenho(t, 0);
  $('#sug-' + i).innerHTML = (l.length ? `<p>${t ? 'Toque para escolher:' : 'Com animação, toque para escolher:'}</p><div>${l.map(n => `<button type="button" data-a="usarEx" data-i="${i}" data-v="${n}">${n}</button>`).join('')}</div>` : '')
    + (tem ? '<p class="ok">✓ Este exercício tem animação</p>' : t.length > 2 && !l.length ? '<p>Ainda sem animação, mas pode usar assim mesmo.</p>' : '');
}
/* Ficha: enquanto edita, o que foi digitado fica no rascunho */
function lerFicha() { rascunho.nome = $('#fi-nome').value; rascunho.ex.forEach((e, i) => { e.nome = $(`#ex-n${i}`).value; e.series = $(`#ex-s${i}`).value; e.reps = $(`#ex-r${i}`).value; }); }
function janelaFicha() {
  const r = rascunho;
  abrir(r.id ? 'Editar ficha' : 'Nova ficha', `<form><label>Nome da ficha<input id="fi-nome" maxlength="60" value="${esc(r.nome)}"></label>
    <div class="exf fraca"><span>Exercício</span><span>Séries</span><span>Repet.</span></div>
    ${r.ex.map((e, i) => `<div class="exf"><input id="ex-n${i}" autocomplete="off" aria-label="Exercício ${i + 1}" value="${esc(e.nome)}"><input id="ex-s${i}" aria-label="Séries" inputmode="numeric" value="${esc(e.series)}"><input id="ex-r${i}" aria-label="Repetições" value="${esc(e.reps)}"><button type="button" class="x" data-a="tirarEx" data-i="${i}" aria-label="Tirar exercício ${i + 1}">×</button><div class="sug" id="sug-${i}"></div></div>`).join('')}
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
    mudar(() => { const f = { id: r.id || novoId(), nome: r.nome.trim(), tipo: r.tipo, itens }; const i = S.refeicoes.findIndex(x => x.id === f.id); i < 0 ? S.refeicoes.push(f) : S.refeicoes[i] = f; }, 'Refeição salva'); });
}
function janelaTroca(r, i) {
  const [id, g] = r.itens[i], a = alimento(id);
  abrir('Trocas possíveis', `<p>No lugar de <b>${esc(a.nome)}</b>, ${esc(medida(a, g))} (${mil(kcalItens([[id, g]]))} kcal), você pode comer:</p><ul class="lista">${opcoesDeTroca(r, i).map(([x, gr]) => { const b = alimento(x);
    return `<li><span><b>${esc(b.nome)}</b><br>${esc(medida(b, gr))}</span><span class="fraca">${mil(kcalItens([[x, gr]]))} kcal</span></li>`; }).join('')}</ul><p class="fraca">É só para consulta: seu cardápio continua igual. As trocas têm calorias parecidas, mas nutrientes diferentes.</p>`, null);
}

/* ---------- 5. O QUE CADA BOTÃO FAZ ---------- */
const copiaDe = o => JSON.parse(JSON.stringify(o));
const ACOES = {
  aba(v) { aba = v; if (v === 'inicio' || v === 'mes') { sel = hoje(); mes = sel.slice(0, 7); } desenhar(); scrollTo(0, 0); },
  ir(v) { sel = v; mes = v.slice(0, 7); desenhar(); },
  visao(v) { visao = v; mes = sel.slice(0, 7); desenhar(); },
  parte(v) { parte = v; desenhar(); scrollTo(0, 0); },
  mes(v) { const [a, m] = mes.split('-').map(Number); mes = chave(new Date(a, m - 1 + Number(v), 1)).slice(0, 7); desenhar(); },
  filtro(v) { filtro = v; desenhar(); },
  foi() { novaFlor = sel; mudar(() => { const d = dia(sel); d.foi = !d.foi; }); novaFlor = null; if (lerDia(sel).foi) { festa($('.foi')); recompensa(); } },
  album(v) { const a = AMIGOS.find(x => x[0] === v); chegada(cartao(a)); },
  fecharChegada() { $('#chegada').close(); },
  async compartilhar() { if (foto) try { await navigator.share({ files: [foto] }); } catch (e) { if (e.name !== 'AbortError') avisar('Não deu para compartilhar. Tire um print.'); } },
  nome() { abrir('Seu nome', `<form><label>Como quer ser chamada?<input id="nm" maxlength="20" autocomplete="off" value="${esc(S.nome)}"></label>${ERRO}<button class="bt">Salvar nome</button></form>`, () => { const n = $('#nm').value.trim(); mudar(() => { S.nome = n; }, n ? 'Prontinho, ' + n : 'Nome removido'); }); },
  anotarPeso(v) { janelaPeso(v); },
  tirarPeso(v) { mudar(() => { delete S.pesos[v]; }, 'Excluído', true); },
  grupo(v) { mudar(() => { const d = dia(sel), g = new Set(d.grupos ?? []); g.has(+v) ? g.delete(+v) : g.add(+v); d.grupos = [...g]; }); },
  comer(v) { janelaComer(+v); },
  escolher(v) { janelaQuantidade(alimento(v)); },
  avulso: janelaAvulso, novoAlimento: janelaAlimento, meta: janelaMeta, entrar: janelaEntrar,
  tirar(v) { mudar(() => { const d = dia(sel); d.comida = d.comida.filter(c => c.id !== v); }, 'Excluído', true); },
  tirarAlimento(v) { mudar(() => { S.alimentos = S.alimentos.filter(a => a.id !== v); }, 'Alimento excluído', true); },
  comiRef(v) { const r = S.refeicoes.find(r => r.id === v); mudar(() => dia(sel).comida.push({ id: novoId(), tipo: r.tipo, ids: r.itens.map(i => i[0]), nome: r.nome, kcal: kcalItens(itensDe(r)) }), 'Adicionado em ' + r.tipo.toLowerCase(), true); },
  trocar(v, i) { janelaTroca(S.refeicoes.find(r => r.id === v), +i); },
  editarFicha(v) { rascunho = v ? copiaDe(S.fichas.find(f => f.id === v)) : { nome: '', ex: [{ id: novoId(), nome: '', series: 3, reps: '10' }] }; janelaFicha(); },
  maisEx() { lerFicha(); rascunho.ex.push({ id: novoId(), nome: '', series: 3, reps: '10' }); janelaFicha(); $(`#ex-n${rascunho.ex.length - 1}`).focus(); },
  usarEx(v, i) { const c = $('#ex-n' + i); c.value = v; sugerir(c); },
  tirarEx(_, i) { lerFicha(); rascunho.ex.splice(i, 1); janelaFicha(); },
  apagarFicha() { const { id } = rascunho; J.close(); mudar(() => { S.fichas = S.fichas.filter(f => f.id !== id); S.semana = S.semana.map(x => x === id ? null : x); }, 'Ficha excluída', true); },
  editarRef(v) { const r = S.refeicoes.find(r => r.id === v); rascunho = r ? copiaDe({ ...r, itens: itensDe(r) }) : { nome: '', tipo: TIPOS.includes(filtro) ? filtro : TIPOS[0], itens: [['', '']] }; if (v) rascunho.itens = rascunho.itens.map(([id, g]) => [id, String(+(g / (alimento(id)?.pg ?? 1)).toFixed(2)).replace('.', ',')]); janelaRef(); },
  maisItem() { lerRef(); rascunho.itens.push(['', '']); janelaRef(); $(`#it-a${rascunho.itens.length - 1}`).focus(); },
  tirarItem(_, i) { lerRef(); rascunho.itens.splice(i, 1); janelaRef(); },
  apagarRef() { const { id } = rascunho; J.close(); mudar(() => { S.refeicoes = S.refeicoes.filter(r => r.id !== id); }, 'Refeição excluída', true); },
  fechar() { J.close(); },
  tentarBackup() { sincronizar(); avisar('Tentando...'); },
  async verEscolha() { if (daNuvem) return escolher(); delete N.erro; await sincronizar(); },
  usarNuvem() { J.close(); trazer(daNuvem); daNuvem = null; },
  usarAparelho() { J.close(); N.ultimo = daNuvem.atualizado_em; N.pendente = true; delete N.erro; daNuvem = null; sincronizar(); },
  sairNuvem() { abrir('Sair do backup?', '<p>O que está neste aparelho continua aqui, mas as próximas anotações não serão guardadas na nuvem.</p><div class="acoes"><button class="bt2" data-a="fechar">Ficar</button><button class="bt" data-a="sairMesmo">Sair</button></div>', null); },
  sairMesmo() { pedir('/auth/v1/logout?scope=local', {}).catch(() => {}); N = null; daNuvem = null; guardarSessao(); J.close(); desenhar(); },
};
document.addEventListener('click', e => { if (e.target === J) return J.close(); if ($('#chegada').open && !e.target.closest('[data-a]')) { clearTimeout(chegada.t); $('#chegada').classList.toggle('limpa'); return; } const b = e.target.closest('[data-a]'); if (b) ACOES[b.dataset.a](b.dataset.v, b.dataset.i); });
document.addEventListener('submit', e => { e.preventDefault(); if (aoEnviar?.() !== false) J.close(); });
document.addEventListener('focusin', e => { if (e.target.id?.startsWith('ex-n')) { sugerir(e.target); e.target.closest('.exf').scrollIntoView({ block: 'start', behavior: 'smooth' }); } });   // sobe a linha, para o teclado não cobrir as sugestões
document.addEventListener('input', e => {
  if (e.target.id.startsWith('ex-n')) sugerir(e.target);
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
});

/* ---------- 6. PARTIDA ---------- */
/* Se o app ficou aberto de um dia para o outro, pula para o dia novo */
document.addEventListener('visibilitychange', () => { const h = hoje(); if (!document.hidden && h !== diaAberto) { if (sel === diaAberto) sel = h; diaAberto = h; mes = h.slice(0, 7); if (!J.open) desenhar(); } });
function partida(d) { if (d && TELAS[d.aba]) aba = d.aba; desenhar(); sincronizar().then(() => { if (N?.erro && N.erro !== 'escolher' && Date.now() - (N.hora ?? 0) > 3 * 864e5) avisar('O backup está parado. Veja na aba Mais.'); }); }
/* Manda o que falta ao sair do app, ao voltar e quando a internet volta */
document.addEventListener('visibilitychange', () => { if (N && (document.hidden ? N.pendente : true) && N.erro !== 'escolher') sincronizar(); });
addEventListener('online', () => { if (N?.erro !== 'escolher') sincronizar(); });
try { self.claude?.hot?.snapshot(() => ({ aba })); } catch { /* só existe na versão de teste */ }
self.claude?.hot?.ready ? self.claude.hot.ready(partida) : partida();
/* Liga o modo sem internet e pede ao aparelho para não apagar os dados */
try { if (self === top) { navigator.serviceWorker?.register('sw.js').catch(() => {}); navigator.storage?.persist?.().catch(() => {}); } } catch { /* sem modo offline aqui */ }
}
