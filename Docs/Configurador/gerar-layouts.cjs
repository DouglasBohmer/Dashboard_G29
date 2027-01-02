const fs = require('node:fs');
const path = require('node:path');
const catalogo = {};
for (const categoria of ['f1-25','f1-26','f2']) {
  catalogo[categoria] = {};
  for (const tela of ['principal','temperatura-pneus','status-carro','classificacao']) {
    const caminho = path.join(__dirname,'../../include/telas/categorias',categoria,tela,'tela.json');
    const {nome,layouts} = JSON.parse(fs.readFileSync(caminho,'utf8').replace(/^\uFEFF/,''));
    if (!nome || !layouts.length || layouts.some(k=>!['classico','sprint','endurance'].includes(k)))
      throw new Error(caminho);
    catalogo[categoria][tela] = {nome,layouts};
  }
}
fs.writeFileSync(path.join(__dirname,'layouts.js'),'// Gerado por gerar-layouts.cjs\nconst catalogo = '+JSON.stringify(catalogo,null,2)+';\n');
