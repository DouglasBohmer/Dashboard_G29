'use strict';

// A entrada do simulador é o sinal que seria enviado pelo jogo, não o perfil.
const sinais = {
  f1:{nome:'F1 25 · Fórmula 1',formato:2025,ano:25,formula:0},
  f2:{nome:'F1 25 · Fórmula 2',formato:2025,ano:25,formula:2},
  desconhecido:{nome:'F1 25 · Categoria desconhecida',formato:2025,ano:25,formula:255},
  nenhum:{nome:'Sem sinal'}
};
for (const [id,nome] of Object.entries(jogos)) {
  if (id==='f125') continue;
  for (const cat of ['gt3','gt4','lmp2','hypercar']) {
    sinais[id+'-'+cat]={nome:nome+' · '+categorias[cat]+' (exemplo)',jogo:id,categoria:cat};
  }
}
let sinal='f1', selecionado='', origemSessao='salvos';
function identificar(entrada) {
  if (entrada.formato===2025 && entrada.ano===25) {
    return {jogo:'f125',categoria:({0:'f1',2:'f2'})[entrada.formula]};
  }
  return {jogo:entrada.jogo,categoria:entrada.categoria};
}
function dadosSessao() {
  const {jogo,categoria}=identificar(sinais[sinal]);
  const fonte=origemSessao==='enviados' ? estado.envio?.pacote : pacoteAtual();
  const perfis=(fonte?.perfis||[]).filter(p=>p.jogos.includes(jogo) && p.categorias.includes(categoria));
  const ativo=perfis.find(p=>p.id===selecionado)||perfis[0];
  return {jogo,categoria,perfis,ativo,atalhos:fonte?.atalhos||[]};
}
function abrirSessao() {
  selecionado=''; segundo=0; renderizar();
}
function trocarPerfil(funcao) {
  const {perfis,ativo}=dadosSessao();
  if (!ativo) {avisar('Nenhum perfil compatível com este sinal.');return;}
  let destino;
  const indice=perfis.indexOf(ativo);
  if (funcao==='Proximo') destino=perfis[(indice+1)%perfis.length];
  if (funcao==='Anterior') destino=perfis[(indice+perfis.length-1)%perfis.length];
  if (funcao==='Inicio') destino=perfis[0];
  if (funcao==='Corrida' || funcao==='Pneus') destino=perfis.find(p=>p.modelo===(funcao==='Corrida'?'principal':'temperaturas'));
  if (!destino) { avisar('Não há perfil compatível para este atalho.');return; }
  selecionado=destino.id;
  renderizar();
}
function moverPerfil(id,direcao) {
  if (origemSessao==='enviados') return;
  const {perfis}=dadosSessao();
  const pos=perfis.findIndex(p=>p.id===id);
  const outro=perfis[pos+direcao];
  if (pos<0 || !outro) return;
  const lista=estado.perfis, a=lista.indexOf(perfis[pos]), b=lista.indexOf(outro);
  [lista[a],lista[b]]=[lista[b],lista[a]];
  salvar(); abrirSessao();
}
function paginaSessao() {
  const {jogo,categoria,perfis,ativo,atalhos}=dadosSessao();
  const grupos=origemSessao==='salvos';
  const explicacao=!jogo?'Aguardando telemetria do jogo.':!categoria?'Categoria não reconhecida. O display aguarda um sinal compatível.':
    jogo==='f125'?'UDP 2025 · Ano 25 · Fórmula '+sinais[sinal].formula:'Exemplo de dados de um adaptador de PC. Integração pendente.';
  const atalhosVisiveis=atalhos.map((a,i)=>({...a,i})).filter(a=>a.acao!=='Nenhuma');
  const lista=perfis.map((p,i)=>`<div class="ordem ${ativo===p?'corrente':''}">
    <button type="button" aria-pressed="${p===ativo}" data-acao="selecionarPerfil:${p.id}">
      <span>${i+1}</span><div><b>${escapar(p.nome)}</b><small>${modelos[p.modelo].nome} · ${layouts[p.layout].nome}</small></div></button>
    ${grupos?`<div>${soIcone('subir:'+p.id,'Subir '+escapar(p.nome),'chevron-up',!i?'disabled':'')}
      ${soIcone('descer:'+p.id,'Descer '+escapar(p.nome),'chevron-down',i===perfis.length-1?'disabled':'')}</div>`:''}</div>`).join('');
  return `<div class="criacao sessao">
    <div class="caixa">
      <div class="linha"><h2>${icone('radio')}Detecção automática</h2>${selo('Simulação',false)}</div>
      <label>Sinal de teste<select id="sinal">${Object.entries(sinais).map(([id,s])=>opcao(id,s.nome,sinal)).join('')}</select></label>
      <small class="protocolo">${explicacao}</small>
      <label>Usar perfis<select id="fonte-sessao">${opcao('salvos','Salvos no aplicativo',origemSessao)}
        ${estado.envio?opcao('enviados','Da última atualização simulada',origemSessao):''}</select></label>
      <div class="linha subtitulo"><b>Ordem dos perfis</b>${selo(quantos(perfis.length,'compatível','compatíveis'),!!ativo)}</div>
      ${lista||'<p>Nenhum perfil corresponde ao jogo e à categoria.</p>'}
      ${ativo?nota(grupos?'O primeiro abre ao iniciar a sessão. As setas mudam a prioridade do perfil em todos os jogos e categorias associados.':'Esta é a ordem do último envio. Selecione os perfis salvos no aplicativo para reordenar.','list-ordered'):acao('ir:painel','Criar Display','plus','link destaque')}
    </div>
    <div class="pilha">
      <section class="bancada"><div class="topo-previa"><h2>${icone('monitor')}Display ativo</h2><small>${jogo?jogos[jogo]:'Sem jogo'} · ${categorias[categoria]||'—'}</small></div>
        <div class="palco">${ativo?aparelho(ativo.modelo,categoria,segundo,ativo.layout):'<p class="sem-sinal">'+(jogo?'SEM PERFIL':'AGUARDANDO JOGO')+'</p>'}</div>
        <div class="controle">
          <div class="legenda"><b>${ativo?escapar(ativo.nome):'Sem perfil ativo'}</b><small>${ativo?layouts[ativo.layout].nome+' · '+(perfis.indexOf(ativo)+1)+' de '+perfis.length:'Selecione um sinal compatível.'}</small></div>
          <div class="paginas">${soIcone('anteriorPerfil','Perfil anterior','chevron-left',perfis.length<2?'disabled':'')}
          ${soIcone('proximoPerfil','Próximo perfil','chevron-right',perfis.length<2?'disabled':'')}</div>
        </div>
      </section>
      ${jogo==='f125'?caixa('Atalhos do volante','gamepad-2',`<div class="testar-botoes">
        ${atalhosVisiveis.map(a=>acao('testarUdp:'+a.i,`<span>UDP ${a.i+1}${a.tecla?' · '+escapar(a.tecla):''}</span><strong>${funcoes[a.acao]}</strong>`,null,'teste-udp',ativo?'':'disabled')).join('')||'<small>Sem ações configuradas.</small>'}
        </div>`,grupos?acao('atalhos','Configurar','sliders-horizontal','link'):''):''}
    </div>
  </div>`;
}
function configurarAtalhos() {
  dialogo('Atalhos do volante · F1 25',`<p>No F1 25, associe cada botão do volante a uma Ação UDP. Aqui, escolha o que o display faz ao receber essa ação. O nome do botão é um lembrete.</p>
    <form id="form-atalhos">
      <div class="teclas titulos"><span>Ação UDP</span><span>Botão no jogo</span><span>Função no display</span></div>
      ${estado.atalhos.map((a,i)=>`<div class="teclas">
        <b>UDP ${i+1}</b>
        <input aria-label="Botão UDP ${i+1}" maxlength="24" placeholder="Opcional" value="${escapar(a.tecla)}">
        <select aria-label="Função UDP ${i+1}">${opcoes(funcoes,a.acao)}</select>
      </div>`).join('')}
      <div class="botoes">${acao('fechar','Cancelar')}${botaoSalvar('Salvar atalhos')}</div>
    </form>`,'','atalhos');
}
function salvarAtalhos() {
  estado.atalhos=[...document.querySelectorAll('#form-atalhos .teclas:not(.titulos)')].map(l=>({
    tecla:l.querySelector('input').value.trim(), acao:l.querySelector('select').value
  }));
  concluir('Atalhos salvos para o F1 25.');
}

// A exportação não leva nomes, credenciais ou outros valores arbitrários ao C++.
function exportarPerfis() {
  const registros=[];
  for (const p of estado.perfis) {
    if (!p.jogos.includes('f125')) continue;
    for (const cat of p.categorias) {
      if (!['f1','f2'].includes(cat) || catalogoLayouts[cat][p.layout]?.ambiente!=='perfis_teste') continue;
      registros.push('  {'+(cat==='f1'?0:2)+', Modelo::'+(p.modelo==='temperaturas'?'Pneus':'Corrida')+', Layout::'+layouts[p.layout].cpp+'}');
    }
  }
  if (!registros.length) { avisar('Cadastre um perfil de F1 25 para Fórmula 1 ou Fórmula 2.');return; }
  const arquivo=['#pragma once','#include "perfis_teste.h"','namespace PerfisTeste {',
    'inline constexpr std::array<Perfil, '+registros.length+'> ITENS{{',registros.join(',\n'),'}};',
    'inline constexpr std::array<Acao, 12> ATALHOS{{',
    '  '+estado.atalhos.map(a=>'Acao::'+(Object.hasOwn(funcoes,a.acao)?a.acao:'Nenhuma')).join(', '),
    '}};','}  // namespace PerfisTeste',''].join('\n');
  const url=URL.createObjectURL(new Blob([arquivo],{type:'text/plain'}));
  const link=document.createElement('a');
  link.href=url; link.download='perfis_teste.local.h'; link.click();
  setTimeout(()=>URL.revokeObjectURL(url),3000);
  avisar('Exportados os perfis de F1 25 (F1 e F2) e as 12 ações UDP.');
}
