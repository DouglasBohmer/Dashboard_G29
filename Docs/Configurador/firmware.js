'use strict';
const totalPaginas = d=>d.perfis.reduce((total,p)=>total+p.paginas.length*p.categorias.length,0);
const binario = texto=>Uint8Array.from(atob(texto),c=>c.charCodeAt(0));
function atualizacoes() {
  const usb=aba==='usb',pronto=estado.perfis.length>0;
  return titulo('Atualizações','Instale o firmware com todos os perfis salvos, páginas e atalhos do F1 25.')+
    `<div class="grade"><section>${topo('cpu','Firmware do display')}
    <div class="abas">${acao('usb','USB','usb','aba',`aria-pressed="${usb}"`)}${acao('ota','Wi-Fi','wifi','aba',`aria-pressed="${!usb}"`)}</div>
    ${usb?`<p>Conecte o ESP32 ao computador com um cabo de dados. A primeira configuração e a troca de redes são feitas por USB.</p>
      ${input('chaveOTA','Senha para atualizações por Wi-Fi', '', 'Mínimo de 12 caracteres','type="password" autocomplete="new-password" maxlength="63"')}
      ${dica('Guarde essa senha para atualizar o display pela rede local. Ela é independente da senha do roteador.')}
      ${!navigator.serial?dica('O navegador atual não oferece Web Serial. Abra este endereço no Chrome ou Edge para computador.'):''}
      ${!estado.redes.length||estado.redes.some(n=>!senhaValida(segredos.get(n)))?dica('Complete as senhas em <a href="#wifi">Redes Wi-Fi</a> antes de gravar.'):''}`:
    `<p>Depois de instalar por USB, atualize na mesma rede local de confiança. O pacote preserva as redes gravadas no display.</p>
    <ol><li>Baixe e extraia o arquivo ZIP no computador.</li><li>Execute <strong>Atualizar.py</strong> com Python 3.</li><li>Confirme o IP do display e digite a senha de atualização cadastrada por USB.</li></ol>
    ${dica('O envio acontece pelo computador. Aguarde a confirmação no terminal antes de desligar o ESP32.')}`}
    <div class="acoes fim">${acao(usb?'aplicar':'zip',usb?'Aplicar atualização':'Baixar atualização Wi-Fi',usb?'usb':'download','botao primaria',pronto?'':'disabled')}</div></section>
    <section>${topo('layers','Conteúdo da atualização','<small>ESP32 · 320 × 240</small>')}
    ${sujo?dica('Existe uma <a href="#criar">edição não salva</a>. Apenas perfis salvos entram no firmware.'):''}
    ${pronto?estado.perfis.map(p=>`<div class="registro"><div class="texto"><h2>${escapar(p.nome)}</h2><p>${p.categorias.map(k=>categorias[k]).join(' · ')}</p></div><small>${qtPag(p)}</small></div>`).join(''):dica('Salve pelo menos um perfil em <a href="#criar">Criar Display</a>.')}
    <div class="registro">F1 25 · UDP ${estado.porta}<small>${qtd(estado.atalhos.filter(a=>a.acao).length,'atalho')}</small></div>
    <div class="registro">${usb?'Redes Wi-Fi':'Redes no ESP32'}<small>${usb?qtd(estado.redes.length,'rede'):'Preservadas'}</small></div>
    ${dica('Esta versão acompanha o código do <a target="_blank" rel="noopener noreferrer" href="https://github.com/DouglasBohmer/Dashboard_G29/tree/feat/layouts-por-categoria">Dashboard G29 no GitHub</a>.')}
    </section></div>`;
}
function configurar(d,usb) {
  validar(d);
  const total=totalPaginas(d);
  if(!total||total>2048)throw Error('O ESP32 comporta até 2.048 combinações de página e categoria por atualização.');
  const bloco=new Uint8Array(8704), view=new DataView(bloco.buffer);
  view.setUint16(0,total,true);view.setUint16(2,d.porta,true);
  d.atalhos.forEach(({acao},i)=>bloco[4+i]=acao);
  if(usb) {
    if(!d.redes.length || d.redes.some(n=>!senhaValida(segredos.get(n))))throw Error('Preencha a senha de cada rede na aba Redes Wi-Fi.');
    if(chaveOTA.length<12 || bytes(chaveOTA)>63 || !/^[ -~]+$/.test(chaveOTA))throw Error('Use de 12 a 63 caracteres sem acentos na senha de atualização.');
    bloco[16]=1;
    const gravar=(s,pos)=>bloco.set(new TextEncoder().encode(s),pos);
    d.redes.forEach((nome,i)=>{
      gravar(nome,20+97*i);
      gravar(segredos.get(nome),53+97*i);
    });
    gravar(chaveOTA,408);
  }
  let pos=512;
  d.perfis.forEach((p,i)=>p.categorias.forEach(cat=>p.paginas.forEach(({tipo,layout})=>{
    bloco[pos]=formulas[cat];bloco[pos+1]=tipos.indexOf(tipo) | (estilos.indexOf(layout)<<4);
    view.setUint16(pos+2,i+1,true);pos+=4;
  })));
  return bloco;
}
// Imagem ESP32 v1. O checksum cobre o conteúdo dos segmentos, sem cabeçalhos.
async function personalizar(bloco) {
  const img=binario(imagens.app),view=new DataView(img.buffer);
  if(img[0]!==0xe9||img[23]!==1||new TextDecoder().decode(img.slice(imagens.pos-16,imagens.pos-2))!=='G29-PAGINAS-01')throw Error('Firmware incompatível.');
  img.set(bloco,imagens.pos);
  let off=24,soma=0xef;
  for(let i=0;i<img[1];i++) {
    const tam=view.getUint32(off+4,true);off+=8;
    if(off+tam>img.length)throw Error('Segmento inválido.');
    for(let j=0;j<tam;j++)soma^=img[off++];
  }
  const fim=(off+16)&~15;
  if(fim+32!==img.length)throw Error('Imagem incompleta.');
  img[fim-1]=soma;
  img.set(new Uint8Array(await crypto.subtle.digest('SHA-256',img.subarray(0,fim))),fim);
  return img;
}
async function instalar(cmd) {
  if(cmd==='usb'||cmd==='ota'){aba=cmd;return renderizar()}
  if(!['zip','aplicar','gravar'].includes(cmd))return;
  try {
    const bloco=configurar(estado,cmd!=='zip');
    if(cmd==='zip'){
      const bin=await personalizar(bloco);
      return baixavel('G29-WiFi.zip',USB.zip(bin,estado.ip),'application/zip');
    }
    if(!navigator.serial)return aviso('Abra o site no Chrome ou Edge para computador para gravar por USB.');
    if(cmd==='aplicar')return modal('Gravar o ESP32 por USB?',`<p>A gravação substitui o firmware e as redes do painel G29 com ESP32 DOIT DevKit V1 de 4 MB. Escolha apenas a porta do display. Mantenha o cabo conectado até terminar.</p><div class="acoes fim">${acao('fechar','Cancelar')}${acao('gravar','Escolher porta e gravar','usb','botao primaria')}</div>`);
    gravando=true;
    const porta=await navigator.serial.requestPort();
    modal('Instalando firmware','<p id="andamento">Preparando páginas…</p><progress max="100" value="0"></progress>');
    janela.querySelector('button').disabled=true;
    const bin=await personalizar(bloco);
    await USB.gravar(porta,[{address:4096,data:binario(imagens.boot)},{address:32768,data:binario(imagens.part)},
      {address:57344,data:binario(imagens.ota)},{address:65536,data:bin}],(s,v=0)=>{$('#andamento').textContent=s;$('progress').value=v});
    modal('Firmware gravado','<p>O ESP32 foi reiniciado. Confira o IP no display e configure o F1 25 na mesma rede.</p>');
  } catch(e){
    if(e.name==='NotFoundError')janela.close();
    else modal('Atualização não concluída','<p>'+escapar(e.message)+'</p>');
  } finally {gravando=false}
}
