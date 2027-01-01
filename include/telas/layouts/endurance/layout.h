#pragma once
#include "telas/layouts/campos.h"

namespace InterfaceDashboard::Endurance {
inline void iniciar(Adafruit_ILI9341 &t, bool pneus) {
  if (pneus) {
    rotulo(t,6,6,"DIANTEIRA    /    INTERNA   EXTERNA   FREIO  C");
    rotulo(t,7,27,"DE"); rotulo(t,170,27,"DD");
    rotulo(t,7,121,"TE"); rotulo(t,170,121,"TD");
    t.drawFastHLine(0,108,320,ILI9341_CYAN);
    t.drawFastVLine(159,20,180,ILI9341_DARKGREY);
  } else {
    rotulo(t,115,7,"VOLTA ATUAL");
    rotulo(t,42,90,"ULTIMA VOLTA"); rotulo(t,227,90,"DELTA");
    rotulo(t,43,151,"VOLTA"); rotulo(t,137,151,"MARCHA"); rotulo(t,249,151,"KM/H");
    t.drawFastHLine(0,76,320,ILI9341_DARKGREY);
    t.drawFastHLine(0,136,320,ILI9341_DARKGREY);
    t.drawFastVLine(159,77,59,ILI9341_DARKGREY);
  }
}
inline void atualizar(const Quadro &q, bool pneus) {
  if (pneus) {
    for (uint8_t i=0; i<4; ++i) q.roda(i,3+(i%2)*161,40+(i/2)*94,52,58);
    return;
  }
  q.campo(0,0,17,320,55,q.volta ? formatarTempo(q.dados.volta.tempo) : "--:--.---",
          q.volta && q.dados.volta.invalida ? ILI9341_RED : ILI9341_CYAN,ILI9341_BLACK,&FreeSansBold24pt7b);
  q.campo(1,0,101,158,32,q.volta ? formatarTempo(q.dados.volta.anterior) : "--:--.---");
  q.campo(2,160,101,160,32,q.delta(),q.corDelta());
  q.campo(3,0,165,105,44,q.numeroVolta());
  q.campo(4,109,162,98,52,q.marcha(),ILI9341_BLACK,ILI9341_CYAN,&FreeSansBold24pt7b);
  q.campo(5,209,162,111,52,q.velocidade(),ILI9341_WHITE,ILI9341_BLACK,&FreeSansBold9pt7b,2);
}
}  // namespace InterfaceDashboard::Endurance
