#pragma once
#include "sprint/layout.h"
#include "endurance/layout.h"
#include "estrategia.h"
#ifdef G29_WEB
#include "pacote_g29.h"
#elif __has_include("perfis_teste.local.h")
#include "perfis_teste.local.h"
#else
#include "perfis_teste.exemplo.h"
#endif

namespace InterfaceDashboard {
class PainelTeste {
 public:
  PerfisTeste::Seletor<PerfisTeste::ITENS.size()> selecao{PerfisTeste::ITENS};
  bool receber(const uint8_t *pacote, DashboardF1::Telemetria &dados, uint32_t agora) {
    const bool recente = dados.sessaoRecente(agora);
    const bool mudou = selecao.detectar(F1::ler16(pacote), pacote[2], F1::ler64(pacote+7),
                                        recente ? dados.formula : 255);
    const uint16_t eventos = dados.consumirAcoesUdp();
    const bool trocou = selecao.botoes(eventos, PerfisTeste::ATALHOS);
    if (mudou || trocou) {
      if (selecao.atual()) Serial.printf("F1 25 | formula %u | perfil %u\n",dados.formula,
                                         static_cast<unsigned>(selecao.indice()+1));
      else Serial.println("Aguardando perfil compativel");
    }
    return mudou || trocou;
  }
  void desenhar(Adafruit_ILI9341 &t, CamposBufferizados &campos, PrincipalF12025 &principal,
                TemperaturasF12025 &temperaturas, const DashboardF1::Telemetria &dados,
                uint32_t agora, bool permitir, InformacoesConexao &info, bool iniciar) {
    using namespace PerfisTeste;
    const auto *perfil = selecao.atual();
    const bool ativo = perfil && permitir;
    iniciar = iniciar || ativo != visivel;
    visivel = ativo;
    if (iniciar) {
      t.setRotation(1); t.fillScreen(ILI9341_BLACK); t.setTextWrap(false);
      t.setFont(nullptr); t.setTextSize(1); t.setTextColor(ILI9341_LIGHTGREY);
      campos.reiniciar(); leds = -1;
    }
    if (!ativo) {
      campos.campo(0,0,63,320,72,dados.sessaoRecente(agora) && !perfil ?
                   "SEM PERFIL" : "AGUARDANDO JOGO", ILI9341_YELLOW, ILI9341_BLACK, nullptr, 2);
      desenharRodapeConexao(campos,false,0,agora,info);
      return;
    }
    const bool pneus = perfil->modelo == Modelo::Pneus;
    info.formula2 = perfil->formula == 2;
    if (perfil->modelo==Modelo::Estado || perfil->modelo==Modelo::Ordem) {
      estrategia({campos,dados,dados.carroRecente(agora),dados.voltaRecente(agora)},agora,*perfil);
      desenharRodapeConexao(campos,false,0,agora,info);
      return;
    }
    if (perfil->layout == Layout::Classico) {
      if (pneus) {
        if (iniciar) temperaturas.iniciar();
        temperaturas.atualizar(dados,agora,true,&info);
      } else {
        if (iniciar) principal.iniciar();
        principal.atualizar(dados,agora,true,&info);
      }
      return;
    }
    const bool carro = dados.carroRecente(agora);
    const Quadro q{campos,dados,carro,carro && dados.voltaRecente(agora)};
    if (perfil->layout == Layout::Sprint) {
      if (iniciar) Sprint::iniciar(t,pneus);
      Sprint::atualizar(t,q,pneus,leds);
    } else {
      if (iniciar) Endurance::iniciar(t,pneus);
      Endurance::atualizar(q,pneus);
    }
    desenharRodapeConexao(campos,!info.formula2 && carro && dados.energiaRecente(agora),
                          dados.energia.modo,agora,info);
  }
 private:
  bool visivel = false;
  int leds = -1;
};
}  // namespace InterfaceDashboard
