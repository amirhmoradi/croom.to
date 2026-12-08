# Croom

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · **Português** · [Nederlands](README.nl.md) · [日本語](README.ja.md) · [简体中文](README.zh.md) · [العربية](README.ar.md) · [فارسی](README.fa.md) · [Bahasa Indonesia](README.id.md)

**Salas de reunião de código aberto em um Raspberry Pi.** Um Pi atrás da TV entra em chamadas do Zoom e do Google Meet, uma tela sensível ao toque na mesa conduz a reunião, uma tela pequena ao lado da porta mostra se a sala está livre, e um único painel de controle acompanha todas as salas. Ele roda na sua rede, em um hardware que é seu.

### 👉 O site, em português: **[croom.to/pt](https://croom.to/pt)**

| A tela da mesa | Em uma reunião |
|---|---|
| ![A página da sala na tela da mesa: as reservas de hoje, Join now e Options](deploy/zoom-marketplace/gallery-2-room-page.png) | ![A tela da reunião: silenciar, câmera, reações, participantes e sair](deploy/zoom-marketplace/gallery-3-in-meeting.png) |
| **A TV entre as reuniões** | **A placa da porta** |
| ![O protetor de tela da TV, com o nome da sala e a próxima reserva](deploy/zoom-marketplace/gallery-4-tv.png) | ![A placa da porta: o status da sala, a hora e as reservas de hoje](deploy/zoom-marketplace/gallery-5-door-sign.png) |

## Por que ele existe

Uma sala de reunião precisa de uma coisa só: alguém entra, aperta um botão, e a chamada está na TV. Os sistemas que fazem isso custam milhares por sala, mais uma licença todo mês, e prendem a sala a uma única plataforma de reuniões.

O Croom faz o mesmo trabalho com um Raspberry Pi. Não há conta para criar conosco, nenhum serviço de nuvem entre a sala e as reuniões dela, e nada a pagar pelo software. Tudo o que a sala faz está neste repositório, para ler e para modificar.

- **O que ele economiza.** Uma sala licenciada é o hardware, e depois uma taxa por sala, todo ano. Uma sala Croom é o hardware, uma única vez. [Quanto custa uma sala de reunião](https://croom.to/pt/cost) traz os preços de tabela, as fontes e uma calculadora.
- **O que continua sendo seu.** Sem licença para renovar, sem nuvem de fornecedor, sem conta: ninguém de fora pode desligar uma sala. Uma chamada do Zoom ou do Google Meet continua rodando nos servidores deles. Uma chamada no seu próprio servidor Jitsi Meet roda no seu: isso foi testado com um simulador e com um servidor auto-hospedado em contêineres, ainda não em uma sala de verdade. [O que fica nas suas mãos, e o que não fica](https://croom.to/pt/sovereignty).
- **Como ele se compara.** [O Croom ao lado do Zoom Rooms, do Google Meet hardware, do Microsoft Teams Rooms, da Cisco e da Neat](https://croom.to/pt/compare), com fontes, e com os casos em que o outro sistema é a melhor escolha.

## Uma sala em três passos

Você precisa de um Raspberry Pi 4 (4 GB) ou 5 com o Raspberry Pi OS (64 bits, com área de trabalho), uma TV na porta HDMI dele e uma câmera USB com microfone e alto-falante.

1. No computador da sala, rode:

   ```bash
   curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash
   sudo reboot
   ```

2. Depois de reiniciar, a TV mostra o endereço da página da sala, com um código QR.
3. Abra esse endereço no seu celular e siga o **Get started**. A primeira chamada precisa de uma destas duas coisas: uma conta do Google para a sala, para entrar no Google Meet, ou as chaves de um app do Meeting SDK do Zoom, para entrar no Zoom.

Os [guias](https://croom.to/pt/guides) percorrem cada passo: a agenda, o Zoom, o Google Meet, a placa da porta, a TV e o painel de controle.

## Para setores regulados e trabalho confidencial

Para administrações públicas, saúde, finanças, escritórios de advocacia e laboratórios de pesquisa, cada linha do Croom pode ser auditada: o código é público, sob a licença Apache 2.0. A sala, as chaves dela e o painel de controle rodam no seu próprio hardware e na sua rede, e com um servidor Jitsi Meet seu e as notas de reunião em um modelo seu, a chamada e as notas dela ficam nas suas máquinas. O Croom não envia nada a quem o faz: nem servidores, nem conta, nem telemetria para eles. Nada muda até você decidir, porque uma sala instala uma nova versão só quando alguém toca em **Update**; o computador da sala e o Raspberry Pi da mesa voltam sozinhos para a anterior se a nova não iniciar. Você pode apontar suas salas para um espelho do código na sua própria rede e mantê-las em uma versão que você indicar. O que ainda não está feito: o Croom não tem nenhuma certificação, não passou por nenhuma auditoria de segurança independente e não foi experimentado em hardware real; as atualizações vêm do GitHub, a não ser que você indique um espelho seu, e a assinatura dos commits ainda não é verificada; e uma chamada no Zoom, no Google Meet ou no Teams roda nos servidores dessas empresas.

## Sendo honestos

- O Croom é jovem. A maior parte dele foi construída e usada em salas de reunião de verdade, em um Raspberry Pi, no fork de onde ele veio. Este projeto ainda não o verificou por conta própria em hardware real.
- Ele entra no Zoom e no Google Meet. Também entra no Jitsi Meet, em um servidor que você indica ([configuração](docs/reference.md#join-jitsi-meet-on-a-server-of-your-own)): isso foi testado com um simulador e com um servidor auto-hospedado em contêineres, ainda não em uma sala de verdade. Entra no Microsoft Teams como participante externo pelo Azure Communication Services, que a sua organização configura e paga ([configuração](docs/reference.md#join-microsoft-teams-through-azure-communication-services)): isso foi testado com um simulador, nunca em uma reunião real do Teams. Não entra no Webex: para essas chamadas, e para uma reunião do Teams em que a sala não consegue entrar, o Laptop mode empresta a câmera e a TV da sala a um notebook na mesa.
- As páginas da sala ficam abertas na sua rede, sem login, em HTTP simples e em HTTPS. O HTTPS usa um certificado da autoridade da própria sala e protege uma tela assim que ela confia nessa autoridade; ele não foi experimentado em aparelhos reais. Só Settings fica protegido por um PIN. Coloque as salas em uma rede em que você confia.
- As telas da própria sala (a placa da porta, a TV e as telas do dia a dia da tela da mesa) falam o idioma da sala, escolhido em Settings, Room, Language: inglês ou um dos dez idiomas desta página. Settings e as telas atrás de Options continuam em inglês. As traduções ainda não foram revisadas por falantes nativos e foram testadas só em um navegador, ainda não em uma sala de verdade.

## Documentação

Esta página é uma versão curta. A documentação completa está em inglês: o [README](README.md), o [início rápido](docs/quick-start.md) e a [referência](docs/reference.md).

Encontrou um erro nesta tradução? [Abra uma issue](https://github.com/amirhmoradi/croom.to/issues/new/choose).

## Licença

O Croom é distribuído sob a [Apache License 2.0](LICENSE). O código do site, em `site/`, está sob a AGPL-3.0, porque é derivado do código do [Cachety](https://github.com/cachety/cachety).
