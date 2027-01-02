#pragma once
#include <array>
#include <stddef.h>
#include <stdint.h>

// As categorias aceitas neste ambiente seguem m_formula do F1 25.
// O ambiente normal telemetria_f1 mantém seu seletor de duas telas.
namespace PerfisTeste {
enum class Layout : uint8_t { Classico, Sprint, Endurance };
enum class Modelo : uint8_t { Corrida, Pneus, Estado, Ordem };
enum class Acao : uint8_t { Nenhuma, Proximo, Anterior, Inicio, Corrida, Pneus, ProximaPagina, PaginaAnterior, Estado, Ordem };
struct Perfil {
  uint8_t formula;
  Modelo modelo;
  Layout layout;
  uint16_t grupo = 0; // Zero preserva a navegação das tabelas antigas.
};

// Um seletor por receptor. A ordem da tabela define a prioridade e a volta
// ao início; nunca usamos uma tela de outra categoria como reserva.
template <size_t N>
class Seletor {
 public:
  explicit constexpr Seletor(const std::array<Perfil, N> &itens) : lista(itens) {}
  void configurar(size_t n) { total = n <= N ? n : 0; pos = total; }
  constexpr const Perfil *atual() const { return pos < total ? &lista[pos] : nullptr; }
  constexpr size_t indice() const { return pos; }

  constexpr bool detectar(uint16_t formato, uint8_t ano, uint64_t sessao, uint8_t categoria) {
    const bool pack = formato == 2026 && (ano == 26 || ano == 25);
    if ((!pack && (formato != 2025 || ano != 25)) ||
        (categoria != 0 && categoria != 2 && !(pack && categoria == 13))) {
      const bool anterior = pos != total;
      pos = total;
      return anterior;
    }
    if (atual() && uid == sessao && atual()->formula == categoria) return false;
    const size_t anterior = pos;
    uid = sessao;
    pos = total;
    for (size_t i = 0; i < total; ++i) {
      if (lista[i].formula == categoria) { pos = i; break; }
    }
    return anterior != pos;
  }

  constexpr bool executar(Acao acao) {
    if (!atual() || acao == Acao::Nenhuma) return false;
    const size_t inicio = pos;
    const auto grupo = lista[inicio].grupo;
    const bool pagina = acao == Acao::ProximaPagina || acao == Acao::PaginaAnterior;
    const bool perfil = acao == Acao::Proximo || acao == Acao::Anterior;
    const bool voltar = acao == Acao::Anterior || acao == Acao::PaginaAnterior;
    for (size_t n = 0; n < total; ++n) {
      size_t i = voltar ? (inicio + total - 1 - n) % total :
                 (perfil || pagina) ? (inicio + 1 + n) % total : n;
      if (lista[i].formula != lista[inicio].formula) continue;
      if (grupo && perfil && lista[i].grupo == grupo) continue;
      if (grupo && !perfil && acao != Acao::Inicio && lista[i].grupo != grupo) continue;
      if ((acao == Acao::Corrida && lista[i].modelo != Modelo::Corrida) ||
          (acao == Acao::Pneus && lista[i].modelo != Modelo::Pneus) ||
          (acao == Acao::Estado && lista[i].modelo != Modelo::Estado) ||
          (acao == Acao::Ordem && lista[i].modelo != Modelo::Ordem)) continue;
      if (grupo && perfil)
        while (i && lista[i-1].grupo == lista[i].grupo && lista[i-1].formula == lista[i].formula) --i;
      pos = i;
      break;
    }
    return inicio != pos;
  }

  constexpr bool botoes(uint16_t bordas, const std::array<Acao, 12> &atalhos) {
    // Uma só mudança por evento, com prioridade para a menor ação mapeada.
    for (size_t i = 0; i < atalhos.size(); ++i)
      if ((bordas & (1U << i)) && atalhos[i] != Acao::Nenhuma) return executar(atalhos[i]);
    return false;
  }

 private:
  const std::array<Perfil, N> &lista;
  size_t total = N, pos = N;
  uint64_t uid = 0;
};
}  // namespace PerfisTeste
