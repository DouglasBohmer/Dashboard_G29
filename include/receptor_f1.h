#pragma once
#include <IPAddress.h>
#include <lwip/sockets.h>

// WiFiUDP deste core lê só 1460 bytes. Participantes em 2026 usam 1470.
// Ler diretamente no buffer do painel também evita alocações por pacote.
class ReceptorF1 {
 public:
  bool begin(uint16_t porta) {
    stop();
    fd = socket(AF_INET, SOCK_DGRAM, IPPROTO_UDP);
    if (fd < 0) return false;
    sockaddr_in destino{};
    destino.sin_family = AF_INET;
    destino.sin_port = htons(porta);
    destino.sin_addr.s_addr = INADDR_ANY;
    if (bind(fd, reinterpret_cast<sockaddr*>(&destino), sizeof destino) < 0) {
      stop();
      return false;
    }
    return true;
  }
  void stop() {
    if (fd >= 0) lwip_close(fd);
    fd = -1;
  }
  int receber(uint8_t *bytes, size_t limite, IPAddress &ip) {
    sockaddr_in origem{};
    socklen_t tam = sizeof origem;
    int n = recvfrom(fd, bytes, limite, MSG_DONTWAIT, reinterpret_cast<sockaddr*>(&origem), &tam);
    if (n > 0) ip = IPAddress(origem.sin_addr.s_addr);
    return n;
  }
 private:
  int fd = -1;
};
