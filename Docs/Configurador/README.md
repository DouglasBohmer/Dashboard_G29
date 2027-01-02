# G29 Dash para F1 25

## Uso

1. Abra **Criar Display**, dê um nome ao perfil e marque F1 25, F1 26 ou F2. As categorias podem compartilhar o mesmo perfil.
2. A página inicial é a primeira da lista. Selecione um tipo de tela e um layout por página. **Adicionar página** sugere na sequência pneus, status e classificação. Depois disso, pode haver páginas repetidas em qualquer ordem. Salve o perfil.
3. Em **Perfis**, organize a prioridade. O ESP32 abre o primeiro perfil da categoria ao mudar de sessão. O pacote UDP de sessão identifica a categoria. Uma categoria sem perfil fica sem dados até receber uma configuração compatível.
4. Em **Dados do jogo**, defina a porta e as doze ações UDP. Configure as mesmas ações nos controles do F1 25. Por padrão, UDP 1 e 2 percorrem páginas, UDP 3 e 4 percorrem perfis e UDP 5 a 8 abrem as quatro telas. Um atalho direto escolhe a primeira página correspondente do perfil atual. Se não existir, a tela permanece igual.
5. Em **Redes Wi-Fi**, cadastre até quatro redes WPA2 de 2,4 GHz. Em **Atualizações**, informe uma senha separada para as atualizações por Wi-Fi. Conecte o ESP32 DOIT DevKit V1 de 4 MB pelo USB, feche o monitor serial e confirme a porta em **Aplicar atualização**. Use Chrome ou Edge para computador com acesso ao Web Serial. Grave somente no hardware compatível. O navegador grava bootloader, partições, inicialização OTA e aplicação.
6. Ative o UDP no jogo, desligue o broadcast e use o IP exibido no painel e a mesma porta. Para F1 26, selecione o formato 2026 no Season Pack. O painel lê o formato e o campo `m_formula` do pacote de sessão. O valor 0 seleciona F1 25, 13 seleciona F1 26 e 2 seleciona F2. Consulte a [especificação de 2026 da EA](https://forums.ea.com/blog/f1-games-game-info-hub-en/ea-sports%E2%84%A2-f1%C2%AE25-2026-season-pack-udp-specification/12187347).
7. Para atualizações seguintes, baixe o ZIP em **Atualizações → Wi-Fi**, extraia e rode `python Atualizar.py` com Python 3 na mesma rede local de confiança. Confirme o IP e digite a senha de atualização no terminal. O ZIP inclui a ferramenta espota do Arduino-ESP32. Ele preserva as redes gravadas no ESP32. Para trocar as redes ou a senha de atualização, grave por USB novamente.

O site salva perfis, atalhos, nomes de rede e referências do jogo no navegador. Use **Backup** para transferir esses dados entre dispositivos ou entre a versão online e a local. As senhas ficam na memória da página e são incluídas na gravação USB. O firmware as armazena no aparelho. O acesso físico ao ESP32 precisa ser protegido. O pacote Wi-Fi omite o bloco de senhas. Use uma rede de confiança para o OTA.

A prévia usa dados de exemplo. A classificação real mostra até cinco posições em torno do jogador e a diferença para o líder. O status mostra combustível, temperatura do motor e danos. O painel usa campos indisponíveis com traços. O editor permite acrescentar páginas sem limite fixo. O firmware desta placa comporta 2.048 combinações de página e categoria no total.

## Código e distribuição

Cada arquivo `include/telas/categorias/<categoria>/<tipo>/tela.json` define os estilos disponíveis para a tela. Os desenhos C++ são compartilhados em `include/telas/layouts`. Ao criar um novo tipo, atualize o catálogo, a prévia e o código numérico correspondente no firmware. A ordem das ações, tipos e layouts no JavaScript corresponde aos enums de `include/perfis_teste.h`.

Em uma cópia limpa sem cabeçalhos pessoais, execute na raiz com PlatformIO e Node.js instalados.

```sh
pio run -e g29
cd Docs/Configurador
npm ci --ignore-scripts
node gerar-layouts.cjs
node gerar-firmware.cjs
node gerar-portatil.cjs G29-Dash.html
```

O arquivo portátil abre diretamente no navegador. Para hospedar a aplicação estática, distribua `index.html`, `estilo.css`, os arquivos `.js` e as pastas `recursos` e `firmware`. Gere uma nova distribuição após mudanças no código do ESP32. O site usa a imagem compilada da versão publicada. O botão de atualização personaliza a imagem localmente e recalcula os campos de integridade do ESP32. Use a interface para gravar. A imagem bruta do ambiente `g29` não inclui perfis ou redes.

## Validação

```sh
c++ -std=c++17 -Iinclude test/teste_paginas.cpp -o paginas
c++ -std=c++17 -Iinclude test/teste_acoes_udp.cpp test/teste_perfis.cpp -o atalhos
```

Execute os dois binários na máquina local. As verificações cobrem troca de página, troca de perfil, pacotes sintéticos 2025 e 2026, danos, nomes, classificação e bordas das ações UDP. Para o ensaio físico, valide a porta, IP, primeira página, troca de sessões, navegação por volante e recuperação por USB antes de usar em uma corrida.
