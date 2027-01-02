'use strict';
function listaPerfis() {
  return titulo('Perfis','O primeiro perfil compatível abre quando o jogo envia a categoria.',
    acao('novo','Criar Display','plus','botao primaria'))+
    (estado.perfis.length?`<section>${estado.perfis.map((p,i)=>`<div class="registro">
      <div class="texto"><h2>${escapar(p.nome)}</h2>
      <p>${p.categorias.map(k=>categorias[k]).join(' · ')} &nbsp; / &nbsp; ${qtPag(p)}</p>
      <ol>${p.paginas.map(x=>`<li>${modelos[x.tipo].nome} <small>· ${layouts[x.layout].nome}</small></li>`).join('')}</ol></div>
      <div class="acoes">
        ${soIcone('priorizar:'+i,'Subir perfil','chevron-up',!i?'disabled':'')}${soIcone('baixar:'+i,'Descer perfil','chevron-down',i===estado.perfis.length-1?'disabled':'')}
        ${acao('editar:'+i,'Editar','pencil')}${soIcone('excluir:'+i,'Excluir perfil','trash-2')}
      </div></div>`).join('')}
      ${dica('O display usa os perfis salvos na última <a href="#firmware">atualização</a>. A ordem acima define a prioridade.')}
    </section>`:`<section class="vazio">${icone('layers',36)}<h2>Nenhum perfil salvo</h2><p>Crie um perfil para escolher o que aparece no display.</p></section>`);
}
function dadosDoJogo() {
  const d=estado;
  return titulo('Dados do jogo','F1 25 · Telemetria e controles do volante.',acao('salvarJogo','Salvar dados','save','botao primaria'))+
  `<div class="grade dados"><section>
    ${topo('radio','Telemetria UDP')}
    <p>Ative a telemetria no F1 25 e desative o broadcast. Informe no jogo o IP que aparece no display e a mesma porta UDP.</p>
    <div class="dupla">${input('ip','IP do display',d.ip,'Ex. 192.168.8.80','inputmode="decimal"')}${input('porta','Porta UDP',d.porta,'','type="number" min="1" max="65535"')}</div>
    <div class="dupla">${selecionar('formato','Formato UDP',d.formato,{2025:'2025',2026:'2026'})}${selecionar('taxa','Taxa de envio',d.taxa,{10:'10 Hz',20:'20 Hz',30:'30 Hz',60:'60 Hz'})}</div>
    ${dica('Para F1 26, use o Season Pack e selecione o formato 2026 no jogo. O display identifica a categoria automaticamente. IP, formato e taxa são referências para configurar o jogo.')}
    </section><section>${topo('gamepad-2','Atalhos do volante')}
    <p>Associe cada ação UDP a um botão no menu de controles do jogo. O nome do botão aqui serve como lembrete.</p>
    <div class="atalhos"><small>Ação</small><small>Botão</small><small>Função no display</small>
    ${d.atalhos.map(({tecla,acao},i)=>`<b>UDP ${i+1}</b><input id="tecla${i}" maxlength="40" aria-label="Botão UDP ${i+1}" placeholder="Opcional" value="${escapar(tecla)}"><select id="acao${i}" aria-label="Função UDP ${i+1}">${funcoes.map((f,j)=>`<option value="${j}" ${j===acao?'selected':''}>${f}</option>`).join('')}</select>`).join('')}</div>
    ${dica('Próxima página percorre apenas o perfil atual. Próximo perfil abre a primeira página do próximo perfil da mesma categoria.')}
    </section></div>`;
}
function redes() {
  return titulo('Redes Wi-Fi','O ESP32 tenta as redes de 2,4 GHz na ordem cadastrada.',
    acao('rede','Adicionar rede','plus','botao primaria',estado.redes.length>=4?'disabled':''))+
    `<section class="rede">${topo('wifi','Redes do display','<small>'+estado.redes.length+' de 4</small>')}
    ${estado.redes.length?estado.redes.map((n,i)=>`<div class="registro"><h2>${escapar(n)}</h2>
      <div class="acoes"><input type="password" placeholder="Senha para gravar via USB" autocomplete="new-password" data-rede="${i}" maxlength="63" aria-label="Senha da rede ${i+1}">
      ${soIcone('esquecer:'+i,'Excluir rede','trash-2')}</div></div>`).join(''):'<p>Adicione uma rede WPA2 para a primeira configuração por USB.</p>'}
    ${dica('Apenas os nomes das redes ficam salvos no navegador. Ao reabrir o site, digite as senhas de novo para gravar por USB. A atualização por Wi-Fi preserva as redes que já estão no ESP32.')}
    <div class="acoes fim"><a class="botao" href="#firmware">${icone('cpu')} Atualizações</a></div></section>`;
}
function preencherSenhas() {
  document.querySelectorAll('[data-rede]').forEach(el=>el.value=segredos.get(estado.redes[+el.dataset.rede])||'');
}
function cadastro(cmd,i) {
  const dados=copiar(estado);
  const mudar=fn=>sujo?confirmar('Descartar edição?','O perfil aberto tem alterações sem salvar.',fn,'Descartar'):fn();
  switch(cmd) {
    case 'novo':case 'editar':return mudar(()=>{iniciar(cmd==='novo'?-1:i);abrir('criar')});
    case 'excluir':return confirmar('Excluir perfil?',escapar(dados.perfis[i].nome)+' e suas páginas serão removidos deste navegador.',()=>{
      dados.perfis.splice(i,1);
      if(salvar(dados,'Perfil excluído.')){if(editando===i)iniciar();else if(editando>i)editando--;renderizar()}
    });
    case 'priorizar':case 'baixar': {
      const j=i+(cmd==='priorizar'?-1:1);
      [dados.perfis[i],dados.perfis[j]]=[dados.perfis[j],dados.perfis[i]];
      if(salvar(dados)){if(editando===i)editando=j;else if(editando===j)editando=i;renderizar()}
      break;
    }
    case 'salvarJogo':
      dados.porta=Number($('#porta').value);dados.ip=$('#ip').value.trim();
      dados.taxa=Number($('#taxa').value);dados.formato=Number($('#formato').value);
      dados.atalhos=dados.atalhos.map((_,j)=>({tecla:$('#tecla'+j).value.trim(),acao:+$('#acao'+j).value}));
      try{validar(dados);salvar(dados,'Dados do F1 25 e atalhos salvos.')}catch(e){aviso(e.message)}
      break;
    case 'rede':
      modal('Adicionar rede',input('ssid','Nome da rede (SSID)','','Rede de 2,4 GHz','maxlength="32"')+
        input('senha','Senha Wi-Fi','','8 a 63 caracteres','type="password" maxlength="63" autocomplete="new-password"')+
        `<p id="erro" role="alert"></p><div class="acoes fim">${acao('fechar','Cancelar')}${acao('salvarRede','Salvar rede','check','botao primaria')}</div>`);
      $('#ssid').focus();break;
    case 'salvarRede':{
      const ssid=$('#ssid').value,senha=$('#senha').value;
      if(!ssid.trim()||bytes(ssid)>32||dados.redes.includes(ssid))return $('#erro').textContent='Use um nome único de até 32 bytes.';
      if(!senhaValida(senha))return $('#erro').textContent='Use uma senha de 8 a 63 bytes.';
      dados.redes.push(ssid);
      if(salvar(dados,'Rede cadastrada.')){segredos.set(ssid,senha);janela.close();janela.innerHTML='';renderizar()}break;
    }
    case 'esquecer':return confirmar('Excluir rede?',escapar(dados.redes[i])+' será removida do cadastro.',()=>{
      const [n]=dados.redes.splice(i,1);if(salvar(dados)){segredos.delete(n);renderizar()}
    });
    case 'backup':return modal('Backup do configurador',`<p>Salve os perfis, atalhos, dados do F1 25 e nomes das redes em um arquivo JSON. As senhas ficam de fora.</p>
      <input id="arquivo" hidden type="file" accept=".json,application/json"><div class="acoes fim">${acao('importar','Importar','upload')}${acao('exportar','Exportar backup','download','botao primaria')}</div>`);
    case 'exportar':baixavel('G29-Dash.json',JSON.stringify(estado,null,2),'application/json');return janela.close();
    case 'importar':return $('#arquivo').click();
    default:return instalar(cmd);
  }
}
const bytes = v=>new TextEncoder().encode(v).length;
const senhaValida = v=>v && bytes(v)>=8 && bytes(v)<=63;
function validar(d) {
  const exigir=(v,m='Arquivo incompatível com o G29 Dash.')=>{if(!v)throw Error(m)};
  const texto=(v,n)=>typeof v==='string' && v.length<=n && !v.includes('\0');
  exigir(Number.isInteger(d.porta) && d.porta>0 && d.porta<=65535 && d.porta!==3232,'Use uma porta entre 1 e 65535, exceto 3232, reservada para atualização.');
  exigir(texto(d.ip,15) && (!d.ip || (d.ip.split('.').length===4 && d.ip.split('.').every(x=>/^\d{1,3}$/.test(x) && +x<256))),'Confira o endereço IPv4 do display.');
  exigir([2025,2026].includes(d.formato) && [10,20,30,60].includes(d.taxa));
  exigir(Array.isArray(d.atalhos) && d.atalhos.length===12 && d.atalhos.every(a=>texto(a.tecla,40)&&Number.isInteger(a.acao)&&funcoes[a.acao]));
  exigir(Array.isArray(d.redes) && d.redes.length<=4 && d.redes.every(n=>texto(n,32)&&n.trim()&&bytes(n)<=32) && new Set(d.redes).size===d.redes.length);
  exigir(Array.isArray(d.perfis));
  for(const p of d.perfis){
    exigir(texto(p.nome,64)&&p.nome.trim()&&Array.isArray(p.categorias)&&p.categorias.length&&p.categorias.every(c=>typeof c==='string'&&Object.hasOwn(categorias,c)));
    exigir(Array.isArray(p.paginas)&&p.paginas.length&&p.paginas.every(x=>tipos.includes(x.tipo)&&opcoesDeLayout(p.categorias,x.tipo).includes(x.layout)));
  }
  exigir(d.formato===2026||!d.perfis.some(p=>p.categorias.includes('f1-26')),'Use o formato 2026 para os perfis de F1 26.');
  return d;
}
async function importar(file) {
  if(!file)return;
  try {
    const dados=validar(JSON.parse(await file.text()));
    confirmar('Restaurar backup?',qtd(dados.perfis.length,'perfil')+' no arquivo. Os dados atuais e a edição aberta serão substituídos.',()=>{
      if(salvar(dados,'Backup importado.')){iniciar();segredos.clear();abrir('perfis')}
    },'Restaurar');
  } catch {janela.close();aviso('Não foi possível importar. Confira o arquivo de backup.')}
}
