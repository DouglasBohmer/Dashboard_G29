'use strict';
const categorias = {'f1-25':'F1 25','f1-26':'F1 26',f2:'F2'};
const formulas = {'f1-25':0,'f1-26':13,f2:2};
const modelos = catalogo['f1-25'];
const tipos = ['principal','temperatura-pneus','status-carro','classificacao'];
const layouts = {classico:{nome:'Clássico'},sprint:{nome:'Sprint'},endurance:{nome:'Endurance'}};
const estilos = ['classico','sprint','endurance'];
const funcoes = ['Sem ação','Próximo perfil','Perfil anterior','Primeiro perfil','Abrir principal','Abrir pneus',
  'Próxima página','Página anterior','Abrir status do carro','Abrir classificação'];
const secoes = {
  criar:['Criar Display','monitor'],perfis:['Perfis','layers'],jogo:['Dados do jogo','gamepad-2'],
  wifi:['Redes Wi-Fi','wifi'],firmware:['Atualizações','cpu']
};
const vazio = ()=>({
  perfis:[], redes:[], porta:20777, taxa:60, formato:2025, ip:'',
  atalhos:Array.from({length:12},(_,i)=>({tecla:i===0?'Touchpad':'',acao:[6,7,1,2,4,5,8,9][i]||0}))
});
const pagina = (tipo='principal',layout='classico')=>({tipo,layout});
const novo = ()=>({nome:'',categorias:['f1-25'],paginas:[pagina()]});
function opcoesDeLayout(cats,tipo) {
  return estilos.filter(k=>cats.every(c=>catalogo[c][tipo].layouts.includes(k)));
}
