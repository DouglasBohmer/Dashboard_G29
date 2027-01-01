#pragma once
#include <array>
#include <stddef.h>
#include <stdint.h>

// As categorias aceitas neste ambiente seguem m_formula do F1 25.
// O ambiente normal telemetria_f1 mantém seu seletor de duas telas.
namespace PerfisTeste {
enum class Layout { Classico, Sprint, Endurance };
enum class Modelo { Corrida, Pneus };
enum class Acao { Nenhuma, Proximo, Anterior, Inicio, Corrida, Pneus };
struct Perfil {
  uint8_t formula;
  Modelo modelo;
  Layout layout;
};

// Um seletor por receptor. A ordem da tabela define a prioridade e a volta
// ao início; nunca usamos uma tela de outra categoria como reserva.
template <size_t N>
class Seletor {
 public:
  explicit constexpr Seletor(const std::array<Perfil, N> &itens) : lista(itens) {}
  constexpr const Perfil *atual() const { return pos < N ? &lista[pos] : nullptr; }
  constexpr size_t indice() const { return pos; }

  constexpr bool detectar(uint16_t formato, uint8_t ano, uint64_t sessao, uint8_t categoria) {
    if (formato != 2025 || ano != 25 || (categoria != 0 && categoria != 2)) {
      const bool anterior = pos != N;
      pos = N;
      return anterior;
    }
    if (atual() && uid == sessao && atual()->formula == categoria) return false;
    const size_t anterior = pos;
    uid = sessao;
    pos = N;
    for (size_t i = 0; i < N; ++i) {
      if (lista[i].formula == categoria) { pos = i; break; }
    }
    return anterior != pos;
  }

  constexpr bool executar(Acao acao) {
    if (!atual() || acao == Acao::Nenhuma) return false;
    const size_t inicio = pos;
    for (size_t n = 0; n < N; ++n) {
      const size_t i = acao == Acao::Proximo ? (inicio + 1 + n) % N :
                       acao == Acao::Anterior ? (inicio + N - 1 - n) % N : n;
      if (lista[i].formula != lista[inicio].formula) continue;
      if (acao == Acao::Corrida && lista[i].modelo != Modelo::Corrida) continue;
      if (acao == Acao::Pneus && lista[i].modelo != Modelo::Pneus) continue;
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
  size_t pos = N;
  uint64_t uid = 0;
};
}  // namespace PerfisTeste
