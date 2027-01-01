#include "perfis_teste.h"
namespace {
using namespace PerfisTeste;
constexpr std::array<Perfil, 4> perfis{{
    {0, Modelo::Corrida, Layout::Classico}, {2, Modelo::Pneus, Layout::Endurance},
    {0, Modelo::Pneus, Layout::Sprint}, {0, Modelo::Corrida, Layout::Sprint}}};
constexpr std::array<Acao, 12> teclas{{Acao::Proximo, Acao::Anterior, Acao::Pneus, Acao::Inicio,
    Acao::Nenhuma, Acao::Nenhuma, Acao::Nenhuma, Acao::Nenhuma, Acao::Nenhuma, Acao::Nenhuma,
    Acao::Nenhuma, Acao::Corrida}};
constexpr bool verificar() {
  Seletor<perfis.size()> s(perfis);
  if (s.atual() || s.executar(Acao::Proximo)) return false;
  if (!s.detectar(2025,25,1,0) || s.indice()!=0) return false;
  if (!s.botoes(3,teclas) || s.indice()!=2) return false;
  if (s.detectar(2025,25,1,0) || s.indice()!=2) return false;
  if (!s.botoes(1,teclas) || s.indice()!=3) return false;
  if (!s.botoes(1,teclas) || s.indice()!=0) return false;
  if (!s.botoes(2,teclas) || s.indice()!=3) return false;
  if (!s.detectar(2025,25,2,0) || s.indice()!=0) return false;
  if (!s.botoes(4,teclas) || s.indice()!=2) return false;
  if (!s.botoes(2048,teclas) || s.indice()!=0) return false;
  if (!s.detectar(2025,25,2,2) || s.indice()!=1) return false;
  if (s.botoes(1,teclas) || s.botoes(2048,teclas) || s.indice()!=1) return false;
  if (!s.detectar(2025,25,2,255) || s.atual()) return false;
  if (s.detectar(2025,24,2,0) || s.detectar(2024,25,2,0)) return false;
  constexpr std::array<Perfil, 1> soF1{{perfis[0]}};
  Seletor<1> isolado(soF1);
  isolado.detectar(2025,25,3,2);
  return !isolado.atual();
}
static_assert(verificar(), "Falha na selecao automatica e nos atalhos UDP");
}
