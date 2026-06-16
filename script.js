// =============================================
//  GESTÃO ESPORTIVA JUVENIL – NINGUÉM SABE
//  script.js
// =============================================

// --- ESTADO GLOBAL ---
let jovens       = JSON.parse(localStorage.getItem('jovens'))       || [];
let partidas     = JSON.parse(localStorage.getItem('partidas'))     || [];
let participacao = JSON.parse(localStorage.getItem('participacao')) || [];

// --- INICIALIZAÇÃO ---
document.addEventListener('DOMContentLoaded', () => {
  renderCadastro();
  renderCalendario();
  renderParticipacao();
  atualizarSelects();
  atualizarPreviewExportar();
});

// =============================================
//  NAVEGAÇÃO — sincroniza desktop e mobile
// =============================================
function navegar(nome, btnClicado, idx) {
  // Oculta todas as seções
  document.querySelectorAll('.secao').forEach(s => s.classList.remove('ativa'));
  document.getElementById('secao-' + nome).classList.add('ativa');

  // Sincroniza botões do desktop
  const btnsDesktop = document.querySelectorAll('#nav-desktop .nav-btn');
  btnsDesktop.forEach(b => b.classList.remove('active'));
  if (btnsDesktop[idx]) btnsDesktop[idx].classList.add('active');

  // Sincroniza botões do mobile
  const btnsMobile = document.querySelectorAll('#nav-mobile .nav-mobile-btn');
  btnsMobile.forEach(b => b.classList.remove('active'));
  if (btnsMobile[idx]) btnsMobile[idx].classList.add('active');

  // Rola para o topo suavemente
  window.scrollTo({ top: 0, behavior: 'smooth' });

  if (nome === 'participacao') { atualizarSelects(); renderParticipacao(); }
  if (nome === 'exportar')     atualizarPreviewExportar();
}

// =============================================
//  UTILITÁRIOS
// =============================================
function salvar() {
  localStorage.setItem('jovens',       JSON.stringify(jovens));
  localStorage.setItem('partidas',     JSON.stringify(partidas));
  localStorage.setItem('participacao', JSON.stringify(participacao));
}

function calcIdade(dataNasc) {
  if (!dataNasc) return '—';
  const hoje = new Date();
  const nasc = new Date(dataNasc);
  let idade = hoje.getFullYear() - nasc.getFullYear();
  const m = hoje.getMonth() - nasc.getMonth();
  if (m < 0 || (m === 0 && hoje.getDate() < nasc.getDate())) idade--;
  return idade;
}

function fmtData(iso) {
  if (!iso) return '—';
  const [a, m, d] = iso.split('-');
  return `${d}/${m}/${a}`;
}

function msg(id, texto, tipo) {
  const el = document.getElementById(id);
  el.textContent = texto;
  el.className = 'mensagem ' + tipo;
  setTimeout(() => { el.textContent = ''; el.className = 'mensagem'; }, 3500);
}

function gerarId() {
  return Date.now() + Math.random();
}

// =============================================
//  MÓDULO: CADASTRO
// =============================================
function cadastrarJovem(e) {
  e.preventDefault();

  const nome      = document.getElementById('nome').value.trim();
  const nascimento = document.getElementById('nascimento').value;
  const posicao   = document.getElementById('posicao').value;

  if (!nome)       return msg('msg-cadastro', 'Informe o nome completo.', 'erro');
  if (!nascimento) return msg('msg-cadastro', 'Informe a data de nascimento.', 'erro');
  if (!posicao)    return msg('msg-cadastro', 'Selecione a posição.', 'erro');

  const duplo = jovens.find(j =>
    j.nome.toLowerCase() === nome.toLowerCase() && j.nascimento === nascimento
  );
  if (duplo) return msg('msg-cadastro', 'Esse atleta já está cadastrado.', 'erro');

  jovens.push({ id: gerarId(), nome, nascimento, posicao });
  salvar();
  renderCadastro();
  atualizarSelects();
  document.getElementById('form-cadastro').reset();
  msg('msg-cadastro', `✔ ${nome} cadastrado com sucesso!`, 'ok');
}

function excluirJovem(id) {
  jovens       = jovens.filter(j => j.id !== id);
  participacao = participacao.filter(p => p.jovenId !== id);
  salvar();
  renderCadastro();
  renderParticipacao();
  atualizarSelects();
}

function filtrarAtletas() {
  const termo = document.getElementById('busca-atleta').value.toLowerCase();
  const filtrado = jovens.filter(j => j.nome.toLowerCase().includes(termo));
  preencherTabelaJovens(filtrado);
}

function renderCadastro() {
  // Estatísticas
  const goleiros = jovens.filter(j => j.posicao === 'Goleiro').length;
  const idades   = jovens.map(j => calcIdade(j.nascimento)).filter(i => typeof i === 'number');
  const media    = idades.length ? (idades.reduce((a,b) => a+b, 0) / idades.length).toFixed(1) : '—';

  document.getElementById('stat-total').textContent       = jovens.length;
  document.getElementById('stat-goleiros').textContent    = goleiros;
  document.getElementById('stat-linha').textContent       = jovens.length - goleiros;
  document.getElementById('stat-media-idade').textContent = media;
  document.getElementById('badge-total').textContent      = jovens.length;

  preencherTabelaJovens(jovens);
}

function preencherTabelaJovens(lista) {
  const tbody = document.getElementById('corpo-cadastro');

  if (lista.length === 0) {
    tbody.innerHTML = `<tr class="linha-vazia"><td colspan="6">
      ${jovens.length === 0 ? 'Nenhum atleta cadastrado ainda.' : 'Nenhum resultado encontrado.'}
    </td></tr>`;
    return;
  }

  tbody.innerHTML = lista.map((j, i) => `
    <tr>
      <td class="col-num">${i + 1}</td>
      <td data-label="Nome"><strong>${j.nome}</strong></td>
      <td data-label="Nascimento">${fmtData(j.nascimento)}</td>
      <td data-label="Idade" class="col-centro">${calcIdade(j.nascimento)} anos</td>
      <td data-label="Posição" class="col-centro">
        <span class="pos-badge pos-${j.posicao.replace(' ', '-')}">${j.posicao}</span>
      </td>
      <td data-label="Ação" class="col-centro">
        <button class="btn btn-danger btn-small" onclick="excluirJovem(${j.id})">✕ Excluir</button>
      </td>
    </tr>
  `).join('');
}

// =============================================
//  MÓDULO: CALENDÁRIO
// =============================================
function adicionarPartida(e) {
  e.preventDefault();

  const data      = document.getElementById('data-partida').value;
  const hora      = document.getElementById('hora-partida').value;
  const adversario = document.getElementById('adversario').value.trim();
  const local     = document.getElementById('local-partida').value.trim();
  const status    = document.getElementById('status-partida').value;

  if (!data)      return msg('msg-partida', 'Informe a data da partida.', 'erro');
  if (!adversario) return msg('msg-partida', 'Informe o adversário.', 'erro');
  if (!local)     return msg('msg-partida', 'Informe o local.', 'erro');

  partidas.push({ id: gerarId(), data, hora, adversario, local, status });
  // Ordenar por data
  partidas.sort((a, b) => new Date(a.data) - new Date(b.data));
  salvar();
  renderCalendario();
  atualizarSelects();
  document.getElementById('form-partida').reset();
  msg('msg-partida', `✔ Partida contra ${adversario} adicionada!`, 'ok');
}

function excluirPartida(id) {
  partidas     = partidas.filter(p => p.id !== id);
  participacao = participacao.filter(p => p.partidaId !== id);
  salvar();
  renderCalendario();
  renderParticipacao();
  atualizarSelects();
}

function renderCalendario() {
  const agendadas  = partidas.filter(p => p.status === 'Agendado').length;
  const realizadas = partidas.filter(p => p.status === 'Realizado').length;
  const canceladas = partidas.filter(p => p.status === 'Cancelado').length;

  document.getElementById('stat-total-partidas').textContent = partidas.length;
  document.getElementById('stat-agendadas').textContent      = agendadas;
  document.getElementById('stat-realizadas').textContent     = realizadas;
  document.getElementById('stat-canceladas').textContent     = canceladas;
  document.getElementById('badge-partidas').textContent      = partidas.length;

  const tbody = document.getElementById('corpo-calendario');

  if (partidas.length === 0) {
    tbody.innerHTML = '<tr class="linha-vazia"><td colspan="7">Nenhuma partida agendada ainda.</td></tr>';
    return;
  }

  tbody.innerHTML = partidas.map((p, i) => `
    <tr>
      <td class="col-num">${i + 1}</td>
      <td data-label="Data"><strong>${fmtData(p.data)}</strong></td>
      <td data-label="Horário">${p.hora || '—'}</td>
      <td data-label="Adversário">${p.adversario}</td>
      <td data-label="Local">${p.local}</td>
      <td data-label="Status" class="col-centro">
        <span class="status-badge status-${p.status}">${p.status}</span>
      </td>
      <td data-label="Ação" class="col-centro">
        <button class="btn btn-danger btn-small" onclick="excluirPartida(${p.id})">✕ Excluir</button>
      </td>
    </tr>
  `).join('');
}

// =============================================
//  MÓDULO: PARTICIPAÇÃO
// =============================================
function atualizarSelects() {
  // Select de atletas
  const selAtleta = document.getElementById('select-atleta-part');
  const valAtleta = selAtleta.value;
  selAtleta.innerHTML = '<option value="">Selecione um atleta...</option>';
  jovens.forEach(j => {
    const o = document.createElement('option');
    o.value = j.id;
    o.textContent = `${j.nome} (${j.posicao})`;
    selAtleta.appendChild(o);
  });
  selAtleta.value = valAtleta;

  // Select de partidas
  const selPartida = document.getElementById('select-partida-part');
  const valPartida = selPartida.value;
  selPartida.innerHTML = '<option value="">Selecione uma partida...</option>';
  partidas.forEach(p => {
    const o = document.createElement('option');
    o.value = p.id;
    o.textContent = `${fmtData(p.data)} – x ${p.adversario}`;
    selPartida.appendChild(o);
  });
  selPartida.value = valPartida;

  // Filtro da tabela de participação
  const filtro = document.getElementById('filtro-partida-part');
  if (filtro) {
    const valFiltro = filtro.value;
    filtro.innerHTML = '<option value="">Todas as partidas</option>';
    partidas.forEach(p => {
      const o = document.createElement('option');
      o.value = p.id;
      o.textContent = `${fmtData(p.data)} – x ${p.adversario}`;
      filtro.appendChild(o);
    });
    filtro.value = valFiltro;
  }
}

function marcarParticipacao(e) {
  e.preventDefault();

  const partidaId = parseFloat(document.getElementById('select-partida-part').value);
  const jovenId   = parseFloat(document.getElementById('select-atleta-part').value);
  const confirmado = document.getElementById('confirmado').value;
  const compareceu = document.getElementById('compareceu').value;
  const observacao = document.getElementById('observacao').value.trim();

  if (!partidaId) return msg('msg-participacao', 'Selecione uma partida.', 'erro');
  if (!jovenId)   return msg('msg-participacao', 'Selecione um atleta.', 'erro');

  const jovem  = jovens.find(j => j.id === jovenId);
  const partida = partidas.find(p => p.id === partidaId);
  if (!jovem || !partida) return msg('msg-participacao', 'Dados inválidos.', 'erro');

  const idx = participacao.findIndex(p => p.jovenId === jovenId && p.partidaId === partidaId);
  const registro = {
    id: gerarId(),
    jovenId,
    partidaId,
    nomeAtleta: jovem.nome,
    posicao: jovem.posicao,
    nomePartida: `${fmtData(partida.data)} x ${partida.adversario}`,
    confirmado,
    compareceu,
    observacao
  };

  if (idx >= 0) {
    participacao[idx] = { ...participacao[idx], ...registro };
    msg('msg-participacao', `✔ Registro de ${jovem.nome} atualizado!`, 'ok');
  } else {
    participacao.push(registro);
    msg('msg-participacao', `✔ Participação de ${jovem.nome} registrada!`, 'ok');
  }

  salvar();
  renderParticipacao();
  document.getElementById('form-participacao').reset();
}

function excluirParticipacao(id) {
  participacao = participacao.filter(p => p.id !== id);
  salvar();
  renderParticipacao();
}

function filtrarParticipacao() {
  const filtro = document.getElementById('filtro-partida-part').value;
  const lista  = filtro
    ? participacao.filter(p => String(p.partidaId) === String(filtro))
    : participacao;
  preencherTabelaParticipacao(lista);
}

function renderParticipacao() {
  const confirmados  = participacao.filter(p => p.confirmado === 'Sim').length;
  const compareceram = participacao.filter(p => p.compareceu === 'Sim').length;
  const faltaram     = participacao.filter(p => p.compareceu === 'Não').length;

  document.getElementById('stat-part-total').textContent       = participacao.length;
  document.getElementById('stat-part-confirmados').textContent = confirmados;
  document.getElementById('stat-part-compareceram').textContent = compareceram;
  document.getElementById('stat-part-faltaram').textContent    = faltaram;
  document.getElementById('badge-participacao').textContent    = participacao.length;

  preencherTabelaParticipacao(participacao);
}

function preencherTabelaParticipacao(lista) {
  const tbody = document.getElementById('corpo-participacao');

  if (lista.length === 0) {
    tbody.innerHTML = `<tr class="linha-vazia"><td colspan="8">
      ${participacao.length === 0 ? 'Nenhum registro de participação ainda.' : 'Nenhum resultado para esse filtro.'}
    </td></tr>`;
    return;
  }

  tbody.innerHTML = lista.map((p, i) => `
    <tr>
      <td class="col-num">${i + 1}</td>
      <td data-label="Atleta"><strong>${p.nomeAtleta}</strong></td>
      <td data-label="Posição"><span class="pos-badge pos-${(p.posicao || '').replace(' ', '-')}">${p.posicao || '—'}</span></td>
      <td data-label="Partida" style="font-size:0.82rem;">${p.nomePartida}</td>
      <td data-label="Confirmado" class="col-centro"><span class="tag tag-${p.confirmado === 'Sim' ? 'sim' : 'nao'}">${p.confirmado}</span></td>
      <td data-label="Compareceu" class="col-centro"><span class="tag tag-${p.compareceu === 'Sim' ? 'sim' : 'nao'}">${p.compareceu}</span></td>
      <td data-label="Observação" style="font-size:0.82rem;">${p.observacao || '—'}</td>
      <td data-label="Ação" class="col-centro">
        <button class="btn btn-danger btn-small" onclick="excluirParticipacao(${p.id})">✕</button>
      </td>
    </tr>
  `).join('');
}

// =============================================
//  EXPORTAR .XLSX COM FORMATAÇÃO
// =============================================
function atualizarPreviewExportar() {
  document.getElementById('prev-cadastro').textContent =
    `${jovens.length} atleta(s)`;
  document.getElementById('prev-calendario').textContent =
    `${partidas.length} partida(s)`;
  document.getElementById('prev-participacao').textContent =
    `${participacao.length} registro(s)`;
}

// Estilo de cabeçalho: fundo preto, letra branca, negrito, centralizado
function estiloHeader() {
  return {
    font:      { bold: true, color: { rgb: 'FFFFFF' }, sz: 11 },
    fill:      { fgColor: { rgb: '0A0A0A' } },
    alignment: { horizontal: 'center', vertical: 'center', wrapText: true },
    border: {
      top:    { style: 'thin', color: { rgb: 'CCCCCC' } },
      bottom: { style: 'thin', color: { rgb: 'CCCCCC' } },
      left:   { style: 'thin', color: { rgb: 'CCCCCC' } },
      right:  { style: 'thin', color: { rgb: 'CCCCCC' } },
    }
  };
}

// Estilo de linha normal com borda
function estiloLinha(par) {
  return {
    fill:      par ? { fgColor: { rgb: 'F7F7F7' } } : { fgColor: { rgb: 'FFFFFF' } },
    alignment: { vertical: 'center', wrapText: true },
    border: {
      top:    { style: 'thin', color: { rgb: 'E0E0E0' } },
      bottom: { style: 'thin', color: { rgb: 'E0E0E0' } },
      left:   { style: 'thin', color: { rgb: 'E0E0E0' } },
      right:  { style: 'thin', color: { rgb: 'E0E0E0' } },
    }
  };
}

// Aplica estilo em um range de células da planilha
function aplicarEstiloRange(ws, range, estilo) {
  const dec = XLSX.utils.decode_range(range);
  for (let R = dec.s.r; R <= dec.e.r; R++) {
    for (let C = dec.s.c; C <= dec.e.c; C++) {
      const addr = XLSX.utils.encode_cell({ r: R, c: C });
      if (!ws[addr]) ws[addr] = { t: 's', v: '' };
      ws[addr].s = estilo;
    }
  }
}

// Cria célula com estilo
function celula(valor, estilo) {
  return { v: valor ?? '', t: typeof valor === 'number' ? 'n' : 's', s: estilo };
}

// ---- ABA 1: RESUMO GERAL ----
function criarAbaResumo() {
  const confirmados  = participacao.filter(p => p.confirmado === 'Sim').length;
  const compareceram = participacao.filter(p => p.compareceu === 'Sim').length;
  const goleiros     = jovens.filter(j => j.posicao === 'Goleiro').length;
  const idades       = jovens.map(j => calcIdade(j.nascimento)).filter(i => typeof i === 'number');
  const mediaIdade   = idades.length ? (idades.reduce((a,b)=>a+b,0)/idades.length).toFixed(1) : '—';

  const hTitle = { font: { bold: true, sz: 14, color: { rgb: '0A0A0A' } }, alignment: { horizontal: 'center' } };
  const hSec   = { font: { bold: true, sz: 11, color: { rgb: 'FFFFFF' } }, fill: { fgColor: { rgb: '333333' } }, alignment: { horizontal: 'left' } };
  const hLabel = { font: { bold: true, sz: 10 }, fill: { fgColor: { rgb: 'F0F0F0' } }, alignment: { horizontal: 'left' } };
  const hVal   = { font: { sz: 10 }, alignment: { horizontal: 'left' } };

  const linhas = [
    [ celula('GESTÃO ESPORTIVA JUVENIL – NINGUÉM SABE', hTitle), celula(''), celula('') ],
    [ celula('Parque Marabá – Relatório Geral', { font:{ sz:10, color:{ rgb:'666666' } }, alignment:{ horizontal:'center' } }), celula(''), celula('') ],
    [ celula(''), celula(''), celula('') ],
    [ celula('ATLETAS', hSec), celula(''), celula('') ],
    [ celula('Total de atletas',         hLabel), celula(jovens.length,       hVal), celula('') ],
    [ celula('Goleiros',                 hLabel), celula(goleiros,             hVal), celula('') ],
    [ celula('Jogadores de campo',       hLabel), celula(jovens.length - goleiros, hVal), celula('') ],
    [ celula('Média de idade',           hLabel), celula(mediaIdade + ' anos', hVal), celula('') ],
    [ celula(''), celula(''), celula('') ],
    [ celula('PARTIDAS', hSec), celula(''), celula('') ],
    [ celula('Total de partidas',        hLabel), celula(partidas.length,      hVal), celula('') ],
    [ celula('Agendadas',                hLabel), celula(partidas.filter(p=>p.status==='Agendado').length,  hVal), celula('') ],
    [ celula('Realizadas',               hLabel), celula(partidas.filter(p=>p.status==='Realizado').length, hVal), celula('') ],
    [ celula('Canceladas',               hLabel), celula(partidas.filter(p=>p.status==='Cancelado').length, hVal), celula('') ],
    [ celula(''), celula(''), celula('') ],
    [ celula('PARTICIPAÇÃO', hSec), celula(''), celula('') ],
    [ celula('Total de registros',       hLabel), celula(participacao.length,  hVal), celula('') ],
    [ celula('Confirmados',              hLabel), celula(confirmados,           hVal), celula('') ],
    [ celula('Compareceram',             hLabel), celula(compareceram,          hVal), celula('') ],
    [ celula('Faltaram',                 hLabel), celula(participacao.filter(p=>p.compareceu==='Não').length, hVal), celula('') ],
  ];

  const ws = XLSX.utils.aoa_to_sheet(linhas.map(l => l.map(c => c.v)));
  linhas.forEach((linha, r) => {
    linha.forEach((cel, c) => {
      const addr = XLSX.utils.encode_cell({ r, c });
      if (!ws[addr]) ws[addr] = { t: 's', v: '' };
      ws[addr].s = cel.s;
      ws[addr].v = cel.v;
      ws[addr].t = typeof cel.v === 'number' ? 'n' : 's';
    });
  });

  // Merge do título nas 3 colunas
  ws['!merges'] = [
    { s:{r:0,c:0}, e:{r:0,c:2} },
    { s:{r:1,c:0}, e:{r:1,c:2} },
    { s:{r:3,c:0}, e:{r:3,c:2} },
    { s:{r:9,c:0}, e:{r:9,c:2} },
    { s:{r:15,c:0}, e:{r:15,c:2} },
  ];

  ws['!cols'] = [{ wch: 28 }, { wch: 18 }, { wch: 10 }];
  ws['!rows'] = [{ hpt: 24 }, { hpt: 14 }];
  return ws;
}

// ---- ABA 2: CADASTRO ----
function criarAbaCadastro() {
  const cabecalhos = ['#', 'Nome', 'Data de Nascimento', 'Idade', 'Posição'];
  const hStyle = estiloHeader();

  const dados = [cabecalhos.map(h => celula(h, hStyle))];

  jovens.forEach((j, i) => {
    const par = i % 2 === 1;
    const st  = estiloLinha(par);
    dados.push([
      celula(i + 1,                   { ...st, alignment: { horizontal: 'center' } }),
      celula(j.nome,                  st),
      celula(fmtData(j.nascimento),   { ...st, alignment: { horizontal: 'center' } }),
      celula(calcIdade(j.nascimento) + ' anos', { ...st, alignment: { horizontal: 'center' } }),
      celula(j.posicao,               { ...st, alignment: { horizontal: 'center' } }),
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(dados.map(l => l.map(c => c.v)));
  dados.forEach((linha, r) => {
    linha.forEach((cel, c) => {
      const addr = XLSX.utils.encode_cell({ r, c });
      if (!ws[addr]) ws[addr] = { t: 's', v: '' };
      ws[addr].s = cel.s;
      ws[addr].v = cel.v;
      ws[addr].t = typeof cel.v === 'number' ? 'n' : 's';
    });
  });

  ws['!cols'] = [{ wch: 5 }, { wch: 30 }, { wch: 20 }, { wch: 12 }, { wch: 16 }];
  ws['!rows'] = [{ hpt: 20 }];
  return ws;
}

// ---- ABA 3: CALENDÁRIO ----
function criarAbaCalendario() {
  const cabecalhos = ['#', 'Data', 'Horário', 'Adversário', 'Local', 'Status'];
  const hStyle = estiloHeader();

  const dados = [cabecalhos.map(h => celula(h, hStyle))];

  partidas.forEach((p, i) => {
    const par = i % 2 === 1;
    const st  = estiloLinha(par);
    dados.push([
      celula(i + 1,           { ...st, alignment: { horizontal: 'center' } }),
      celula(fmtData(p.data), { ...st, alignment: { horizontal: 'center' } }),
      celula(p.hora || '—',   { ...st, alignment: { horizontal: 'center' } }),
      celula(p.adversario,    st),
      celula(p.local,         st),
      celula(p.status,        { ...st, alignment: { horizontal: 'center' } }),
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(dados.map(l => l.map(c => c.v)));
  dados.forEach((linha, r) => {
    linha.forEach((cel, c) => {
      const addr = XLSX.utils.encode_cell({ r, c });
      if (!ws[addr]) ws[addr] = { t: 's', v: '' };
      ws[addr].s = cel.s;
      ws[addr].v = cel.v;
      ws[addr].t = typeof cel.v === 'number' ? 'n' : 's';
    });
  });

  ws['!cols'] = [{ wch: 5 }, { wch: 14 }, { wch: 10 }, { wch: 28 }, { wch: 30 }, { wch: 14 }];
  ws['!rows'] = [{ hpt: 20 }];
  return ws;
}

// ---- ABAS DE PARTICIPAÇÃO: uma aba por jogo ----
function criarAbasParticipacao(wb) {
  if (partidas.length === 0) {
    // Sem partidas: cria aba vazia com aviso
    const ws = XLSX.utils.aoa_to_sheet([['Nenhuma partida cadastrada ainda.']]);
    XLSX.utils.book_append_sheet(wb, ws, '✅ Participação');
    return;
  }

  partidas.forEach((partida, idx) => {
    const registros = participacao.filter(p => p.partidaId === partida.id);
    const nomeAba   = `Jogo ${idx + 1} - ${partida.adversario}`.substring(0, 31); // Excel limita 31 chars

    const hStyle = estiloHeader();
    const hInfo  = {
      font:      { bold: true, color: { rgb: 'FFFFFF' }, sz: 11 },
      fill:      { fgColor: { rgb: '333333' } },
      alignment: { horizontal: 'left', vertical: 'center' },
      border: { top:{style:'thin',color:{rgb:'999999'}}, bottom:{style:'thin',color:{rgb:'999999'}}, left:{style:'thin',color:{rgb:'999999'}}, right:{style:'thin',color:{rgb:'999999'}} }
    };
    const hInfoVal = {
      font:      { bold: true, sz: 11 },
      fill:      { fgColor: { rgb: 'F7F7F7' } },
      alignment: { horizontal: 'left', vertical: 'center' },
      border: { top:{style:'thin',color:{rgb:'999999'}}, bottom:{style:'thin',color:{rgb:'999999'}}, left:{style:'thin',color:{rgb:'999999'}}, right:{style:'thin',color:{rgb:'999999'}} }
    };

    // Linhas de cabeçalho do jogo
    const dados = [
      [ celula('PARTIDA',        hInfo),   celula(`${fmtData(partida.data)} ${partida.hora ? '– ' + partida.hora : ''}`, hInfoVal), celula(''), celula(''), celula(''), celula(''), celula('') ],
      [ celula('ADVERSÁRIO',     hInfo),   celula(partida.adversario, hInfoVal), celula(''), celula(''), celula(''), celula(''), celula('') ],
      [ celula('LOCAL',          hInfo),   celula(partida.local,      hInfoVal), celula(''), celula(''), celula(''), celula(''), celula('') ],
      [ celula('STATUS',         hInfo),   celula(partida.status,     hInfoVal), celula(''), celula(''), celula(''), celula(''), celula('') ],
      [ celula(''), celula(''), celula(''), celula(''), celula(''), celula(''), celula('') ],
      // Cabeçalho da tabela
      ['#', 'Nome', 'Idade', 'Posição', 'Confirmado', 'Compareceu', 'Observação'].map(h => celula(h, hStyle)),
    ];

    if (registros.length === 0) {
      const stVazio = { font: { color: { rgb: '999999' }, italic: true }, alignment: { horizontal: 'center' } };
      dados.push([ celula(''), celula('Nenhum atleta registrado para este jogo.', stVazio), celula(''), celula(''), celula(''), celula(''), celula('') ]);
    } else {
      // Ordena por nome
      const ordenados = [...registros].sort((a, b) => a.nomeAtleta.localeCompare(b.nomeAtleta));
      ordenados.forEach((r, i) => {
        const par      = i % 2 === 1;
        const st       = estiloLinha(par);
        const stCentro = { ...st, alignment: { horizontal: 'center', vertical: 'center' } };
        const jovem    = jovens.find(j => j.id === r.jovenId);
        const idade    = jovem ? calcIdade(jovem.nascimento) + ' anos' : '—';

        // Cor da célula Confirmado / Compareceu
        const corSim = { ...stCentro, font: { bold: true, color: { rgb: '2e7d32' } } };
        const corNao = { ...stCentro, font: { bold: true, color: { rgb: 'c62828' } } };

        dados.push([
          celula(i + 1,              stCentro),
          celula(r.nomeAtleta,       st),
          celula(idade,              stCentro),
          celula(r.posicao || '—',   stCentro),
          celula(r.confirmado,       r.confirmado === 'Sim' ? corSim : corNao),
          celula(r.compareceu,       r.compareceu === 'Sim' ? corSim : corNao),
          celula(r.observacao || '—', st),
        ]);
      });
    }

    // Monta a worksheet
    const ws = XLSX.utils.aoa_to_sheet(dados.map(l => l.map(c => typeof c === 'object' && 'v' in c ? c.v : c)));
    dados.forEach((linha, r) => {
      linha.forEach((cel, c) => {
        if (typeof cel !== 'object' || !('v' in cel)) return;
        const addr = XLSX.utils.encode_cell({ r, c });
        if (!ws[addr]) ws[addr] = { t: 's', v: '' };
        ws[addr].s = cel.s;
        ws[addr].v = cel.v;
        ws[addr].t = typeof cel.v === 'number' ? 'n' : 's';
      });
    });

    // Merge das células de info do jogo (col 1 até 6)
    ws['!merges'] = [
      { s:{r:0,c:1}, e:{r:0,c:6} },
      { s:{r:1,c:1}, e:{r:1,c:6} },
      { s:{r:2,c:1}, e:{r:2,c:6} },
      { s:{r:3,c:1}, e:{r:3,c:6} },
    ];

    ws['!cols'] = [
      { wch: 5  }, // #
      { wch: 28 }, // Nome
      { wch: 12 }, // Idade
      { wch: 14 }, // Posição
      { wch: 14 }, // Confirmado
      { wch: 14 }, // Compareceu
      { wch: 28 }, // Observação
    ];
    ws['!rows'] = Array(dados.length).fill({ hpt: 18 });

    XLSX.utils.book_append_sheet(wb, ws, nomeAba);
  });
}

// Mantido para compatibilidade interna — não usado diretamente
function criarAbaParticipacao() {
  const hStyle   = estiloHeader();
  const hTotal   = {
    font:      { bold: true, color: { rgb: 'FFFFFF' }, sz: 11 },
    fill:      { fgColor: { rgb: '2e7d32' } },
    alignment: { horizontal: 'center', vertical: 'center' },
    border: {
      top:    { style: 'thin', color: { rgb: 'CCCCCC' } },
      bottom: { style: 'thin', color: { rgb: 'CCCCCC' } },
      left:   { style: 'thin', color: { rgb: 'CCCCCC' } },
      right:  { style: 'thin', color: { rgb: 'CCCCCC' } },
    }
  };

  const cabecalhos = ['#', 'Atleta', 'Idade', 'Posição', 'Convocações', 'Confirmou', 'Compareceu', '% Presença', 'Observações'];
  const dados = [cabecalhos.map((h, ci) => celula(h, ci >= 4 ? hTotal : hStyle))];

  // Agrupa registros por atleta
  const porAtleta = {};
  participacao.forEach(p => {
    if (!porAtleta[p.jovenId]) {
      porAtleta[p.jovenId] = {
        nomeAtleta: p.nomeAtleta,
        posicao:    p.posicao,
        jovenId:    p.jovenId,
        registros:  [],
      };
    }
    porAtleta[p.jovenId].registros.push(p);
  });

  // Ordena por nome
  const lista = Object.values(porAtleta).sort((a, b) => a.nomeAtleta.localeCompare(b.nomeAtleta));

  lista.forEach((atleta, i) => {
    const par        = i % 2 === 1;
    const st         = estiloLinha(par);
    const stCentro   = { ...st, alignment: { horizontal: 'center', vertical: 'center' } };

    const jovem      = jovens.find(j => j.id === atleta.jovenId);
    const idade      = jovem ? calcIdade(jovem.nascimento) + ' anos' : '—';
    const total      = atleta.registros.length;
    const confirmou  = atleta.registros.filter(r => r.confirmado === 'Sim').length;
    const compareceu = atleta.registros.filter(r => r.compareceu === 'Sim').length;
    const pct        = total > 0 ? Math.round((compareceu / total) * 100) + '%' : '—';

    // Junta observações únicas (ignora "—")
    const obs = [...new Set(
      atleta.registros.map(r => r.observacao).filter(o => o && o !== '—')
    )].join('; ') || '—';

    // Cor da % de presença: verde ≥ 75%, laranja ≥ 50%, vermelho < 50%
    const pctNum = total > 0 ? (compareceu / total) * 100 : null;
    const corPct = pctNum === null ? '666666'
                 : pctNum >= 75   ? '2e7d32'
                 : pctNum >= 50   ? 'e65100'
                 : 'c62828';
    const stPct = {
      ...stCentro,
      font: { bold: true, color: { rgb: corPct }, sz: 10 },
    };

    dados.push([
      celula(i + 1,      stCentro),
      celula(atleta.nomeAtleta, st),
      celula(idade,      stCentro),
      celula(atleta.posicao || '—', stCentro),
      celula(total,      stCentro),
      celula(confirmou,  stCentro),
      celula(compareceu, stCentro),
      celula(pct,        stPct),
      celula(obs,        st),
    ]);
  });

  const ws = XLSX.utils.aoa_to_sheet(dados.map(l => l.map(c => c.v)));
  dados.forEach((linha, r) => {
    linha.forEach((cel, c) => {
      const addr = XLSX.utils.encode_cell({ r, c });
      if (!ws[addr]) ws[addr] = { t: 's', v: '' };
      ws[addr].s = cel.s;
      ws[addr].v = cel.v;
      ws[addr].t = typeof cel.v === 'number' ? 'n' : 's';
    });
  });

  ws['!cols'] = [
    { wch: 5  }, // #
    { wch: 28 }, // Atleta
    { wch: 12 }, // Idade
    { wch: 14 }, // Posição
    { wch: 14 }, // Convocações
    { wch: 12 }, // Confirmou
    { wch: 13 }, // Compareceu
    { wch: 12 }, // % Presença
    { wch: 30 }, // Observações
  ];
  ws['!rows'] = [{ hpt: 20 }];
  return ws;
}

// ---- FUNÇÃO PRINCIPAL DE EXPORTAÇÃO ----
function exportarCSV() {
  if (typeof XLSX === 'undefined') {
    alert('Biblioteca de exportação não carregada. Verifique sua conexão com a internet.');
    return;
  }

  const wb = XLSX.utils.book_new();

  XLSX.utils.book_append_sheet(wb, criarAbaResumo(),     '📊 Resumo');
  XLSX.utils.book_append_sheet(wb, criarAbaCadastro(),   '👤 Atletas');
  XLSX.utils.book_append_sheet(wb, criarAbaCalendario(), '📅 Calendário');
  // Uma aba por jogo com os atletas registrados
  criarAbasParticipacao(wb);

  const hoje = new Date().toLocaleDateString('pt-BR').replace(/\//g, '-');
  XLSX.writeFile(wb, `NinguemSabe_${hoje}.xlsx`, { bookType: 'xlsx', cellStyles: true });
}

// =============================================
//  LIMPAR DADOS
// =============================================
function confirmarLimpar() {
  document.getElementById('modal-overlay').style.display = 'flex';
}

function fecharModal() {
  document.getElementById('modal-overlay').style.display = 'none';
}

function limparTudo() {
  jovens = []; partidas = []; participacao = [];
  localStorage.clear();
  renderCadastro();
  renderCalendario();
  renderParticipacao();
  atualizarSelects();
  atualizarPreviewExportar();
  document.getElementById('form-cadastro').reset();
  document.getElementById('form-partida').reset();
  document.getElementById('form-participacao').reset();
  fecharModal();
}

document.getElementById('modal-overlay').addEventListener('click', function(e) {
  if (e.target === this) fecharModal();
});
