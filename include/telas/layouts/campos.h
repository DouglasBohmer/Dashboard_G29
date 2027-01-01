#pragma once
#include "telas/campos_bufferizados.h"
#include "telas/rodape_conexao.h"
#include "perfis_teste.h"
#include "cores_dashboard.h"
#include "indicadores_painel.h"
#include <Fonts/FreeSansBold24pt7b.h>
#include <Fonts/FreeSansBold9pt7b.h>

namespace InterfaceDashboard {
struct Quadro {
  CamposBufferizados &campos;
  const DashboardF1::Telemetria &dados;
  bool carro, volta;
  void campo(uint8_t id, int x, int y, int l, int a, const String &s, uint16_t cor = ILI9341_WHITE,
             uint16_t fundo = ILI9341_BLACK, const GFXfont *fonte = &FreeSansBold9pt7b, uint8_t tamanho = 1) const {
    campos.campo(id, x, y, l, a, s, cor, fundo, fonte, tamanho);
  }
  String marcha() const {
    if (!carro) return "--";
    const auto m = dados.carro.marcha;
    return m < 0 ? "R" : m == 0 ? "N" : String(m);
  }
  String velocidade() const { return carro ? String(dados.carro.velocidadeKmh) : "--"; }
  String delta() const { return volta ? formatarDelta(dados.volta.delta) : "--"; }
  uint16_t corDelta() const {
    if (!volta || !dados.volta.delta.valido) return ILI9341_LIGHTGREY;
    return dados.volta.delta.milissegundos > 0 ? ILI9341_RED : ILI9341_GREEN;
  }
  String numeroVolta() const {
    if (!volta) return "--";
    return String(dados.volta.numero) + "/" + (dados.totalVoltas ? String(dados.totalVoltas) : "--");
  }
  // Três colunas por roda. A mesma leitura vale para as duas disposições.
  void roda(uint8_t i, int x, int y, int largura, int altura) const {
    constexpr F1::Roda ordem[] = {F1::DianteiraEsquerda, F1::DianteiraDireita,
                                 F1::TraseiraEsquerda, F1::TraseiraDireita};
    const auto r = ordem[i];
    const auto interna = dados.carro.temperaturaPneusInterna[r];
    const auto externa = dados.carro.temperaturaPneusExterna[r];
    const auto freio = dados.carro.temperaturaFreios[r];
    const int valores[] = {interna, externa, freio};
    const uint16_t cores[] = {corTemperaturaPneu(interna), corTemperaturaPneu(externa), corTemperaturaFreio(freio)};
    for (uint8_t j = 0; j < 3; ++j) {
      const uint16_t fundo = carro ? cores[j] : ILI9341_DARKGREY;
      campo(i*3+j, x+j*largura, y, largura-2, altura, carro ? String(valores[j]) : "--",
            carro ? contrasteTemperatura(fundo) : ILI9341_WHITE, fundo);
    }
  }
};
inline void rotulo(Adafruit_ILI9341 &t, int x, int y, const char *texto) {
  t.setCursor(x,y);
  t.print(texto);
}
}  // namespace InterfaceDashboard
