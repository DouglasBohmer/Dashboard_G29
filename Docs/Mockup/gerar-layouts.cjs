// Converte os manifestos do Git em catálogo para o HTML offline.
const fs=require('node:fs'), path=require('node:path');
const raiz=path.resolve(__dirname,'../../include/telas/categorias');
const saida={};
const pastas=p=>fs.readdirSync(p,{withFileTypes:true}).filter(a=>a.isDirectory()).map(a=>a.name).sort();
for (const cat of pastas(raiz)) {
  saida[cat]={};
  for (const id of pastas(path.join(raiz,cat))) {
    const manifesto=JSON.parse(fs.readFileSync(path.join(raiz,cat,id,'layout.json'),'utf8'));
    if (cat!==manifesto.categoria || id!==manifesto.layout || !manifesto.modelos.length ||
        !fs.existsSync(path.join(raiz,'..','layouts',id))) throw Error('Manifesto inválido em '+cat+'/'+id);
    saida[cat][id]={modelos:manifesto.modelos, ambiente:manifesto.ambiente};
  }
}
const js='// Gerado por gerar-layouts.cjs\nconst catalogoLayouts = '+JSON.stringify(saida,null,2)+';\n';
const destino=path.join(__dirname,'layouts.js');
if (!fs.existsSync(destino) || fs.readFileSync(destino,'utf8').replace(/\r/g,'')!==js) fs.writeFileSync(destino,js);
