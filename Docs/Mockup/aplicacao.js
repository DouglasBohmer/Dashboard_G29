'use strict';

const $ = seletor => document.querySelector(seletor);
const janela = $('#janela'), revisao = $('#revisao');
const chave = 'g29.mockup.2';
const escapar = valor => String(valor ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icone = (nome,tamanho=18) => `<svg class="icone" width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" aria-hidden="true">${icones[nome]}</svg>`;
const acao = (comando, texto, simbolo, estilo='botao', extra='') =>
  `<button type="button" class="${estilo}" data-acao="${comando}" ${extra}>${simbolo?icone(simbolo):''}${texto}</button>`;
const soIcone = (cmd,titulo,simbolo,extra='') => acao(cmd,'',simbolo,'quadrado',`title="${titulo}" aria-label="${titulo}" ${extra}`);
const marca = `<svg width="41" height="26" viewBox="0 0 48 30" fill="currentColor" aria-hidden="true"><path d="M0 27 14 3h6L6 27zm10 0L24 3h9L19 27zm13 0L37 3h11L34 27z"/></svg>`;
let local = true;
const inicial = {
  perfis:copia(exemplos), atalhos:copia(atalhosOriginais), dados:{f125:copia(padraoF1)}, envio:null,
  usb:true, vinculado:true, wifi:true, redes:[{nome:'Box_29', seguranca:'WPA2'}],
  versao:'1.0.0', analises:{}, detalhes:{}
};
let estado;
try {
  const salvo=JSON.parse(localStorage.getItem(chave));
  estado={...inicial,...salvo};
  if (salvo && !salvo.atalhos && salvo.dados?.f125?.touchpad===false) estado.atalhos[0].acao='Nenhuma';
  for (const p of [...estado.perfis,...(estado.envio?.pacote.perfis||[])]) p.layout ??= 'classico';
  delete estado.dados.f125.touchpad;
  // Preserve as redes fictícias e os comentários de quem abriu o protótipo anterior.
  if (!salvo) {
    const anterior=JSON.parse(localStorage.getItem('g29.mockup.1'));
    if (anterior) {
      for (const k of ['redes','wifi','usb','vinculado','analises','detalhes','versao']) {
        if (anterior[k]!==undefined) estado[k]=anterior[k];
      }
      estado.dados.f125.porta=anterior.porta||20777;
      estado.dados.f125.taxa=anterior.taxa||60;
    }
  }
}
catch { estado = {...inicial}; local = false; }
function salvar() {
  try { localStorage.setItem(chave,JSON.stringify(estado)); }
  catch { local = false; }
}
function secaoAtual() {
  const nome = location.hash.slice(1);
  return Object.hasOwn(secoes,nome) ? nome : 'painel';
}
let secao = secaoAtual(), tocando = false, segundo = 0, temporizador;
let versaoAlvo = versoes[0].id, consultado = false, buscando = false;
let simulando = false;
const rede = () => estado.vinculado && estado.wifi && estado.redes[0];
const canal = () => rede() ? 'Wi-Fi' : estado.usb ? 'USB' : '';
const ip = () => rede() ? '192.168.0.29' : 'Sem rede';
const origem = () => canal()==='Wi-Fi' ? escapar(rede().nome) : estado.usb ? 'COM3' : 'Sem conexão';
const totalSecoes = Object.keys(secoes).length;
const analise = () => estado.analises[secao] || {};
const contagem = () => Object.values(estado.analises).filter(a=>a.status==='aprovado').length;
const pendencias = () => Object.values(estado.analises).filter(a=>a.status==='alterar').length;

function avisar(texto) {
  clearTimeout(temporizador);
  $('#aviso').textContent = texto;
  $('#aviso').classList.add('visivel');
  temporizador = setTimeout(()=>$('#aviso').classList.remove('visivel'),3900);
}
function ir(destino) {
  if (janela.open) janela.close();
  if (revisao.open) revisao.close();
  if (destino === secao) renderizar();
  else location.hash = destino;
}
window.addEventListener('hashchange',()=>{
  if (janela.open) janela.close();
  if (revisao.open) revisao.close();
  secao = secaoAtual();
  selecionado='';
  tocando = false;
  visualizando = null;
  segundo = 0;
  renderizar();
  window.scrollTo(0,0);
  $('h1').focus({preventScroll:true});
});
function revisarBotao() {
  const a = analise().status;
  return acao('revisar',a==='aprovado'?'Tela aprovada':a==='alterar'?'Ajustes pedidos':'Revisar tela',
    a==='aprovado'?'circle-check':a==='alterar'?'pencil':'message-square-text','botao revisar '+(a||''));
}
function renderizar() {
  const titulo=secao==='painel' && rascunho.id?'Editar Display':secoes[secao][1];
  document.title = 'G29 Dash · '+titulo;
  $('#cabecalho').innerHTML = `<div class="largura barra">
    <a class="marca" href="#painel" aria-label="G29 Dash · Painel">${marca}<b>G29<span>DASH</span></b></a>
    <nav aria-label="Principal">${Object.entries(secoes).map(([id,[nome,,simbolo]]) =>
      `<a href="#${id}" ${secao===id?'aria-current="page"':''}>${icone(simbolo,17)}${nome}${id==='firmware' && (pendente()||estado.versao!==versoes[0].id) ? '<i class="ponto"></i>':''}</a>`).join('')}</nav>
    ${revisarBotao()}</div>`;
  const status = `<button type="button" class="estado" data-acao="ir:conexao">
    <i class="ponto ${canal()?'ok':'off'}"></i><strong>G29 ${canal()?'conectado':'desconectado'}</strong>
    ${canal()?`<span>${icone(rede()?'wifi':'usb',16)}${canal()}</span>`:''}${icone('chevron-right',15)}</button>`;
  const acoes = {
    painel: status + enviar(),
    sessao: acao('ir:perfis','Gerenciar perfis','layers'),
    perfis: acao('ir:sessao','Simular sessão','activity')+acao('novoPerfil','Criar Display','plus','botao primario'),
    dados: status + enviar(),
    conexao: acao('detectar','Buscar display','scan-line'),
    redes: acao('adicionar','Adicionar rede','plus','botao primario'),
    firmware: acao('verificar','Buscar atualizações','refresh-cw')
  };
  $('#conteudo').innerHTML = `<div class="largura">
    <div class="titulo"><div><h1 tabindex="-1">${titulo}</h1><span class="etiqueta">Protótipo</span></div>
    <div class="acoes">${acoes[secao]}</div></div>
    ${({painel:paginaCriar,perfis:paginaPerfis,sessao:paginaSessao,dados:paginaDados,conexao:paginaConexao,redes:paginaRedes,firmware:paginaFirmware})[secao]()}</div>`;
  $('#rodape').innerHTML = `<div class="largura base"><span>${icone('flask-conical',15)}${local?'Dados e conexão simulados. Nenhuma alteração no aparelho.':'Sem armazenamento local. Exporte a revisão antes de sair.'}</span>
    ${acao('resumo',`Revisões · ${contagem()}/${totalSecoes} aprovadas`+icone('arrow-up-right',15),'','link')}</div>`;
}
function caixa(titulo,simbolo,corpo,extra='') {
  return `<section class="caixa"><div class="linha"><h2>${icone(simbolo,20)}${titulo}</h2>${extra}</div>${corpo}</section>`;
}
function ficha(pares) {
  return `<dl>${pares.map(([k,v])=>`<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
}
const nota = (mensagem,simbolo='info') => `<div class="nota">${icone(simbolo,17)}<span>${mensagem}</span></div>`;
const selo = (nome,ativo=true) => `<span class="selo ${ativo?'ativo':''}">${nome}</span>`;
function paginaConexao() {
  const conectado = canal();
  const ativo = estado.envio?.pacote.perfis[0];
  const instrucao = !estado.vinculado
    ? 'Conecte o cabo USB ao PC para detectar o ESP32 pela primeira vez.'
    : rede() ? 'O display está acessível pela rede local. O cabo USB é opcional.'
    : conectado ? 'Você pode configurar o display pelo cabo. Conecte o Wi-Fi para receber os dados do jogo.'
    : 'Conecte o cabo USB ou restabeleça o Wi-Fi para acessar o display.';
  return `<div class="duas">
    <div class="pilha">${caixa('G29 · ESP32 WROOM','monitor',`
      <div class="visual-dispositivo"><div class="palco">${aparelho(ativo?.modelo||'principal',ativo?.categorias[0]||'f1',0,ativo?.layout)}</div></div>
      ${ficha([['Display','TFT 3,2″ · 320 × 240'],['Firmware','v'+estado.versao],['Perfis enviados',estado.envio?estado.envio.pacote.perfis.length:'Nenhum envio simulado'],['Acesso',conectado ? conectado+' · '+origem() : 'Indisponível']])}
      ${estado.envio?acao('historico','Ver conteúdo enviado','history','botao largura-total'):acao('ir:perfis','Ver perfis','layers','botao largura-total')}`,
      selo(conectado?'Conectado':'Desconectado',conectado))}</div>
    <div class="pilha">
      ${caixa('Conexão automática','plug-zap',`<p>${instrucao}</p>
        <div class="item">${icone('usb',23)}<div><b>Cabo USB</b><small>${estado.usb?'COM3 · '+(rede()?'Reserva':'Em uso'):'Desconectado'}</small></div>
          ${acao('usb',estado.usb?'Desconectar USB':'Conectar USB',null,'botao compacto '+(estado.vinculado?'':'primario'))}</div>
        <div class="item">${icone('wifi',23)}<div><b>Wi-Fi</b><small>${rede()?origem()+' · '+ip():estado.redes.length?'Desconectado':'Sem rede configurada'}</small></div>
          ${estado.redes.length?acao('wifi',rede()?'Simular queda':'Restabelecer',null,'botao compacto'):acao('ir:redes','Configurar Wi-Fi',null,'botao compacto',estado.vinculado?'':'disabled')}</div>
        ${acao('ir:redes','Gerenciar redes Wi-Fi'+icone('arrow-right',16),'','link destaque')}`)}
      ${caixa('Primeiro acesso','route',`<ol class="passos">
        <li>Conecte o G29 por USB e aguarde a detecção.</li>
        <li>Cadastre uma rede Wi-Fi de 2,4 GHz.</li>
        <li>Use o Wi-Fi no dia a dia e o USB como reserva.</li></ol>
        ${acao('primeiro','Simular primeiro acesso','rotate-ccw','botao largura-total')}`)}
    </div></div>`;
}
const vizinhas = ['Garagem_2G','Paddock','Box_29','Oficina'];
function paginaRedes() {
  const lista = estado.redes.map((r,i)=>`<div class="item rede">
    ${icone(rede() && !i?'wifi':'wifi-low',21)}<div><b>${escapar(r.nome)}</b><small>${r.seguranca} · ${!i?'Prioritária':'Prioridade '+(i+1)}</small></div>
    ${!i && rede()?selo('Conectada'):acao('usar:'+i,'Conectar','','botao compacto')}
    ${soIcone('editar:'+i,'Editar rede '+(i+1),'pencil')}${soIcone('excluir:'+i,'Excluir rede '+(i+1),'trash-2')}</div>`).join('');
  const perto = vizinhas.filter(nome=>!estado.redes.some(r=>r.nome===nome));
  return `<div class="duas">
    <div class="pilha">
    ${caixa('Redes salvas','wifi',`
      ${lista||'<p>Nenhuma rede cadastrada. Escolha uma rede disponível ou adicione o nome manualmente.</p>'}
      ${nota('O display tenta as redes na ordem da lista. Ao conectar outra rede, ela passa para o topo.')}`)}
    ${caixa('Redes disponíveis','radio',`
      ${buscando?'<p role="status">Buscando redes de 2,4 GHz…</p>':perto.map((nome,i)=>`<div class="item">${icone(i?'wifi-high':'wifi',21)}<div><b>${nome}</b><small>2,4 GHz · WPA2</small></div>${acao('adicionar:'+nome,'Conectar','','botao compacto')}</div>`).join('')||'<p>Todas as redes encontradas já estão salvas.</p>'}`,
      acao('buscarRedes','Buscar','refresh-cw','link',buscando?'disabled':''))}
    </div>
    <div class="pilha">
      ${caixa('Rede do display','router',`
        ${ficha([['Rede atual',rede()?origem():'Desconectado'],['Frequência','2,4 GHz'],['IP do display',ip()],['Acesso ao painel',canal()||'Indisponível']])}
        ${rede()?acao('copiar','Copiar endereço IP','copy','botao largura-total'):acao('ir:conexao','Ver conexão','cable','botao largura-total')}`)}
      ${caixa('Telemetria','activity',`
        <p>O ESP32 e o PC ou console precisam se comunicar pela mesma rede local.</p>
        ${nota('Use apenas dados fictícios no protótipo. Nenhuma senha é salva ou enviada.','lock-keyhole')}`)}
    </div></div>`;
}
function dialogo(titulo,conteudo,acoes='',classe='') {
  janela.className = classe;
  janela.innerHTML = `<div class="topo-janela"><h2 id="titulo-janela">${titulo}</h2>${soIcone('fechar','Fechar','x')}</div>
    <div class="corpo">${conteudo}</div>
    ${acoes?`<div class="botoes">${acoes}</div>`:''}
    <div class="pe-janela">${acao('revisar','Revisar esta tela','message-square-text','link')}</div>`;
  if (!janela.open) janela.showModal();
}
function confirmar(titulo,mensagem,cmd,texto,simbolo='check',perigo=false) {
  dialogo(titulo,mensagem,acao('fechar','Cancelar')+acao(cmd,texto,simbolo,'botao '+(perigo?'perigo':'primario')));
}
function precisaConexao() {
  if (canal()) return false;
  confirmar('Display desconectado','<p>Conecte o cabo USB ou restabeleça a conexão Wi-Fi do display para continuar.</p>','ir:conexao','Ver conexão','cable');
  return true;
}
function abrirRede(indice,nome='') {
  if (precisaConexao()) return;
  const r = estado.redes[indice];
  dialogo(r?'Editar rede':'Adicionar rede Wi-Fi',`
    <form id="form-rede" autocomplete="off" data-indice="${indice}">
      ${nota('Use uma senha fictícia. Ela será descartada ao fechar a janela.','lock-keyhole')}
      <label>Nome da rede (SSID)<input required autocomplete="off" maxlength="32" id="ssid" placeholder="Nome da rede de 2,4 GHz" value="${escapar(r?.nome||nome)}"></label>
      <label>Segurança<select id="seguranca">${['WPA2','WPA legado','Aberta'].map(s=>`<option ${r?.seguranca===s?'selected':''}>${s}</option>`).join('')}</select></label>
      <label id="campo-senha" ${r?.seguranca==='Aberta'?'hidden':''}>Senha de teste
        <span class="senha"><input type="password" autocomplete="new-password" id="senha" placeholder="${r?'Em branco para manter':'Exemplo fictício'}" maxlength="63" ${r?'':'required'}>
        ${soIcone('olho','Mostrar senha','eye')}</span>
      </label>
      <div class="erro" role="alert"></div>
      <div class="botoes">${acao('fechar','Cancelar')}<button class="botao primario">${icone('wifi')}${r?'Salvar e conectar':'Conectar'}</button></div>
    </form>`);
}
janela.addEventListener('close',()=>{ if (!janela.open) { janela.replaceChildren(); visualizando=null; } });
function progresso(titulo,etapas,terminar) {
  simulando = true;
  janela.className = '';
  janela.innerHTML = `<h2 id="titulo-janela">${titulo}</h2><p id="etapa" role="status"></p><progress max="${etapas.length}" value="0"></progress><small>Simulação local</small>`;
  if (!janela.open) janela.showModal();
  let indice = 0;
  const avancar = ()=>{
    if (!janela.open || !$('#etapa')) {simulando=false; return;}
    if (indice===etapas.length) {
      simulando = false;
      janela.close();
      terminar();
      salvar();
      renderizar();
      return;
    }
    $('#etapa').textContent = etapas[indice++];
    $('progress').value = indice;
    setTimeout(avancar,550);
  };
  avancar();
}
janela.addEventListener('cancel',e=>{if (simulando) e.preventDefault();});

const estadosRevisao = {aprovado:'Aprovada',alterar:'Alterações pedidas',pendente:'Pendente'};
function abrirRevisao(resumo=false, detalhe) {
  const tituloAtual = secoes[secao][1];
  const janelaAtual = janela.open ? $('#titulo-janela').textContent : '';
  const contexto = secao==='painel' ? (rascunho.nome.trim() || modelos[rascunho.modelo].nome)+' · '+layouts[rascunho.layout].nome : secao==='dados'?jogos[jogoAtual]:'';
  const opcoes = [...new Set(['',contexto,janelaAtual==='Prévia do display'?'':janelaAtual,
    ...Object.keys(estado.detalhes[secao]||{})].filter((v,i)=>!i||v))];
  const escolhido = detalhe ?? (janelaAtual==='Prévia do display' ? contexto : janelaAtual);
  const a = escolhido ? estado.detalhes[secao]?.[escolhido]||{} : analise();
  revisao.dataset.detalhe=escolhido;
  revisao.innerHTML = `<div class="topo-janela"><h2 id="titulo-revisao">${resumo?'Revisão do protótipo':'Revisar tela'}</h2>
    ${soIcone('fecharRevisao','Fechar revisão','x')}</div>
    ${resumo?`<p>${contagem()} de ${totalSecoes} telas aprovadas · ${pendencias()} com ajustes solicitados</p>
      <div class="lista-revisao">${Object.entries(secoes).map(([id,[,titulo,simbolo]])=>{
        const status = estado.analises[id]?.status||'pendente';
        const extras=Object.values(estado.detalhes[id]||{});
        const ajustes=extras.filter(n=>n.status==='alterar').length;
        return `<button type="button" data-acao="verRevisao:${id}">${icone(simbolo)}<span>${titulo}<small class="${status}">${estadosRevisao[status]}</small>
          ${extras.length?`<small>Revisões específicas · ${extras.length} (${ajustes} com ajustes)</small>`:''}</span>${icone('chevron-right')}</button>`;
      }).join('')}</div>
      ${nota('As decisões ficam neste navegador. Exporte o arquivo para compartilhar os comentários. Ele não inclui redes nem senhas.')}
      <div class="botoes">${acao('exportar','Exportar revisão','download','botao primario largura-total')}</div>`:
      `<div class="contexto"><strong>${tituloAtual}</strong>
      ${opcoes.length>1?`<label class="escopo">O que você quer avaliar?
        <select id="escopo">${opcoes.map(opcao=>{
          const dado = opcao ? estado.detalhes[secao]?.[opcao] : analise();
          return `<option value="${escapar(opcao)}" ${opcao===escolhido?'selected':''}>${escapar(opcao||'Toda a tela')}${dado?.status==='aprovado'?' ✓':dado?.status==='alterar'?' · Ajustes':''}</option>`;
        }).join('')}</select></label>`:''}
        <small class="${a.status||''}">${estadosRevisao[a.status||'pendente']}</small></div>
      <label for="comentario">O que você quer mudar nesta tela?</label>
      <textarea maxlength="4000" id="comentario" rows="5" placeholder="Descreva o ajuste e onde ele deve aparecer…">${escapar(a.texto)}</textarea>
      <div class="erro" role="alert"></div>
      <div class="botoes decisao">${acao('avaliar:alterar','Pedir ajustes','pencil')}${acao('avaliar:aprovado','Aprovar tela','check','botao primario')}</div>
      <div class="linha revisao-links">${acao('resumo','Ver todas as telas','list-checks','link')}
      ${a.status && a.status!=='pendente'?acao('avaliar:pendente','Desfazer decisão',null,'link'):''}</div>`}
    ${local?'':nota('O navegador bloqueou o armazenamento local. Exporte antes de sair.')}`;
  if (!revisao.open) revisao.showModal();
}
function exportar() {
  const relatorio = ['# G29 Dash · Revisão do protótipo',new Date().toLocaleDateString('pt-BR'),''];
  for (const [id,[,titulo]] of Object.entries(secoes)) {
    const a = estado.analises[id]||{};
    relatorio.push('## '+titulo,estadosRevisao[a.status||'pendente']);
    if (a.texto) relatorio.push(a.texto);
    relatorio.push('');
    for (const [parte,avaliacao] of Object.entries(estado.detalhes[id]||{})) {
      relatorio.push('### '+parte,estadosRevisao[avaliacao.status]);
      if (avaliacao.texto) relatorio.push(avaliacao.texto);
      relatorio.push('');
    }
  }
  const url = URL.createObjectURL(new Blob(['\uFEFF'+relatorio.join('\r\n')],{type:'text/plain;charset=utf-8'}));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'revisao-g29.txt';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
}

function concluir(texto) {
  if (janela.open) janela.close();
  salvar();
  renderizar();
  if (texto) avisar(texto);
}
function usarRede(redeNova,indice) {
  if (indice>=0) estado.redes.splice(indice,1);
  estado.redes.unshift(redeNova);
  estado.wifi = true;
  concluir('Wi-Fi conectado na simulação.');
}
document.addEventListener('submit',e=>{
  e.preventDefault();
  if (e.target.id==='form-rede') {
    const indice = Number(e.target.dataset.indice);
    const nome = $('#ssid').value.trim();
    const erro = $('#form-rede .erro');
    if (!nome || new TextEncoder().encode(nome).length>32) {
      erro.textContent='Informe um nome de rede de até 32 bytes.'; return;
    }
    if (estado.redes.some((r,i)=>i!==indice && r.nome===nome)) {
      erro.textContent='Essa rede já está cadastrada. Edite a rede salva.'; return;
    }
    $('#senha').value='';
    usarRede({nome,seguranca:$('#seguranca').value},indice);
  }
  if (e.target.id==='form-dados') salvarDados();
  if (e.target.id==='form-perfil') salvarPerfil();
  if (e.target.id==='form-atalhos') salvarAtalhos();
});
function lerEntrada(e) {
  const t=e.target;
  if (t.id==='nome-perfil') rascunho.nome=t.value;
  if (t.dataset.campo) {
    const campo=t.dataset.campo;
    dados(jogoAtual)[campo]=t.type==='checkbox'?t.checked:
      ['porta','taxa'].includes(campo)?(t.value===''?'':Number(t.value)):t.value;
  }
  if (t.dataset.extra) dados(jogoAtual).campos[+t.dataset.i][t.dataset.extra]=t.value;
  if (t.dataset.extra || t.dataset.campo) {
    const mudou=dadosAlterados(jogoAtual);
    const temDados=!!estado.dados[jogoAtual];
    const situacao=mudou?'Rascunho':temDados?'Cadastrado':'Sem dados';
    $('#estado-dados').innerHTML=selo(situacao,!mudou && temDados);
    $('.jogo-dados[aria-pressed=true] .selo').outerHTML=selo(situacao,!mudou && temDados);
  }
}
document.addEventListener('input',lerEntrada);
function selecionarModelo(id) {
  rascunho.modelo=id;
  $('#modelo').value=id;
  $('.bancada .legenda b').textContent=modelos[id].nome+' · '+layouts[rascunho.layout].nome;
  $('.estilos-layout').innerHTML=opcoesLayout();
  $('.bancada .legenda small').textContent=modelos[id].resumo;
  atualizarPrevia();
}
document.addEventListener('keydown',e=>{
  const grupo=e.target.closest('.multiplo');
  if (e.key==='Escape') { fecharListas(); if (grupo) grupo.querySelector('.abrir').focus(); return; }
  if (!grupo||!['ArrowDown','ArrowUp'].includes(e.key)) return;
  e.preventDefault();
  if (grupo.querySelector('.opcoes').hidden) abrirLista(grupo.id.slice(6),true);
  else {
    const lista=[...grupo.querySelectorAll('[role=option]')];
    const atual=lista.indexOf(e.target);
    lista[(atual+(e.key==='ArrowDown'?1:-1)+lista.length)%lista.length].focus();
  }
});
document.addEventListener('focusin',e=>{ if (!e.target.closest('.multiplo')) fecharListas(); });
document.addEventListener('change',e=>{
  if (e.target.id==='sinal') { sinal=e.target.value; abrirSessao(); return; }
  if (e.target.id==='fonte-sessao') { origemSessao=e.target.value; abrirSessao(); return; }
  if (e.target.id==='escopo') { abrirRevisao(false,e.target.value); return; }
  lerEntrada(e);
  if (e.target.id==='modelo') selecionarModelo(e.target.value);
  if (e.target.id==='jogo-dados') { jogoAtual=e.target.value; renderizar(); }
  if (e.target.id==='filtro') { filtro=e.target.value; renderizar(); }
  if (e.target.id==='versao') { versaoAlvo=e.target.value; renderizar(); }
  if (e.target.id==='seguranca') {
    const aberta = e.target.value==='Aberta';
    $('#campo-senha').hidden=aberta;
    $('#senha').required=!aberta && (Number($('#form-rede').dataset.indice)<0 || estado.redes[Number($('#form-rede').dataset.indice)]?.seguranca==='Aberta');
    if (aberta) $('#senha').value='';
  }
});
document.addEventListener('click',async e=>{
  if (!e.target.closest('.multiplo')) fecharListas();
  const botao = e.target.closest('[data-acao]');
  if (!botao) return;
  const [cmd,id,item] = botao.dataset.acao.split(':');
  const i = Number(id);
  switch(cmd) {
    case 'ir': ir(id); return;
    case 'fechar': janela.close(); return;
    case 'abrirLista': abrirLista(id); return;
    case 'pronto': fecharListas(); $('#grupo-'+id+' .abrir').focus(); return;
    case 'marcar': case 'tirar': selecionar(id,item); return;
    case 'todos': selecionar(id,null,true); return;
    case 'layout':
      rascunho.layout=id;
      selecionarModelo(rascunho.modelo);
      document.querySelector(`[data-acao="layout:${id}"]`).focus({preventScroll:true});return;
    case 'atalhos': configurarAtalhos(); return;
    case 'testarUdp': trocarPerfil(dadosSessao().atalhos[i].acao);return;
    case 'anteriorPerfil': trocarPerfil('Anterior');return;
    case 'proximoPerfil': trocarPerfil('Proximo');return;
    case 'selecionarPerfil': selecionado=id;renderizar();return;
    case 'subir': moverPerfil(id,-1);return;
    case 'descer': moverPerfil(id,1);return;
    case 'exportarPerfis': exportarPerfis();return;
    case 'catalogo': catalogo(); return;
    case 'escolher': janela.close(); selecionarModelo(id); return;
    case 'limparPerfil': {
      const editando=rascunho.id;
      rascunho=novoPerfil();
      if (editando) ir('perfis');
      else { rascunho.categorias=[]; rascunho.jogos=[]; renderizar(); }
      return;
    }
    case 'exemplos':
      for (const p of exemplos) {
        if (localizar(p.id)) continue;
        const exemplo=copia(p);
        while (estado.perfis.some(a=>a.nome.toLowerCase()===exemplo.nome.toLowerCase())) exemplo.nome+=' (teste)';
        estado.perfis.push(exemplo);
      }
      filtro=''; concluir('Perfis de exemplo adicionados.'); return;
    case 'novoPerfil': iniciarEdicao(''); return;
    case 'substituir': iniciarEdicao(id,true); return;
    case 'editarPerfil': iniciarEdicao(id); return;
    case 'verPerfil': verPerfil(localizar(id)); return;
    case 'semFiltro': filtro=''; renderizar(); return;
    case 'apagarPerfil':
      confirmar('Excluir perfil?', '<p>Remover <strong>'+escapar(localizar(id).nome)+'</strong> dos cadastros? A mudança chegará ao display na próxima atualização.</p>','excluirPerfil:'+id,'Excluir perfil','trash-2',true);return;
    case 'excluirPerfil':
      estado.perfis=estado.perfis.filter(p=>p.id!==id);
      if (rascunho.id===id) rascunho=novoPerfil();
      concluir('Perfil excluído.'); return;
    case 'abrirDados': jogoAtual=id; renderizar(); $('#jogo-dados').focus(); return;
    case 'campo':
      dados(jogoAtual).campos.push({nome:'',valor:''}); renderizar();
      [...document.querySelectorAll('[data-extra=nome]')].at(-1).focus();return;
    case 'removerCampo': dados(jogoAtual).campos.splice(i,1); renderizar(); return;
    case 'removerDados': delete estado.dados[jogoAtual]; delete formularios[jogoAtual]; concluir('Cadastro removido.'); return;
    case 'restaurar':
      if (jogoAtual==='f125') formularios.f125=copia(padraoF1);
      else delete formularios[jogoAtual];
      renderizar();return;
    case 'ampliar':
      dialogo('Prévia do display',previa(),'','expandida'); return;
    case 'play':
      tocando=!tocando;
      document.querySelectorAll('.simular').forEach(b=>b.innerHTML=icone(tocando?'pause':'play')+(tocando?'Pausar':'Simular volta'));
      return;
    case 'aplicar': confirmarAtualizacao(); return;
    case 'historico':
      dialogo('Última atualização', '<p>Firmware v'+estado.envio.versao+' · '+estado.envio.canal+' · '+estado.envio.data+'</p>'+resumoPacote(estado.envio.pacote),acao('fechar','Voltar')); return;
    case 'primeiro':
      confirmar('Simular primeiro acesso','<p>O protótipo vai desconectar o display e limpar apenas as redes de exemplo. Suas revisões e seus layouts serão mantidos.</p>','reiniciar','Iniciar simulação','usb'); return;
    case 'reiniciar':
      Object.assign(estado,{usb:false,wifi:false,vinculado:false,redes:[]});
      concluir('Conecte o USB para iniciar a configuração.'); return;
    case 'detectar':
      progresso('Buscando display',['Verificando portas USB…','Buscando na rede local…'],()=>avisar(canal()?'G29 detectado por '+canal()+'.':'G29 não encontrado. Conecte o USB.')); return;
    case 'usb':
      if (estado.usb) { estado.usb=false; concluir(rede()?'O G29 continua conectado por Wi-Fi.':'USB desconectado.'); }
      else progresso('Detectando display',['Lendo a porta COM3…','G29 reconhecido.'],()=>{
        estado.usb=true; estado.vinculado=true;
        avisar(rede()?'USB disponível como reserva.':'G29 conectado por USB.');
      });
      return;
    case 'wifi':
      estado.wifi=!estado.wifi;
      concluir(rede()?'Wi-Fi restabelecido.':estado.usb?'Wi-Fi indisponível. O USB assumiu a conexão.':'Display desconectado.'); return;
    case 'buscarRedes':
      buscando=true; renderizar();
      setTimeout(()=>{buscando=false; if (secao==='redes') renderizar();},1000); return;
    case 'adicionar': abrirRede(-1,id); return;
    case 'editar': abrirRede(i); return;
    case 'olho': {
      const mostrar=$('#senha').type==='password';
      $('#senha').type=mostrar?'text':'password';
      botao.innerHTML=icone(mostrar?'eye-off':'eye');
      botao.title=mostrar?'Ocultar senha':'Mostrar senha';
      botao.setAttribute('aria-label',botao.title); return;
    }
    case 'usar':
      if (!estado.vinculado) { precisaConexao(); return; }
      usarRede(estado.redes[i],i); return;
    case 'excluir':
      if (precisaConexao()) return;
      confirmar('Esquecer rede?',`<p>Remover <strong>${escapar(estado.redes[i].nome)}</strong> das redes salvas no protótipo?</p>
        ${!i && !estado.usb && estado.redes.length===1?nota('O display ficará desconectado até conectar o USB.'):''}`,'remover:'+i,'Esquecer rede','trash-2',true); return;
    case 'remover': estado.redes.splice(i,1); concluir('Rede removida.'); return;
    case 'copiar':
      try { await navigator.clipboard.writeText(ip()); avisar('Endereço IP copiado.'); }
      catch { dialogo('Endereço IP','<p>Selecione e copie o endereço do display.</p><input readonly value="'+ip()+'">'); $('#janela input').select(); }
      return;
    case 'verificar':
      progresso('Buscando no GitHub',['Consultando versões de exemplo…','Comparando com o firmware instalado…'],()=>{
        versaoAlvo=versoes[0].id; consultado=true;
        avisar(estado.versao===versaoAlvo?'O firmware simulado já está atualizado.':'Versão v'+versaoAlvo+' disponível na simulação.');
      }); return;
    case 'gravar': atualizarFirmware(); return;
    case 'revisar': abrirRevisao(); return;
    case 'resumo': abrirRevisao(true); return;
    case 'fecharRevisao': revisao.close(); return;
    case 'verRevisao':
      if (id!==secao) {
        window.addEventListener('hashchange',()=>abrirRevisao(),{once:true});
        ir(id);
      } else abrirRevisao(false,'');
      return;
    case 'avaliar': {
      const texto=$('#comentario').value.trim();
      if (id==='alterar' && !texto) {
        $('#revisao .erro').textContent='Descreva a alteração antes de salvar.'; $('#comentario').focus(); return;
      }
      const detalhe=revisao.dataset.detalhe;
      if (detalhe) {
        estado.detalhes[secao] ??= {};
        if (id==='pendente') delete estado.detalhes[secao][detalhe];
        else estado.detalhes[secao][detalhe]={status:id,texto};
      } else estado.analises[secao]={status:id,texto};
      salvar(); revisao.close(); renderizar();
      avisar(id==='pendente'?'Decisão desfeita.':id==='aprovado'?'Tela aprovada.':'Pedido de ajustes salvo neste navegador.');
      return;
    }
    case 'exportar': exportar(); return;
    default: return;
  }
});
renderizar();
