#pragma once
#include "perfis_teste.h"
namespace PerfisTeste {
inline constexpr std::array<Perfil, 4> ITENS{{
  {0, Modelo::Corrida, Layout::Classico},
  {0, Modelo::Pneus, Layout::Classico},
  {2, Modelo::Corrida, Layout::Sprint},
  {2, Modelo::Pneus, Layout::Endurance}
}};
inline constexpr std::array<Acao, 12> ATALHOS{{
  Acao::Proximo, Acao::Anterior, Acao::Corrida, Acao::Pneus
}};
}  // namespace PerfisTeste
