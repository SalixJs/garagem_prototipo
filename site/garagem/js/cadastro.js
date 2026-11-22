'use strict';
let registrationStep=0;
const registrationSteps=['Responsável','Oficina','Endereço','Serviços','Imagens'];
function registrationPassword() {
  return `<label class="field">Senha<div class="password-entry"><input name="senha" id="registration-password" type="password" required minlength="8" maxlength="128" autocomplete="new-password"><button class="plain-button" type="button" data-password-toggle aria-controls="registration-password" aria-pressed="false">Mostrar</button></div><small>De 8 a 128 caracteres.</small></label><label class="field">Confirmar senha<input name="confirmacao" type="password" required minlength="8" maxlength="128" autocomplete="new-password"></label>`;
}
function hoursFields() {
  return ['Segunda a sexta','Sábado','Domingo'].map((label,index)=>`<div class="registration-hours"><span>${label}</span><label class="field"><span class="sr-only">Situação: ${label}</span><select name="day-${index}" data-day="${index}"><option value="open" ${index===2?'':'selected'}>Aberto</option><option value="closed" ${index===2?'selected':''}>Fechado</option></select></label><label class="field"><span class="sr-only">Abertura: ${label}</span><input type="time" name="start-${index}" value="08:00" required ${index===2?'disabled':''}></label><span>até</span><label class="field"><span class="sr-only">Fechamento: ${label}</span><input type="time" name="end-${index}" value="${index===1?'14:00':'18:00'}" required ${index===2?'disabled':''}></label></div>`).join('');
}
function renderRegistration(role='entusiasta') {
  if(account){location.replace('#perfil');return;}
  registrationStep=0;
  const owner=role==='dono';
  main.innerHTML=`<div class="container">${pageHeader('Criar conta',owner?'Cadastre sua oficina e alcance novos clientes.':'Acesse guias, organize seu projeto e encontre oficinas.')}<div class="page-content registration-shell"><div class="registration-roles" role="group" aria-label="Tipo de cadastro"><button class="button ${owner?'light':''}" type="button" data-registration-role="entusiasta" aria-pressed="${!owner}">Entusiasta</button><button class="button ${owner?'':'light'}" type="button" data-registration-role="dono" aria-pressed="${owner}">Dono de oficina</button></div>${owner?'<p id="registration-progress" role="status"></p><ol class="registration-steps" aria-label="Etapas do cadastro"></ol>':''}<form method="post" id="register-form" class="filters-panel" novalidate><input type="hidden" name="tipo" value="${role}"><fieldset data-registration-step="0"><legend>${owner?'Dados do responsável':'Seus dados'}</legend>${input(owner?'Nome do responsável':'Nome completo','nome')}${input('E-mail','email','',true,254,'email')}${owner?input('Telefone com DDD','telefone','',true,20,'tel'):''}${registrationPassword()}${owner?'':input('Cidade','cidade','',true,100)}</fieldset>${owner?`
    <fieldset data-registration-step="1" hidden><legend>Dados da oficina</legend>${input('Nome fantasia','nomeFantasia')}${input('Razão social','razaoSocial')}${input('CNPJ numérico','cnpj','',true,18)}<label class="field">Descrição<textarea name="descricao" rows="4" required maxlength="300"></textarea><small>Até 300 caracteres.</small></label>${input('WhatsApp público (opcional, DDI + DDD + número)','whatsapp','',false,20,'tel')}</fieldset>
    <fieldset data-registration-step="2" hidden><legend>Endereço</legend>${input('CEP','cep','',true,9)}${input('Rua / logradouro','logradouro')}<div class="form-grid">${input('Número','numero','',true,10)}${input('Bairro','bairro','',true,100)}${input('Cidade','cidade','',true,100)}<label class="field">Estado<select name="uf" required><option value="">Selecione</option>${states.map(s=>`<option>${s}</option>`).join('')}</select></label></div>${input('Complemento (opcional)','complemento','',false,100)}</fieldset>
    <fieldset data-registration-step="3" hidden><legend>Serviços e horários</legend><h2 class="registration-subtitle">Serviços</h2><p>Selecione os serviços que sua oficina oferece.</p>${serviceChoices('servico')}<h2 class="registration-subtitle">Horários</h2>${hoursFields()}<p class="help">Use o editor da oficina depois do cadastro para horários especiais ou intervalos.</p></fieldset>
    <fieldset data-registration-step="4" hidden><legend>Logo e fotos</legend><label class="field">Logo da oficina (opcional)<input type="file" name="logo" accept="image/png,image/jpeg,image/webp"></label><label class="field">Fotos da oficina (opcionais)<input type="file" name="photos" accept="image/png,image/jpeg,image/webp" multiple></label><p class="help">PNG, JPEG ou WebP. Até 5 MB por arquivo e seis fotos.</p><p data-file-summary role="status"></p><label class="choice-chip"><input type="checkbox" name="publicationConfirmed" required>Confirmo que posso divulgar os dados e as imagens desta oficina.</label><p class="help">Sua conta e sua oficina serão criadas juntas ao concluir.</p></fieldset>`:''}${formStatus()}<div class="actions"><button type="button" class="button light" data-registration-back hidden>Voltar</button><button type="submit" class="button" data-registration-next>${owner?'Continuar':'Criar conta'}</button><a class="text-link" href="#login">Já tenho conta</a></div></form></div></div>`;
  updateRegistrationStep();
}
function updateRegistrationStep() {
  const form=document.querySelector('#register-form');
  const owner=form.elements.tipo.value==='dono';
  form.querySelectorAll('[data-registration-step]').forEach(el=>el.hidden=Number(el.dataset.registrationStep)!==registrationStep);
  if(owner){
    document.querySelector('#registration-progress').textContent=`Passo ${registrationStep+1} de 5 · ${registrationSteps[registrationStep]}`;
    document.querySelector('.registration-steps').innerHTML=registrationSteps.map((name,i)=>`<li ${i===registrationStep?'aria-current="step"':''}><span>${i+1}</span><small>${name}</small></li>`).join('');
  }
  form.querySelector('[data-registration-back]').hidden=registrationStep===0;
  form.querySelector('[data-registration-next]').textContent=owner&&registrationStep<4?'Continuar':owner?'Criar conta e oficina':'Criar conta';
  form.querySelector('[data-form-status]').textContent='';
}
function validRegistrationStep(form) {
  const step=form.querySelector(`[data-registration-step="${registrationStep}"]`);
  const fields=[...step.querySelectorAll('input,select,textarea')];
  fields.forEach(el=>el.setCustomValidity(''));
  for(const el of fields)if(el.required && !el.disabled && ['text','textarea','tel'].includes(el.type) && !el.value.trim())el.setCustomValidity('Preencha este campo.');
  if(registrationStep===0 && form.elements.senha.value!==form.elements.confirmacao.value)form.elements.confirmacao.setCustomValidity('As senhas não coincidem.');
  if(registrationStep===0 && form.elements.telefone && form.elements.telefone.value.replace(/\D/g,'').length<10)form.elements.telefone.setCustomValidity('Informe telefone com DDD.');
  if(registrationStep===1){
    const cnpj=form.elements.cnpj.value.replace(/[.\/-]/g,'');
    let valid=/^\d{14}$/.test(cnpj)&&! /^(\d)\1{13}$/.test(cnpj);
    for(let size=12;valid&&size<=13;size++){
      let sum=0,weight=size-7;
      for(let i=0;i<size;i++){sum+=Number(cnpj[i])*weight;if(--weight<2)weight=9;}
      valid=Number(cnpj[size])===(sum%11<2?0:11-sum%11);
    }
    if(!valid)form.elements.cnpj.setCustomValidity('Confira os dígitos do CNPJ.');
  }
  if(registrationStep===2 && !/^\d{5}-?\d{3}$/.test(form.elements.cep.value))form.elements.cep.setCustomValidity('Informe CEP com oito dígitos.');
  if(registrationStep===3){
    if(!step.querySelector('[name=servico]:checked'))fields.find(el=>el.name==='servico').setCustomValidity('Selecione ao menos um serviço.');
    for(let i=0;i<3;i++)if(form.elements[`day-${i}`].value==='open' && form.elements[`end-${i}`].value<=form.elements[`start-${i}`].value)form.elements[`end-${i}`].setCustomValidity('O fechamento deve ser depois da abertura.');
  }
  if(registrationStep===4){
    for(const input of step.querySelectorAll('input[type=file]')){
      const files=[...input.files];
      if(files.length>(input.multiple?6:1)||files.some(f=>f.size>5*1024*1024||!['image/png','image/jpeg','image/webp'].includes(f.type)))input.setCustomValidity('Use PNG, JPEG ou WebP de até 5 MB, no máximo seis fotos.');
    }
  }
  const invalid=fields.find(el=>!el.checkValidity());
  if(invalid){form.querySelector('[data-form-status]').textContent=invalid.validationMessage;invalid.reportValidity();invalid.focus();return false;}
  return true;
}
document.addEventListener('click',event=>{
  const role=event.target.closest('[data-registration-role]');
  if(role && !document.querySelector('#register-form')?.dataset.busy){renderRegistration(role.dataset.registrationRole);return;}
  if(event.target.closest('[data-registration-back]')){registrationStep--;updateRegistrationStep();document.querySelector(`[data-registration-step="${registrationStep}"] input`)?.focus();}
  const button=event.target.closest('[data-password-toggle]');
  if(button){const field=document.querySelector('#registration-password');field.type=field.type==='password'?'text':'password';button.textContent=field.type==='password'?'Mostrar':'Ocultar';button.setAttribute('aria-pressed',String(field.type==='text'));}
});
document.addEventListener('change',event=>{
  const form=event.target.closest('#register-form');if(!form)return;
  if(event.target.dataset.day!==undefined){const day=event.target.dataset.day;const closed=event.target.value==='closed';form.elements[`start-${day}`].disabled=closed;form.elements[`end-${day}`].disabled=closed;}
  if(event.target.type==='file')form.querySelector('[data-file-summary]').textContent=[...form.querySelectorAll('input[type=file]')].flatMap(el=>[...el.files]).map(f=>`${f.name} (${Math.ceil(f.size/1024)} KB)`).join(' · ');
});
document.addEventListener('input',event=>{if(event.target.closest('#register-form'))event.target.setCustomValidity?.('');});
document.addEventListener('submit',async event=>{
  const form=event.target;if(form.getAttribute('id')!=='register-form')return;
  event.preventDefault();if(form.dataset.busy||!validRegistrationStep(form))return;
  const owner=form.elements.tipo.value==='dono';
  if(owner&&registrationStep<4){registrationStep++;updateRegistrationStep();form.querySelector(`[data-registration-step="${registrationStep}"] input`)?.focus();return;}
  if(owner){for(let i=0;i<5;i++){registrationStep=i;if(!validRegistrationStep(form)){updateRegistrationStep();validRegistrationStep(form);return;}}registrationStep=4;}
  const fields=Object.fromEntries(new FormData(form));
  const data={tipo:fields.tipo,nome:fields.nome,email:fields.email,senha:fields.senha,cidade:fields.cidade};
  let payload=data;
  if(owner){
    data.telefone=fields.telefone;data.publicationConfirmed=form.elements.publicationConfirmed.checked;
    data.oficina={};
    for(const key of ['nomeFantasia','razaoSocial','cnpj','descricao','cep','logradouro','numero','bairro','cidade','uf','complemento','whatsapp'])data.oficina[key]=fields[key]||'';
    data.oficina.servicos=new FormData(form).getAll('servico');
    data.oficina.horarios=['Segunda a sexta','Sábado','Domingo'].map((name,i)=>`${name}: ${fields[`day-${i}`]==='closed'?'Fechado':fields[`start-${i}`]+' às '+fields[`end-${i}`]}`).join('; ');
    payload=new FormData();payload.append('data',JSON.stringify(data));
    if(form.elements.logo.files[0])payload.append('logo',form.elements.logo.files[0]);
    for(const file of form.elements.photos.files)payload.append('photos[]',file);
  }
  const status=form.querySelector('[data-form-status]');const buttons=[...document.querySelectorAll('.registration-shell button')];
  form.dataset.busy='true';buttons.forEach(b=>b.disabled=true);status.textContent='Criando seu cadastro…';
  try{const result=await api('register',payload);form.reset();await loadSite();location.hash=owner?`#minha-oficina/${result.workshopId}`:'#perfil';}
  catch(error){status.textContent=error.message;}
  finally{delete form.dataset.busy;buttons.forEach(b=>b.disabled=false);}
});
