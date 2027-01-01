#pragma once
#include "telas/layouts/campos.h"

namespace InterfaceDashboard::Sprint {
inline void iniciar(Adafruit_ILI9341 &t, bool pneus) {
  if (pneus) {
    rotulo(t,10,6,"SPRINT   /   PNEUS E FREIOS  C");
    rotulo(t,65,26,"INTERNA"); rotulo(t,151,26,"EXTERNA"); rotulo(t,252,26,"FREIO");
    rotulo(t,9,55,"DE"); rotulo(t,9,99,"DD"); rotulo(t,9,143,"TE"); rotulo(t,9,187,"TD");
  } else {
    rotulo(t,70,31,"KM/H"); rotulo(t,30,136,"RPM"); rotulo(t,116,136,"POSICAO");
    rotulo(t,15,178,"VOLTA"); rotulo(t,194,178,"DELTA");
    t.drawFastHLine(0,168,320,ILI9341_DARKGREY);
  }
}
inline void atualizar(Adafruit_ILI9341 &t, const Quadro &q, bool pneus, int &leds) {
  if (pneus) {
    for (uint8_t i=0; i<4; ++i) q.roda(i,34,40+i*44,95,40);
    return;
  }
  const int nivel = q.carro ? Indicadores::quantidadeAcesa(q.dados.carro.luzesRpm) : 0;
  if (nivel != leds) {
    for (int i=0; i<10; ++i)
      t.fillRect(2+i*32,4,28,17,i<nivel?Indicadores::CORES_RPM[i]:ILI9341_DARKGREY);
    leds = nivel;
  }
  q.campo(0,0,42,184,89,q.velocidade(),ILI9341_WHITE,ILI9341_BLACK,&FreeSansBold24pt7b,2);
  q.campo(1,190,28,125,106,q.marcha(),ILI9341_BLACK,ILI9341_YELLOW,&FreeSansBold24pt7b,2);
  q.campo(2,0,145,85,22,q.carro ? String(q.dados.carro.rpm) : "--",ILI9341_YELLOW);
  q.campo(3,91,145,93,22,q.volta ? String(q.dados.volta.posicao) : "--");
  q.campo(4,190,134,125,30,q.carro && q.dados.carro.drsAtivo ? "DRS ON" : "DRS --",
          q.carro && q.dados.carro.drsAtivo ? ILI9341_GREEN : ILI9341_LIGHTGREY);
  q.campo(5,0,189,112,25,q.numeroVolta());
  q.campo(6,114,189,206,25,q.delta(),q.corDelta());
}
}  // namespace InterfaceDashboard::Sprint
