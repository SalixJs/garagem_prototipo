'use strict';
let account = null, csrf = '', ready = false, accountPreferences = {}, loginNotice = '';
let stateQueue = Promise.resolve();
const states = 'AC AL AP AM BA CE DF ES GO MA MT MS MG PA PB PR PE PI RJ RN RS RO RR SC SP SE TO'.split(' ');
const allowedServices = ['Mecânica','Suspensão','Suspensões a Ar','Freios','Rodas e pneus','Motor','Performance','Turbo','Remap','Escapamento','Preparação de motores','Estética','Legalização','Áudio','Pintura','Envelopamento','Chapeamento'];

async function api(action, data) {
  const upload = data instanceof FormData;
  const response = await fetch(`api/index.php?action=${encodeURIComponent(action)}`, {
    credentials:'same-origin', method:data === undefined ? 'GET' : 'POST',
    headers:data === undefined ? {} : {'X-CSRF-Token':csrf,...(upload ? {} : {'Content-Type':'application/json'})},
    body:data === undefined ? undefined : upload ? data : JSON.stringify(data)
  });
  let result;
  try { result = await response.json(); } catch { throw new Error('O servidor não respondeu corretamente. Tente novamente.'); }
  if (!response.ok) throw new Error(result.error || 'Não foi possível concluir.');
  if (result.csrf) csrf = result.csrf;
  return result;
}
async function loadSite() {
  const data = await api('bootstrap');
  account = data.user; guides = data.guides; workshops = data.workshops;
  saved = account ? data.state.saved : readStore('garagem.saved', []);
  saved = Array.isArray(saved) ? saved.filter(id=>guides.some(g=>g.id===id)) : [];
  checks = account ? data.state.checks : readStore('garagem.checks', {});
  if (!checks || typeof checks !== 'object' || Array.isArray(checks)) checks = {};
  accountPreferences = data.state.preferences || {};
  ready = true;
}
async function startSite() {
  main.innerHTML = '<div class="container section"><p role="status">Carregando o Garagem…</p></div>';
  try { await loadSite(); route(); }
  catch (error) {
    main.innerHTML = `<div class="container section empty"><h1>Não foi possível carregar o Garagem</h1><p role="alert">${escapeHTML(error.message)}</p><button class="button" data-retry> Tentar novamente</button></div>`;
  }
}
function saveState(key, value) {
  if (!account) return Promise.resolve(persist(`garagem.${key}`,value));
  const snapshot = JSON.parse(JSON.stringify(value));
  stateQueue = stateQueue.catch(()=>{}).then(()=>api('state',{key,value:snapshot}));
  return stateQueue;
}
function renderAccountHeader() {
  const items = [['inicio','Início'],['oficinas','Oficinas'],['guias','Guias'],['perfil','Perfil']];
  if (account?.dono) items.push(['minha-oficina','Minha oficina']);
  document.querySelector('nav').innerHTML = items.map(([id,label])=>`<a href="#${id}" data-nav="${id}">${label}</a>`).join('');
  document.querySelector('#session-controls').innerHTML = account
    ? `<span class="session-label"><strong>${escapeHTML(account.nome)}</strong><small>${account.dono?'Dono de oficina':'Entusiasta'}</small></span><button class="button light" data-logout>Sair</button>`
    : '<a class="button light" href="#login" data-nav="login">Entrar</a>';
}
function formStatus() { return '<p class="form-error" data-form-status role="status" aria-live="polite"></p>'; }
function input(label,name,value='',required=true,max=150,type='text') {
  return `<label class="field">${label}<input name="${name}" type="${type}" value="${escapeHTML(value)}" ${required?'required':''} maxlength="${max}"></label>`;
}
function renderLogin(message='') {
  if (account) { location.replace('#perfil'); return; }
  main.innerHTML = `<div class="container">${pageHeader('Entrar','Acesse sua conta para continuar seu projeto.')}<div class="page-content reading"><form method="post" id="login-form" class="filters-panel">${message?`<p>${escapeHTML(message)}</p>`:''}<label class="field">E-mail<input name="email" type="email" required maxlength="254" autocomplete="username"></label><label class="field">Senha<input name="senha" type="password" required maxlength="128" autocomplete="current-password"></label>${formStatus()}<button class="button" type="submit">Entrar</button><p>Primeiro acesso? <a class="text-link" href="#cadastro">Criar conta</a></p></form></div></div>`;
}
function renderProfile() {
  if (!account) { loginNotice='Entre para acessar seu perfil.'; location.replace('#login'); return; }
  const prefs=accountPreferences;
  main.innerHTML = `<div class="container">${pageHeader('Meu perfil','Sua conta e seus projetos, reunidos aqui.')}<div class="page-content"><div class="owner-summary"><div><h2>${escapeHTML(account.nome)}</h2><p>${escapeHTML(account.email)}</p></div>${account.dono?'<a class="button" href="#minha-oficina">Gerenciar oficinas</a>':''}</div><div class="form-grid"><section><h2>Dados da conta</h2><form method="post" id="profile-form" class="filters-panel">${input('Nome','nome',account.nome)}${input('Cidade','cidade',account.cidade||'',false,100)}${account.dono?input('Telefone privado','telefone',account.telefone||'',false,20,'tel'):''}${formStatus()}<button class="button">Salvar dados</button></form></section><section><h2>Alterar senha</h2><form method="post" id="password-form" class="filters-panel"><label class="field">Senha atual<input type="password" name="senhaAtual" required maxlength="128" autocomplete="current-password"></label><label class="field">Nova senha<input type="password" name="senha" required minlength="8" maxlength="128" autocomplete="new-password"></label>${formStatus()}<button class="button">Alterar senha</button></form></section></div><section class="section"><h2>Meus guias</h2><p>Favoritos e checklists ficam associados à sua conta.</p><a class="button light" href="#salvos">Ver ${saved.length} guia(s) salvo(s)</a></section><section class="reading"><h2>Preferências</h2><form method="post" id="preferences-form" class="filters-panel">${input('Cidade de interesse','cidade',prefs.cidade||'',false,100)}<fieldset><legend>Especialidades de interesse</legend>${serviceChoices('interest',prefs.especialidades||[])}</fieldset>${formStatus()}<button class="button">Salvar preferências</button></form></section></div></div>`;
}
function serviceChoices(name, selected=[]) {
  const values=[...new Set([...allowedServices,...selected])];
  return `<div class="chips">${values.map(s=>`<label class="choice-chip"><input type="checkbox" name="${name}" value="${escapeHTML(s)}" ${selected.includes(s)?'checked':''}>${escapeHTML(s)}</label>`).join('')}</div>`;
}
function renderMyWorkshop() {
  if (!account) { loginNotice='Entre como dono para gerenciar oficinas.'; location.replace('#login'); return; }
  if (!account.dono) { main.innerHTML=`<div class="container section empty"><h1>Área de donos de oficina</h1><a class="button" href="#perfil">Voltar ao perfil</a></div>`; return; }
  const owned=workshops.filter(w=>w.ownerId===account.id);
  const selected=(location.hash.split('/')[1]||'');
  const w=selected==='nova' ? null : owned.find(w=>w.id===selected)||owned[0]||null;
  const value=key=>w?.[key]||'';
  main.innerHTML=`<div class="container detail-page">${pageHeader('Minha oficina','Mantenha o perfil público atualizado.')}<div class="page-content"><div class="actions">${owned.map(item=>`<a class="button light" href="#minha-oficina/${item.id}">${escapeHTML(item.nomeFantasia)}</a>`).join('')}<a class="button" href="#minha-oficina/nova">Cadastrar outra oficina</a></div>${w?`<section class="owner-summary"><h2>${escapeHTML(w.nomeFantasia)}</h2><a class="text-link" href="#oficina/${w.id}">Ver perfil público</a></section>`:'<h2>Cadastrar oficina</h2>'}<form method="post" id="owner-form" class="filters-panel"><input type="hidden" name="id" value="${value('id')}"><div class="form-grid">${input('Nome fantasia','nomeFantasia',value('nomeFantasia'))}${input('Razão social','razaoSocial',value('razaoSocial'))}${input('CNPJ numérico','cnpj',value('cnpj'),true,18)}${input('WhatsApp público (DDI + DDD + número)','whatsapp',value('whatsapp'),false,20,'tel')}</div><label class="field">Descrição<textarea name="descricao" rows="4" maxlength="10000">${escapeHTML(value('descricao'))}</textarea></label><fieldset><legend>Endereço público</legend><div class="form-grid">${input('CEP','cep',value('cep'),true,9)}${input('Logradouro','logradouro',value('logradouro'))}${input('Número','numero',value('numero'),true,10)}${input('Complemento','complemento',value('complemento'),false,100)}${input('Bairro','bairro',value('bairro'),true,100)}${input('Cidade','cidade',value('cidade'),true,100)}<label class="field">UF<select name="uf" required><option value="">Selecione</option>${states.map(s=>`<option ${s===value('uf')?'selected':''}>${s}</option>`).join('')}</select></label></div></fieldset><label class="field">Horários de funcionamento<textarea name="horarios" rows="3" maxlength="255">${escapeHTML(value('horarios'))}</textarea></label><fieldset><legend>Serviços oferecidos</legend>${serviceChoices('servico',w?.servicos||[])}</fieldset><p class="help">Os dados desta oficina serão exibidos no catálogo. O cadastro não representa verificação independente do estabelecimento.</p>${formStatus()}<div class="actions"><button class="button" type="submit">Salvar oficina</button>${w?`<button class="button light" type="button" data-delete-workshop="${w.id}">Excluir oficina</button>`:''}</div></form>${w?`<section class="section"><h2>Logo e fotos</h2><p>PNG, JPEG ou WebP de até 5 MB. Até seis fotos por oficina.</p><form method="post" id="upload-form" class="filters-panel"><input type="hidden" name="workshopId" value="${w.id}"><label class="field">Tipo<select name="kind"><option value="photo">Foto da oficina</option><option value="logo">Logo (substitui o atual)</option></select></label><label class="field">Imagem<input type="file" name="image" accept="image/png,image/jpeg,image/webp" required></label>${formStatus()}<button class="button">Enviar imagem</button></form><div class="workshop-gallery">${w.logo?`<figure><img src="${escapeHTML(w.logo)}" alt="Logo atual"><figcaption>Logo atual</figcaption></figure>`:''}${w.fotos.map(p=>`<figure><img src="${escapeHTML(p.url)}" alt="Foto da oficina"><button class="button light" data-delete-photo="${p.id}" type="button">Excluir foto</button></figure>`).join('')}</div></section><section class="reading"><h2>Avaliações recebidas</h2><p>${ratingText(w)}</p>${w.avaliacoes.map(reviewCard).join('')}</section>`:''}</div></div>`;
}
function reviewForm(w) {
  if (w.exemplo) return '<p class="help">Perfil de exemplo: não recebe avaliações nem oferece contato real.</p>';
  if (!account) return '<p><a class="text-link" href="#login">Entre como entusiasta para avaliar esta oficina.</a></p>';
  if (!account.entusiasta || w.ownerId===account.id) return '';
  const own=w.avaliacoes.find(r=>r.userId===account.id);
  return `<form method="post" id="review-form" class="filters-panel"><h3>${own?'Editar minha avaliação':'Avaliar esta oficina'}</h3><input type="hidden" name="workshopId" value="${w.id}"><label class="field">Estrelas<select name="estrelas">${[5,4,3,2,1].map(n=>`<option value="${n}" ${own?.estrelas===n?'selected':''}>${n} estrela(s)</option>`).join('')}</select></label><label class="field">Sua experiência<textarea name="descricao" required maxlength="3000" rows="3">${escapeHTML(own?.descricao||'')}</textarea></label>${formStatus()}<div class="actions"><button class="button">Salvar avaliação</button>${own?`<button class="button light" type="button" data-delete-review="${own.id}">Excluir minha avaliação</button>`:''}</div></form>`;
}
function renderAbout() {
  main.innerHTML=`<div class="container">${pageHeader('Seu carro. Seu projeto.','Informação para planejar e oficinas para conhecer.')}<div class="page-content reading"><h2>O Garagem</h2><p>Explore guias de modificações, organize seu checklist e encontre oficinas por cidade e especialidade.</p><p>Os guias são roteiros editoriais a validar. Consulte sempre o órgão de trânsito antes de modificar seu veículo. O cadastro de uma oficina e as avaliações dos usuários não representam certificação do Garagem.</p><h2>Sua conta</h2><p>Entusiastas podem salvar guias e avaliar oficinas. Donos podem cadastrar e atualizar seus estabelecimentos. Nome e comentário ficam públicos ao enviar uma avaliação; e-mail e telefone privado do responsável não aparecem no catálogo.</p><a class="button" href="#cadastro">Criar conta</a></div></div>`;
}
document.addEventListener('submit',async event=>{
  const form=event.target;
  const actions={'login-form':'login','profile-form':'profile','password-form':'password','owner-form':'workshop-save','review-form':'review-save','upload-form':'upload','preferences-form':'state'};
  const action=actions[form.getAttribute('id')]; if (!action) return;
  event.preventDefault(); if (form.dataset.busy) return;
  const status=form.querySelector('[data-form-status]'); const buttons=[...form.querySelectorAll('button')];
  form.dataset.busy='true'; buttons.forEach(b=>b.disabled=true); status.textContent='Salvando…';
  try {
    let data=Object.fromEntries(new FormData(form));
    if (action==='register' && data.senha!==data.confirmacao) throw new Error('As senhas não coincidem.');
    delete data.confirmacao;
    if (action==='workshop-save') data.servicos=new FormData(form).getAll('servico');
    if (action==='review-save') data.estrelas=Number(data.estrelas);
    if (action==='upload') { data=new FormData(form); if(data.get('image').size>5*1024*1024) throw new Error('Use imagem de até 5 MB.'); }
    if (action==='state') data={key:'preferences',value:{cidade:data.cidade,especialidades:new FormData(form).getAll('interest')}};
    await stateQueue.catch(()=>{});
    const result=await api(action,data);
    if (action==='password') { form.reset(); status.textContent='Senha alterada.'; return; }
    await loadSite();
    if (action==='login'||action==='register') { form.reset(); location.hash=account.dono?'#minha-oficina':'#perfil'; }
    else if (action==='workshop-save') { location.hash=`#minha-oficina/${result.id}`; route(); }
    else if (action==='state') { status.textContent='Preferências salvas na conta.'; }
    else { route(); toast('Salvo com sucesso.'); }
  } catch(error) { status.textContent=error.message; }
  finally { delete form.dataset.busy; buttons.forEach(b=>b.disabled=false); }
});
document.addEventListener('click',async event=>{
  const button=event.target.closest('button'); if(!button) return;
  if(button.hasAttribute('data-retry')) { startSite(); return; }
  if(button.hasAttribute('data-logout')) {
    button.disabled=true;
    try { await stateQueue.catch(()=>{}); await api('logout',{}); await loadSite(); location.hash='#login'; route(); }
    catch(error) { toast(error.message); button.disabled=false; } return;
  }
  const action=button.dataset.deleteWorkshop?'workshop-delete':button.dataset.deleteReview?'review-delete':button.dataset.deletePhoto?'photo-delete':null;
  if(!action) return;
  const message=action==='workshop-delete'?'Excluir esta oficina, suas fotos e avaliações? Esta ação não pode ser desfeita.':'Confirma a exclusão?';
  if(!confirm(message)) return;
  button.disabled=true;
  try {
    await api(action,{id:button.dataset.deleteWorkshop||button.dataset.deleteReview||button.dataset.deletePhoto}); await loadSite();
    if(action==='workshop-delete') location.hash='#minha-oficina'; route(); toast('Excluído com sucesso.');
  } catch(error) { button.disabled=false; toast(error.message); }
});
