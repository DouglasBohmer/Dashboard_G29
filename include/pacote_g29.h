#pragma once
#include "perfis_teste.h"
#include <cstring>
#include <Preferences.h>
#include <ArduinoOTA.h>

// A imagem distribuída não contém credenciais. O navegador personaliza só
// este bloco e atualiza os campos de integridade do formato de imagem ESP.
namespace ConfiguracaoWiFi {
struct Rede { char nome[33], senha[64]; bool permitirWpaLegado = false; };
inline Rede REDES[4]{};
constexpr size_t QUANTIDADE_REDES = 4;
}
namespace PerfisTeste {
inline std::array<Perfil, 2048> ITENS{};
inline std::array<Acao, 12> ATALHOS{};
inline uint16_t porta = 20777;
inline bool otaAtivo = false;
inline char chave[65]{};
struct Pacote {
  char marca[16];
  uint8_t dados[8704];
};
extern const Pacote pacote;
inline size_t carregar(const Pacote &p) {
  using namespace ConfiguracaoWiFi;
  const auto *d = p.dados;
  const size_t total = d[0] | (d[1]<<8);
  if (!total || total > ITENS.size()) return 0;
  for (size_t i=0; i<total; ++i) {
    const auto *pag = d + 512 + 4*i;
    const uint8_t modelo = pag[1] & 15, layout = pag[1] >> 4;
    const uint16_t grupo = pag[2] | (pag[3]<<8);
    if (!grupo || (pag[0]!=0 && pag[0]!=2 && pag[0]!=13) || modelo>3 || layout>2) return 0;
    ITENS[i] = {pag[0], Modelo(modelo), Layout(layout), grupo};
  }
  porta = d[2] | (d[3]<<8);
  if (!porta) return 0;
  for (size_t i=0; i<12; ++i) {
    if (d[4+i]>uint8_t(Acao::Ordem)) return 0;
    ATALHOS[i] = Acao(d[4+i]);
  }
  Preferences prefs;
  if (!prefs.begin("g29",false)) return 0;
  // Somente a primeira instalação USB contém as redes e a chave OTA.
  if (d[16]==1) prefs.putBytes("redes",d+20,453);
  uint8_t redes[453]{};
  prefs.getBytes("redes",redes,sizeof redes);
  prefs.end();
  for (size_t i=0; i<4; ++i) {
    std::memcpy(REDES[i].nome,redes+97*i,32);
    std::memcpy(REDES[i].senha,redes+97*i+33,63);
  }
  std::memcpy(chave,redes+388,64);
  return total;
}
inline void atualizarOTA(bool conectado) {
  if (!conectado || !chave[0]) return;
  if (!otaAtivo) {
    ArduinoOTA.setHostname("g29-dash");
    ArduinoOTA.setPassword(chave);
    ArduinoOTA.begin();
    otaAtivo = true;
  }
  ArduinoOTA.handle();
}
} // namespace PerfisTeste
