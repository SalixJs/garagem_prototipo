'use strict';
const icons = {
  arrow:'<path d="M5 12h14m-5-5 5 5-5 5"/>', bookmark:'<path d="M6 4h12v17l-6-4-6 4Z"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  shield:'<path d="m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6Z"/><path d="m8 12 3 3 5-6"/>',
  book:'<path d="M12 6c-3-3-8-2-9-1v15c2-2 6-2 9 0 3-2 7-2 9 0V5c-2-1-6-2-9 1v14"/>',
  wrench:'<path d="M14 4a6 6 0 0 0-7 8L3 17a3 3 0 0 0 4 4l5-5a6 6 0 0 0 8-7l-4 3-4-4Z"/>',
  check:'<path d="m5 12 4 4L19 6"/>'
};
const icon = name => `<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${icons[name] || icons.book}</svg>`;
const art = {
  suspension:'<path d="m37 13 26 10-26 11 26 11-26 11 26 11-26 11 26 10M50 6v12m0 65v12M38 6h24M38 95h24"/><path d="M26 22v57m48-57v57" stroke-dasharray="3 5"/>',
  wheels:'<circle cx="50" cy="50" r="38" stroke-width="7"/><circle cx="50" cy="50" r="27"/><circle cx="50" cy="50" r="8"/><path d="m50 23 4 19m21-1-18 7m9 25L54 57M34 73l12-16M25 41l18 7" stroke-width="6"/>',
  paint:'<path d="m32 18 15-6 6 16-15 6ZM34 38l26-10 20 49-26 11Z"/><path d="m44 62 26-10M17 29l10-4M15 42l12-4M23 15l4 3"/><circle cx="61" cy="67" r="6"/>',
  engine:'<path d="M20 39h13l8-12h29l9 12h8v36H23V52H13V39ZM43 18h23M54 18v9M7 43v21M87 45h7v24h-7"/><path d="m56 39-10 15h12l-7 15"/>',
  light:'<path d="M58 23c-48 0-48 54 0 54V23ZM68 30l24-8M68 44l24-3M68 58l24 3M68 72l24 8"/><path d="M42 28v44M30 34v32"/>',
  body:'<path d="m12 61 7-18 19-5 12-15h22l14 24 5 2v22H12ZM38 38h43M52 23v15"/><circle cx="30" cy="69" r="9"/><circle cx="74" cy="69" r="9"/><path d="M14 53h11m56 0h8"/>'
};
let guides = [];
let workshops = [];
const main = document.querySelector('main');
const dialog = document.querySelector('#detail');
const legalLabels = {
  'a-consultar': 'A consultar',
  permitida: 'Permitida',
  'exige-regularizacao': 'Exige regularização',
  'restricao-relevante': 'Restrição relevante'
};
// Persistência explícita de dados locais. Os valores digitados no cadastro nunca usam este caminho.
function readStore(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
const loadedSaved = readStore('garagem.saved', []);
let saved = Array.isArray(loadedSaved) ? [...new Set(loadedSaved.filter(id => guides.some(g => g.id === id)))] : [];
let checks = readStore('garagem.checks', {});
if (!checks || typeof checks !== 'object' || Array.isArray(checks)) checks = {};
let category = 'Todos', query = '', legal = '', city = '', service = '', toastTimer;
const escapeHTML = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const normalize = value => String(value).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
function toast(message) {
  const el = document.querySelector('#toast');
  el.textContent = message;
  el.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('visible'), 3200);
}
function persist(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); return true; }
  catch { toast('O navegador não permitiu salvar. As alterações valem nesta visita.'); return false; }
}
function updateSaved() {
  document.querySelector('#saved-count').textContent = saved.length;
  document.querySelectorAll('[data-save]').forEach(button => {
    const on = saved.includes(button.dataset.save);
    const guide = guides.find(g => g.id === button.dataset.save);
    button.setAttribute('aria-pressed', String(on));
    button.setAttribute('aria-label', `${on ? 'Remover dos' : 'Adicionar aos'} meus guias: ${guide.titulo}`);
    if (button.classList.contains('dialog-save')) button.innerHTML = icon('bookmark') + (on ? 'Guia salvo' : 'Salvar guia');
  });
}
function saveGuide(id) {
  if (!guides.some(g => g.id === id)) return;
  saved = saved.includes(id) ? saved.filter(value => value !== id) : [...saved, id];
  saveState('saved', saved).catch(error=>toast('Favoritos não salvos: '+error.message));
  updateSaved();
  if (location.hash === '#salvos') renderSaved();
  if (location.hash === '#perfil') renderProfile();
}
function legalBadge(guide) {
  return `<span class="legal-badge ${guide.situacaoLegal}">${legalLabels[guide.situacaoLegal]} <small>· a validar</small></span>`;
}
function listHTML(items) { return `<ul>${items.map(item => `<li>${escapeHTML(item)}</li>`).join('')}</ul>`; }
function options(values, allLabel) {
  return `<option value="">${allLabel}</option>` + [...new Set(values)].sort((a,b) => a.localeCompare(b,'pt-BR')).map(value => `<option value="${escapeHTML(value)}">${escapeHTML(value)}</option>`).join('');
}
function guideCard(guide) {
  return `<article class="guide-card">
    <div class="card-art ${guide.color}"><svg viewBox="0 0 100 100" aria-hidden="true">${art[guide.art]}</svg></div>
    <button class="save" data-save="${guide.id}" aria-pressed="${saved.includes(guide.id)}" aria-label="Salvar ${escapeHTML(guide.titulo)}">${icon('bookmark')}</button>
    <div class="card-content"><div class="card-meta">${escapeHTML(guide.categoria)}</div>
      <h3><a href="#guia/${guide.id}">${escapeHTML(guide.titulo)}</a></h3>${legalBadge(guide)}
      <p>${escapeHTML(guide.descricao)}</p>
      <p class="cost"><strong>${escapeHTML(guide.custoEstimado)}</strong><small>${escapeHTML(guide.custoObservacao)}</small></p>
      <div class="card-bottom"><small>Conteúdo a validar</small><a class="plain-button" href="#guia/${guide.id}">Explorar ${icon('arrow')}</a></div>
    </div></article>`;
}
function renderGuides() {
  category = 'Todos'; query = ''; legal = '';
  main.innerHTML = `<div class="container">${pageHeader('Guias de modificação', 'Roteiros editoriais para consultar o órgão de trânsito. Classificações e faixas ainda precisam de validação.')}
    <div class="page-content"><div class="toolbar">
      <label class="search">${icon('search')}<input id="guide-search" type="search" aria-label="Buscar guias" placeholder="Busque uma modificação"></label>
      <label class="field">Situação legal<select id="legal-filter">${options(Object.keys(legalLabels),'Todas as situações').replace(/>(permitida|exige-regularizacao|restricao-relevante)</g, (_,key)=>`>${legalLabels[key]}<`)}</select></label>
    </div><div class="chips" role="group" aria-label="Categorias">${['Todos', ...new Set(guides.map(g => g.categoria))].map(value => `<button class="chip" data-category="${escapeHTML(value)}" aria-pressed="${value === 'Todos'}">${escapeHTML(value)}</button>`).join('')}</div>
    <div class="result-count" id="guide-count" aria-live="polite"></div><div id="guide-results" class="guide-grid"></div></div></div>`;
  filterGuides();
}
function filterGuides() {
  const result = guides.filter(g => (category === 'Todos' || g.categoria === category) && (!legal || g.situacaoLegal === legal) && normalize(`${g.titulo} ${g.descricao} ${g.categoria} ${legalLabels[g.situacaoLegal]}`).includes(normalize(query)));
  document.querySelector('#guide-count').textContent = `${result.length} ${result.length === 1 ? 'guia encontrado' : 'guias encontrados'}`;
  document.querySelector('#guide-results').innerHTML = result.length ? result.map(guideCard).join('') : `<div class="empty full-width"><h3>Nenhum guia com essa busca</h3><p>Tente outra palavra ou remova os filtros.</p><button class="button light" data-reset-guides>Limpar filtros</button></div>`;
  updateSaved();
}
function renderSaved() {
  main.innerHTML = `<div class="container">${pageHeader('Meus guias salvos', account ? 'Favoritos e checklists salvos na sua conta.' : 'Favoritos locais. Entre na sua conta para salvar entre dispositivos.')}<div class="page-content">${saved.length ? `<div class="guide-grid">${guides.filter(g => saved.includes(g.id)).map(guideCard).join('')}</div>` : '<div class="empty"><h3>Seu primeiro projeto começa com uma ideia.</h3><p>Salve um guia para encontrá-lo aqui depois.</p><a class="button" href="#guias">Explorar guias</a></div>'}</div></div>`;
  updateSaved();
}
// Chaves v2 não reaproveitam marcações do checklist genérico antigo.
// Cada chave inclui o texto: se um requisito mudar, ele precisará ser revisado de novo.
function guideChecklist(guide) {
  return guide.legalizacao.etapas.flatMap(step => [
    {key:`v2:${guide.id}:etapa:${step.numero}:${step.titulo}`, text:`Revisar a etapa ${step.numero}: ${step.titulo}`},
    ...step.documentosNecessarios.map(doc => ({key:`v2:${guide.id}:doc:${step.numero}:${doc}`,text:`Separar ou confirmar: ${doc}`}))
  ]);
}
function renderGuide(id) {
  const guide = guides.find(g => g.id === id);
  if (!guide) return renderNotFound('Guia');
  main.innerHTML = `<article class="container detail-page">
    ${pageHeader(escapeHTML(guide.titulo), escapeHTML(guide.descricao))}
    <div class="page-content"><a class="text-link" href="#guias">Voltar aos guias</a>
      <div class="detail-meta">${legalBadge(guide)}<span>${escapeHTML(guide.categoria)}</span></div>
      <div class="notice"><strong>Conteúdo a validar</strong><p>Este roteiro editorial não determina se uma modificação é permitida e não substitui o órgão de trânsito. Consulte a viabilidade antes de comprar ou instalar.</p><p>${escapeHTML(guide.enquadramento)}</p></div>
      <div class="detail-grid"><div class="reading">
        <section><h2>O que é</h2><p>${escapeHTML(guide.oQueE)}</p></section>
        <section><h2>Benefícios</h2>${listHTML(guide.beneficios)}</section>
        <section><h2>Pontos de atenção</h2>${listHTML(guide.pontosAtencao)}</section>
        <section data-guide-questions><h2>Perguntas para a oficina</h2>${listHTML(guide.perguntasParaOficina)}</section>
        <section data-guide-mistakes><h2>Erros comuns</h2>${listHTML(guide.errosComuns)}</section>
      </div><aside class="about-panel"><h2>Planeje o projeto</h2><p class="cost"><strong>${escapeHTML(guide.custoEstimado)}</strong><small>${escapeHTML(guide.custoObservacao)}</small></p>
        <div class="actions"><button class="button" data-legalize>Ver como legalizar</button><button class="button light dialog-save" data-save="${guide.id}">Salvar guia</button></div>
      </aside></div>
      <section class="reading legal-section" id="legalizacao" tabindex="-1"><h2>Etapas do processo</h2>
        <p>Roteiro de consulta, não instrução oficial. Etapas e documentos: a validar. Confirme autorização prévia, ordem e exigências para o seu caso. Valores não são taxas oficiais.</p>
        <div class="notice"><strong>Valores fictícios de exemplo</strong><p>As faixas abaixo não são taxas oficiais, cotações ou cobranças obrigatórias. Servem apenas para demonstrar a interface; uma etapa pode não ter cobrança própria. Não some os valores para estimar o custo real: serviços podem estar incluídos em outros.</p></div>
        <ol class="legal-steps">${guide.legalizacao.etapas.map(step => `<li><h3>${step.numero}. ${escapeHTML(step.titulo)}</h3><p>${escapeHTML(step.descricao)}</p><h4>Documentos para separar ou confirmar</h4>${listHTML(step.documentosNecessarios)}<p><strong>${step.valorExemplo ? 'Faixa fictícia:' : 'Valor estimado:'}</strong> ${escapeHTML(step.valor)}</p>${step.valorExemplo ? '<p class="help" data-example-price>Exemplo a validar — não é taxa oficial nem cobrança obrigatória.</p>' : ''}</li>`).join('')}</ol>
        <p>Verificação do roteiro: ${escapeHTML(guide.legalizacao.dataAtualizacao)}</p>
      </section>
      <section class="source-card reading"><h2>Fonte oficial</h2><p><strong>${escapeHTML(guide.fonte.orgao)}</strong> · ${escapeHTML(guide.fonte.nome)}</p>
        ${guide.fonte.referencia?`<a class="text-link" href="${escapeHTML(guide.fonte.referencia)}" target="_blank" rel="noopener noreferrer">Consultar referência oficial ↗</a>`:''}
        <p>Data de verificação: ${escapeHTML(guide.fonte.dataConsulta)}. A existência desta referência não valida o roteiro. Confira alterações posteriores e regras específicas.</p>
      </section>
      <section class="reading"><h2>Seu checklist de preparação</h2><p>Marcar um item registra sua preparação, não comprova regularização.</p><p class="progress" id="progress" aria-live="polite"></p>
        <div class="checklist">${guideChecklist(guide).map(item => `<label><input type="checkbox" data-check="${escapeHTML(item.key)}" ${checks[item.key] === true ? 'checked' : ''}><span>${escapeHTML(item.text)}</span></label>`).join('')}</div>
      </section><div class="actions section"><a class="button dark" href="#oficinas">Explorar oficinas</a><a class="text-link" href="#guias">Voltar aos guias</a></div>
    </div></article>`;
  document.title = `${guide.titulo} | Garagem`;
  updateSaved(); updateProgress();
}
function updateProgress() {
  const inputs = [...main.querySelectorAll('[data-check]')];
  const progress = document.querySelector('#progress');
  if (progress) progress.textContent = `${inputs.filter(input => input.checked).length} de ${inputs.length} itens marcados · ${account?'Na sua conta':'Neste navegador'}`;
}
function renderNotFound(type) {
  main.innerHTML = `<div class="container section empty"><h1>${type} não encontrado</h1><p>O endereço não corresponde ao catálogo atual.</p><a class="button" href="#inicio">Ir ao início</a></div>`;
}
const mapArt=`<div class="map-art" role="img" aria-label="Ilustração de mapa"><svg viewBox="0 0 500 320" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="500" height="320" fill="#dce5eb"/><path d="M0 80 500 250M50 0 200 320M280 0 390 320M0 270 500 70" stroke="#f9fbfd" stroke-width="23"/><path d="M0 80 500 250M50 0 200 320M280 0 390 320M0 270 500 70" stroke="#c5d2dd" stroke-width="2"/><path d="M420 0C300 100 520 200 440 320" fill="none" stroke="#b5ccdf" stroke-width="30"/><path d="m35 130 65 22 21 63-64-22Z" fill="#bdd2c9"/><path d="m205 35 48 14 19 53-46-17Z" fill="#bdd2c9"/><g fill="#f0804b" stroke="white" stroke-width="4"><circle cx="130" cy="70" r="10"/><circle cx="370" cy="230" r="10"/><circle cx="230" cy="260" r="8"/></g></svg><div class="map-badge">${icon('pin')}<div><strong>O próximo passo é por perto.</strong><small>Explore serviços e especialidades</small></div></div></div>`;
const portraitFilm = matchMedia('(orientation: portrait)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function setupFilm() {
  const video = document.querySelector('#opening-film');
  if (!video) return;
  const showPoster = () => video.classList.remove('is-playing');
  showPoster();
  if (reducedMotion.matches || navigator.connection?.saveData) {
    video.pause();
    return;
  }
  const file = 'videos/abertura-' + (portraitFilm.matches ? 'mobile' : 'desktop') + '.mp4';
  video.onerror = showPoster;
  video.onplaying = () => video.classList.add('is-playing');
  if (video.getAttribute('src') !== file) video.src = file;
  video.muted = true;
  video.play().catch(error => { if (error.name !== 'AbortError') showPoster(); });
}
portraitFilm.addEventListener('change', setupFilm);
reducedMotion.addEventListener('change', setupFilm);

function featuredPhotos() {
  return window.GaragemDados.fotosDaCapa.map(photo => {
    const guide = guides.find(item => item.id === photo.guia);
    if (!photo.arquivo || !guide) return '';
    return `<a class="project-photo" href="#guia/${guide.id}">
      <img loading="lazy" decoding="async" src="img/${escapeHTML(photo.arquivo)}" alt="${escapeHTML(photo.descricao)}">
      <span class="photo-title">${escapeHTML(guide.titulo)} ${icon('arrow')}</span>
    </a>`;
  }).join('');
}
function renderHome() {
  main.innerHTML = `<section class="hero" aria-labelledby="home-title">
    <picture aria-hidden="true"><source media="(orientation: portrait)" srcset="img/abertura-mobile.jpg">
      <img class="hero-image" src="img/abertura-desktop.jpg" alt="" fetchpriority="high"></picture>
    <video id="opening-film" muted playsinline loop preload="none" disablepictureinpicture aria-hidden="true"></video>
    <div class="container"><div class="hero-copy">
      <h1 id="home-title">Seu carro. Seu projeto.</h1>
      <p>Guias de modificação e oficinas por especialidade.</p>
      <div class="actions"><a class="button" href="#guias">Explorar guias ${icon('arrow')}</a><a class="button secondary" href="#oficinas">Encontrar oficinas</a></div>
    </div></div>
  </section><section class="benefits" aria-label="Sobre o Garagem"><div class="container"><div class="benefit">${icon('book')}<div><strong>Comece com informação</strong><small>Roteiros para planejar sua modificação</small></div></div><div class="benefit">${icon('pin')}<div><strong>Encontre sua especialidade</strong><small>Busca por região e tipo de serviço</small></div></div><div class="benefit">${icon('shield')}<div><strong>Consulte a fonte</strong><small>Referências oficiais para ir além</small></div></div></div></section><section class="container section"><div class="section-heading"><div><h2>Qual é o seu próximo projeto?</h2><p>Escolha uma modificação e descubra por onde começar.</p></div><a class="text-link" href="#guias">Ver todos os guias ${icon('arrow')}</a></div><div class="project-photos">${featuredPhotos()}</div></section><section class="container section" style="padding-top:0"><div class="workshop-banner"><div class="banner-copy"><h2>Um bom projeto precisa da oficina certa.</h2><p>Encontre especialidades e compare serviços. Confira os perfis cadastrados e as avaliações de outros entusiastas.</p><a href="#oficinas" class="button">Explorar oficinas ${icon('arrow')}</a></div>${mapArt}</div><div class="how"><h2>Da ideia ao próximo passo.</h2><div class="how-grid"><div class="step"><span class="step-number">01</span><div><h3>Escolha a modificação</h3><p>Encontre o tema do seu projeto e organize suas dúvidas.</p></div></div><div class="step"><span class="step-number">02</span><div><h3>Confira as exigências</h3><p>Use as fontes oficiais e confirme o procedimento no seu estado.</p></div></div><div class="step"><span class="step-number">03</span><div><h3>Converse com uma oficina</h3><p>Procure a especialidade certa antes de decidir o próximo passo.</p></div></div></div></div></section>`;
  setupFilm();
}
function pageHeader(title,desc){return `<div class="page-heading"><a class="breadcrumb" href="#inicio">Início <span aria-hidden="true">/</span></a><h1>${title}</h1><p>${desc}</p></div>`;}

const specialties = ['Turbo','Motor','Suspensão','Freios','Áudio','Estética','Escapamento','Performance','Remap','Legalização'];
let workshopQuery = '';
const defaultFilters = () => ({order:'name', specialties:[], rating:0, distance:''});
let workshopFilters = defaultFilters();
function renderWorkshops() {
  main.innerHTML = `<div class="container">${pageHeader('Oficinas','Busque por cidade, serviço ou especialidade.')}<div class="page-content">
    <div class="toolbar"><label class="search">${icon('search')}<input id="workshop-search" type="search" aria-label="Buscar oficinas" placeholder="Nome, cidade ou serviço" value="${escapeHTML(workshopQuery)}"></label>
    <select id="city" aria-label="Filtrar por cidade">${options(workshops.map(w=>w.cidade),'Todas as cidades')}</select><select id="service" aria-label="Filtrar por serviço">${options(workshops.flatMap(w=>w.servicos),'Todos os serviços')}</select><button class="button light" id="filters-toggle" aria-expanded="false" aria-controls="workshop-filters">Filtros</button></div>
    <form id="workshop-filters" class="filters-panel" hidden><h2>Refine sua busca</h2><div class="form-grid"><label class="field">Ordenar por<select name="order"><option value="name">Nome (A–Z)</option><option value="rating">Melhor avaliadas</option><option value="reviews">Mais avaliadas</option></select></label><label class="field">Avaliação mínima<select name="rating"><option value="0">Todas</option>${[1,2,3,4,5].map(n=>`<option value="${n}">${n} ou mais</option>`).join('')}</select></label></div><input type="hidden" name="distance" value=""><fieldset><legend>Especialidades</legend>${serviceChoices('specialty',[])}</fieldset><div class="actions"><button class="button" type="submit">Ver resultados</button><button class="button light" type="button" data-reset-workshops>Limpar filtros</button></div></form><p class="result-count" id="filter-summary"></p><div class="result-count" id="workshop-count" aria-live="polite"></div><div id="workshop-results" tabindex="-1"></div></div></div>`;
  document.querySelector('#city').value=city; document.querySelector('#service').value=service;
  syncWorkshopFilters(); filterWorkshops();
}
function syncWorkshopFilters() {
  const form = document.querySelector('#workshop-filters');
  if (!form) return;
  form.elements.order.value = workshopFilters.order;
  form.elements.rating.value = workshopFilters.rating;
  form.elements.distance.value = workshopFilters.distance;
  form.querySelectorAll('[name="specialty"]').forEach(input => { input.checked = workshopFilters.specialties.includes(input.value); });
}
// Função pura: a mesma combinação é aplicada a busca, cidade e filtros avançados.
function matchingWorkshops() {
  const filters = workshopFilters;
  return workshops.filter(w =>
    (!city || w.cidade === city) && (!service || w.servicos.includes(service)) &&
    normalize(`${w.nomeFantasia} ${w.cidade} ${w.uf} ${w.especialidade} ${w.servicos.join(' ')}`).includes(normalize(workshopQuery)) &&
    (!filters.specialties.length || filters.specialties.some(value => w.servicos.includes(value) || w.especialidade === value)) &&
    (w.notaMedia ?? 0) >= filters.rating &&
    (!filters.distance || (Number.isFinite(w.distanciaKm) && (filters.distance === '20+' ? w.distanciaKm >= 20 : w.distanciaKm <= Number(filters.distance))))
  ).sort((a,b) => {
    const difference = filters.order === 'rating' ? b.notaMedia-a.notaMedia : filters.order === 'reviews' ? b.totalAvaliacoes-a.totalAvaliacoes : (a.distanciaKm ?? Infinity)-(b.distanciaKm ?? Infinity);
    return difference || a.nomeFantasia.localeCompare(b.nomeFantasia,'pt-BR');
  });
}
function originBadge(w) { return w.exemplo ? '<span class="tag example-badge">Exemplo do protótipo · dados ilustrativos</span>' : '<span class="tag">Cadastrada pelo responsável</span>'; }
function ratingText(w) {
  if (!w.totalAvaliacoes || !Number.isFinite(w.notaMedia)) return 'Ainda sem avaliações';
  const suffix = w.origem === 'prototipo-figma' ? 'avaliações · exemplo do protótipo' : w.origem === 'ficticia' ? 'avaliações de exemplo' : 'avaliações';
  return `${w.notaMedia.toFixed(1).replace('.',',')} / 5 · ${w.totalAvaliacoes} ${suffix}`;
}
function reviewDisclosure(w, count = w.avaliacoes.length) {
  if (!w.totalAvaliacoes) return 'Ainda sem avaliações';
  if (w.origem === 'prototipo-figma') return `Mostrando exemplos de ${w.totalAvaliacoes} avaliações do protótipo: ${count} relato(s) ilustrativo(s) nesta tela. Nota e total são referências do Figma, não calculados a partir destes relatos. Nenhum comentário afirma fatos sobre a empresa.`;
  return w.origem === 'ficticia' ? `${count} relato(s) fictício(s) exibido(s), de ${w.totalAvaliacoes} exemplos. Não representam clientes reais.` : `${count} de ${w.totalAvaliacoes} avaliações exibidas.`;
}
function distanceText(w) { return Number.isFinite(w.distanciaKm) ? `${w.distanciaKm.toLocaleString('pt-BR')} km${w.origem === 'real-verificada'?'':' · distância simulada'}` : 'Distância não informada'; }
function workshopCard(w) {
  return `<article class="workshop-card"><div class="workshop-top"><div class="workshop-avatar">${icon('wrench')}</div><div><h3><a href="#oficina/${w.id}">${escapeHTML(w.nomeFantasia)}</a></h3><small>${escapeHTML(w.cidade)} / ${escapeHTML(w.uf)}</small></div></div>
    ${originBadge(w)}<span class="tag">${escapeHTML(w.especialidade)}</span><p>${escapeHTML(w.descricao)}</p>
    <p><strong>${ratingText(w)}</strong><br>${distanceText(w)}</p><a class="plain-button" href="#oficina/${w.id}">Ver perfil ${icon('arrow')}</a></article>`;
}
function filterWorkshops() {
  const result=matchingWorkshops();
  const real=result.filter(w=>!w.exemplo), examples=result.filter(w=>w.exemplo);
  const orderLabel={name:'Nome (A–Z)',rating:'Melhor avaliadas',reviews:'Mais avaliadas'}[workshopFilters.order];
  document.querySelector('#filter-summary').textContent=`${orderLabel} · Nota: ${workshopFilters.rating||'todas'} · Especialidades: ${workshopFilters.specialties.join(', ')||'todas'}`;
  document.querySelector('#workshop-count').textContent=`${real.length} oficina(s) cadastrada(s) · ${examples.length} exemplo(s)`;
  document.querySelector('#workshop-results').innerHTML=`${real.length?`<section><h2>Oficinas cadastradas</h2><div class="workshop-grid">${real.map(workshopCard).join('')}</div></section>`:'<div class="empty"><h3>Nenhuma oficina cadastrada nesta busca</h3><p>Tente outros filtros ou cadastre sua oficina.</p><button class="button light" data-reset-workshops>Limpar filtros</button><a class="button" href="'+(account?.dono?'#minha-oficina':'#cadastro')+'">Cadastrar oficina</a></div>'}${examples.length?`<section class="section examples-section"><h2>Exemplos do protótipo</h2><p>Patrick Suspensões e ACF Performance ilustram como um perfil pode aparecer. Notas e relatos são demonstrativos.</p><div class="workshop-grid">${examples.map(workshopCard).join('')}</div></section>`:''}`;
}
function resetWorkshops() { city = ''; service = ''; workshopQuery = ''; workshopFilters = defaultFilters(); renderWorkshops(); document.querySelector('#workshop-search').focus(); }
function reviewCard(review) {
  return `<article class="review-card"><h3>${escapeHTML(review.autor || 'Autor não informado')}</h3><p><strong>${review.estrelas} / 5</strong> · ${review.ficticia?'Avaliação fictícia · Sem data real':escapeHTML(review.data || 'Data não informada')}</p><p>${escapeHTML(review.descricao)}</p></article>`;
}
function workshopNotice(w) { return w.exemplo ? '<div class="notice"><strong>Perfil de exemplo</strong><p>Conteúdo transcrito do protótipo para demonstrar o site. Endereço, horários, notas e relatos não são informações verificadas. Sem contato ou avaliações reais.</p></div>' : '<div class="notice"><p>Informações fornecidas pelo responsável pela oficina. Confirme serviços, horários e condições diretamente com o estabelecimento.</p></div>'; }
function workshopLogo(w) {
  const initials=w.nomeFantasia.trim().split(/\s+/).slice(0,2).map(word=>word[0]).join('').toUpperCase();
  return `<div class="profile-logo" role="img" aria-label="Logo de ${escapeHTML(w.nomeFantasia)}"><span>${escapeHTML(initials)}</span>${w.logo?`<img src="${escapeHTML(w.logo)}" alt="" data-workshop-logo>`:''}</div>`;
}
function whatsappLink(w) { return !w.exemplo && /^[1-9]\d{9,14}$/.test(w.whatsapp)?`https://wa.me/${w.whatsapp}`:null; }
function renderWorkshopReviews(w) {
  main.innerHTML = `<div class="container detail-page">${pageHeader('Avaliações completas',escapeHTML(w.nomeFantasia))}<div class="page-content reading">${workshopNotice(w)}${originBadge(w)}<a class="text-link" href="#oficina/${w.id}">Voltar ao perfil</a><p class="detail-meta">${ratingText(w)}</p><p>${reviewDisclosure(w)}</p>${w.avaliacoes.map(reviewCard).join('')}${reviewForm(w)}</div></div>`;
  document.title = `Avaliações · ${w.nomeFantasia} | Garagem`;
}
function renderWorkshop(id, allReviews = false) {
  const w = workshops.find(item=>String(item.id)===id);
  if (!w) return renderNotFound('Oficina');
  if (allReviews) return renderWorkshopReviews(w);
  const contact = whatsappLink(w), hours = w.horariosPorDia;
  const stars = Number.isFinite(w.notaMedia) ? '★'.repeat(Math.round(w.notaMedia))+'☆'.repeat(5-Math.round(w.notaMedia)) : '☆☆☆☆☆';
  main.innerHTML = `<article class="container detail-page workshop-profile"><div class="profile-top"><a class="text-link" href="#oficinas">Voltar à busca</a><span class="rating-chip">${ratingText(w)}</span></div>
    <div class="page-content"><div class="profile-identity">${workshopLogo(w)}<div><h1>${escapeHTML(w.nomeFantasia)}</h1>${originBadge(w)}<p>${escapeHTML(w.descricao)}</p></div></div>
    <address class="profile-address">${icon('pin')}<span>${escapeHTML(w.logradouro)}, ${escapeHTML(w.numero)} - ${escapeHTML(w.bairro)}<br>${escapeHTML(w.cidade)} / ${escapeHTML(w.uf)}${w.cep?` · CEP ${escapeHTML(w.cep)}`:' · CEP não informado'}</span></address>
    <div class="profile-contact">${contact?`<a class="button" href="${contact}" target="_blank" rel="noopener noreferrer">WhatsApp</a>`:'<button class="button dark" disabled aria-describedby="contact-unavailable">WhatsApp</button>'}<p id="contact-unavailable" class="help">${w.exemplo?'Contato indisponível em perfis de exemplo.':contact?'Contato público informado pelo responsável.':'A oficina ainda não informou um WhatsApp público.'}</p></div>
    ${workshopNotice(w)}
    <section class="reading"><h2>Horário de funcionamento</h2>${hours?`<dl class="opening-hours"><div><dt>Segunda a sexta</dt><dd>${escapeHTML(hours.semana)}</dd></div><div><dt>Sábado</dt><dd>${escapeHTML(hours.sabado)}</dd></div><div><dt>Domingo</dt><dd>${escapeHTML(hours.domingo)}</dd></div></dl>`:`<p>${escapeHTML(w.horarios || 'Não informado')}</p>`}</section>
    <section><h2>Serviços oferecidos</h2><div class="chips">${w.servicos.map(value=>`<span class="tag">${escapeHTML(value)}</span>`).join('')}</div></section>
    <section class="reading review-summary"><h2>Avaliações</h2>${reviewForm(w)}${w.totalAvaliacoes?`<div class="rating-overview"><strong class="rating-number">${w.notaMedia.toFixed(1).replace('.',',')}</strong><div><span class="rating-stars" role="img" aria-label="${w.notaMedia.toFixed(1)} de 5">${stars}</span><p>${ratingText(w)}</p></div></div><p>${reviewDisclosure(w,Math.min(1,w.avaliacoes.length))}</p>${w.avaliacoes.slice(0,1).map(reviewCard).join('')}`:'<p>Ainda sem avaliações</p>'}<a class="button light" href="#oficina/${w.id}/avaliacoes">Ver todas as avaliações</a></section>
    <section class="workshop-gallery" aria-label="Fotos da oficina">${(w.fotos||[]).map(p=>`<img loading="lazy" src="${escapeHTML(p.url)}" alt="Foto de ${escapeHTML(w.nomeFantasia)}">`).join('')}</section>
    ${w.diferenciais?.length?`<section class="reading" data-workshop-differentials><h2>Diferenciais${w.origem==='real-verificada'?'':' de exemplo'}</h2>${listHTML(w.diferenciais)}</section>`:''}
    ${w.prazoMedioExemplo?`<section class="reading"><h2>Prazo médio de exemplo</h2><p data-workshop-deadline>${escapeHTML(w.prazoMedioExemplo)}</p><p class="help">Prazo fictício, sem disponibilidade ou promessa de entrega.</p></section>`:''}
    </div></article>`;
  document.title = `${w.nomeFantasia} | Garagem`;
}
document.addEventListener('error', event=>{if(event.target.matches?.('[data-workshop-logo]'))event.target.hidden=true;},true);

document.addEventListener('click', event => {
  if (event.target.closest('#filters-toggle')) {
    const button = document.querySelector('#filters-toggle');
    const form = document.querySelector('#workshop-filters');
    form.hidden = !form.hidden;
    button.setAttribute('aria-expanded', String(!form.hidden));
    // Reabrir descarta alterações ainda não aplicadas, preservando os resultados exibidos.
    if (!form.hidden) {
      syncWorkshopFilters();
      form.elements.order.focus();
    }
  }
});
document.addEventListener('keydown', event => {
  if (event.key !== 'Escape' || !event.target.closest('#workshop-filters, #filters-toggle')) return;
  const form = document.querySelector('#workshop-filters');
  if (form.hidden) return;
  event.preventDefault();
  form.hidden = true;
  const toggle = document.querySelector('#filters-toggle');
  toggle.setAttribute('aria-expanded','false');
  toggle.focus();
});
document.addEventListener('submit', event => {
  if (event.target.id !== 'workshop-filters') return;
  event.preventDefault();
  const form = event.target;
  workshopFilters = {order:form.elements.order.value,rating:Number(form.elements.rating.value),distance:form.elements.distance.value,specialties:[...form.querySelectorAll('[name="specialty"]:checked')].map(input=>input.value)};
  form.hidden = true;
  document.querySelector('#filters-toggle').setAttribute('aria-expanded','false');
  filterWorkshops(); document.querySelector('#workshop-results').focus();
});

function route() {
  if (!ready) return;
  if (location.hash === '#main') { main.focus(); return; }
  document.querySelector('#registration-form')?.reset();
  const [view = 'inicio', id, child] = (location.hash.slice(1) || 'inicio').split('/');
  if (dialog.open) dialog.close();
  renderAccountHeader();
  document.title = 'Garagem — Seu carro. Seu projeto.';
  if (view === 'guia') renderGuide(id);
  else if (view === 'oficina') renderWorkshop(id, child === 'avaliacoes');
  else if (view === 'cadastro') renderRegistration();
  else if (view === 'login') { renderLogin(loginNotice); loginNotice = ''; }
  else if (view === 'perfil') renderProfile();
  else if (view === 'minha-oficina') renderMyWorkshop();
  else ({inicio:renderHome,guias:renderGuides,oficinas:renderWorkshops,salvos:renderSaved,sobre:renderAbout}[view] || (() => renderNotFound('Página')))();
  const section = view === 'guia' ? 'guias' : view === 'oficina' ? 'oficinas' : view === 'salvos' ? 'perfil' : view;
  document.querySelectorAll('[data-nav]').forEach(link => {
    const currentPage = link.dataset.nav === section;
    const profileEntry = link.dataset.nav === 'perfil' && view === 'login';
    link.classList.toggle('active', currentPage || profileEntry);
    if (currentPage || profileEntry) link.setAttribute('aria-current', profileEntry ? 'location' : 'page');
    else link.removeAttribute('aria-current');
  });
  updateSaved(); window.scrollTo(0,0);
}
// Delegação de eventos mantém os controles funcionando após trocar a página por hash.
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;
  if (button.dataset.save) saveGuide(button.dataset.save);
  if (button.dataset.category) {
    category = button.dataset.category;
    document.querySelectorAll('[data-category]').forEach(el => el.setAttribute('aria-pressed', String(el.dataset.category === category)));
    filterGuides();
  }
  if (button.hasAttribute('data-reset-guides')) renderGuides();
  if (button.hasAttribute('data-reset-workshops')) resetWorkshops();
  if (button.hasAttribute('data-legalize')) {
    const section = document.querySelector('#legalizacao');
    section.focus({preventScroll:true}); section.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth'});
  }
  if (button.hasAttribute('data-close') || button.classList.contains('dialog-close')) dialog.close();
});
document.addEventListener('input', event => {
  if (event.target.id === 'guide-search') { query = event.target.value; filterGuides(); }
  if (event.target.id === 'workshop-search') { workshopQuery = event.target.value; filterWorkshops(); }
});
document.addEventListener('change', event => {
  const target = event.target;
  if (target.id === 'legal-filter') { legal = target.value; filterGuides(); }
  if (target.id === 'city') { city = target.value; filterWorkshops(); }
  if (target.id === 'service') { service = target.value; filterWorkshops(); }
  if (target.dataset.check) { checks[target.dataset.check] = target.checked; saveState('checks', checks).catch(error=>toast('Checklist não salvo: '+error.message)); updateProgress(); }
});
document.querySelectorAll('[data-icon]').forEach(el => { el.innerHTML = icon(el.dataset.icon); });
document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
  main.scrollIntoView({block:'start'});
});
const header = document.querySelector('header');
new ResizeObserver(() => {
  document.documentElement.style.setProperty('--header-height', header.offsetHeight + 'px');
}).observe(header);
window.addEventListener('hashchange', () => { route(); main.focus({preventScroll:true}); });
startSite();
