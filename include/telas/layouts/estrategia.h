#pragma once
#include "campos.h"

namespace InterfaceDashboard {
inline void estrategia(const Quadro &q, uint32_t agora, const PerfisTeste::Perfil &p) {
  using namespace PerfisTeste;
  const uint16_t cor = p.layout==Layout::Sprint ? ILI9341_YELLOW :
                       p.layout==Layout::Endurance ? ILI9341_CYAN : ILI9341_GREEN;
  const auto &d = q.dados;
  if (p.modelo == Modelo::Estado) {
    const bool danos = d.danosRecentes(agora);
    const bool tanque = d.energiaRecente(agora) && std::isfinite(d.combustivel) &&
                        d.combustivel >= 0 && d.combustivel < 500;
    auto pct = [danos](uint8_t v) -> String { return danos ? String(v)+"%" : "--"; };
    const char *nomes[] = {"COMBUSTIVEL","TEMP. MOTOR","ASA ESQ.","ASA DIR.","ASA TRASEIRA","DANO MOTOR"};
    const String valores[] = {tanque ? String(d.combustivel,1)+" kg" : "--",
      q.carro ? String(d.motorC)+" C" : "--",pct(d.danoAsaE),pct(d.danoAsaD),pct(d.danoAsaTras),pct(d.danoMotor)};
    for (int i=0; i<6; ++i) {
      const int x = 160*(i%2), y = 71*(i/2);
      q.campo(i*2,x,y,158,24,nomes[i],cor,ILI9341_BLACK,nullptr,2);
      q.campo(i*2+1,x,y+24,158,45,valores[i],ILI9341_WHITE,ILI9341_BLACK,nullptr,3);
    }
    return;
  }
  q.campo(0,0,0,320,27,"CLASSIFICACAO",cor);
  const int primeira = d.classificados<=5 ? 0 : std::min<int>(d.classificados-5,std::max<int>(0,d.volta.posicao-3));
  for (int i=0; i<5; ++i) {
    const int pos = primeira+i, y = 29+i*37;
    const bool tem = q.volta && pos < d.classificados && d.ordem[pos]!=255;
    const bool eu = tem && pos+1==d.volta.posicao;
    String nome = tem ? (eu ? "VOCE" : d.nomePiloto(d.ordem[pos])) : "--";
    if (nome.isEmpty()) nome = "CARRO "+String(d.ordem[pos]+1);
    nome.replace("\r"," "); nome.replace("\n"," ");
    const uint32_t ms = d.diferenca[pos];
    String delta = !tem ? "--" : pos==0 ? "LIDER" : ms ? "+"+String(ms/1000.0f,3) : "--";
    const uint16_t tinta = eu ? ILI9341_BLACK : ILI9341_WHITE, fundo = eu ? cor : ILI9341_BLACK;
    q.campo(1+3*i,0,y,42,35,tem ? String(pos+1) : "-",tinta,fundo);
    q.campo(2+3*i,42,y,175,35,nome.substring(0,14),tinta,fundo,nullptr,2);
    q.campo(3+3*i,217,y,103,35,delta,tinta,fundo,nullptr,2);
  }
}
}
