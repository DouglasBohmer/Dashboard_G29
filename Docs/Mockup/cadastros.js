// Os formulários são rascunhos. Apenas registros salvos entram na atualização.
function novoPerfil() {
  return {id:'', nome:'', layout:'classico', modelo:'principal', categorias:['f1'], jogos:['f125']};
}
let rascunho = novoPerfil(), jogoAtual = 'f125', filtro = '';
const formularios = {};
const copia = valor => JSON.parse(JSON.stringify(valor));
const igual = (a,b) => JSON.stringify(a)===JSON.stringify(b);
const localizar = id => estado.perfis.find(p=>p.id===id);
const alterado = () => !igual(rascunho,localizar(rascunho.id)||novoPerfil());
const dados = id => formularios[id] ??= copia(estado.dados[id] || {campos:[]});
const dadosAlterados = id => !igual(dados(id), estado.dados[id] || {campos:[]});
const quantos = (q,nome,plural=nome+'s') => q+' '+(q===1?nome:plural);
const nomes = (ids,lista) => ids.map(id=>lista[id]).join(', ');
const opcao = (id,nome,valor) => `<option value="${id}" ${id===valor?'selected':''}>${escapar(nome)}</option>`;
const opcoes = (lista,valor) => Object.entries(lista).map(([id,nome])=>opcao(id,nome,valor)).join('');
const pacoteAtual = () => ({perfis:estado.perfis, dados:estado.dados, redes:estado.redes, atalhos:estado.atalhos});
const pendente = () => !igual(pacoteAtual(),estado.envio?.pacote);
const emUso = p => igual(estado.envio?.pacote.perfis.find(a=>a.id===p.id),p);
const enviar = (classe='botao') => acao('aplicar','Aplicar atualização','upload',classe);
const botaoSalvar = texto => `<button type="submit" class="botao primario">${icone('save',17)}${texto}</button>`;

function etiquetas(chave) {
  const lista = chave==='jogos' ? jogos : categorias;
  return rascunho[chave].map(id=>`<span class="tag">${lista[id]}
    ${acao('tirar:'+chave+':'+id,'','x','tirar',`aria-label="Remover ${lista[id]}"`)}</span>`).join('');
}
function multiplo(chave, titulo, lista) {
  const ids = rascunho[chave];
  return `<div class="multiplo" id="grupo-${chave}">
    <div class="rotulo-campo"><span id="titulo-${chave}">${titulo}</span><small>Uma ou mais opções</small></div>
    <div class="seletor">
      <div class="etiquetas">${etiquetas(chave)}</div>
      <button type="button" class="abrir" role="combobox" aria-labelledby="titulo-${chave}" aria-haspopup="listbox" aria-expanded="false" aria-controls="lista-${chave}" data-acao="abrirLista:${chave}">
        <span>${ids.length?'':'Selecione…'}</span>${icone('chevron-down',16)}</button>
    </div>
    <div class="opcoes" hidden role="listbox" aria-labelledby="titulo-${chave}" aria-multiselectable="true" id="lista-${chave}">
      ${Object.entries(lista).map(([id,nome])=>`<button type="button" role="option" aria-selected="${ids.includes(id)}" data-acao="marcar:${chave}:${id}"><i>${icone('check',14)}</i>${nome}</button>`).join('')}
      <div class="rodape-lista">${acao('todos:'+chave,'Selecionar todos',null,'link')}${acao('pronto:'+chave,'Concluir','check','link')}</div>
    </div>
  </div>`;
}
function fecharListas() {
  document.querySelectorAll('.multiplo .opcoes:not([hidden])').forEach(lista=>{
    lista.hidden=true;
    lista.closest('.multiplo').querySelector('.abrir').setAttribute('aria-expanded','false');
  });
}
function abrirLista(chave,teclado=false) {
  const lista=$('#lista-'+chave), abrir=lista.hidden;
  fecharListas();
  if (!abrir) return;
  $('#aviso').classList.remove('visivel');
  lista.hidden=false;
  const grupo=$('#grupo-'+chave);
  grupo.querySelector('.abrir').setAttribute('aria-expanded','true');
  const espaco=grupo.getBoundingClientRect();
  grupo.classList.toggle('acima',espaco.bottom+lista.offsetHeight>window.innerHeight-10 && espaco.top>lista.offsetHeight);
  if (teclado) lista.querySelector('button').focus();
}
function selecionar(chave,id,todos=false) {
  const ids=rascunho[chave];
  rascunho[chave]=todos ? Object.keys(chave==='jogos'?jogos:categorias)
    : ids.includes(id) ? ids.filter(item=>item!==id) : [...ids,id];
  const grupo=$('#grupo-'+chave);
  grupo.querySelector('.etiquetas').innerHTML=etiquetas(chave);
  grupo.querySelector('.abrir span').textContent=rascunho[chave].length?'':'Selecione…';
  grupo.querySelectorAll('[role=option]').forEach(b=>b.setAttribute('aria-selected',rascunho[chave].includes(b.dataset.acao.split(':')[2])));
  $('#form-perfil .erro').textContent='';
  $('.estilos-layout').innerHTML=opcoesLayout();
  atualizarPrevia();
}
function opcoesLayout() {
  return Object.entries(layouts).map(([id,l])=>{
    const disponivel=rascunho.categorias.every(cat=>catalogoLayouts[cat]?.[id]?.modelos.includes(rascunho.modelo));
    return `<button type="button" class="layout-visual" aria-label="${l.nome}" data-acao="layout:${id}" aria-pressed="${rascunho.layout===id}" ${disponivel?'':'disabled'}>
      <span aria-hidden="true">${telaTFT(rascunho.modelo,rascunho.categorias[0]||'f1',0,id)}</span>${l.nome}</button>`;
  }).join('');
}
function paginaCriar() {
  const p=rascunho;
  return `<div class="criacao">
    <form class="caixa cadastro" id="form-perfil">
      <div class="linha"><h2>${icone('sliders-horizontal')}Configuração do perfil</h2>${acao('ir:perfis','Ver perfis'+icone('arrow-right',15),null,'link')}</div>
      <label>Nome do perfil<input type="text" id="nome-perfil" autocomplete="off" required maxlength="64" placeholder="Ex. Corrida GT3" value="${escapar(p.nome)}"></label>
      <div class="campo-modelo">
        <div class="rotulo-campo"><label for="modelo">Modelo de display</label>
        ${acao('catalogo','Catálogo do GitHub','git-branch','link')}</div>
        <select id="modelo">${Object.entries(modelos).map(([id,m])=>opcao(id,m.nome,p.modelo)).join('')}</select>
      </div>
      <div class="campo-layout"><div class="rotulo-campo"><span>Layout</span><small>Estilo da tela</small></div><div class="estilos-layout">${opcoesLayout()}</div></div>
      ${multiplo('categorias','Categorias',categorias)}
      ${multiplo('jogos','Jogos',jogos)}
      <div class="erro" role="alert"></div>
      <div class="botoes salvar">${acao('limparPerfil',p.id?'Cancelar edição':'Limpar',null,'link')}${botaoSalvar(p.id?'Salvar alterações':'Salvar perfil')}</div>
    </form>
    <section class="bancada">
      <div class="topo-previa"><h2>${icone('monitor',19)}Prévia do display</h2>
        <div><span class="resolucao">320 × 240</span>${soIcone('ampliar','Ampliar prévia','maximize-2')}</div></div>
      ${previa()}
    </section>
  </div>`;
}
function previa(p=rascunho) {
  const modelo=modelos[p.modelo];
  return `<div class="palco">${aparelho(p.modelo,p.categorias[0]||'f1',segundo,p.layout)}</div>
    <div class="controle"><div class="legenda"><b>${modelo.nome} · ${layouts[p.layout].nome}</b><small>${modelo.resumo}</small></div>
      ${acao('play',tocando?'Pausar':'Simular volta',tocando?'pause':'play','botao simular')}</div>`;
}
let visualizando;
function atualizarPrevia() {
  const p=visualizando||rascunho, cat=p.categorias[0]||'f1';
  const d=dadosDaVolta(segundo,cat);
  document.querySelectorAll('.bancada .moldura,.expandida .moldura').forEach(m=>{
    m.querySelector('.vidro').innerHTML=telaTFT(p.modelo,cat,segundo,p.layout);
    m.querySelectorAll('.leds i').forEach((led,i)=>led.classList.toggle('aceso',i<d.nivel));
  });
}
setInterval(()=>{
  if (tocando && !document.hidden && !revisao.open && (secao==='painel' && !janela.open || janela.open && janela.classList.contains('expandida'))) {
    segundo=(segundo+.1)%60;
    atualizarPrevia();
  }
},100);
function catalogo() {
  dialogo('Modelos do GitHub',`<p>Modelos registrados em <strong>DouglasBohmer/Dashboard_G29</strong>. Os dois foram criados para o F1 25 na categoria Fórmula 1.</p>
    ${Object.entries(modelos).map(([id,m])=>`<div class="item"><div><b>${m.nome}</b><small>${m.arquivo}</small></div>${acao('escolher:'+id,'Escolher',null,'botao compacto')}</div>`).join('')}
    ${nota('O catálogo é uma cópia local. Associar um perfil a outro jogo ou categoria permite testar a configuração, mas ainda requer integração no firmware.')}`,
    acao('fechar','Fechar catálogo'));
}
function salvarPerfil() {
  const p=rascunho, nome=p.nome.trim();
  const erro=$('#form-perfil .erro');
  if (!nome) { erro.textContent='Dê um nome ao perfil.'; return; }
  if (!p.categorias.length || !p.jogos.length) { erro.textContent='Escolha pelo menos uma categoria e um jogo.'; return; }
  if (estado.perfis.some(a=>a.id!==p.id && a.nome.toLocaleLowerCase()===nome.toLocaleLowerCase())) {
    erro.textContent='Já existe um perfil com esse nome.'; return;
  }
  const novo={...copia(p),nome,id:p.id||'p'+Date.now()};
  if (p.id) estado.perfis=estado.perfis.map(a=>a.id===p.id?novo:a);
  else estado.perfis.push(novo);
  salvar(); rascunho=novoPerfil(); filtro='';
  ir('perfis'); avisar('Perfil salvo. Use Aplicar atualização para enviá-lo ao G29.');
}
function iniciarEdicao(id,forcar=false) {
  if (alterado() && !forcar) {
    confirmar('Descartar rascunho?', '<p>O perfil em edição tem alterações que ainda não foram salvas.</p>', 'substituir:'+(id||''),'Descartar e abrir');
    return;
  }
  rascunho=id?copia(localizar(id)):novoPerfil();
  ir('painel');
}
function paginaPerfis() {
  const lista=estado.perfis.filter(p=>!filtro || p.jogos.includes(filtro));
  return `<section class="caixa lista-perfis">
    <div class="linha"><h2>${icone('layers')}${quantos(estado.perfis.length,'perfil salvo','perfis salvos')}</h2>
    <div class="filtros">
      ${exemplos.some(p=>!localizar(p.id))?acao('exemplos','Adicionar exemplos','plus','link'):''}
      <select id="filtro" aria-label="Filtrar por jogo"><option value="">Todos os jogos</option>${opcoes(jogos,filtro)}</select>
    </div></div>
    ${lista.length?`<div class="registros">${lista.map(p=>`
      <article class="perfil">
        <div class="identidade"><div><b>${escapar(p.nome)}</b><small>${modelos[p.modelo].nome} · ${layouts[p.layout].nome}</small></div>
        ${selo(emUso(p)?'Enviado':'Pendente',emUso(p))}</div>
        <div><small>Categorias</small>${nomes(p.categorias,categorias)}</div>
        <div><small>Jogos</small>${nomes(p.jogos,jogos)}</div>
        <div class="ferramentas">${soIcone('verPerfil:'+p.id,'Ver perfil '+escapar(p.nome),'eye')}
          ${acao('editarPerfil:'+p.id,'Editar','pencil','botao compacto')}
          ${soIcone('apagarPerfil:'+p.id,'Excluir perfil '+escapar(p.nome),'trash-2')}</div>
      </article>`).join('')}</div>`:
      `<div class="vazio">${icone('layers',32)}<h3>${filtro?'Nenhum perfil para esse jogo':'Crie seu primeiro perfil'}</h3>
        <p>${filtro?'Escolha outro jogo ou limpe o filtro.':'Combine um modelo com as categorias e os jogos em que pretende usá-lo.'}</p>
        ${filtro?acao('semFiltro','Limpar filtro'):acao('novoPerfil','Criar Display','plus','botao primario')}</div>`}
    </section>
    ${estado.perfis.length||estado.envio?`<div class="faixa-envio"><span>${icone('cpu',20)}${pendente()?'Há alterações salvas para enviar ao G29.':'Todos os cadastros estão sincronizados.'}</span>${enviar('botao primario')}</div>`:''}`;
}
function verPerfil(p) {
  visualizando=p;
  dialogo(escapar(p.nome),`<div class="visual-dispositivo"><div class="palco">${aparelho(p.modelo,p.categorias[0],0,p.layout)}</div></div>
    ${ficha([['Modelo',modelos[p.modelo].nome],['Layout',layouts[p.layout].nome],['Categorias',nomes(p.categorias,categorias)],['Jogos',nomes(p.jogos,jogos)],['Estado',emUso(p)?'Enviado':'Pendente']])}`,
    acao('fechar','Voltar')+acao('editarPerfil:'+p.id,'Editar perfil','pencil','botao primario'));
}

function interruptor(chave,titulo,ajuda) {
  return `<label class="alternar">${icone('activity',18)}<span>${titulo}<small>${ajuda}</small></span>
    <input type="checkbox" data-campo="${chave}" role="switch" aria-label="${titulo}" ${dados('f125')[chave]?'checked':''}><i></i></label>`;
}
function camposF1(d) {
  return `<div class="grade-dados">
    <label>Porta UDP<input type="number" min="1" max="65535" data-campo="porta" required value="${escapar(d.porta)}"></label>
    <label>Taxa de envio<select data-campo="taxa">${[20,60].map(n=>opcao(n,n+' Hz',d.taxa)).join('')}</select></label>
    <label>Endereço IP UDP<input data-campo="ip" placeholder="${rede()?ip():'Automático'}" value="${escapar(d.ip)}" maxlength="15"><small>Em branco, usa o IP do display.</small></label>
    <label>Formato UDP<input value="2025" readonly><small>Formato aceito pelo código atual.</small></label>
    </div>
    ${interruptor('udp','Telemetria UDP','Receber dados do jogo')}
    ${interruptor('broadcast','Modo de transmissão','Broadcast')}
    <div class="linha acesso-atalhos"><span>Atalhos do volante<small>${quantos(estado.atalhos.filter(a=>a.acao!=='Nenhuma').length,'ação configurada','ações configuradas')}</small></span>
      ${acao('atalhos','Configurar atalhos','gamepad-2','botao compacto')}</div>`;
}
function paginaDados() {
  const d=dados(jogoAtual), f1=jogoAtual==='f125';
  return `<div class="duas dados">
    <form class="caixa" id="form-dados">
      <div class="linha"><h2>${icone('gamepad-2')}Configuração do jogo</h2>
      <span id="estado-dados">${dadosAlterados(jogoAtual)?selo('Rascunho',false):estado.dados[jogoAtual]?selo('Cadastrado'):selo('Sem cadastro',false)}</span></div>
      <label>Jogo<select id="jogo-dados">${opcoes(jogos,jogoAtual)}</select></label>
      ${f1?camposF1(d):nota('Os campos de '+jogos[jogoAtual]+' ainda não foram definidos. Cadastre os dados que quiser experimentar neste jogo.')}
      <div class="linha personalizados"><b>${f1?'Campos adicionais':'Dados de '+jogos[jogoAtual]}</b>${acao('campo','Adicionar campo','plus','link')}</div>
      ${d.campos.map((c,i)=>`<div class="extra"><label>Campo<input required data-extra="nome" data-i="${i}" maxlength="64" value="${escapar(c.nome)}" placeholder="Nome do campo"></label>
        <label>Valor<input required data-extra="valor" data-i="${i}" maxlength="128" value="${escapar(c.valor)}" placeholder="Valor"></label>
        ${soIcone('removerCampo:'+i,'Remover campo '+(i+1),'trash-2')}</div>`).join('')}
      <div class="erro" role="alert"></div>
      <div class="botoes">${acao('restaurar',f1?'Restaurar padrão':'Descartar alterações',null,'link')}${botaoSalvar('Salvar dados')}</div>
    </form>
    <div class="pilha">
      ${caixa('Dados cadastrados','database',Object.entries(jogos).map(([id,nome])=>`<button class="item jogo-dados" data-acao="abrirDados:${id}" aria-pressed="${id===jogoAtual}">
        <b>${nome}</b>${dadosAlterados(id)?selo('Rascunho',false):estado.dados[id]?selo('Cadastrado'):selo('Sem dados',false)}${icone('chevron-right',15)}</button>`).join(''))}
      ${caixa(f1?'Ajustes no F1 25':'Sobre os campos','info',f1?
        '<p>Confira os valores em Configurações → Telemetria no F1 25. O envio ao display não altera as opções do jogo.</p>':
        '<p>Os campos são exclusivos deste jogo. A interpretação dos dados no ESP32 depende de uma integração futura.</p>')}
    </div>
  </div>`;
}
function salvarDados() {
  const d=copia(dados(jogoAtual)), erro=$('#form-dados .erro');
  if (jogoAtual==='f125') {
    d.ip=d.ip.trim();
    if (d.ip && (d.ip.split('.').length!==4 || d.ip.split('.').some(n=>!/^\d{1,3}$/.test(n) || +n>255))) {
      erro.textContent='Informe um IPv4 válido ou deixe o campo vazio.';return;
    }
  }
  const nomes=new Set();
  for (const c of d.campos) {
    c.nome=c.nome.trim(); c.valor=c.valor.trim();
    if (!c.nome || !c.valor || nomes.has(c.nome.toLowerCase())) {
      erro.textContent='Preencha cada valor e use nomes diferentes para os campos.'; return;
    }
    nomes.add(c.nome.toLowerCase());
  }
  if (jogoAtual!=='f125' && !d.campos.length) {
    if (estado.dados[jogoAtual]) {
      confirmar('Remover dados de '+jogos[jogoAtual]+'?', '<p>Os perfis associados a este jogo serão mantidos.</p>','removerDados','Remover dados','trash-2',true);
    } else erro.textContent='Adicione um campo antes de salvar.';
    return;
  }
  estado.dados[jogoAtual]=d;
  delete formularios[jogoAtual];
  concluir('Dados de '+jogos[jogoAtual]+' salvos para a próxima atualização.');
}

function resumoPacote(pacote) {
  const {perfis,dados,redes,atalhos=[]}=pacote;
  return `<div class="resumo-envio">
    <details ${perfis.length && perfis.length<=3?'open':''}><summary>${icone('layers',17)}${quantos(perfis.length,'perfil de display','perfis de display')}</summary>
      ${perfis.map(p=>`<div><b>${escapar(p.nome)} · ${modelos[p.modelo].nome} · ${layouts[p.layout].nome}</b><small>${nomes(p.categorias,categorias)} · ${nomes(p.jogos,jogos)}</small></div>`).join('')||'<small>Nenhum perfil salvo.</small>'}</details>
    <details><summary>${icone('gamepad-2',17)}Dados de ${quantos(Object.keys(dados).length,'jogo')}</summary>
      ${Object.entries(dados).map(([id,d])=>`<div><b>${jogos[id]}</b>
        ${id==='f125'?`<small>UDP ${d.udp?'ativo':'inativo'} · ${d.ip||'IP automático'} · Porta ${d.porta} · ${d.taxa} Hz · Formato ${d.formato}</small>
        <small>Broadcast ${d.broadcast?'ativo':'inativo'}</small>`:''}
        ${d.campos.map(c=>`<small>${escapar(c.nome)} · ${escapar(c.valor)}</small>`).join('')}</div>`).join('')}</details>
    <details><summary>${icone('gamepad-2',17)}Atalhos do F1 25</summary>
      ${atalhos.map((a,i)=>a.acao==='Nenhuma'?'':`<div>UDP ${i+1} · ${funcoes[a.acao]} ${escapar(a.tecla)}</div>`).join('')||'<small>Sem atalhos.</small>'}</details>
    <details><summary>${icone('wifi',17)}${quantos(redes.length,'rede Wi-Fi','redes Wi-Fi')}</summary>
      ${redes.map(r=>`<div>${escapar(r.nome)} · ${r.seguranca}</div>`).join('')||'<small>Nenhuma rede salva.</small>'}</details>
  </div>`;
}
function paginaFirmware() {
  const alvo=versoes.find(v=>v.id===versaoAlvo);
  const ultimo=estado.envio;
  return `<div class="duas">
    <div class="pilha">${caixa('Firmware do G29','cpu',`
      <div class="versao"><span>Versão instalada</span><strong>v${estado.versao}</strong></div>
      ${ficha([['Dispositivo','ESP32 WROOM'],['Conexão',canal()||'Desconectado'],['Origem','<a href="https://github.com/DouglasBohmer/Dashboard_G29/releases" target="_blank" rel="noopener noreferrer">Dashboard_G29 '+icone('external-link',14)+'</a>']])}
      <label>Versão para instalar<select id="versao">${versoes.map((v,i)=>opcao(v.id,'v'+v.id+(!i?' · Mais recente':'')+(v.id===estado.versao?' · Instalada':''),versaoAlvo)).join('')}</select></label>
      <p class="texto-versao">${alvo.notas}</p>
      ${nota((consultado?'Busca simulada concluída. ':'')+'Versões de exemplo. A atualização pode reenviar os cadastros mesmo com a versão atual.','flask-conical')}`)}
      ${caixa('Firmware de teste · F1 25','cpu',`<p>Exporte os perfis de F1 e F2 na ordem salva e as 12 ações UDP para compilar com o ambiente perfis_teste. Sem redes ou senhas.</p>
        ${acao('exportarPerfis','Exportar perfis para o ESP32','download','link destaque')}`)}
    </div>
    <div class="pilha">
      ${caixa('Conteúdo da atualização','package',`<p>O firmware leva todos os perfis, os dados de cada jogo e as redes salvas ao display.</p>
        ${resumoPacote(pacoteAtual())}
        ${enviar('botao primario largura-total')}`,selo(pendente()?'Envio pendente':'Sincronizado',!pendente()))}
      ${ultimo?caixa('Última atualização','history',`<p>v${ultimo.versao} · ${ultimo.canal} · ${ultimo.data}</p>
        ${acao('historico','Ver conteúdo enviado','eye','link destaque')}`):''}
    </div>
  </div>`;
}
function confirmarAtualizacao() {
  if (precisaConexao()) return;
  const incompleto=alterado() || Object.keys(jogos).some(dadosAlterados);
  confirmar('Aplicar atualização',`<p>O firmware v${versaoAlvo} vai substituir os cadastros do G29 por este conjunto completo via ${canal()}.</p>
    ${resumoPacote(pacoteAtual())}
    ${incompleto?nota('Há rascunhos não salvos. Cancele e salve as alterações para incluí-las.','triangle-alert'):''}
    ${nota('Simulação local. As senhas de teste são descartadas. Nenhum dado é enviado ao GitHub ou ao aparelho.','flask-conical')}`,
    'gravar','Confirmar envio','upload');
}
function atualizarFirmware() {
  const envio={versao:versaoAlvo,canal:canal(),pacote:copia(pacoteAtual())};
  progresso('Aplicando atualização',['Lendo a versão selecionada…','Reunindo todos os perfis e dados salvos…','Preparando o firmware…','Transferindo por '+envio.canal+'…','Reiniciando o ESP32…','Reconectando ao G29…'],()=>{
    estado.versao=envio.versao;
    estado.envio={...envio,data:new Date().toLocaleString('pt-BR')};
    avisar('Atualização simulada concluída. Todos os cadastros foram enviados.');
  });
}
