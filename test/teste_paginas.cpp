#include "dashboard_f1.h"
#include "perfis_teste.h"
#include <cassert>
#include <cstdio>
#include <cstring>

using namespace PerfisTeste;
constexpr std::array<Perfil,6> paginas{{
  {13,Modelo::Corrida,Layout::Classico,1}, {13,Modelo::Pneus,Layout::Sprint,1},
  {13,Modelo::Estado,Layout::Endurance,1}, {13,Modelo::Ordem,Layout::Classico,1},
  {2,Modelo::Pneus,Layout::Sprint,1}, {13,Modelo::Pneus,Layout::Classico,2}
}};
constexpr bool navegar() {
  Seletor<6> s(paginas);
  if (!s.detectar(2026,26,100,13)||s.indice()!=0) return false;
  for(size_t i=1;i<=4;++i)
    if(!s.executar(Acao::ProximaPagina)||s.indice()!=i%4) return false;
  if(!s.executar(Acao::PaginaAnterior)||s.indice()!=3) return false;
  if(!s.executar(Acao::Estado)||s.indice()!=2) return false;
  if(!s.executar(Acao::Proximo)||s.indice()!=5) return false;
  if(s.executar(Acao::Ordem)||s.executar(Acao::ProximaPagina)) return false;
  if(!s.executar(Acao::Anterior)||s.indice()!=0) return false;
  if(!s.detectar(2026,26,100,2)||s.indice()!=4) return false;
  if(!s.detectar(2025,25,101,13)||s.atual()) return false;
  return true;
}
static_assert(navegar(),"Troca de paginas e perfis");
int main() {
  using namespace DashboardF1;
  for(const bool pack:{false,true}) {
    Telemetria t;
    uint8_t p[1470]{};
    p[0]=pack?234:233; p[1]=7; p[2]=pack?26:25; p[5]=1; p[7]=12;
    const int i=pack?23:21;
    p[27]=i;
    auto ler=[&](int tipo,int n){
      p[6]=tipo;
      assert(t.processar(p,n-1,10)==Resultado::TamanhoInvalido);
      assert(t.processar(p,n,10)==Resultado::Atualizado);
      std::memset(p+29,0,sizeof(p)-29);
    };
    p[37]=pack?13:0;ler(1,pack?926:753);
    assert(t.formula==(pack?13:0));
    p[29]=i+1;
    std::memcpy(p+30+i*(pack?60:57)+(pack?10:7),"TESTE",5);
    ler(4,pack?1470:1284);
    assert(!std::strcmp(t.nomePiloto(i),"TESTE"));
    p[29+32]=1;p[29+45]=2;
    auto *v=p+29+i*57;
    v[32]=2;v[45]=2;v[17]=200;
    ler(2,pack?1399:1285);
    assert(t.ordem[1]==i && t.diferenca[1]==200 && t.classificados==2);
    auto *c=p+29+i*(pack?59:60);
    c[0]=220;c[38]=103;ler(6,pack?1448:1352);
    assert(t.carro.velocidadeKmh==220 && t.motorC==103);
    float kg=25.5f;std::memcpy(p+29+i*(pack?59:55)+5,&kg,4);
    ler(7,pack?1445:1239);
    assert(t.combustivel==kg);
    p[29+i*46+37]=15;ler(10,pack?1133:1041);
    assert(t.danoMotor==15 && t.danosRecentes(10) && !t.danosRecentes(11000));
  }
  std::puts("OK: paginas, grupos, UDP 2025/2026, classificacao, status e danos.");
}
