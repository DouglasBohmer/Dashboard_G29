#include <cassert>
#include <cstdio>
#include <cstring>
#include "dashboard_f1.h"
#include "perfis_teste.exemplo.h"

int main() {
  using namespace PerfisTeste;
  using DashboardF1::Resultado;
  DashboardF1::Telemetria dados;
  Seletor<ITENS.size()> seletor(ITENS);
  uint8_t pacote[753]{};
  pacote[0]=0xe9; pacote[1]=7; pacote[2]=25; pacote[5]=1;
  pacote[6]=1; pacote[7]=45; pacote[37]=2;
  assert(dados.processar(pacote,sizeof pacote,1)==Resultado::Atualizado);
  assert(seletor.detectar(F1::ler16(pacote),pacote[2],F1::ler64(pacote+7),dados.formula));
  assert(seletor.indice()==2);
  pacote[6]=3;
  std::memcpy(pacote+29,"BUTN",4);
  auto enviar = [&](uint32_t botoes) {
    ++pacote[23];
    for (int i=0;i<4;++i) pacote[33+i]=static_cast<uint8_t>(botoes>>(i*8));
    return dados.processar(pacote,45,100);
  };
  assert(enviar(1UL<<20)==Resultado::Atualizado);
  assert(seletor.botoes(dados.consumirAcoesUdp(),ATALHOS));
  assert(seletor.indice()==3);
  assert(dados.processar(pacote,45,101)==Resultado::ForaDeOrdem);
  assert(enviar((1UL<<20)|4)==Resultado::Atualizado);
  assert(!dados.consumirAcoesUdp());
  assert(enviar(0)==Resultado::Atualizado);
  assert(!dados.consumirAcoesUdp());
  for (int i=0;i<12;++i) {
    assert(enviar(1UL<<(20+i))==Resultado::Atualizado);
    assert(dados.consumirAcoesUdp()==(1U<<i));
    assert(enviar(0)==Resultado::Atualizado);
    assert(!dados.consumirAcoesUdp());
  }
  assert(enviar(1UL<<20)==Resultado::Atualizado);
  assert(seletor.botoes(dados.consumirAcoesUdp(),ATALHOS) && seletor.indice()==2);
  pacote[6]=1; pacote[7]=46; pacote[37]=0;
  assert(dados.processar(pacote,sizeof pacote,150)==Resultado::Atualizado);
  assert(seletor.detectar(F1::ler16(pacote),pacote[2],F1::ler64(pacote+7),dados.formula));
  assert(seletor.indice()==0 && !dados.consumirAcoesUdp());
  assert(!dados.sessaoRecente(11000));
  std::puts("OK: sessao, F2/F1, 12 acoes, repeticao, soltar e expirar.");
}
