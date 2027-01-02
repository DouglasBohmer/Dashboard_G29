'use strict';
const $ = s=>document.querySelector(s);
const janela = $('#janela');
const escapar = valor => String(valor ?? '').replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icone = (nome,tamanho=18) => `<svg class="icone" width="${tamanho}" height="${tamanho}" viewBox="0 0 24 24" aria-hidden="true">${icones[nome]}</svg>`;
const acao = (comando, texto, simbolo, estilo='botao', extra='') =>
  `<button type="button" class="${estilo}" data-acao="${comando}" ${extra}>${simbolo?icone(simbolo):''}${texto}</button>`;
const soIcone = (cmd,titulo,simbolo,extra='') => acao(cmd,'',simbolo,'quadrado',`title="${titulo}" aria-label="${titulo}" ${extra}`);
const marca = `<svg width="41" height="26" viewBox="0 0 48 30" fill="currentColor" aria-hidden="true"><path d="M0 27 14 3h6L6 27zm10 0L24 3h9L19 27zm13 0L37 3h11L34 27z"/></svg>`;
const copiar = o=>JSON.parse(JSON.stringify(o));
const chave = 'g29.config.1';
let estado = vazio(), perfil = novo(), atual = 0, editando = -1, rodando = false, tempo = 0, sujo = false;
let segredos = new Map(), chaveOTA = '', aba = 'usb', gravando = false;
const qtd = (n,coisa)=>n+' '+(n===1?coisa:coisa==='perfil'?'perfis':coisa+'s');
const qtPag = p=>qtd(p.paginas.length,'página');
const selecionar = (id,nome,val,opcoes)=>`<label>${nome}<select id="${id}">${Object.entries(opcoes).map(([k,texto])=>`<option value="${k}" ${String(val)===k?'selected':''}>${texto}</option>`).join('')}</select></label>`;
const input = (id,nome,val='',placeholder='',extra='')=>`<label>${nome}<input id="${id}" value="${escapar(val)}" placeholder="${placeholder}" ${extra}></label>`;
const titulo = (nome,desc,botao='')=>`<div class="titulo"><div><h1>${nome}</h1><p>${desc}</p></div><div class="acoes">${botao}</div></div>`;
const topo = (iconeNome,nome,botao='')=>`<div class="topo"><h2>${icone(iconeNome,20)}${nome}</h2>${botao}</div>`;
const dica = s=>`<p class="dica">${icone('info',17)}<span>${s}</span></p>`;
const tela = ()=>Object.hasOwn(secoes,location.hash.slice(1))?location.hash.slice(1):'criar';
const abrir = k=>{if(tela()===k)renderizar();else location.hash=k};
const baixavel = (nome,conteudo,tipo='application/octet-stream')=>{
  const a=document.createElement('a');
  a.download=nome;
  a.href=URL.createObjectURL(new Blob([conteudo],{type:tipo}));
  a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
let timer;
function aviso(msg) {
  const el=$('#aviso');
  el.textContent=msg; el.classList.add('visivel');
  clearTimeout(timer); timer=setTimeout(()=>el.classList.remove('visivel'),4300);
}
function modal(nome,html,classe='') {
  janela.className=classe;
  janela.innerHTML=`<div class="topo"><h2 id="titulo-janela">${nome}</h2>${soIcone('fechar','Fechar','x')}</div>${html}`;
  if(!janela.open)janela.showModal();
}
function confirmar(nome,texto,proximo,rotulo='Excluir') {
  modal(nome,`<p>${texto}</p><div class="acoes fim">${acao('fechar','Cancelar')}${acao('confirmar',rotulo,null,'botao perigo')}</div>`);
  janela.querySelector('[data-acao="confirmar"]').onclick=()=>{janela.close();proximo()};
}
function salvar(dados,mensagem) {
  try { localStorage.setItem(chave,JSON.stringify(dados)); }
  catch { aviso('O navegador bloqueou o armazenamento. Libere o acesso para salvar.'); return false; }
  estado=dados;
  if(mensagem)aviso(mensagem);
  return true;
}
function iniciar(p=-1) {
  perfil=p<0?novo():copiar(estado.perfis[p]);
  editando=p;atual=0;sujo=false;tempo=0;rodando=false;
}
function editor() {
  return titulo(editando<0?'Criar Display':'Editar perfil','Escolha as categorias e monte as páginas do teu display.',
    (editando>=0?acao('cancelar','Cancelar'):'')+acao('salvar','Salvar perfil','save','botao primaria'))+
  `<div class="grade">
    <div class="coluna">
      <section>
        ${topo('sliders-horizontal','Configuração do perfil')}
        <div class="dupla perfil">
          ${input('nome','Nome do perfil',perfil.nome,'Ex. Corrida principal','maxlength="64" autocomplete="off"')}
          ${selecionar('jogo','Jogo','f125',{f125:'F1 25'})}
        </div>
        <div class="linha categorias"><span>Categorias</span><small>Selecione uma ou mais</small></div>
        <div class="chips">${Object.entries(categorias).map(([k,n])=>`<button type="button" data-acao="cat:${k}" aria-pressed="${perfil.categorias.includes(k)}"><i>${icone('check',15)}</i>${n}</button>`).join('')}</div>
      </section>
      <section>
        ${topo('layers','Páginas do display',acao('add','Adicionar página','plus','botao leve'))}
        <div class="paginas">${perfil.paginas.map((p,i)=>`
          <div class="pagina ${atual===i?'ativa':''}">
            <div class="linha">
              <button class="seletor" data-acao="pag:${i}" aria-pressed="${atual===i}">
               <span class="indice">${icone(['monitor','circle-dot','activity','list-ordered'][tipos.indexOf(p.tipo)],16)}</span><span>Página ${i+1}</span>${i===0?'<em>Inicial</em>':''}
              </button>
              <div class="acoes ordena">
                ${perfil.paginas.length>1?soIcone('subir:'+i,'Subir página '+(i+1),'chevron-up',i===0?'disabled':'')+soIcone('descer:'+i,'Descer página '+(i+1),'chevron-down',i===perfil.paginas.length-1?'disabled':''):''}
                ${soIcone('duplicar:'+i,'Duplicar página '+(i+1),'copy')}
                ${soIcone('remover:'+i,'Excluir página '+(i+1),'trash-2',perfil.paginas.length===1?'disabled':'')}
              </div>
            </div>
            ${i===atual?`<div class="dupla">
              ${selecionar('tipo','Tipo de tela',p.tipo,Object.fromEntries(tipos.map(k=>[k,modelos[k].nome])))}
              ${selecionar('layout','Layout',p.layout,Object.fromEntries(opcoesDeLayout(perfil.categorias,p.tipo).map(k=>[k,layouts[k].nome])))}
            </div>`:`<button class="resumo" data-acao="pag:${i}">${modelos[p.tipo].nome} · ${layouts[p.layout].nome}</button>`}
          </div>`).join('')}</div>
        ${dica('A primeira página abre ao iniciar o perfil. Use os <a href="#jogo">atalhos do volante</a> para alternar durante a corrida.')}
      </section>
      ${perfil.paginas.length>2?acao('salvar','Salvar perfil','save','botao primaria inferior'):''}
    </div>
    <section class="previa">
      ${topo('monitor','Prévia do display',soIcone('expandir','Ampliar prévia','maximize-2'))}
      ${previa()}
    </section>
  </div>`;
}
function previa() {
  const p=perfil.paginas[atual], uma=perfil.paginas.length===1?'disabled':'';
  return `<div class="bancada">${aparelho(p.tipo,perfil.categorias[0],tempo,p.layout)}</div>
  <div class="navegar">
    ${soIcone('prev','Página anterior','chevron-left',uma)}
    <div><small>Página ${atual+1} de ${perfil.paginas.length} · ${layouts[p.layout].nome}</small><strong>${modelos[p.tipo].nome}</strong></div>
    ${soIcone('next','Próxima página','chevron-right',uma)}
  </div>
  <div class="simulacao"><small>${icone('activity',16)} Dados de exemplo</small>
    ${acao('play',rodando?'Pausar':'Reproduzir',rodando?'pause':'play','link')}</div>`;
}
function atualizarEditor(foco=false) {
  $('#conteudo').innerHTML=editor();
  if(janela.open && janela.classList.contains('ampliada'))modal('Prévia do display',previa(),'ampliada');
  else if(foco) $('.pagina.ativa').scrollIntoView({block:'nearest'});
}
setInterval(()=>{
  if(!rodando || tela()!=='criar' || document.hidden)return;
  tempo+=.15;
  const p=perfil.paginas[atual];
  document.querySelectorAll('.bancada').forEach(el=>el.innerHTML=aparelho(p.tipo,perfil.categorias[0],tempo,p.layout));
},150);
function renderizar() {
  const pagina=tela(), nome=secoes[pagina][0];
  document.title='G29 Dash · '+nome;
  $('#cabecalho').innerHTML=`<div class="largura">
    <a class="marca" href="#criar">${marca}<b>G29 <i>DASH</i></b></a>
    <nav>${Object.entries(secoes).map(([k,[nome,simbolo]])=>`<a href="#${k}" aria-label="${nome}" ${pagina===k?'aria-current="page"':''}>${icone(simbolo)}<span>${nome}</span><span aria-hidden="true" class="curto">${({criar:'Criar',perfis:'Perfis',jogo:'Jogo',wifi:'Wi-Fi',firmware:'Atualizar'})[k]}</span></a>`).join('')}</nav>
    <button class="backup" data-acao="backup">${icone('hard-drive-download')} Backup</button>
  </div>`;
  $('#conteudo').innerHTML=({criar:editor,perfis:listaPerfis,jogo:dadosDoJogo,wifi:redes,firmware:atualizacoes})[pagina]();
  $('#rodape').innerHTML=`<span>${icone('database',15)} Dados salvos neste navegador</span><span>G29 Dash &nbsp; / &nbsp; ESP32 · ILI9341</span>`;
  if(pagina==='wifi') preencherSenhas();
  if(pagina==='firmware' && $('#chaveOTA'))$('#chaveOTA').value=chaveOTA;
  $('nav [aria-current]').scrollIntoView({block:'nearest',inline:'nearest'});
}
function guardarPerfil() {
  const nome=perfil.nome.trim();
  if(!nome){$('#nome').focus();return aviso('Dê um nome ao perfil antes de salvar.')}
  if(estado.perfis.some((p,i)=>p.nome.toLowerCase()===nome.toLowerCase() && i!==editando))
    return aviso('Já existe um perfil com esse nome.');
  const dados=copiar(estado);
  dados.perfis[editando<0?dados.perfis.length:editando]=copiar({...perfil,nome});
  if(perfil.categorias.includes('f1-26'))dados.formato=2026;
  if(salvar(dados,'Perfil salvo com '+qtPag(perfil)+'.')){iniciar();abrir('perfis')}
}
function mudarPagina(cmd,i) {
  const pags=perfil.paginas;
  if(cmd==='pag')atual=i;
  else if(cmd==='next'||cmd==='prev')atual=(atual+pags.length+(cmd==='next'?1:-1))%pags.length;
  else {
    sujo=true;
    if(cmd==='add') {
      const tipo=tipos.find(t=>!pags.some(x=>x.tipo===t))||'principal';
      pags.push(pagina(tipo,opcoesDeLayout(perfil.categorias,tipo)[0]));atual=pags.length-1;
    }
    if(cmd==='duplicar'){pags.splice(i+1,0,copiar(pags[i]));atual=i+1}
    if(cmd==='remover'&&pags.length>1){pags.splice(i,1);atual=Math.max(0,Math.min(pags.length-1,atual-(i<atual?1:0)))}
    if(cmd==='subir'||cmd==='descer'){
      atual=i+(cmd==='subir'?-1:1);pags.splice(atual,0,...pags.splice(i,1));
    }
  }
  atualizarEditor(!['next','prev'].includes(cmd));
}
function acionar(valor) {
  const [cmd,k]=valor.split(':'),i=Number(k);
  if(gravando)return;
  if(['pag','prev','next','add','subir','descer','duplicar','remover'].includes(cmd))return mudarPagina(cmd,i);
  switch(cmd) {
    case 'fechar':return janela.close();
    case 'salvar':return guardarPerfil();
    case 'cancelar':iniciar();return abrir('perfis');
    case 'cat': {
      const cats=perfil.categorias;
      if(cats.length===1 && cats.includes(k))return aviso('Mantenha pelo menos uma categoria.');
      perfil.categorias=cats.includes(k)?cats.filter(c=>c!==k):[...cats,k];
      sujo=true;return atualizarEditor();
    }
    case 'expandir':return modal('Prévia do display',previa(),'ampliada');
    case 'play':rodando=!rodando;return atualizarEditor();
    default:return cadastro(cmd,i);
  }
}
document.addEventListener('click',e=>{
  const b=e.target.closest('button[data-acao]'); if(b)acionar(b.dataset.acao);
});
document.addEventListener('input',e=>{
  if(e.target.id==='nome'){perfil.nome=e.target.value;sujo=true}
  if(e.target.id==='chaveOTA')chaveOTA=e.target.value;
  if(e.target.dataset.rede!==undefined)segredos.set(estado.redes[+e.target.dataset.rede],e.target.value);
});
document.addEventListener('change',e=>{
  if(['tipo','layout'].includes(e.target.id)){
    const p=perfil.paginas[atual];p[e.target.id]=e.target.value;
    const op=opcoesDeLayout(perfil.categorias,p.tipo);
    if(!op.includes(p.layout))p.layout=op[0];
    sujo=true;atualizarEditor();
  }
  if(e.target.id==='arquivo')importar(e.target.files[0]);
});
window.addEventListener('hashchange',()=>{if(janela.open && !gravando)janela.close();renderizar();window.scrollTo(0,0)});
window.addEventListener('beforeunload',e=>{if(gravando||sujo){e.preventDefault();e.returnValue=''}});
janela.oncancel=e=>{if(gravando)e.preventDefault()};
try {const d=localStorage.getItem(chave);if(d)estado=validar(JSON.parse(d))}
catch {aviso('Não foi possível carregar os dados salvos neste navegador.')}
renderizar();
