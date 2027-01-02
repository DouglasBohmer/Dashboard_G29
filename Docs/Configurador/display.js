// Simulação gráfica em coordenadas 320 × 240. Não recebe pacotes do jogo.
function dadosDaVolta(segundos, categoria) {
  const variacao = Math.sin(segundos * .75);
  const velocidade = Math.round(286 + 32 * variacao - 160 * Math.pow(Math.sin(segundos * .37), 6));
  const marcha = Math.min(8, Math.max(2, Math.floor(velocidade / 39)));
  const rpm = Math.round(11840 + (velocidade - 286) * 8 + 740 * Math.sin(segundos * 3));
  const tempo = (23.418 + segundos) % 60;
  return {
    velocidade, marcha, rpm,
    tempo: '1:' + tempo.toFixed(3).padStart(6, '0'),
    carga: Math.floor(64 + 19 * Math.sin(segundos * .33)),
    nivel: Math.min(10, Math.max(2, Math.round(8 + 2 * Math.sin(segundos * 3) + (velocidade - 286) / 36)))
  };
}

const coresLED = ['#31f47c','#32f678','#ffdc35','#ffdc35','#ff403f','#ff403f','#ff403f','#2c9aff','#2c9aff','#2c9aff'];

function telaTFT(tipo, categoria, segundo = 0, layout = "classico") {
  const d = dadosDaVolta(segundo, categoria);
  const branco = '#f8fafc', cinza = '#afb7c5', amarelo = '#ffdf3b', verde = '#34f38d';
  const azul = '#36cdfa', vermelho = '#ff514b', linha = '#353942';
  const texto = (x,y,valor,tam,cor=branco,estilo='numero') =>
    `<text class="${estilo}" x="${x}" y="${y}" font-size="${tam}" fill="${cor}" text-anchor="middle">${valor}</text>`;
  const rotulo = (x,y,valor,cor=cinza) => texto(x,y,valor,9,cor,'rotulo');
  const bloco = (x,y,l,a,cor,r=0) => `<rect x="${x}" y="${y}" width="${l}" height="${a}" rx="${r}" fill="${cor}"/>`;
  const divisoria = y => bloco(0,y,320,1,linha);
  const barra = (x,y,valor,cor) => bloco(x,y,144,7,'#292e36',1) + bloco(x,y,1.44 * valor,7,cor,1);
  const leds = coresLED.map((cor,i)=>bloco(5 + i*31.2,171,29,7,i < d.nivel ? cor : '#292e35',1)).join('');
  let conteudo = '';
  const sprint=layout==='sprint', pneus=tipo==='temperatura-pneus';
  const destaque = sprint ? amarelo : layout==='endurance' ? azul : verde;
  if (tipo==='status-carro') {
    [['COMBUSTÍVEL','34.2 kg'],['TEMP. MOTOR','104 °C'],['ASA ESQ.','0%'],['ASA DIR.','8%'],['ASA TRASEIRA','0%'],['DANO MOTOR','2%']].forEach(([nome,valor],i)=>{
      const x=80+160*(i%2), y=Math.floor(i/2)*71;
      conteudo+=rotulo(x,y+19,nome,destaque)+texto(x,y+56,valor,34);
    });
    conteudo+=divisoria(70)+divisoria(141)+bloco(159,0,1,214,linha);
  } else if (tipo==='classificacao') {
    conteudo=texto(160,19,'CLASSIFICAÇÃO',14,destaque,'rotulo');
    [['RUSSELL','+4.210'],['NORRIS','+5.601'],['VOCÊ','+6.443'],['ALBON','+7.719'],['SAINZ','+8.106']].forEach(([nome,tempo],i)=>{
      const y=29+i*37,cor=i===2?'#030406':branco;
      conteudo+=bloco(0,y,320,35,i===2?destaque:'#101318')+texto(20,y+25,i+6,23,cor)+texto(124,y+23,nome,14,cor,'rotulo')+texto(265,y+24,tempo,20,cor);
    });
  } else if (layout!=='classico' && pneus) {
    const rodas=[['DE',92,104,890],['DD',96,112,1030],['TE',89,99,730],['TD',94,102,480]];
    const cor=(v,freio)=>freio?(v>=1000?vermelho:v>=850?amarelo:v>=500?verde:azul):(v>114?vermelho:v>=105?amarelo:v>=85?verde:azul);
    conteudo=sprint ? texto(160,15,'SPRINT   /   PNEUS E FREIOS   °C',12,amarelo,'rotulo')
      +rotulo(80,33,'INTERNA')+rotulo(176,33,'EXTERNA')+rotulo(270,33,'FREIO')
      :rotulo(160,15,'ENDURANCE   /   INTERNA    EXTERNA    FREIO   °C',azul)+bloco(0,107,320,2,azul)+bloco(159,21,1,179,linha);
    rodas.forEach(([nome,...valores],i)=>{
      const x=sprint?34:3+161*(i%2), y=sprint?40+i*44:40+94*Math.floor(i/2);
      const largura=sprint?95:52, altura=sprint?40:58;
      conteudo+=rotulo(sprint?16:x+12,sprint?y+24:y-6,nome,branco);
      valores.forEach((v,j)=>{
        v+=Math.floor(3*Math.sin(segundo*.66))*(j===2?7:1);
        conteudo+=bloco(x+j*largura,y,largura-2,altura,cor(v,j===2),2)
          +texto(x+(j+.5)*largura-1,y+altura/2+(sprint?10:8),v,sprint?28:21,'#050607');
      });
    });
  } else if (sprint) {
    conteudo=coresLED.map((cor,i)=>bloco(2+i*32,4,28,17,i<d.nivel?cor:'#292e35',2)).join('')
      +rotulo(86,38,'KM/H')+texto(89,117,d.velocidade,94)
      +bloco(190,28,125,106,amarelo,4)+texto(252,117,d.marcha,100,'#07080a')
      +rotulo(43,141,'RPM')+texto(43,162,d.rpm,22,amarelo)
      +rotulo(135,141,'POSIÇÃO')+texto(135,162,'8',22)
      +texto(252,156,'DRS ON',21,verde)+divisoria(168)
      +rotulo(56,185,'VOLTA')+texto(56,209,'17/30',24)
      +rotulo(217,185,'DELTA')+texto(217,209,'−0.300',24,verde);
  } else if (layout==='endurance') {
    conteudo=rotulo(160,15,'VOLTA ATUAL')+texto(160,65,d.tempo,59,azul)
      +divisoria(76)+divisoria(136)+bloco(159,77,1,59,linha)
      +rotulo(80,96,'ÚLTIMA VOLTA')+texto(80,126,'1:24.250',30)
      +rotulo(240,96,'DELTA')+texto(240,126,'−0.300',30,verde)
      +rotulo(52,154,'VOLTA')+texto(52,201,'17/30',32)
      +rotulo(158,154,'MARCHA')+bloco(109,162,98,52,azul,3)+texto(158,206,d.marcha,53,'#07080a')
      +rotulo(264,154,'KM/H')+texto(264,201,d.velocidade,39);
  } else if (tipo === 'temperatura-pneus') {
    conteudo = rotulo(160,14,'TEMPERATURAS  /  °C') + divisoria(22)
      + texto(160,62,d.velocidade,29,amarelo) + rotulo(160,74,'KM/H')
      + texto(160,150,d.marcha,90) + rotulo(160,166,'MARCHA');
    const corTemperatura = t => t > 114 ? vermelho : t >= 105 ? amarelo : t >= 85 ? verde : azul;
    [[6,24,'DE',92,104,890],[203,24,'DD',96,112,1030],[6,120,'TE',89,99,730],[203,120,'TD',94,102,480]]
      .forEach(([x,y,nome,interna,externa,freio],i)=>{
        const t = Math.floor(4 * Math.sin(segundo * .66));
        const px = i%2 ? x+44 : x, fx = i%2 ? x : x+71;
        const cor = freio >= 1000 ? vermelho : freio >= 850 ? amarelo : freio >= 500 ? verde : azul;
        conteudo += rotulo(px+33,y+13,nome) + rotulo(fx+20,y+13,'FREIO')
          + bloco(fx,y+20,40,65,cor,3) + texto(fx+20,y+60,freio+t*7,19,'black')
          + bloco(px,y+20,67,32,corTemperatura(interna+t),3) + texto(px+33,y+44,'I  '+(interna+t)+'°',22,'black')
          + bloco(px,y+54,67,31,'#191c22',3) + texto(px+33,y+78,'E  '+(externa+t)+'°',22,corTemperatura(externa+t));
      });
  } else {
    const cor = branco;
    conteudo = divisoria(42) + divisoria(129) + divisoria(166)
      + [62,159,249].map(x=>bloco(x,0,1,42,linha)).join('')
      + texto(31,25,d.velocidade,25,amarelo) + rotulo(31,37,'KM/H')
      + texto(110,25,'1:24.250',24) + rotulo(110,37,'ÚLTIMA')
      + texto(204,25,'−0.300',24,verde) + rotulo(204,37,'DELTA')
      + texto(285,25,d.rpm,24,amarelo) + rotulo(285,37,'RPM')
      + bloco(93,43,1,86,linha) + bloco(226,43,1,86,linha)
      + texto(47,103,'8',62) + rotulo(47,121,'POSIÇÃO')
      + texto(160,108,d.marcha,84,cor) + rotulo(160,121,'MARCHA')
      + texto(273,99,'17/30',36) + rotulo(273,121,'VOLTA')
      + bloco(101,130,1,36,linha) + bloco(218,130,1,36,linha)
      + texto(50,150,'+1.276',22,verde) + rotulo(50,161,'9º  ALBON')
      + texto(160,151,d.tempo,24) + rotulo(160,162,'ATUAL')
      + texto(269,150,'−0.842',22,vermelho) + rotulo(269,161,'7º  NORRIS') + leds;
    if (categoria!=='f1-25') {
      conteudo+=texto(160,202,categorias[categoria].toUpperCase()+'    /    '+d.rpm+' RPM',15,azul,'rotulo');
    } else {
    const a = 'VOLTA   72%', b = 'BATERIA   '+d.carga+'%', v = 72, w = d.carga;
    conteudo += rotulo(81,194,a,azul) + rotulo(239,194,b,amarelo)
      + barra(9,200,v,azul) + barra(167,200,w,amarelo);
    }
  }
  const f1 = categoria === 'f1-25';
  conteudo += bloco(0,215,320,25,f1 ? '#c52632' : '#153967')
    + texto(160,232, f1 ? 'ERS  /  ULTRAPASSAGEM' : categorias[categoria]+'  /  '+layouts[layout].nome.toUpperCase(),13,branco,'rotulo');
  return `<svg viewBox="0 0 320 240" role="img" aria-label="Prévia de ${modelos[tipo].nome} · ${layouts[layout].nome}, ${categorias[categoria]}"><rect width="320" height="240" fill="#030406"/>${conteudo}</svg>`;
}

function aparelho(tipo, categoria, segundo, layout='classico') {
  const nivel = dadosDaVolta(segundo, categoria).nivel;
  return `<div class="moldura">
    <div class="leds" aria-hidden="true">${coresLED.map((cor,i)=>`<i style="--cor:${cor}" class="${i<nivel?'aceso':''}"></i>`).join('')}</div>
    <div class="vidro">${telaTFT(tipo,categoria,segundo,layout)}</div>
    <i class="parafuso"></i><i class="parafuso"></i><i class="parafuso"></i><i class="parafuso"></i>
  </div>`;
}
