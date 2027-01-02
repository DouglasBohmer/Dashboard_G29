require('./gerar-layouts.cjs');
// Empacota a cópia offline sem dependências externas.
const fs = require('node:fs');
const path = require('node:path');
const ler = nome => fs.readFileSync(path.join(__dirname,nome),'utf8');
const destino = path.resolve(process.argv[2] || 'G29-Dash.html');
const css = ler('estilo.css').replace(/url\((recursos\/[^)]+)\)/g, (_, nome) => {
  const mime = nome.endsWith('.png') ? 'image/png' : 'font/woff2';
  return 'url(data:' + mime + ';base64,' + fs.readFileSync(path.join(__dirname,nome)).toString('base64') + ')';
});
const licencas = ler('recursos/LICENCAS-USB.txt')+'\n'+['Inter','Barlow','Lucide'].map(f=>ler('recursos/LICENCA-'+f+'.txt')).join('\n');
const html = ler('index.html')
  .replace('<link rel="stylesheet" href="estilo.css">',()=>'<style>\n'+css+'\n</style>')
  .replace(/<script src="([^"]+)"><\/script>/g,(_,arquivo)=>'<script>\n'+ler(arquivo).replace(/<\\?\/script/gi,'<\\/script')+'\n</script>')
  .replace('</body>',()=>'<script type="text/plain" id="licencas">\n'+licencas+'\n</script>\n</body>');
fs.writeFileSync(destino,html,{encoding:'utf8',flag:'wx'});
console.log(destino);
