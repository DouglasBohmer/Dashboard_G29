"""Atualização local. A senha é lida no terminal, fora da linha de comando."""
from getpass import getpass
from ipaddress import IPv4Address
from pathlib import Path
import sys
import random
import espota


def atualizar():
    padrao = 'IP_DO_PAINEL'
    print('G29 Dash | Atualização por Wi-Fi')
    ip = IPv4Address(input(f'IP exibido no display [{padrao}] ').strip() or padrao)
    if not ip.is_private or ip.is_loopback or ip.is_unspecified or ip.is_reserved:
        raise ValueError('Use o endereço do display na rede local.')
    arquivo = Path(__file__).with_name('G29.bin')
    if not arquivo.is_file():
        raise ValueError('Extraia o pacote completo antes de atualizar.')
    senha = getpass('Senha de atualização do display: ')
    espota.PROGRESS = True
    espota.TIMEOUT = 10
    return espota.serve(str(ip), '0.0.0.0', 3232, random.randint(10000, 60000), senha, str(arquivo))


if __name__ == '__main__':
    resultado = 1
    try:
        resultado = atualizar()
    except (ValueError, OSError) as erro:
        print(erro)
    print('Atualização concluída.' if resultado == 0 else 'Atualização não confirmada.')
    if sys.stdin.isatty():
        input('Pressione Enter para sair.')
    sys.exit(resultado)
