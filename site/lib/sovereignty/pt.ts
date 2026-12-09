// A página de soberania, em português do Brasil, tratamento por "você".
// O que se diz das salas de outros fornecedores vem da documentação deles, lida
// na data de lib/sovereignty/data.ts. O que se diz do Croom vem da referência,
// com os limites dela: uma chamada do Zoom ou do Google Meet continua rodando nos
// servidores do Zoom ou do Google, e só uma chamada em um servidor Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk ou Element Call que você
// hospeda roda nas suas próprias máquinas (uma entrada ainda não experimentada em uma sala de verdade).

import type { SovereigntyCopy } from "./types";

const COPY: SovereigntyCopy = {
  nav: "Soberania",
  home: {
    title: "A sala continua sendo sua",
    lead: "O Croom se encaixa melhor em administrações públicas, saúde, finanças, escritórios de advocacia, laboratórios de pesquisa e qualquer organização que precise manter sigilo.",
    points: [
      "Sem licença para renovar. Ninguém de fora pode desligar uma sala.",
      "Sem nuvem de fornecedor. O painel de controle roda em um computador seu.",
      "Sem amarras. O hardware é um Raspberry Pi ou um PC, e cada linha do código é pública.",
    ],
    limit: "O Croom deixa a sala nas suas mãos, e uma chamada só quando ela roda em um servidor que você hospeda. Ele não tem nenhuma certificação, não passou por nenhuma auditoria de segurança independente e não foi experimentado em hardware real, então revise-o como qualquer software que você mesmo roda. Uma chamada no Zoom, no Google Meet ou no Teams continua rodando nos servidores dessas empresas.",
    link: "O que fica nas suas mãos, e o que não fica",
  },
  title: "Uma sala de reunião que continua sendo sua",
  lead: "A soberania digital, para uma sala de reunião, se resume a três coisas simples. A sala roda em um hardware que é seu. Ninguém de fora pode desligá-la. E você pode ler o que ela faz. Veja o que o Croom mantém nas suas mãos, e o que não mantém.",
  ownTitle: "O que está nas suas mãos",
  own: [
    { title: "O hardware", body: "Um Raspberry Pi ou um PC que você comprou, uma TV e uma câmera USB. Cada um pode ser trocado por outro, de qualquer loja." },
    { title: "O software", body: "Cada linha é pública, sob a licença Apache 2.0. Você pode rodar, ler, modificar e ficar com as suas modificações." },
    { title: "O gerenciamento", body: "O painel de controle roda em um computador seu. Não há portal de fornecedor em que fazer login, nem conta do Croom." },
    { title: "As chaves", body: "A chave da agenda ou a senha do seu próprio servidor de agenda, as chaves do Zoom, a chave do Azure Communication Services para o Teams, a chave de um servidor Jitsi Meet que peça uma, as chaves dos serviços de notas de reunião e a senha do relay de e-mail, a senha ou o segredo da pasta ou do webhook para onde as notas podem ser enviadas, a senha do broker MQTT, a senha da conta Matrix da sala para o Element Call, a chave do suporte para Relatar um problema, a chave de pareamento da TV, a chave da própria sala para o painel de controle e a chave da sua própria autoridade certificadora para o HTTPS ficam no aparelho da sala. Elas não são enviadas a nós: não existe para onde enviar." },
    { title: "O interruptor", body: "Não há licença para renovar. Uma sala não pede permissão a ninguém para começar uma reunião." },
  ],
  dependTitle: "De quem uma sala depende",
  dependLead: "Uma sala licenciada por um fornecedor funciona enquanto o fornecedor disser que sim. É o que dizem os próprios fornecedores, nas páginas públicas deles.",
  colCroom: "Uma sala Croom",
  colLicensed: "Uma sala licenciada",
  depend: [
    {
      criterion: "Para começar uma reunião",
      croom: "A permissão de ninguém. Não há licença.",
      licensed: "Uma licença em dia. A ajuda do Google diz que, quando as licenças do Meet hardware não são renovadas, os dispositivos não conseguem entrar em reuniões e, mais tarde, são desprovisionados, com os dados excluídos.",
    },
    {
      criterion: "Para gerenciar as salas",
      croom: "Um painel de controle em um computador seu. Uma sala sozinha não precisa de nenhum.",
      licensed: "A nuvem do fornecedor. O Meet hardware é registrado no Admin Console do Google. A Microsoft diz que os dispositivos Teams Rooms sem licença Pro perdem o acesso aos recursos de gerenciamento do Pro.",
    },
    {
      criterion: "Quando o hardware envelhece",
      croom: "Nenhum fornecedor define uma data. Troque o Raspberry Pi por outro, ou por um PC.",
      licensed: "O fornecedor define a data. O Google diz que um dispositivo que passou da data de fim do suporte ao Meet pode parar de funcionar por completo a qualquer momento. A Microsoft diz que alguns dispositivos Teams Rooms certificados não podem ser atualizados para o Windows 11 e precisam ser substituídos.",
    },
    {
      criterion: "Se o fabricante seguir outro caminho",
      croom: "As salas continuam rodando a versão que têm. O código continua público, e nada em uma sala se comunica conosco.",
      licensed: "A sala vai junto. O Zoom anunciou que o app controlador dele em alguns dispositivos Android mais antigos deixaria de funcionar quando essa versão chegasse ao fim da vida útil, em fevereiro de 2025.",
    },
    {
      criterion: "Quanto custa manter",
      croom: "Nada. Não há taxa por sala.",
      licensed: "Uma taxa por sala, todo ano. O Microsoft Teams Rooms Basic é a exceção: gratuito, para um número limitado de salas.",
    },
  ],
  othersTitle: "O que ainda depende de outros",
  othersLead: "Sendo honestos, a sala é sua, e uma chamada só é sua em um servidor Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk ou Element Call que é seu. Isto é o que uma sala Croom ainda precisa de outros.",
  others: [
    { title: "A reunião em si", body: "Uma chamada do Zoom roda nos servidores do Zoom, e uma chamada do Google Meet, nos do Google. O Croom entra nelas e não as substitui. Uma sala também entra no Jitsi Meet em um servidor que você indica: hospede você mesmo esse servidor, e a chamada roda nas suas próprias máquinas. Essa entrada é testada com um simulador e com um servidor auto-hospedado em contêineres, ainda não em uma sala de verdade. Ela também entra no BigBlueButton nos servidores que você indica, do mesmo jeito; essa entrada é testada com um simulador, e em reuniões em um servidor real em contêineres, nunca em uma sala de verdade. Ela também entra no La Suite Meet nos servidores que você indica, do mesmo jeito; essa entrada é testada com um simulador, e em chamadas em um servidor real em contêineres, nunca em uma sala de verdade. Ela também entra no Nextcloud Talk nos servidores que você indica, do mesmo jeito, como convidada; isso é testado com um simulador, e em chamadas em um servidor real em contêineres sem mais ninguém nelas, nunca em uma sala de verdade. A menos que o seu servidor indique outro, a página do Talk usa o servidor STUN da Nextcloud GmbH, que vê o endereço público da sala. Ela também entra no Element Call nos servidores que você indica, conectada com a conta Matrix da própria sala ou como convidada que a página registra lá; essa entrada é testada com um simulador, e foi feita uma vez em contêineres pela própria página do Element Call, sozinha na chamada com uma câmera e um microfone simulados, nunca em uma chamada com mais alguém." },
    { title: "A agenda", body: "Uma sala lê o Google Agenda, o Microsoft 365 ou uma agenda em um servidor seu que fale CalDAV, como o Nextcloud: aí a agenda também fica nas suas máquinas. Isso é testado com um simulador e com Radicale e Nextcloud em contêineres, ainda não em uma sala de verdade. Ela também funciona sem agenda: entre com um link ou um ID de reunião." },
    { title: "As regras dos serviços de reunião", body: "Para entrar no Zoom, uma sala precisa das chaves de um app do Meeting SDK do Zoom. O Zoom revisa esse app antes que ele possa entrar em reuniões organizadas por outras contas." },
    { title: "Serviços de IA, se você escolher um hospedado", body: "As notas de reunião podem rodar com um modelo na sua própria rede, e então nada sai dela. Um provedor hospedado recebe o som ou as palavras de cada reunião em que é usado." },
    { title: "Atualizações", body: "Uma sala procura no GitHub uma versão mais nova do Croom. Com acesso root ao computador da sala, você pode indicar no lugar dele um espelho git seu e manter as salas em uma versão; a placa da porta então pega o app dela de uma lista de versões que você serve, ou não se atualiza. Uma atualização ainda precisa do índice de pacotes do Python e do servidor de downloads do Playwright, ou de espelhos seus deles. Se a origem das atualizações estiver inacessível, a sala continua rodando a versão que tem." },
    { title: "Você", body: "O Croom é um projeto jovem, sem empresa por trás e sem linha de suporte. Você instala a sala e cuida dela, ou pede a alguém que saiba." },
  ],
  fitTitle: "Para organizações que precisam manter sigilo",
  fitLead: "Administrações públicas, saúde, finanças, escritórios de advocacia e laboratórios de pesquisa muitas vezes não podem deixar uma sala de reunião depender da nuvem de um fornecedor, nem rodar um software que ninguém pode ler. É aí que o Croom se encaixa melhor.",
  fit: [
    { title: "Cada linha pode ser auditada", body: "O código é público, sob a licença Apache 2.0. A sua equipe de segurança pode ler tudo, compilá-lo a partir do código-fonte e ficar com a versão que revisou." },
    { title: "Ele roda onde os seus dados já estão", body: "A sala, as chaves dela e o painel de controle rodam no seu próprio hardware e na sua própria rede. Com um servidor Jitsi Meet seu e as notas de reunião em um modelo seu, a chamada e as notas dela ficam nas suas máquinas. Uma chamada em um servidor BigBlueButton, La Suite Meet, Nextcloud Talk ou Element Call seu também fica nas suas máquinas, sem notas." },
    { title: "Ele não envia nada a quem o faz", body: "Não há servidores do Croom, conta nem telemetria nossa. A página de privacidade diz, linha por linha, com quem uma sala fala." },
    { title: "Nada muda até você decidir", body: "Uma sala instala uma nova versão só quando alguém toca em Update. O computador da sala e o Raspberry Pi da mesa voltam sozinhos para a versão anterior se a nova não iniciar." },
  ],
  fitLimits: "Sendo honestos sobre o que ainda não está feito: o Croom não tem nenhuma certificação, não passou por nenhuma auditoria de segurança independente e não foi experimentado em hardware real. As páginas dele ficam abertas na sua rede local, em HTTP simples, a não ser para uma tela que confia na autoridade certificadora da própria sala, e as atualizações vêm do GitHub, a não ser que você indique um espelho seu. Atualizar a partir de um espelho é testado com um simulador e com o Forgejo em um contêiner, não em uma organização de verdade, e a assinatura dos commits ainda não é verificada.",
  whatIfTitle: "Se algo der errado",
  whatIf: [
    { q: "A conexão com a internet cai", a: "As páginas da própria sala vêm do computador da sala, na sua rede, então a tela da mesa e a placa da porta continuam abrindo. Uma chamada do Zoom ou do Google Meet precisa da internet, porque esses serviços ficam na internet." },
    { q: "O painel de controle está fora do ar", a: "As salas entram em reuniões sem ele. O painel de controle mostra as salas; ele não as faz funcionar." },
    { q: "Um Raspberry Pi quebra", a: "Compre outro, ou use um PC, e instale a sala de novo a partir do arquivo de configuração e das chaves dela." },
    { q: "Uma atualização dá errado", a: "O computador da sala e o Raspberry Pi da mesa voltam sozinhos para a versão que rodavam antes, se a nova não iniciar." },
    { q: "Um serviço de reunião muda o preço ou os termos", a: "A sala não é um produto desse serviço. Ela entra no Zoom, no Google Meet e no Jitsi Meet em um servidor que você indica, e você pode deixar de usar qualquer um deles sem trocar a sala." },
    { q: "O projeto Croom acaba", a: "Nada em uma sala se comunica conosco, então nada deixa de funcionar. Você fica com o software e com o direito de modificá-lo." },
  ],
  privacyLink: "Com quem uma sala fala, linha por linha",
  costLink: "Quanto custa uma sala de reunião",
  faq: [
    {
      q: "O que significa soberania digital para uma sala de reunião?",
      a: "Que a sala está sob o seu controle: ela roda em um hardware que é seu, na sua rede, com um software que você pode ler, e nenhum fornecedor pode desligá-la nem decidir quando ela está velha demais. O Croom é feito assim. Uma chamada continua rodando no serviço de reunião em que você entra. Em um servidor Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk ou Element Call que é seu, esse serviço também é seu.",
    },
    {
      q: "O Croom mantém as minhas reuniões dentro da minha organização?",
      a: "Só quando a reunião roda em um servidor Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk ou Element Call que você hospeda. Uma chamada do Zoom roda nos servidores do Zoom, e uma chamada do Google Meet, nos do Google, seja qual for o sistema que entra nelas. Uma sala também entra no Jitsi Meet em um servidor que você indica, e, quando esse servidor é seu, a chamada roda nas suas próprias máquinas. Essa entrada é testada com um simulador e com um servidor auto-hospedado em contêineres, ainda não em uma sala de verdade. O mesmo vale para o BigBlueButton em um servidor seu, uma entrada testada com um simulador e em reuniões em um servidor real em contêineres. E para o La Suite Meet e o Nextcloud Talk em um servidor seu, duas entradas testadas com um simulador e em chamadas em um servidor real em contêineres. E para o Element Call em um servidor seu, uma entrada testada com um simulador, e feita uma vez em contêineres, sozinha na chamada. Em todos os casos, a sala em si fica dentro da organização: o software, as chaves, as configurações e o painel de controle dela. As notas de reunião, se você ativá-las, seguem os serviços que você escolher: com um modelo na sua própria rede, elas também ficam dentro da organização. Uma cópia das notas enviada por e-mail ao organizador de uma reserva vai para onde estiver a caixa de correio dele.",
    },
    {
      q: "Uma sala Croom funciona sem internet?",
      a: "As páginas da própria sala funcionam, na sua rede: a tela da mesa e a placa da porta continuam abrindo. Uma chamada do Zoom ou do Google Meet não funciona, porque esses serviços ficam na internet. Uma chamada em um servidor Jitsi Meet, BigBlueButton, La Suite Meet, Nextcloud Talk ou Element Call na sua própria rede não foi experimentada sem internet.",
    },
    {
      q: "O Croom envia dados a quem o faz?",
      a: "Não. Não há servidores do Croom, conta nem telemetria nossa. Uma sala fala com os serviços de reunião, com a agenda dela, com o seu próprio painel de controle e com o GitHub, ou o espelho que você indicar, para as atualizações, e também com o serviço de transcrição de fala e o modelo de linguagem que você escolheu, se você ativar as notas de reunião. E com o relay de e-mail que você indicar, quando alguém na mesa pede que as notas sejam enviadas por e-mail, e com a pasta ou o webhook que você indicar, quando alguém pede que sejam enviadas para lá.",
    },
    {
      q: "O Croom serve para setores regulados e trabalho confidencial?",
      a: "Ele atende ao que eles pedem primeiro: um código que qualquer pessoa pode auditar, uma sala e um painel de controle nas suas próprias máquinas, e nada enviado a quem o faz. Ele não tem nenhuma certificação, não passou por nenhuma auditoria de segurança independente e não foi experimentado em hardware real, então revise-o como qualquer software que você mesmo roda. Uma chamada no Zoom, no Google Meet ou no Teams continua rodando nos servidores dessas empresas.",
    },
    {
      q: "O que acontece com uma sala licenciada quando a licença acaba?",
      a: "Depende do fornecedor. A página de ajuda do Google diz que o Meet hardware cujas licenças não são renovadas não consegue entrar em reuniões. Uma sala Croom não tem licença, então não há nada para acabar.",
    },
  ],
  meta: {
    title: "Soberania digital para salas de reunião | Croom",
    description: "Uma sala Croom roda em hardware seu, sem licença para renovar, sem nuvem de fornecedor e sem conta. O que fica nas suas mãos e o que ainda depende de outros.",
  },
  sharePoints: [
    "Código aberto, cada linha pode ser auditada",
    "Nas suas próprias máquinas, sem nuvem de fornecedor nem conta",
    "Sem licença que alguém possa tirar de você",
    "As chamadas podem ficar em um servidor seu",
  ],
};

export default COPY;
