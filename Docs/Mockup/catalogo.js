// Retrato local dos modelos registrados em include/perfis_dashboard.h no Git.
const modelos = {
  principal: {
    nome: 'Principal', arquivo: 'principal_f1_2025.h',
    resumo: 'Marcha, tempos, RPM e ERS', origem: 'f1-2025/principal'
  },
  temperaturas: {
    nome: 'Pneus e freios', arquivo: 'temperaturas_f1_2025.h',
    resumo: 'Temperaturas por roda', origem: 'f1-2025/temperaturas'
  }
};

const jogos = {
  f125:'F1 25', iracing:'iRacing', ac:'Assetto Corsa',
  ams2:'Automobilista 2', lmu:'Le Mans Ultimate'
};
const categorias = {
  f1:'Fórmula 1', f2:'Fórmula 2', gt3:'GT3', gt4:'GT4', lmp2:'LMP2', hypercar:'Hypercar'
};

// Os únicos parâmetros conhecidos vêm de Docs/Teste_F1_25.md.
const padraoF1 = {
  udp:true, broadcast:false, ip:'', porta:20777, taxa:60, formato:2025, campos:[]
};
const versoes = [
  { id:'1.2.0', notas:'Catálogo de modelos, perfis compartilhados e dados por jogo.' },
  { id:'1.1.0', notas:'Configuração de rede pelo USB e reconexão por Wi-Fi.' },
  { id:'1.0.0', notas:'Telas Principal e Pneus e freios do F1 25.' }
];
const secoes = {
  painel: ['Criar Display','Criar Display','monitor'],
  perfis: ['Perfis','Perfis de display','layers'],
  sessao: ['Sessão','Simular sessão','activity'],
  dados: ['Dados dos jogos','Dados dos jogos','gamepad-2'],
  conexao: ['Conexão','Conexão do display','cable'],
  redes: ['Redes Wi-Fi','Redes Wi-Fi','wifi'],
  firmware: ['Atualizações','Atualizações de firmware','download']
};

const layouts = {
  classico:{nome:'Clássico',cpp:'Classico',descricao:'Grade original'},
  sprint:{nome:'Sprint',cpp:'Sprint',descricao:'Marcha e velocidade'},
  endurance:{nome:'Endurance',cpp:'Endurance',descricao:'Ritmo e tempos'}
};
const funcoes = {
  Nenhuma:'Sem ação', Proximo:'Próximo perfil', Anterior:'Perfil anterior',
  Inicio:'Primeiro perfil', Corrida:'Abrir corrida', Pneus:'Abrir pneus e freios'
};
const atalhosOriginais = Array.from({length:12},(_,i)=>({
  tecla:i===0?'Touchpad':'', acao:['Proximo','Anterior','Corrida','Pneus'][i]||'Nenhuma'
}));
const exemplos = [
  {id:'ex1',nome:'Corrida F1',modelo:'principal',layout:'classico',jogos:['f125'],categorias:['f1']},
  {id:'ex2',nome:'Pneus F1',modelo:'temperaturas',layout:'classico',jogos:['f125'],categorias:['f1']},
  {id:'ex3',nome:'Corrida F2',modelo:'principal',layout:'sprint',jogos:['f125'],categorias:['f2']},
  {id:'ex4',nome:'Pneus F2',modelo:'temperaturas',layout:'endurance',jogos:['f125'],categorias:['f2']}
];
