# G29 Dash · perfis de display

Abra `index.html` em um navegador ou use a cópia portátil `G29-Dash.html`. Ambas funcionam offline.

## Experimentar em dois minutos

1. Em **Criar Display**, escolha o conteúdo Principal ou Pneus e freios. Selecione o layout Clássico, Sprint ou Endurance. A prévia usa a primeira categoria marcada. Salve um nome, uma ou mais categorias e os jogos em que pretende usar a tela.
2. Em **Perfis**, edite, filtre ou exclua cadastros. **Adicionar exemplos** inclui os exemplos que faltam sem substituir os perfis existentes. Em uma instalação nova já existem duas telas de F1 e duas de F2.
3. Em **Sessão**, escolha um sinal de teste. O simulador procura os perfis que correspondem ao jogo **e** à categoria. O primeiro na ordem é o padrão. As setas de cada linha mudam a prioridade global do perfil. Os botões embaixo do display trocam a seleção temporária. Os botões UDP simulam as ações do jogo. O seletor da origem alterna entre cadastros locais e o último pacote enviado na simulação.
4. Em **Dados dos jogos**, apenas F1 25 começa preenchido. Os parâmetros são os de [Teste F1 25](../Teste_F1_25.md). Os dados dos outros jogos são independentes. Rascunhos duram até fechar ou recarregar. **Configurar atalhos** salva os mapeamentos separadamente.
5. Em **Conexão**, simule o primeiro acesso por USB, cadastre uma rede fictícia em **Redes Wi-Fi** e teste a queda da conexão. Com o cabo conectado, o USB fica disponível como reserva.
6. Em **Atualizações**, **Aplicar atualização** simula o envio de todos os perfis, atalhos, cadastros de jogos e redes salvas. O filtro da lista não altera o pacote. **Exportar perfis para o ESP32** gera um arquivo real de configuração C++ para o ambiente de teste, descrito abaixo.

O navegador não acessa portas seriais, o ESP32 ou o jogo. A busca de versões e a instalação são simuladas. As senhas Wi-Fi de teste são descartadas. Não insira credenciais em comentários ou campos personalizados, pois esses valores ficam no armazenamento local do navegador.

## Ligar o teste de firmware

O firmware padrão continua em `telemetria_f1`, com as duas telas clássicas. O ambiente opcional `perfis_teste` usa o receptor UDP do F1 25. Para compilar, execute na raiz do projeto com o PlatformIO instalado.

```powershell
pio run -e perfis_teste
```

Sem configuração local, o teste usa [perfis_teste.exemplo.h](../../include/perfis_teste.exemplo.h). Para usar as escolhas salvas na interface, coloque o arquivo exportado em `include/perfis_teste.local.h` e recompile. Ele está no .gitignore e contém somente a sequência de perfis compatíveis do F1 25 e as doze funções UDP. O arquivo não leva senhas, parâmetros de rede ou código digitado em campos livres. Os ajustes de Wi-Fi e a porta UDP continuam seguindo o projeto atual. Compilar não grava o aparelho.

O receptor valida os pacotes, usa o formato 2025 e o ano 25 e lê a fórmula da sessão. Os valores aceitos são 0 para F1 moderna e 2 para F2. Um novo identificador de sessão ou uma troca de categoria seleciona o primeiro perfil compatível. Pacotes da mesma sessão não reiniciam a seleção. Uma categoria sem perfil mostra **SEM PERFIL**. Sem sessão recente o display aguarda o jogo. O modo demonstração original usa as telas clássicas em separado.

Atribua o botão físico no próprio F1 25. O nome digitado na interface serve de lembrete. O código lê as transições de pressão das ações UDP 1 a 12 no evento BUTN. Segurar o botão não repete a troca. Se houver várias ações novas ao mesmo tempo, vale a de menor número com função configurada.

| Ação de exemplo | Efeito |
|---|---|
| UDP 1 | Próximo perfil. O último volta ao primeiro. |
| UDP 2 | Perfil anterior |
| UDP 3 | Primeiro perfil de corrida |
| UDP 4 | Primeiro perfil de pneus e freios |
| UDP 5 a 12 | Sem função até a configuração |

A definição de [pacotes da EA](https://forums.ea.com/t5/s/tghpe58374/attachments/tghpe58374/f1-games-game-info-hub-en/61/5/F1%2025%20Telemetry%20Output%20Structures.txt) documenta o cabeçalho e a sessão. A [tabela de botões da EA](https://forums.ea.com/t5/s/tghpe58374/attachments/tghpe58374/f1-games-game-info-hub-en/61/4/Data%20Output%20from%20F1%2025%20v3.pdf#page=29) identifica as doze ações.

## Pastas e novos jogos

Cada `include/telas/categorias/<categoria>/<layout>/layout.json` descreve os conteúdos disponíveis e o ambiente de uso. Os desenhos em C++ ficam em `include/telas/layouts/<layout>/`. Assim, a mesma tela pode atender vários jogos sem duplicar o desenho. F1 e F2 estão no firmware de teste. GT3, GT4, LMP2 e Hypercar são exemplos no simulador. As associações de outros jogos são cenários de teste, sem garantia de disponibilidade de carro ou telemetria.

Para os demais títulos, a proposta é um adaptador por jogo que leia a telemetria disponível e normalize o identificador do jogo, a classe do carro do piloto, a sessão e os campos usados no display. Quando a classe não for informada, será preciso uma tabela de carros ou seleção manual. Um sinal sem identificação deve permanecer sem perfil. A simples inclusão de uma pasta não implementa a comunicação com o jogo.

Para um novo desenho, registre o código em C++, a prévia em `display.js`, o nome em `catalogo.js` e os manifestos nas categorias aplicáveis. Execute `node gerar-layouts.cjs` nesta pasta para atualizar `layouts.js`. O comando `node gerar-portatil.cjs G29-Dash.html` faz a mesma atualização e empacota o HTML em um arquivo de saída novo.

## Revisão e testes

As sete seções têm **Revisar tela**. As decisões por perfil, jogo e janela também ficam no navegador. Em **Revisões**, **Exportar revisão** baixa um texto com os comentários. Volte ao mesmo arquivo e perfil de navegador para recuperá-los.

Para executar os testes nativos com um compilador C++17 na raiz do repositório, use `g++ -std=c++17 -Iinclude test/teste_acoes_udp.cpp test/teste_perfis.cpp -o teste_perfis` e execute o programa gerado. O teste usa pacotes sintéticos. Antes de usar o ambiente em pista, valide na TFT a leitura das duas categorias, as ações do volante, o contraste e a troca de sessão.
