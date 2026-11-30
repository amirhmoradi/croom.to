import type { Comparison } from "./types";

// Comparativos em português do Brasil, tratamento por "você".
// Só texto simples: sem links, sem HTML, sem markdown.
// Cada afirmação sobre outro produto vem das páginas públicas do próprio fabricante,
// listadas em `sources` e lidas na data `checked`. Os preços mudam e variam por
// região, por isso nenhum é citado: só o tipo de custo que a página do fabricante informa.
// Cada afirmação sobre o Croom vem da documentação do próprio produto.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-30";

// O que o Croom é e faz, dito do mesmo jeito em todos os comparativos.
const C = {
  what: "Software de código aberto (Apache License 2.0) que você instala em um Raspberry Pi ou em um PC atrás da TV.",
  fee: "Sem licença, sem conta do Croom, sem taxa.",
  hardware: "Um Raspberry Pi 4 (4 GB) ou Pi 5, ou um PC, cuja instalação é verificada só em contêineres. Qualquer câmera e viva-voz USB, qualquer tela HDMI.",
  zoom: "Entrada pelo Meeting SDK do Zoom. As reuniões da sua própria conta Zoom funcionam. As reuniões organizadas por outra conta exigem o seu próprio app do Meeting SDK aprovado na revisão do Zoom.",
  meet: "A sala entra logada como o seu próprio usuário do Google Workspace, com microfone, câmera, legendas, layout, chat e ações do anfitrião pela mesa.",
  laptop: "Sem suporte. Em vez disso, o Laptop mode empresta a câmera, o viva-voz e a TV da sala a um notebook na mesa.",
  teams: "Entra como participante externo pelo Azure Communication Services, que a sua organização configura e paga, quando a organização da reunião admite convidados. Testado com um simulador, nunca em uma reunião real do Teams. Para o resto, o Laptop mode empresta a câmera, o viva-voz e a TV da sala a um notebook na mesa.",
  teamsWebex:
    "Webex: sem suporte. Teams: entra como participante externo pelo Azure Communication Services, que a sua organização configura e paga, quando a organização da reunião admite convidados; testado com um simulador, nunca em uma reunião real do Teams. Para o resto, o Laptop mode empresta a câmera, o viva-voz e a TV da sala a um notebook na mesa.",
  calendar: "Google Agenda ou uma caixa de correio de sala do Microsoft 365, com reserva pelas telas da sala. O caminho do Microsoft 365 foi testado só com um simulador.",
  management:
    "Um painel de controle que você mesmo hospeda. As páginas da sala ficam abertas a qualquer pessoa na rede local, sem login; só Settings fica protegido por um PIN. Elas respondem em HTTP simples e em HTTPS com a autoridade certificadora da própria sala, na qual é preciso fazer cada tela confiar.",
  none: "Não há. Um projeto comunitário jovem, sem suporte de fornecedor, sem certificação e sem garantia. O projeto ainda não verificou o Croom por conta própria em hardware real.",
  servers: "Sem servidores, conta ou telemetria do Croom. A sala fala com o Zoom, o Google, o seu próprio painel de controle e o GitHub, e com um servidor Jitsi Meet, se você indicar um.",
  serversJitsi: "Sem servidores, conta ou telemetria do Croom. A sala fala com o Zoom, o Google, o seu próprio painel de controle e o GitHub, e com um servidor Jitsi Meet, se você indicar um (a entrada no Jitsi Meet é testada com um simulador e com um servidor auto-hospedado em contêineres, ainda não em uma sala de verdade).",
};

export const COMPARISONS_PT: Comparison[] = [
  // ───────────────────────────── Zoom Rooms ─────────────────────────────
  {
    slug: "croom-vs-zoom-rooms",
    competitor: "zoom-rooms",
    competitorName: "Zoom Rooms",
    competitorUrl: "https://www.zoom.com/en/products/zoom-rooms/",
    title: "Croom ou Zoom Rooms: licenciar o Zoom Rooms ou montar a sala em um Raspberry Pi?",
    metaTitle: "Croom ou Zoom Rooms: alternativa de código aberto comparada",
    description:
      "O Zoom Rooms é licenciado por sala e entra no Zoom, Teams, Meet e Webex. O Croom é grátis, roda em Raspberry Pi e entra em Zoom e Meet. Comparação justa.",
    intro:
      "O Zoom Rooms é o software do próprio Zoom para salas de reunião, licenciado por sala e executado em appliances do Zoom Rooms ou em um computador Windows ou Mac. O Croom é um software gratuito e de código aberto que transforma um Raspberry Pi em um sistema de sala para Zoom e Google Meet. Os dois atendem à mesma necessidade em escalas muito diferentes.",
    verdict:
      "Se a sua organização vive no Zoom e quer um produto comercial com hardware certificado, que também alcance reuniões do Teams, do Google Meet e do Webex, o Zoom Rooms é a escolha mais segura. O Croom serve para uma equipe pequena no Google Workspace que se sente à vontade para instalar software em um Raspberry Pi e não quer licença por sala. O Croom é um projeto jovem, sem suporte de fornecedor, e as reuniões do Zoom organizadas por outras contas exigem antes o seu próprio app do Meeting SDK aprovado pelo Zoom.",
    table: [
      {
        criterion: "O que é",
        croom: C.what,
        other: "O software de sala do Zoom, executado em um appliance do Zoom Rooms ou em um computador Windows ou Mac, com um controlador.",
      },
      {
        criterion: "Licença e taxa",
        croom: C.fee,
        other: "Uma licença do Zoom Rooms para cada sala, cobrada por mês ou por ano. O Zoom oferece um período de teste de 30 dias.",
        edge: "croom",
      },
      {
        criterion: "Hardware",
        croom: C.hardware,
        other: "Um appliance do Zoom Rooms, um iPad ou um computador macOS ou Windows. O Zoom lista hardware certificado, testado com grandes fabricantes.",
      },
      {
        criterion: "Reuniões do Zoom",
        croom: C.zoom,
        other: "O software de sala do próprio Zoom. O guia de configuração lista como pré-requisitos uma licença do Zoom Rooms, um dispositivo compatível e uma função de administrador.",
        edge: "other",
      },
      {
        criterion: "Reuniões do Google Meet",
        croom: C.meet,
        other: "Entrada pela configuração de interoperabilidade do Zoom. O artigo do Zoom diz que isso funciona com uma única câmera, um único microfone e um único alto-falante, só na primeira tela.",
      },
      {
        criterion: "Reuniões do Microsoft Teams e do Webex",
        croom: C.teamsWebex,
        other: "O plano Zoom Rooms lista a entrada em reuniões do Teams e do Webex. O artigo de recursos lista SIP e telefone para os dois, e o cliente web para o Teams.",
        edge: "other",
      },
      {
        criterion: "Agenda",
        croom: C.calendar,
        other: "Microsoft 365, Exchange, Google Agenda e Zoom Calendar.",
        edge: "other",
      },
      {
        criterion: "Placa da porta e reservas",
        croom: "Uma página de placa da porta com Use now e Book na própria placa, e reservas pela tela da mesa.",
        other: "Telas de agendamento, com número ilimitado listado no plano Rooms, além de reserva de espaços de trabalho e um modo quiosque.",
      },
      {
        criterion: "Gerenciamento e acesso",
        croom: C.management,
        other: "Gerenciamento centralizado das salas no portal web do Zoom, para administradores cuja função inclua o Zoom Rooms, com monitoramento remoto, atualizações e análises.",
        edge: "other",
      },
      {
        criterion: "Certificação e suporte",
        croom: C.none,
        other: "Um produto comercial do Zoom, com um programa de hardware certificado.",
        edge: "other",
      },
      {
        criterion: "Contas e servidores",
        croom: C.serversJitsi,
        other: "As salas são adicionadas e administradas no portal web do Zoom, na sua conta Zoom.",
      },
    ],
    chooseOther: [
      "As suas reuniões costumam ser organizadas por outras organizações no Zoom, no Teams ou no Webex, e a sala precisa entrar nelas a partir do convite da agenda.",
      "As agendas das suas salas estão no Microsoft 365 ou no Exchange. O Croom lê uma caixa de correio de sala do Microsoft 365 e reserva nela, mas ainda não foi experimentado com uma real.",
      "Você quer hardware certificado, um fornecedor por trás do produto e gerenciamento central para muitas salas.",
      "A sua política de segurança não permite controles de sala servidos sem login, ou exige certificados de uma autoridade gerenciada pela sua organização.",
      "Ninguém na equipe quer instalar e manter software em um Raspberry Pi.",
    ],
    chooseCroom: [
      "Você usa o Google Workspace e as suas reuniões são no Google Meet ou na sua própria conta Zoom.",
      "Você não quer licença por sala nem conta de fornecedor para o sistema de sala.",
      "Você quer ler e alterar o software que controla a sua sala. Ele está sob a Apache License 2.0.",
      "Você quer uma tela de mesa, uma placa de porta e um protetor de tela na TV em um único sistema pequeno, com o hardware que você escolher.",
      "As suas salas estão em uma rede em que você confia, e alguém na equipe gosta desse tipo de configuração.",
    ],
    faq: [
      {
        q: "Uma sala Croom é uma Zoom Room?",
        a: "Não. O Croom entra em reuniões do Zoom pelo Meeting SDK do Zoom. Ele não é o software Zoom Rooms, não usa uma licença do Zoom Rooms e não é certificado pelo Zoom.",
      },
      {
        q: "O Croom consegue entrar em uma reunião do Zoom organizada por outra empresa?",
        a: "Não de imediato. As reuniões da sua própria conta Zoom funcionam. Para reuniões organizadas por outra conta, a sua organização precisa do seu próprio app do Meeting SDK aprovado na revisão do Zoom (ele pode continuar não listado), de um usuário gratuito do Zoom por sala e de um app Server-to-Server. Esse caminho ainda não foi verificado em uma reunião real organizada por uma conta externa.",
      },
      {
        q: "O Zoom Rooms precisa de uma licença para cada sala?",
        a: "O guia de configuração do Zoom diz que, para implantar uma Zoom Room completa, a sua conta precisa incluir licenças do Zoom Rooms ou um período de teste gratuito de 30 dias. A página do produto mostra o plano como cobrado por sala, por mês ou por ano.",
      },
      {
        q: "O Zoom Rooms roda em um Raspberry Pi?",
        a: "As páginas de requisitos do Zoom recomendam Windows 11, macOS 12 ou posterior, ou appliances baseados em Android para o computador da sala. As páginas que lemos não mencionam o Raspberry Pi. O Croom foi feito para ele.",
      },
    ],
    sources: [
      { label: "Página do produto e plano do Zoom Rooms", url: "https://www.zoom.com/en/products/zoom-rooms/" },
      {
        label: "Suporte do Zoom: primeiros passos com o Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0063391",
      },
      {
        label: "Suporte do Zoom: requisitos de sistema do Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060469",
      },
      {
        label: "Suporte do Zoom: recursos do Zoom Rooms",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0068203",
      },
      {
        label: "Suporte do Zoom: entrar em uma reunião de terceiros a partir de uma Zoom Room",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0066562",
      },
      {
        label: "Suporte do Zoom: interoperabilidade do Zoom Rooms com o Google Meet",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0058311",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Google Meet hardware ───────────────────────────
  {
    slug: "croom-vs-google-meet-hardware",
    competitor: "google-meet-hardware",
    competitorName: "Google Meet hardware",
    competitorUrl: "https://workspace.google.com/products/meet-hardware/",
    title: "Croom ou Google Meet hardware: é preciso uma licença do Meet hardware para colocar o Google Meet na TV da sala?",
    metaTitle: "Croom ou Google Meet hardware: uma comparação justa",
    description:
      "O Google Meet hardware exige dispositivo de parceiro e licença anual por dispositivo. O Croom roda em Raspberry Pi, sem taxa. Os dois exigem o Workspace.",
    intro:
      "O Google Meet hardware é o sistema de sala do Google: dispositivos de parceiros como Asus, Logitech, Neat e HP Poly, cada um com uma licença do Meet hardware. O Croom é um software gratuito e de código aberto que coloca o Google Meet e o Zoom em uma TV a partir de um Raspberry Pi. Os dois são para organizações que usam o Google Workspace.",
    verdict:
      "O Google Meet hardware é a forma do próprio Google de usar o Meet em uma sala. Ele é gerenciado pelo Admin Console do Google e também entra em reuniões do Zoom, do Webex e do Teams. O Croom dispensa a licença por dispositivo e o hardware de parceiros, mas é um projeto jovem que você mesmo instala e mantém, sem suporte de fornecedor. Se você tem mais do que um punhado de salas, ou ninguém para cuidar delas, o Meet hardware é a opção mais adequada.",
    table: [
      {
        criterion: "O que é",
        croom: C.what,
        other: "Dispositivos de sala dos parceiros de hardware do Google que executam o Google Meet, cada um com uma licença do Google.",
      },
      {
        criterion: "Licença e taxa",
        croom: C.fee,
        other: "Uma licença do Meet hardware para cada dispositivo, vendida por um período de um ano, além da assinatura do Google Workspace.",
        edge: "croom",
      },
      {
        criterion: "Hardware",
        croom: C.hardware,
        other: "Dispositivos compatíveis com o Google Meet, dos parceiros que o Google cita: Asus, Logitech, Neat e HP Poly.",
      },
      {
        criterion: "Google Workspace",
        croom: "Necessário para o Google Meet e para as reservas: um usuário do Google Workspace para cada sala e uma agenda de recurso.",
        other: "Obrigatório. As licenças são atribuídas e os dispositivos são gerenciados no Admin Console do Google.",
      },
      {
        criterion: "Como a sala entra no Google Meet",
        croom: "Logada como o próprio usuário do Google Workspace da sala, a partir de um perfil de navegador persistente, depois de um login único.",
        other: "Como um dispositivo Meet hardware registrado, com uma agenda atribuída a ele no Admin Console.",
      },
      {
        criterion: "Reuniões do Zoom",
        croom: C.zoom,
        other: "Interoperabilidade integrada, ativada por padrão, sem custo adicional. Legendas, envio de mensagens no chat e duas telas não têm suporte nessas chamadas.",
        edge: "other",
      },
      {
        criterion: "Reuniões do Microsoft Teams e do Webex",
        croom: C.teamsWebex,
        other: "Interoperabilidade integrada para Webex e Teams, ativada por padrão. A apresentação por HDMI consta como sem suporte em chamadas do Teams.",
        edge: "other",
      },
      {
        criterion: "Agenda e reservas",
        croom: "Google Agenda. A sala reserva, cancela e encerra reuniões pelas próprias telas e mantém uma cópia local para quando o Google estiver fora de alcance.",
        other: "Google Agenda. Uma agenda é atribuída a cada dispositivo, e as pessoas agendam reuniões e entram nelas pelo Agenda.",
      },
      {
        criterion: "Gerenciamento e acesso",
        croom: C.management,
        other: "Os dispositivos são registrados, licenciados e gerenciados pelo Admin Console do Google.",
        edge: "other",
      },
      {
        criterion: "Certificação e suporte",
        croom: C.none,
        other: "Um produto comercial do Google Workspace, em dispositivos dos parceiros de hardware citados pelo Google.",
        edge: "other",
      },
    ],
    chooseOther: [
      "Você quer o produto de sala do próprio Google, registrado e gerenciado no Admin Console do Google.",
      "A sala precisa entrar em reuniões do Teams ou do Webex, ou em reuniões do Zoom organizadas por outras organizações.",
      "Você tem muitas salas e quer um único console para todas.",
      "A sua política de segurança não permite controles de sala servidos sem login, ou exige certificados de uma autoridade gerenciada pela sua organização.",
      "Você prefere comprar um dispositivo pronto a montar e manter um.",
    ],
    chooseCroom: [
      "Você tem poucas salas e não quer uma licença anual para cada dispositivo.",
      "Você quer usar um Raspberry Pi e uma câmera e um viva-voz USB que já tem ou que pode escolher livremente.",
      "Você quer que a sala reserve, cancele e encerre reuniões por uma tela de mesa e uma placa de porta, com uma cópia local da agenda.",
      "Você também se reúne na sua própria conta Zoom e quer que a mesma sala entre nos dois.",
      "Você quer software de código aberto, sem conta de fornecedor, e está disposto a cuidar dele.",
    ],
    faq: [
      {
        q: "O Google Meet hardware precisa de licença?",
        a: "Sim. A ajuda do Google diz que é preciso comprar e atribuir uma licença do Meet hardware para cada dispositivo, que as licenças são vendidas por um período de um ano e que elas são exigidas além da sua assinatura do Google Workspace.",
      },
      {
        q: "O Meet hardware consegue entrar em reuniões do Zoom ou do Teams?",
        a: "A ajuda do Google diz que os dispositivos Meet hardware podem entrar em chamadas do Webex, do Zoom e do Microsoft Teams sem custo adicional, e que isso vem ativado por padrão. Ela lista recursos que não têm suporte nessas chamadas, como legendas e o envio de mensagens no chat.",
      },
      {
        q: "O Croom funciona sem o Google Workspace?",
        a: "Em parte. Uma sala entra no Zoom com as chaves de um app do Meeting SDK do Zoom, e consegue ler uma agenda de sala do Microsoft 365 e reservar nela, embora isso tenha sido testado só com um simulador. Ela também entra no Jitsi Meet em um servidor que você indica, o que não exige conta do Google (essa entrada é testada com um simulador e com um servidor auto-hospedado em contêineres, ainda não em uma sala de verdade). Entrar no Google Meet exige o Google: um usuário do Google Workspace para cada sala.",
      },
      {
        q: "O Croom é um dispositivo oficial do Google Meet?",
        a: "Não. O Croom é um projeto independente de código aberto. Ele não é Meet hardware, não é certificado pelo Google e não tem suporte de fornecedor nem garantia.",
      },
    ],
    sources: [
      { label: "Google Workspace: Google Meet hardware", url: "https://workspace.google.com/products/meet-hardware/" },
      {
        label: "Ajuda do Google Workspace: introdução ao Meet hardware",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/introduction-to-meet-hardware",
      },
      {
        label: "Ajuda do Google Workspace: comprar licenças do Meet hardware",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/buy-meet-hardware-licenses",
      },
      {
        label: "Ajuda do Google Workspace: perguntas frequentes sobre a interoperabilidade do Meet",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/meet-interoperability-faq",
      },
      {
        label: "Ajuda do Google Workspace: permitir que o Meet hardware entre em serviços de videoconferência de terceiros",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/allow-meet-hardware-to-join-third-party-video-conferencing-services",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Microsoft Teams Rooms ───────────────────────────
  {
    slug: "croom-vs-teams-rooms",
    competitor: "teams-rooms",
    competitorName: "Microsoft Teams Rooms",
    competitorUrl: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
    title: "Croom ou Microsoft Teams Rooms: um sistema de sala de código aberto pode substituir uma Teams Room?",
    metaTitle: "Croom ou Microsoft Teams Rooms: uma comparação honesta",
    description:
      "O Teams Rooms roda em aparelhos certificados com licença e entra no Teams, Zoom, Webex e Meet. O Croom é grátis; no Teams, só foi testado com simulador.",
    intro:
      "O Microsoft Teams Rooms é o sistema de sala da Microsoft para reuniões do Teams, executado em dispositivos Windows ou Android certificados, com uma licença do Teams Rooms. O Croom é um software gratuito e de código aberto para um Raspberry Pi que entra em reuniões do Zoom e do Google Meet. A resposta curta: se as suas reuniões são no Teams, o Croom não consegue substituir uma Teams Room hoje.",
    verdict:
      "Para uma organização que usa o Microsoft 365, o Teams Rooms é a ferramenta certa. Ele entra em reuniões do Teams de forma nativa, lê as agendas de sala do Exchange e pode entrar como convidado em reuniões do Zoom, do Webex e do Google Meet. O Croom só entra em reuniões do Teams como participante externo pelo Azure Communication Services, ainda nunca em uma reunião real, e a agenda do Microsoft 365 dele, a leitura de uma caixa de correio de sala e a reserva nela, ainda não foi experimentada com um locatário (tenant) real. O Croom só faz sentido onde a organização usa o Google Workspace, se reúne no Zoom ou no Meet e está disposta a manter ela mesma um projeto jovem de código aberto.",
    table: [
      {
        criterion: "O que é",
        croom: C.what,
        other: "O software de sala da Microsoft para o Teams, em um módulo de computação Windows com um console sensível ao toque, em um dispositivo Android ou em um Surface Hub.",
      },
      {
        criterion: "Licença e taxa",
        croom: C.fee,
        other: "Todo dispositivo de reunião compartilhado precisa de uma licença do Teams Rooms. A Basic vem sem custo adicional com um sistema certificado, para até 25 salas. A Pro é uma licença paga por sala, com pagamento anual.",
      },
      {
        criterion: "Hardware",
        croom: C.hardware,
        other: "Sistemas e periféricos certificados para o Teams Rooms, dos parceiros de dispositivos da Microsoft. A Microsoft publica a lista.",
      },
      {
        criterion: "Reuniões do Microsoft Teams",
        croom: C.teams,
        other: "Nativas: entrada com um toque, entrada por proximidade e entrada pelo ID da reunião.",
        edge: "other",
      },
      {
        criterion: "Reuniões do Zoom",
        croom: C.zoom,
        other: "Direct Guest Join com a Basic ou a Pro, em até 720p em uma tela, ou entrada por SIP com a Pro e um plano pago de discagem SIP.",
      },
      {
        criterion: "Reuniões do Google Meet",
        croom: C.meet,
        other: "Direct Guest Join a partir da agenda ou pelo ID da reunião, ou entrada por SIP com a Pro e um plano pago de discagem SIP.",
      },
      {
        criterion: "Reuniões do Webex",
        croom: "Sem suporte.",
        other: "Direct Guest Join a partir da agenda, ou entrada por SIP com a Pro e um plano pago de discagem SIP.",
        edge: "other",
      },
      {
        criterion: "Agenda",
        croom: C.calendar,
        other: "Uma caixa de correio de sala do Exchange Online na conta de recurso da sala. O Exchange Server exige uma configuração híbrida.",
      },
      {
        criterion: "Gerenciamento e segurança",
        croom: C.management,
        other: "Centro de administração do Teams e o Pro Management Portal. Inicialização segura e Acesso Atribuído com as duas licenças; configuração remota, análises e Acesso Condicional com a Pro.",
        edge: "other",
      },
      {
        criterion: "Certificação e suporte",
        croom: C.none,
        other: "O Teams Devices Certification Program, da Microsoft, cobre o projeto e o desempenho do hardware, incluindo segurança e qualidade de áudio e de vídeo.",
        edge: "other",
      },
      {
        criterion: "Contas e servidores",
        croom: C.serversJitsi,
        other: "O dispositivo faz login no Microsoft 365 com a conta de recurso dele e precisa de acesso de rede aos serviços da Microsoft.",
      },
    ],
    chooseOther: [
      "A sua organização se reúne no Microsoft Teams. O Croom só entra em reuniões do Teams como participante externo, por um serviço que você configura, e nunca foi testado em uma reunião real.",
      "As agendas das suas salas estão no Exchange ou no Microsoft 365. O Croom lê uma caixa de correio de sala do Microsoft 365 e reserva nela, mas ainda não foi experimentado com uma real.",
      "Você quer hardware certificado e gerenciamento central, com Acesso Condicional e análises dos dispositivos na licença Pro.",
      "Você tem até 25 salas e a licença Basic cobre o que você precisa, sem custo adicional de licença.",
      "A sala também precisa entrar em reuniões do Webex, ou em reuniões do Zoom organizadas por outras organizações.",
    ],
    chooseCroom: [
      "A sua organização usa o Google Workspace e se reúne no Google Meet ou na sua própria conta Zoom.",
      "Os convites do Teams são raros, e conectar um notebook à sala pelo Laptop mode é aceitável nesses casos.",
      "Você quer usar um Raspberry Pi e uma câmera e um viva-voz USB que você escolhe, sem licença de sala.",
      "Você quer software de código aberto que possa ler e alterar, e está disposto a mantê-lo você mesmo.",
    ],
    faq: [
      {
        q: "O Croom consegue entrar em uma reunião do Microsoft Teams?",
        a: "Só pelo Azure Communication Services, que a sua organização configura e paga: a sala então entra como participante externo, quando a organização da reunião admite convidados. Isso foi testado com um simulador e nunca em uma reunião real do Teams. Fora isso, o Laptop mode empresta a câmera, o viva-voz e a TV da sala a um notebook na mesa e bloqueia a agenda da sala durante esse tempo.",
      },
      {
        q: "O Teams Rooms Basic é gratuito?",
        a: "A Microsoft diz que o Teams Rooms Basic oferece as experiências essenciais de reunião sem custo adicional para organizações que compram um sistema Teams Rooms certificado, e que até 25 licenças Basic podem ser atribuídas. Além disso, ou para os recursos da Pro, é necessária uma licença do Teams Rooms Pro.",
      },
      {
        q: "Uma Teams Room consegue entrar em reuniões do Zoom ou do Google Meet?",
        a: "Sim, segundo a documentação da Microsoft. O Direct Guest Join cobre Webex, Zoom e Google Meet, com limites como vídeo em 720p, uma tela e nenhum compartilhamento de conteúdo por HDMI. Um caminho por SIP está disponível com a licença Pro e um plano pago de discagem SIP.",
      },
      {
        q: "O Croom funciona com agendas do Microsoft 365?",
        a: "Em parte. Uma sala consegue ler uma caixa de correio de sala do Microsoft 365: ela mostra as reservas e entra nas que têm um link do Zoom ou do Google Meet. Ela reserva nessa agenda pelas próprias telas quando tem permissão para escrever na caixa de correio. Uma reserva só com um link do Teams: a sala entra nela quando entra no Teams, e fora isso só a mostra. Isso foi testado só com um simulador, ainda não com um locatário (tenant) real.",
      },
    ],
    sources: [
      {
        label: "Página do produto Microsoft Teams Rooms",
        url: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
      },
      {
        label: "Microsoft Learn: licenças do Microsoft Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-licensing",
      },
      {
        label: "Microsoft Learn: reuniões de terceiros no Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/third-party-join",
      },
      {
        label: "Microsoft Learn: sistemas e periféricos certificados para o Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/certified-hardware",
      },
      {
        label: "Microsoft Learn: criar e configurar contas de recurso para o Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/create-resource-account",
      },
      {
        label: "Microsoft Learn: preparar o seu ambiente para o Teams Rooms",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-prep",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Cisco Room Kit ───────────────────────────
  {
    slug: "croom-vs-cisco-room-kit",
    competitor: "cisco-room-kit",
    competitorName: "Cisco Room Kit",
    competitorUrl: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
    title: "Croom ou Cisco Room Kit: uma sala com Raspberry Pi é uma alternativa realista aos dispositivos de colaboração da Cisco?",
    metaTitle: "Croom ou Cisco Room Kit: sala de código aberto comparada",
    description:
      "Os dispositivos Cisco Room Kit rodam o RoomOS e entram no Webex, Teams, Zoom e Meet. O Croom é software grátis para Raspberry Pi e entra no Zoom e no Meet.",
    intro:
      "Os dispositivos Cisco Room Kit são sistemas de sala construídos para esse fim: um codec, uma câmera e um controlador sensível ao toque, rodando o RoomOS da Cisco e gerenciados pelo Control Hub. O Croom é um software gratuito e de código aberto que monta uma sala mais simples com um Raspberry Pi e uma câmera USB. Eles se destinam a salas muito diferentes.",
    verdict:
      "Os dispositivos da Cisco são a escolha para salas maiores, plataformas mistas e equipes de TI que precisam de gerenciamento central, administração criptografada e garantia. O Croom atende uma sala pequena no Google Workspace que se reúne no Zoom ou no Google Meet, pelo custo das peças e do seu próprio tempo. O Croom não entra no Webex, só entra no Teams por um serviço que você configura e nunca o testou em uma reunião real, não tem suporte de fornecedor e é um projeto jovem.",
    table: [
      {
        criterion: "O que é",
        croom: C.what,
        other: "Hardware e software juntos: kits com um codec, uma câmera e um controlador sensível ao toque Room Navigator, rodando o Cisco RoomOS.",
      },
      {
        criterion: "Licença e taxa",
        croom: C.fee,
        other: "Uma compra de hardware. As fichas técnicas da Cisco listam algumas opções de software como pedidas separadamente, e o modo logado do Zoom exige uma assinatura do Zoom Rooms.",
      },
      {
        criterion: "Hardware",
        croom: "Um Raspberry Pi 4 (4 GB) ou Pi 5, ou um PC, cuja instalação é verificada só em contêineres. Qualquer câmera e viva-voz USB. Desenvolvido com base na Logitech MeetUp.",
        other: "Codecs, câmeras e controladores da própria Cisco. A ficha técnica do Room Kit EQ descreve uma câmera com várias lentes e uma unidade de computação para salas grandes.",
      },
      {
        criterion: "Reuniões do Webex",
        croom: C.laptop,
        other: "Nativas, com criptografia de ponta a ponta para chamadas e reuniões no Webex listada nas fichas técnicas.",
        edge: "other",
      },
      {
        criterion: "Reuniões do Microsoft Teams",
        croom: C.teams,
        other: "Entrada por WebRTC ou pela integração de vídeo da Cisco (CVI), depois de ativada no Control Hub. Alguns modelos podem rodar o próprio Microsoft Teams Rooms.",
        edge: "other",
      },
      {
        criterion: "Reuniões do Zoom",
        croom: C.zoom,
        other: "Quatro formas, segundo a ajuda da Cisco: SIP, o Conference Room Connector do Zoom, modo convidado, ou modo logado com uma assinatura do Zoom Rooms, nos modelos compatíveis.",
        edge: "other",
      },
      {
        criterion: "Reuniões do Google Meet",
        croom: C.meet,
        other: "Entrada por WebRTC, depois de ativada no Control Hub. A entrada com um botão exige o Hybrid Calendar da Cisco com o Google ou o Microsoft 365.",
      },
      {
        criterion: "Agenda",
        croom: C.calendar,
        other: "Google Agenda, Microsoft Exchange ou Office 365, por meio do Hybrid Calendar da Cisco.",
        edge: "other",
      },
      {
        criterion: "Onde ele se registra",
        croom: "Em lugar nenhum. Sem servidores, conta ou telemetria do Croom. A sala fala com o Zoom, o Google, o seu próprio painel de controle e o GitHub, e com um servidor Jitsi Meet, se você indicar um (a entrada no Jitsi Meet é testada com um simulador e com um servidor auto-hospedado em contêineres, ainda não em uma sala de verdade).",
        other: "Na nuvem Webex, ou localmente (on-premises), no Cisco Unified Communications Manager.",
      },
      {
        criterion: "Gerenciamento e segurança",
        croom: C.management,
        other: "Control Hub para provisionamento, monitoramento e análises. Administração por HTTPS e SSH e mídia criptografada, segundo as fichas técnicas.",
        edge: "other",
      },
      {
        criterion: "Garantia e suporte",
        croom: C.none,
        other: "Uma garantia limitada de um ano nos kits cujas fichas técnicas lemos, e o Cisco Support.",
        edge: "other",
      },
    ],
    chooseOther: [
      "Você se reúne no Webex ou no Microsoft Teams. O Croom não entra no Webex, e a entrada dele no Teams nunca foi testada em uma reunião real.",
      "Você está equipando uma sala grande e quer câmeras, áudio e um controlador projetados como um único sistema.",
      "A TI exige administração criptografada e gerenciamento central de todas as salas.",
      "Você precisa de uma garantia e da organização de suporte de um fornecedor por trás da sala.",
      "Você quer a opção de registrar os dispositivos localmente (on-premises), em vez de em uma nuvem.",
    ],
    chooseCroom: [
      "Você tem uma sala pequena e um orçamento pequeno, e um Raspberry Pi com uma câmera e um viva-voz USB é suficiente.",
      "A sua organização usa o Google Workspace e se reúne no Google Meet ou na sua própria conta Zoom.",
      "Você quer software de código aberto, sem taxa de licença e sem conta de fornecedor.",
      "As suas salas estão em uma rede em que você confia, e alguém na equipe consegue instalar e manter o sistema.",
    ],
    faq: [
      {
        q: "O Croom consegue entrar em reuniões do Webex?",
        a: "Não. O Webex não tem suporte. O Laptop mode empresta a câmera, o viva-voz e a TV da sala a um notebook na mesa, para que alguém faça a chamada do Webex no próprio computador.",
      },
      {
        q: "Os dispositivos Cisco Room Kit precisam da nuvem Webex?",
        a: "Não necessariamente. A ficha técnica do Room Kit EQ da Cisco diz que o dispositivo pode se registrar localmente (on-premises) ou na nuvem Webex, e lista o registro nativo no Cisco Unified Communications Manager.",
      },
      {
        q: "Um dispositivo de sala da Cisco consegue entrar em reuniões do Zoom e do Google Meet?",
        a: "Sim, segundo as páginas de ajuda da Cisco. A entrada no Google Meet é por WebRTC, depois de ativada no Control Hub. A entrada no Zoom pode ser por SIP, pelo Conference Room Connector do Zoom, ou em modo convidado ou logado, nos modelos compatíveis.",
      },
      {
        q: "Uma sala Croom é tão segura quanto um dispositivo da Cisco?",
        a: "Não. As fichas técnicas da Cisco listam administração por HTTPS e SSH e mídia criptografada. As páginas da sala do Croom ficam abertas na rede local sem login, com apenas Settings protegido por um PIN, então qualquer pessoa que consiga acessar o aparelho pode controlar uma reunião. O Croom também as serve em HTTPS, com um certificado da autoridade da própria sala, na qual é preciso fazer cada tela confiar, e isso não foi experimentado em aparelhos reais. Coloque as salas Croom em uma rede em que você confia.",
      },
    ],
    sources: [
      {
        label: "Cisco: endpoints de colaboração",
        url: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
      },
      {
        label: "Ficha técnica do Cisco Room Kit EQ",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/spark-room-kit-series/room-kit-eq-ds.html",
      },
      {
        label: "Ficha técnica do Cisco Room Kit Pro G2",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/webex-room-series/room-kit-pro-g2-ds.html",
      },
      {
        label: "Ajuda do Webex: ativar WebRTC e CVI para entrar em uma reunião do Microsoft Teams a partir das séries Board, Desk e Room",
        url: "https://help.webex.com/en-us/article/nsx4cpe/Enable-WebRTC-to-Join-a-Microsoft-Teams-Meeting-from-Webex-Boards,-Room-Devices,-and-Desk-Pros",
      },
      {
        label: "Ajuda do Webex: ativar WebRTC para entrar em reuniões do Google Meet nas séries Board, Desk e Room",
        url: "https://help.webex.com/en-us/article/egg1su/Enable-WebRTC-to-Join-Google-Meet-Meetings-on-Board-Desk-and-Room-Series",
      },
      {
        label: "Ajuda do Webex: ativar reuniões do Zoom nas séries Board, Desk e Room",
        url: "https://help.webex.com/en-us/article/zai3j4/Enable-Zoom-Meetings-on-Board,-Desk,-and-Room-Series",
      },
      {
        label: "Ajuda do Webex: introdução ao Zoom Rooms em dispositivos Cisco",
        url: "https://help.webex.com/en-us/article/f6f0vb",
      },
      {
        label: "Ajuda do Webex: dispositivos de colaboração por vídeo da Cisco com o Microsoft Teams Rooms",
        url: "https://help.webex.com/article/n6o6xep/Cisco-video-collaboration-devices-with-Microsoft-Teams-Rooms",
      },
      {
        label: "Ajuda do Webex: adicionar dispositivos e serviços compartilhados a um espaço de trabalho",
        url: "https://help.webex.com/article/1mqb9cb/Add-Shared-Devices-and-Services-to-a-Workspace",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ───────────────────────────── Neat ─────────────────────────────
  {
    slug: "croom-vs-neat",
    competitor: "neat",
    competitorName: "Neat",
    competitorUrl: "https://neat.no/",
    title: "Croom ou Neat: comprar um Neat Bar ou montar a sala você mesmo?",
    metaTitle: "Croom ou Neat Bar: comprar um dispositivo ou montar a sala?",
    description:
      "Dispositivos Neat rodam Zoom Rooms, Teams Rooms ou Meet com a licença da plataforma. O Croom é software grátis para Raspberry Pi. Comparação honesta.",
    intro:
      "A Neat faz dispositivos para salas de reunião, como o Neat Bar, que são certificados para Zoom, Microsoft Teams e Google Meet. O Croom é um software gratuito e de código aberto que monta uma sala com um Raspberry Pi e uma câmera USB que você escolhe. Um é um dispositivo pronto; o outro é um projeto que você mesmo conduz.",
    verdict:
      "Um dispositivo Neat é o caminho mais simples se você quer um produto pronto, com garantia, que rode o software de sala da sua própria plataforma, inclusive o Microsoft Teams. O Croom não tem taxa de licença e deixa você escolher cada peça, mas é você quem monta e mantém, e ele só entra em reuniões do Zoom, do Google Meet, do Jitsi Meet em um servidor que você indica (testado com um simulador e com um servidor auto-hospedado em contêineres, ainda não em uma sala de verdade) e do Teams por um serviço que você configura (testado só com um simulador). O Croom é um projeto jovem, sem suporte de fornecedor, por isso combina com equipes que querem mexer no sistema, não com equipes que querem esquecer que a sala existe.",
    table: [
      {
        criterion: "O que é",
        croom: C.what,
        other: "Hardware: barras de vídeo, quadros e controladores sensíveis ao toque que rodam o software de sala de uma plataforma de reuniões.",
      },
      {
        criterion: "Licença e taxa",
        croom: C.fee,
        other: "Uma compra de hardware, mais a licença da plataforma: uma licença do Zoom Rooms, o Teams Rooms Basic ou Pro, ou uma licença do Google Meet hardware. O Neat Open não exige assinatura paga.",
      },
      {
        criterion: "Hardware",
        croom: "Peças que você escolhe: um Raspberry Pi 4 (4 GB) ou Pi 5, ou um PC, cuja instalação é verificada só em contêineres. Qualquer câmera e viva-voz USB, qualquer tela HDMI.",
        other: "Dispositivos da própria Neat. O Neat Bar é descrito como um dispositivo de sala de reunião para espaços pequenos e médios.",
      },
      {
        criterion: "Plataformas de reunião",
        croom: "Zoom, Google Meet e Jitsi Meet em um servidor que você indica (a entrada no Jitsi Meet é testada com um simulador e com um servidor auto-hospedado em contêineres, ainda não em uma sala de verdade), e Microsoft Teams pelo Azure Communication Services, que você configura (testado só com um simulador).",
        other: "Certificados para Google Meet, Microsoft Teams e Zoom, além do Neat Open, para uso sem uma plataforma de vídeo única.",
        edge: "other",
      },
      {
        criterion: "Reuniões do Microsoft Teams",
        croom: C.teams,
        other: "A página do Neat Bar lista o Microsoft Teams Rooms no Android como plataforma nativa.",
        edge: "other",
      },
      {
        criterion: "Usar o seu próprio notebook",
        croom: "Laptop mode, por meio de um chaveador USB e de um relé no aparelho da sala. Ele bloqueia a agenda da sala durante esse tempo.",
        other: "Um modo BYOD por USB, e o Neat Open, que permite a alguém conduzir a reunião por um notebook com a câmera e o áudio do dispositivo.",
      },
      {
        criterion: "Controlador de mesa e tela da porta",
        croom: "Uma tela de mesa e uma placa de porta servidas pelo aparelho da sala, em um segundo Pi, um tablet ou um painel de parede.",
        other: "O Neat Pad, um controlador sensível ao toque dedicado que também serve de tela de disponibilidade da sala.",
      },
      {
        criterion: "Gerenciamento e acesso",
        croom: C.management,
        other: "O Neat Pulse, um serviço de gerenciamento em nuvem: atualizações automáticas, controle remoto e registros de auditoria no plano gratuito Starter; login único (SSO) e acesso por API nos planos pagos.",
        edge: "other",
      },
      {
        criterion: "Garantia e suporte",
        croom: C.none,
        other: "A página do Neat Bar lista uma garantia de um ano com a compra. Os planos pagos do Neat Pulse acrescentam suporte prioritário e, no Pro, uma garantia estendida e a substituição antecipada de hardware.",
        edge: "other",
      },
      {
        criterion: "Contas e servidores",
        croom: C.servers,
        other: "O Neat Open é configurado pelo Neat Pulse. Os dispositivos para Zoom, Teams e Google Meet usam a licença e as ferramentas de administração da respectiva plataforma.",
      },
    ],
    chooseOther: [
      "Você quer um dispositivo pronto, com garantia, em vez de um kit de peças.",
      "A sua organização se reúne no Microsoft Teams e quer um dispositivo Teams Rooms.",
      "Você quer o software de sala certificado da sua própria plataforma, com as ferramentas de administração dela.",
      "Você quer gerenciamento em nuvem com registros de auditoria, e login único (SSO) em um plano pago.",
      "Ninguém na equipe tem tempo para montar, instalar e manter um sistema de sala.",
    ],
    chooseCroom: [
      "Você quer escolher e reaproveitar as suas próprias peças: um Raspberry Pi, uma câmera e um viva-voz USB, a TV que já está na parede.",
      "Você não quer licença de sala de nenhuma plataforma nem conta de fornecedor para o sistema de sala.",
      "A sua organização usa o Google Workspace e se reúne no Google Meet ou na sua própria conta Zoom.",
      "Você quer software de código aberto que possa ler e alterar.",
      "As suas salas estão em uma rede em que você confia, e você aceita um projeto jovem, sem suporte de fornecedor.",
    ],
    faq: [
      {
        q: "O Neat Bar precisa de assinatura?",
        a: "As páginas da Neat dizem que os seus dispositivos exigem uma licença da plataforma de reuniões, comprada à parte, do Zoom ou da Microsoft, ou uma licença do Google Meet hardware para o Google Meet. O Neat Pulse Starter é gratuito, e a Neat diz que o Neat Open não exige assinatura paga.",
      },
      {
        q: "O Croom é certificado para Zoom ou Google Meet?",
        a: "Não. O Croom é um projeto independente de código aberto. Ele entra no Zoom pelo Meeting SDK do Zoom e no Google Meet como um usuário logado do Google Workspace, sem nenhuma certificação de nenhuma das duas empresas.",
      },
      {
        q: "Como o Croom é instalado?",
        a: "Por um terminal no computador da sala: um único comando e depois uma reinicialização. A TV mostra então o endereço da página da sala, e o resto é feito por um celular ou pela tela da mesa, com a proteção de um PIN. Se você não tem familiaridade com um terminal, um dispositivo pronto é o melhor caminho.",
      },
      {
        q: "O Croom consegue entrar em reuniões do Microsoft Teams como um dispositivo Neat rodando o Teams Rooms?",
        a: "Só pelo Azure Communication Services, que a sua organização configura e paga: a sala então entra como participante externo, quando a organização da reunião admite convidados. Isso foi testado com um simulador e nunca em uma reunião real do Teams. Fora isso, o Laptop mode empresta a câmera, o viva-voz e a TV da sala a um notebook na mesa para essas chamadas.",
      },
    ],
    sources: [
      { label: "Neat: página inicial e linha de dispositivos", url: "https://neat.no/" },
      { label: "Página do produto Neat Bar", url: "https://neat.no/bar/" },
      { label: "Planos do Neat Pulse", url: "https://neat.no/pulse/" },
      {
        label: "Guia de licenciamento da Neat para plataformas dedicadas",
        url: "https://neat.no/resources/platform-licensing/",
      },
      { label: "Neat para Google Meet", url: "https://neat.no/google-meet/" },
      { label: "Suporte da Neat: visão geral do Neat Open", url: "https://support.neat.no/article/neat-open-overview/" },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ───────────────────────── Logitech Rally Bar ─────────────────────────
  // The four comparisons from here on were read on 2026-11-29: their dates are written out, not CHECKED.
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom ou Logitech Rally Bar: comprar uma barra de vídeo ou montar a sala em um Raspberry Pi?",
    metaTitle: "Croom ou Logitech Rally Bar: barra de vídeo ou Raspberry Pi?",
    description:
      "As barras de vídeo Logitech Rally Bar são certificadas para Teams, Zoom e Google Meet. O Croom é software grátis para Raspberry Pi e entra no Zoom e no Meet.",
    intro:
      "A família Rally Bar da Logitech é uma linha de barras de vídeo tudo em um: a Rally Bar Huddle para huddle rooms e salas pequenas, a Rally Bar e a Rally Bar 2 para salas médias a grandes. A Logitech chama o CollabOS de sistema operacional unificador dos seus dispositivos. O Croom é um software gratuito e de código aberto que monta uma sala com um Raspberry Pi e uma câmera e um viva-voz USB que você escolhe.",
    verdict:
      "Uma Rally Bar é o caminho mais simples se você quer um único dispositivo pronto, com a câmera, os microfones e os alto-falantes embutidos, certificado para Microsoft Teams, Zoom e Google Meet e acompanhado de uma garantia de dois anos e de gerenciamento em nuvem. O Croom não tem taxa de licença e roda em peças que você escolhe, mas é você quem instala e mantém, e ele só entra em reuniões do Zoom, do Google Meet, do Jitsi Meet em um servidor que você indica (testado com um simulador e com um servidor auto-hospedado em contêineres, ainda não em uma sala de verdade) e do Teams por um serviço que você configura (testado só com um simulador). O Croom é um projeto jovem, sem suporte de fornecedor, por isso combina com equipes que querem mexer no sistema, não com equipes que querem esquecer que a sala existe.",
    table: [
      {
        criterion: "O que é",
        croom: C.what,
        other: "Hardware: barras de vídeo tudo em um, com câmera, microfones e alto-falantes. A Logitech chama o CollabOS de sistema operacional unificador dos seus dispositivos.",
      },
      {
        criterion: "Licença e taxa",
        croom: C.fee,
        other: "Uma compra de hardware. A Logitech diz que uma licença da plataforma é necessária quando a Rally Bar Huddle é configurada com o Microsoft Teams Rooms, o Zoom Rooms ou o Google Meet, e nenhuma no modo BYOD.",
      },
      {
        criterion: "Hardware",
        croom: "Um Raspberry Pi 4 (4 GB) ou Pi 5, ou um PC, cuja instalação é verificada só em contêineres. Qualquer câmera e viva-voz USB. Desenvolvido com base na Logitech MeetUp.",
        other: "As barras da própria Logitech: a Rally Bar Huddle para huddle rooms e salas pequenas, a Rally Bar e a Rally Bar 2 para salas médias a grandes.",
      },
      {
        criterion: "Plataformas de reunião",
        croom: "Zoom, Google Meet e Jitsi Meet em um servidor que você indica (a entrada no Jitsi Meet é testada com um simulador e com um servidor auto-hospedado em contêineres, ainda não em uma sala de verdade), e Microsoft Teams pelo Azure Communication Services, que você configura (testado só com um simulador).",
        other: "A página da Rally Bar 2 diz que ela é certificada para uso com Microsoft Teams, Zoom e Google Meet.",
        edge: "other",
      },
      {
        criterion: "Reuniões do Microsoft Teams",
        croom: C.teams,
        other: "A página da Rally Bar 2 lista o Microsoft Teams Rooms entre as suas plataformas. A barra é configurada como um sistema de sala baseado em PC ou baseado em Android.",
        edge: "other",
      },
      {
        criterion: "Usar o seu próprio notebook",
        croom: "Laptop mode, por meio de um chaveador USB e de um relé no aparelho da sala. Ele bloqueia a agenda da sala durante esse tempo.",
        other: "Um modo BYOD na Rally Bar 2. A Rally Bar Huddle se conecta a um PC de sala ou a um notebook como câmera, microfone e alto-falante dele.",
      },
      {
        criterion: "Controlador de mesa e tela da porta",
        croom: "Uma tela de mesa e uma placa de porta servidas pelo aparelho da sala, em um segundo Pi, um tablet ou um painel de parede.",
        other: "O Tap IP, um controlador sensível ao toque, e o Tap Scheduler, um painel de agendamento com luzes de LED coloridas que mostram a disponibilidade à distância.",
      },
      {
        criterion: "Gerenciamento e acesso",
        croom: C.management,
        other: "O Logitech Sync, uma plataforma em nuvem. Monitoramento, configurações e atualizações estão no plano incluído na compra; o acesso remoto à tela do dispositivo e os alertas por e-mail exigem um plano de serviço pago.",
        edge: "other",
      },
      {
        criterion: "Garantia e suporte",
        croom: C.none,
        other: "Uma garantia padrão de dois anos e suporte de help desk em horário comercial. O plano de serviço Select, pago por sala e por ano, acrescenta suporte 24 horas por dia, 7 dias por semana, e substituição no dia útil seguinte, quando possível.",
        edge: "other",
      },
      {
        criterion: "Contas e servidores",
        croom: C.servers,
        other: "Os dispositivos são gerenciados pelo Logitech Sync, uma plataforma em nuvem. A Logitech diz que uma Rally Bar Huddle configurada com o Teams Rooms, o Zoom Rooms ou o Google Meet também precisa da licença dessa plataforma.",
      },
    ],
    chooseOther: [
      "Você quer um único dispositivo pronto, com a câmera, os microfones e os alto-falantes embutidos, em vez de um kit de peças.",
      "A sua organização se reúne no Microsoft Teams e quer um dispositivo Teams Rooms.",
      "Você quer o software de sala certificado da sua própria plataforma, em um hardware com garantia de dois anos.",
      "Você quer gerenciamento em nuvem e um plano de serviço pago com suporte a qualquer hora do dia e da noite.",
      "A sua política de segurança não permite controles de sala servidos sem login, ou exige certificados de uma autoridade gerenciada pela sua organização.",
    ],
    chooseCroom: [
      "Você já tem uma câmera e um viva-voz USB, como uma Logitech MeetUp, e quer colocar um Raspberry Pi atrás dela.",
      "Você não quer licença de sala de nenhuma plataforma nem conta de fornecedor para o sistema de sala.",
      "A sua organização usa o Google Workspace e se reúne no Google Meet ou na sua própria conta Zoom.",
      "Você quer software de código aberto que possa ler e alterar.",
      "As suas salas estão em uma rede em que você confia, e você aceita um projeto jovem, sem suporte de fornecedor.",
    ],
    faq: [
      {
        q: "Uma Logitech Rally Bar precisa de licença?",
        a: "A página da Rally Bar Huddle da Logitech diz que uma licença da plataforma é necessária quando a barra é configurada com um serviço de videoconferência de terceiros, como o Microsoft Teams Rooms, o Zoom Rooms ou o Google Meet, e que nenhuma licença adicional é necessária no modo BYOD. O plano básico do Logitech Sync está incluído na compra.",
      },
      {
        q: "O Croom consegue usar uma câmera Logitech?",
        a: "Sim, por USB. O Croom foi desenvolvido com base na Logitech MeetUp, e qualquer câmera e viva-voz USB entram em reuniões. O Croom não roda em uma Rally Bar: ele roda em um Raspberry Pi ou em um PC ao lado da câmera. Uma Rally Bar usada como câmera USB não foi experimentada com o Croom.",
      },
      {
        q: "O que é o CollabOS?",
        a: "A Logitech chama o CollabOS de sistema operacional unificador dos seus dispositivos. A página dele diz que o CollabOS unifica vídeo, áudio, painéis sensíveis ao toque e sensores, e chama o enquadramento e a supressão de ruído dele de RightSight 2 e RightSound 2. O Croom não tem nada equivalente: a câmera é enquadrada com predefinições pela tela da mesa, e o enquadramento automático dele foi testado só com simuladores.",
      },
      {
        q: "O Croom consegue entrar em reuniões do Microsoft Teams como uma Rally Bar rodando o Teams Rooms?",
        a: "Só pelo Azure Communication Services, que a sua organização configura e paga: a sala então entra como participante externo, quando a organização da reunião admite convidados. Isso foi testado com um simulador e nunca em uma reunião real do Teams. Fora isso, o Laptop mode empresta a câmera, o viva-voz e a TV da sala a um notebook na mesa para essas chamadas.",
      },
    ],
    sources: [
      { label: "Logitech Rally Bar 2 product page", url: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2" },
      { label: "Logitech Rally Bar product page", url: "https://www.logitech.com/en-us/business/shop/p/rallybar" },
      { label: "Logitech Rally Bar Huddle product page", url: "https://www.logitech.com/en-us/business/shop/p/rallybarhuddle" },
      { label: "Logitech CollabOS", url: "https://www.logitech.com/en-us/business/video-collaboration/collabos" },
      { label: "Logitech Sync and its service plans", url: "https://www.logitech.com/en-us/business/video-collaboration/logitech-sync" },
      {
        label: "Logitech Select service plan",
        url: "https://www.logitech.com/en-us/products/video-conferencing/room-solutions/select-comprehensive-service-plan.html",
      },
      { label: "Logitech Tap Scheduler product page", url: "https://www.logitech.com/en-us/business/shop/p/tap-scheduler" },
      { label: "Logitech extended warranty", url: "https://www.logitech.com/en-us/business/video-collaboration/extended-warranty" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-30",
  },

  // ─────────────────────────── Poly Studio X (HP) ───────────────────────────
  {
    slug: "croom-vs-poly-studio-x",
    competitor: "poly-studio-x",
    competitorName: "Poly Studio X",
    competitorUrl: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html",
    title: "Croom ou Poly Studio X: uma sala com Raspberry Pi é uma alternativa justa às barras de vídeo da HP?",
    metaTitle: "Croom ou Poly Studio X: sala de código aberto comparada",
    description:
      "As barras de vídeo HP Poly Studio X trazem apps do Teams, Zoom e Google Meet embutidos, com a licença do provedor. O Croom é grátis e entra no Zoom e no Meet.",
    intro:
      "Poly Studio X é a família de barras de vídeo tudo em um da HP: a Studio X32 para salas pequenas, a X52 para salas médias e a X72 para salas grandes, cada uma com câmera, microfones, alto-falantes e apps de vídeo embutidos. O Croom é um software gratuito e de código aberto que monta uma sala com um Raspberry Pi e uma câmera e um viva-voz USB que você escolhe.",
    verdict:
      "Uma barra Poly Studio X é a melhor escolha se você quer um dispositivo pronto, certificado para Microsoft Teams, Zoom e Google Meet, com gerenciamento em nuvem e os planos de suporte de um fornecedor por trás. O Croom não tem taxa de licença e roda em peças que você escolhe, mas é você quem instala e mantém, e ele só entra em reuniões do Zoom, do Google Meet, do Jitsi Meet em um servidor que você indica (testado com um simulador e com um servidor auto-hospedado em contêineres, ainda não em uma sala de verdade) e do Teams por um serviço que você configura (testado só com um simulador). O Croom é um projeto jovem, sem suporte de fornecedor, e as reuniões do Zoom organizadas por outras contas exigem antes o seu próprio app do Meeting SDK aprovado pelo Zoom.",
    table: [
      {
        criterion: "O que é",
        croom: C.what,
        other: "Hardware: barras de vídeo tudo em um da HP, sob o nome Poly, com câmera, microfones, alto-falantes e apps de vídeo embutidos.",
      },
      {
        criterion: "Licença e taxa",
        croom: C.fee,
        other: "Uma compra de hardware. O guia da HP diz que um modo de provedor, como o Teams Rooms, o Zoom Rooms ou o Google Meet, exige uma conta e uma licença conforme os requisitos do provedor.",
      },
      {
        criterion: "Hardware",
        croom: C.hardware,
        other: "As barras da própria HP: a Studio X32 para huddle rooms ou salas pequenas, a X52 para salas de médio porte e a X72 para salas grandes, com um controlador sensível ao toque TC8 ou TC10.",
      },
      {
        criterion: "Plataformas de reunião",
        croom: "Zoom, Google Meet e Jitsi Meet em um servidor que você indica (a entrada no Jitsi Meet é testada com um simulador e com um servidor auto-hospedado em contêineres, ainda não em uma sala de verdade), e Microsoft Teams pelo Azure Communication Services, que você configura (testado só com um simulador).",
        other: "A página de cada barra a lista como certificada para Microsoft Teams, Zoom e Google Meet. O guia da HP também cita Dialpad, GoToRoom, RingCentral Rooms e Tencent, nem todos em todos os sistemas.",
        edge: "other",
      },
      {
        criterion: "Reuniões do Microsoft Teams",
        croom: C.teams,
        other: "O Microsoft Teams Rooms é um dos modos de provedor do guia da HP.",
        edge: "other",
      },
      {
        criterion: "Chamadas SIP e H.323",
        croom: "Sem suporte.",
        other: "O Poly Video Mode, que vem ativado por padrão, oferece videoconferência baseada em padrões, por SIP e H.323.",
        edge: "other",
      },
      {
        criterion: "Usar o seu próprio notebook",
        croom: "Laptop mode, por meio de um chaveador USB e de um relé no aparelho da sala. Ele bloqueia a agenda da sala durante esse tempo.",
        other: "O Poly Device Mode: um notebook conectado por USB usa a barra como câmera, microfone e alto-falante externos.",
      },
      {
        criterion: "Controlador de mesa e tela da porta",
        croom: "Uma tela de mesa e uma placa de porta servidas pelo aparelho da sala, em um segundo Pi, um tablet ou um painel de parede.",
        other: "O controlador sensível ao toque TC10. Pareado com um sistema de vídeo, ele controla a sala; sozinho, do lado de fora de uma sala, ele roda o Zoom Rooms Scheduler ou um painel do Microsoft Teams.",
      },
      {
        criterion: "Gerenciamento e acesso",
        croom: C.management,
        other: "O HP Poly Lens, um serviço em nuvem: inventário, monitoramento, solução de problemas e atualizações de software dos dispositivos HP Poly em um só lugar, com login único (SSO).",
        edge: "other",
      },
      {
        criterion: "Garantia e suporte",
        croom: C.none,
        other: "A HP vende o suporte HP Poly+, com suporte técnico 24x7 e substituição antecipada de hardware. As páginas que lemos não informam a duração da garantia.",
        edge: "other",
      },
      {
        criterion: "Contas e servidores",
        croom: C.servers,
        other: "Os sistemas se registram no HP Poly Lens, na nuvem. Para o Google Meet, o guia da HP prevê o registro do sistema no portal de administração do Google Workspace.",
      },
    ],
    chooseOther: [
      "Você quer uma barra de vídeo pronta, do tamanho certo para a sala, em vez de um kit de peças.",
      "A sua organização se reúne no Microsoft Teams, ou a sala precisa fazer chamadas SIP ou H.323.",
      "Você quer o software de sala certificado da sua própria plataforma, com as ferramentas de administração dela.",
      "Você quer gerenciamento em nuvem de todos os dispositivos e o plano de suporte de um fornecedor, com substituição de hardware.",
      "Ninguém na equipe tem tempo para montar, instalar e manter um sistema de sala.",
    ],
    chooseCroom: [
      "Você tem uma sala pequena, e um Raspberry Pi com uma câmera e um viva-voz USB é suficiente.",
      "A sua organização usa o Google Workspace e se reúne no Google Meet ou na sua própria conta Zoom.",
      "Você não quer licença de sala de nenhuma plataforma nem conta de fornecedor para o sistema de sala.",
      "Você quer software de código aberto que possa ler e alterar, e está disposto a mantê-lo você mesmo.",
    ],
    faq: [
      {
        q: "Uma Poly Studio X precisa de licença?",
        a: "O guia do Poly Partner Mode da HP diz que, para usar o sistema no modo de um provedor terceiro, como o Teams Rooms, o Zoom Rooms ou o Google Meet, você precisa ter uma conta e uma licença conforme os requisitos do provedor. Para o Google Meet, ele diz que você precisa de uma conta do Google Workspace com licenças do Google Meet. Por padrão, o sistema vem definido no Poly Video Mode.",
      },
      {
        q: "Uma Poly Studio X consegue entrar no Zoom, no Teams e no Google Meet?",
        a: "A página de cada Studio X lista a barra como certificada para Microsoft Teams, Zoom e Google Meet, e a página da Studio X32 diz que os apps de vídeo em nuvem vêm embutidos, sem necessidade de PC nem de gateway separado. O guia da HP descreve a escolha de um provedor na configuração inicial e a troca dele mais tarde, na interface web do sistema, depois da qual o sistema reinicia.",
      },
      {
        q: "O Croom é certificado para Zoom ou Google Meet?",
        a: "Não. O Croom é um projeto independente de código aberto. Ele entra no Zoom pelo Meeting SDK do Zoom e no Google Meet como um usuário logado do Google Workspace, sem nenhuma certificação de nenhuma das duas empresas.",
      },
      {
        q: "O Croom consegue fazer chamadas SIP ou H.323?",
        a: "Não. O Croom só entra em reuniões do Zoom e do Google Meet, e do Jitsi Meet em um servidor que você indica (a entrada no Jitsi Meet é testada com um simulador e com um servidor auto-hospedado em contêineres, ainda não em uma sala de verdade), e do Microsoft Teams pelo Azure Communication Services, que você configura (testado só com um simulador). Para qualquer outra chamada, o Laptop mode empresta a câmera, o viva-voz e a TV da sala a um notebook na mesa, em salas equipadas com o chaveador USB que ele usa.",
      },
    ],
    sources: [
      { label: "HP Poly: all-in-one video bars", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html" },
      { label: "HP Poly Studio X32", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x32.html" },
      { label: "Poly Studio X52", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x52.html" },
      { label: "HP Poly Studio X72", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x72.html" },
      { label: "HP Poly Lens", url: "https://www.hp.com/us-en/poly/software-and-services/software/poly-lens.html" },
      { label: "HP Poly: software and services", url: "https://www.hp.com/us-en/poly/software-and-services.html" },
      {
        label: "HP: Poly Partner Mode Administrator Guide 4.7.0 (PDF)",
        url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_12912761_en-US-1.pdf",
      },
      {
        label: "HP: Poly Video Mode Administrator Guide 4.7.0 (PDF)",
        url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_12832044_en-US-1.pdf",
      },
      { label: "HP: Poly TC10 Admin Guide 6.5.0 (PDF)", url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_8515095_en-US-1.pdf" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-30",
  },

  // ─────────────────────────── Yealink MeetingBar ───────────────────────────
  {
    slug: "croom-vs-yealink-meetingbar",
    competitor: "yealink-meetingbar",
    competitorName: "Yealink MeetingBar",
    competitorUrl: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
    title: "Croom ou Yealink MeetingBar: uma barra certificada para Teams ou Zoom, ou uma sala de código aberto que você mesmo monta?",
    metaTitle: "Croom ou Yealink MeetingBar: uma comparação justa",
    description:
      "As barras de vídeo Yealink MeetingBar são certificadas para Teams e Zoom e rodam Android. O Croom é software grátis para Raspberry Pi: Zoom e Google Meet.",
    intro:
      "A MeetingBar da Yealink é uma família de barras de vídeo tudo em um baseadas em Android: a MeetingBar A40 para salas pequenas e a A50 para salas médias a grandes, vendidas como dispositivos Microsoft Teams Rooms no Android, e a A40 também como appliance do Zoom Rooms. O Croom é um software gratuito e de código aberto que monta uma sala com um Raspberry Pi e uma câmera e um viva-voz USB que você escolhe.",
    verdict:
      "Uma MeetingBar é a melhor escolha se a sua organização se reúne no Microsoft Teams, ou quer um dispositivo Zoom Rooms pronto e certificado, com garantia de hardware de dois anos. O Croom serve para uma equipe pequena no Google Workspace que se reúne no Google Meet ou na sua própria conta Zoom: as páginas da MeetingBar que lemos citam o Microsoft Teams e o Zoom como plataformas e não mencionam o Google Meet. O Croom é um projeto jovem, sem suporte de fornecedor, e é você mesmo quem instala e mantém.",
    table: [
      {
        criterion: "O que é",
        croom: C.what,
        other: "Hardware: barras de vídeo tudo em um baseadas no Android 13, vendidas como dispositivos Microsoft Teams Rooms no Android ou como appliances do Zoom Rooms.",
      },
      {
        criterion: "Licença e taxa",
        croom: C.fee,
        other: "Uma compra de hardware. A página de instruções da Yealink diz que tanto o Zoom Rooms quanto o Microsoft Teams Rooms exigem licenças das respectivas plataformas.",
      },
      {
        criterion: "Hardware",
        croom: C.hardware,
        other: "As barras da própria Yealink: a MeetingBar A40 para salas pequenas e a A50 para salas médias a grandes, com o console sensível ao toque CTP25.",
      },
      {
        criterion: "Reuniões do Microsoft Teams",
        croom: C.teams,
        other: "A A40 e a A50 são vendidas como dispositivos Microsoft Teams Rooms no Android. A Yealink diz que a A40 e o console CTP25 dela são certificados para o Microsoft Teams.",
        edge: "other",
      },
      {
        criterion: "Reuniões do Zoom",
        croom: C.zoom,
        other: "A MeetingBar A40 também é vendida como appliance do Zoom Rooms, e a Yealink diz que ela é certificada para o Zoom.",
        edge: "other",
      },
      {
        criterion: "Reuniões do Google Meet",
        croom: C.meet,
        other: "As páginas da MeetingBar que lemos não mencionam o Google Meet. Para outro app de conferência, a resposta da Yealink é o modo BYOD: um notebook faz a chamada com a barra como câmera e áudio.",
      },
      {
        criterion: "Chamadas SIP e H.323",
        croom: "Sem suporte.",
        other: "O General Mode faz e recebe chamadas SIP e H.323. A Yealink o lista para as MeetingBar A10, A30 e A40 e para a série MeetingBoard.",
        edge: "other",
      },
      {
        criterion: "Usar o seu próprio notebook",
        croom: "Laptop mode, por meio de um chaveador USB e de um relé no aparelho da sala. Ele bloqueia a agenda da sala durante esse tempo.",
        other: "Modo BYOD com fio: um notebook em um cabo USB-C usa a barra como câmera, microfone e alto-falante.",
      },
      {
        criterion: "Controlador de mesa e tela da porta",
        croom: "Uma tela de mesa e uma placa de porta servidas pelo aparelho da sala, em um segundo Pi, um tablet ou um painel de parede.",
        other: "O console sensível ao toque CTP25, na mesa ou na parede. A lista de produtos da Yealink também traz o RoomPanel E2, um painel de agendamento de salas de reunião.",
      },
      {
        criterion: "Gerenciamento e acesso",
        croom: C.management,
        other: "O Yealink Management Cloud Service, ou o console da própria plataforma, como o centro de administração do Teams: atualizações de firmware em lote, alarmes por e-mail e tarefas agendadas.",
        edge: "other",
      },
      {
        criterion: "Garantia e suporte",
        croom: C.none,
        other: "Uma garantia de hardware de dois anos por padrão, segundo a página do PrimeCare da Yealink para os seus sistemas de sala Teams e Zoom. O PrimeCare, revendido por parceiros certificados em algumas regiões, acrescenta suporte prioritário e substituição no dia útil seguinte.",
        edge: "other",
      },
      {
        criterion: "Contas e servidores",
        croom: C.serversJitsi,
        other: "O Yealink Management Cloud Service roda no Microsoft Azure. Uma barra configurada para o Teams Rooms ou o Zoom Rooms é logada ou ativada nessa plataforma.",
      },
    ],
    chooseOther: [
      "A sua organização se reúne no Microsoft Teams. O Croom só entra em reuniões do Teams como participante externo, por um serviço que você configura, e nunca foi testado em uma reunião real.",
      "Você quer um appliance certificado do Zoom Rooms, não uma sala que entra no Zoom por um app do SDK que você mesmo registra.",
      "Você quer um dispositivo pronto, com garantia de hardware de dois anos, em vez de um kit de peças.",
      "A sala precisa fazer chamadas SIP ou H.323.",
      "A sua política de segurança não permite controles de sala servidos sem login, ou exige certificados de uma autoridade gerenciada pela sua organização.",
    ],
    chooseCroom: [
      "A sua organização usa o Google Workspace e se reúne no Google Meet, que as páginas da MeetingBar que lemos não mencionam.",
      "Você não quer licença de sala de nenhuma plataforma nem conta de fornecedor para o sistema de sala.",
      "Você quer usar um Raspberry Pi e uma câmera e um viva-voz USB que já tem ou que pode escolher livremente.",
      "Você quer software de código aberto que possa ler e alterar, e está disposto a mantê-lo você mesmo.",
    ],
    faq: [
      {
        q: "Uma Yealink MeetingBar precisa de licença?",
        a: "A página de instruções da Yealink para conectar os seus dispositivos diz que tanto o Zoom Rooms quanto o Microsoft Teams Rooms exigem licenças específicas das respectivas plataformas: uma licença do Zoom Rooms, ou uma licença do Microsoft Teams Rooms obtida no centro de administração do Microsoft 365.",
      },
      {
        q: "Uma MeetingBar consegue entrar no Google Meet?",
        a: "As páginas da MeetingBar A40 e da A50 que lemos citam o Microsoft Teams e o Zoom e não mencionam o Google Meet. Para um app de conferência de terceiros, a página da A50 da Yealink responde com o modo BYOD: conecte um notebook à barra, abra o app e selecione a barra como dispositivo de áudio e vídeo.",
      },
      {
        q: "O Croom é certificado para Zoom ou Google Meet?",
        a: "Não. O Croom é um projeto independente de código aberto. Ele entra no Zoom pelo Meeting SDK do Zoom e no Google Meet como um usuário logado do Google Workspace, sem nenhuma certificação de nenhuma das duas empresas.",
      },
      {
        q: "O Croom consegue entrar em reuniões do Microsoft Teams como uma MeetingBar?",
        a: "Só pelo Azure Communication Services, que a sua organização configura e paga: a sala então entra como participante externo, quando a organização da reunião admite convidados. Isso foi testado com um simulador e nunca em uma reunião real do Teams. Fora isso, o Laptop mode empresta a câmera, o viva-voz e a TV da sala a um notebook na mesa para essas chamadas.",
      },
    ],
    sources: [
      {
        label: "Yealink MeetingBar A40, Microsoft Teams Rooms on Android",
        url: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
      },
      { label: "Yealink MeetingBar A40, Zoom Rooms appliance", url: "https://www.yealink.com/en/product-detail/zoom-rooms-meetingbar-a40" },
      {
        label: "Yealink MeetingBar A50, Microsoft Teams Rooms on Android",
        url: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a50",
      },
      { label: "Yealink General Mode", url: "https://www.yealink.com/en/onepage/generalmode" },
      { label: "Yealink Management Cloud Service", url: "https://www.yealink.com/en/product-detail/management-cloud-service" },
      { label: "Yealink Partner PrimeCare Service", url: "https://www.yealink.com/en/onepage/prime-care-service" },
      {
        label: "Yealink: How to connect to Zoom Rooms and Microsoft Teams Rooms",
        url: "https://www.yealink.com/en/onepage/how-to-connect-conference",
      },
      {
        label: "Yealink Support: Wired BYOD mode",
        url: "https://support.yealink.com/docs/a50/wired-byod-mode/9287cc9fb5fa402c85fcc9f489d13cea",
      },
      {
        label: "Yealink: Space IoT devices",
        url: "https://www.yealink.com/en/product-list/microsoft-zoom-device?filter=space-iot-devices",
      },
    ],
    checked: "2026-11-29",
    updated: "2026-11-30",
  },

  // ───────────────────────────── Joan ─────────────────────────────
  // Joan books rooms and shows them at the door; it does not run the meeting. The page compares it with Croom's door sign and booking.
  {
    slug: "croom-vs-joan",
    competitor: "joan",
    competitorName: "Joan",
    competitorUrl: "https://getjoan.com/",
    title: "Croom ou Joan: uma tela de reserva de salas ou um sistema de sala com placa de porta?",
    metaTitle: "Croom ou Joan: tela de reserva de salas ou sistema de sala?",
    description:
      "O Joan reserva salas, com telas ePaper na porta e assinatura por dispositivo. O Croom é um sistema de sala grátis cuja placa da porta reserva no Google Agenda.",
    intro:
      "O Joan é uma plataforma para o ambiente de trabalho que reserva salas, mesas de trabalho, vagas de estacionamento e ativos, com telas ePaper próprias para as portas das salas de reunião. As páginas dele descrevem reservas e telas, não uma câmera nem um jeito de entrar em uma videochamada. O Croom é um software gratuito e de código aberto que conduz a reunião na TV da sala e também serve uma placa de porta. Por isso, esta página compara uma parte do Croom, a placa da porta e as reservas, com aquilo para que o Joan foi feito.",
    verdict:
      "Só para reservas, o Joan faz muito mais do que o Croom. Ele sincroniza com o Google Workspace, o Microsoft 365 e o Exchange, libera as salas em que ninguém fez check-in, mostra análises de uso, e as telas ePaper dele funcionam a bateria, sem cabo. A placa da porta do Croom é uma única página servida pelo computador da sala. Ela reserva em uma agenda do Google, ou em uma caixa de correio de sala do Microsoft 365 que ainda não foi experimentada com um locatário (tenant) real, em uma tela que você fornece e alimenta, e fica aberta na rede local sem login. O Croom faz sentido quando você quer o sistema de vídeo da sala e a placa da porta dela em um único projeto gratuito, hospedado por você mesmo, e aceita um projeto jovem, sem suporte de fornecedor.",
    table: [
      {
        criterion: "O que é",
        croom: "Software de código aberto (Apache License 2.0) para o computador da sala atrás da TV. Ele entra na reunião e serve uma tela de mesa e uma placa de porta.",
        other: "Uma plataforma em nuvem para reservar salas, mesas de trabalho, vagas de estacionamento e ativos, com gestão de visitantes e sinalização digital, e as telas ePaper para porta do próprio Joan.",
      },
      {
        criterion: "Licença e taxa",
        croom: C.fee,
        other: "Uma assinatura. Um único plano cobre os usuários e as licenças de dispositivo, e toda tela conectada ao Joan precisa de uma licença de dispositivo. O hardware é comprado à parte. O Joan oferece um período de teste gratuito de 30 dias.",
        edge: "croom",
      },
      {
        criterion: "Hardware da tela da porta",
        croom: "Qualquer tela pequena com navegador, com energia e rede. Em um painel de parede SMT1019, um app também acende a borda do painel na cor do status.",
        other: "As telas ePaper do Joan. O Joan 6 Pro é sem fio, com uma bateria que, segundo o Joan, dura até 6 meses por carga, e tem um suporte PoE opcional. O Joan também roda em tablets e em telas LCD.",
        edge: "other",
      },
      {
        criterion: "Reuniões por vídeo",
        croom: "A sala entra no Zoom e no Google Meet pela TV dela, com os controles na tela da mesa. Ela também entra no Jitsi Meet em um servidor que você indica (essa entrada é testada com um simulador e com um servidor auto-hospedado em contêineres, ainda não em uma sala de verdade).",
        other: "Não é para isso que o Joan serve. As páginas que lemos não descrevem câmera, microfone nem um jeito de entrar em uma chamada por um dispositivo Joan.",
        edge: "croom",
      },
      {
        criterion: "Agenda",
        croom: C.calendar,
        other: "Google Workspace, Microsoft 365, Exchange e iCal.",
        edge: "other",
      },
      {
        criterion: "Reserva na porta",
        croom: "Use now e Book na placa da porta, de 15 minutos a 4 horas, hoje ou em um dos próximos seis dias. Exige uma agenda em que a sala possa escrever: o Google Agenda, ou uma caixa de correio de sala do Microsoft 365 (testada só com um simulador).",
        other: "Reserva na hora, na própria tela, por 15, 30, 45 ou 60 minutos, sem app e sem login.",
      },
      {
        criterion: "Check-in e liberação de salas não usadas",
        croom: "A liberação de uma reserva a que ninguém compareceu existe, com uma câmera que conta as pessoas na sala. Ela vem desativada por padrão e foi testada só com simuladores.",
        other: "Check-in na porta, e salas liberadas automaticamente quando ninguém faz check-in dentro do prazo que você define.",
        edge: "other",
      },
      {
        criterion: "Outras formas de reservar",
        croom: "O próprio Google Agenda e a tela da mesa da sala.",
        other: "Um app para celular, o portal web MyJoan, o Outlook ou o Google Agenda, e um bot para o Microsoft Teams e o Slack.",
        edge: "other",
      },
      {
        criterion: "Análises de uso",
        croom: "Sem análises de reservas. O painel de controle que você hospeda mostra o status e as reuniões de cada sala, e quantas pessoas a câmera contou, onde isso está ativado.",
        other: "Taxas de utilização, picos de demanda e tendências de não comparecimento por sala, andar ou edifício.",
        edge: "other",
      },
      {
        criterion: "Gerenciamento e acesso",
        croom: C.management,
        other: "O portal web MyJoan, com login único (SSO) pelo Google ou pelo Microsoft 365 e acesso baseado em funções. Os dispositivos e os servidores se comunicam por TLS 1.3.",
        edge: "other",
      },
      {
        criterion: "Onde ficam os dados",
        croom: `No computador da sala. ${C.servers}`,
        other: "Na nuvem do Joan, hospedada em data centers da UE, no Google Cloud. O Joan armazena os eventos das agendas das salas dos próximos três meses, com os nomes e os endereços de e-mail dos organizadores e dos participantes.",
      },
      {
        criterion: "Certificação e suporte",
        croom: C.none,
        other: "Um produto comercial da Visionect, que tem a certificação ISO/IEC 27001:2022. A página do Joan 6 Pro lista uma garantia limitada de um ano.",
        edge: "other",
      },
    ],
    chooseOther: [
      "Você só precisa de reserva de salas e de telas na porta. As salas já têm um sistema de vídeo, ou não precisam de um.",
      "As agendas das suas salas estão no Microsoft 365 ou no Exchange. O Croom lê uma caixa de correio de sala do Microsoft 365 e reserva nela, mas ainda não foi experimentado com uma real.",
      "Você quer telas que funcionam por meses a bateria, sem cabo até a porta.",
      "Você quer check-in, liberação automática das salas não usadas e análises de uso em muitas salas.",
      "Você também quer reserva de mesas de trabalho, gestão de visitantes ou sinalização digital no mesmo produto.",
      "A sua política de segurança não permite páginas servidas sem login, ou exige certificados de uma autoridade gerenciada pela sua organização.",
    ],
    chooseCroom: [
      "Você quer o sistema de vídeo da sala e a placa da porta dela em um único projeto, sem assinatura para nenhum dos dois.",
      "As suas salas são reservadas no Google Agenda, e reservar na porta e na mesa é tudo de que você precisa.",
      "Você quer que as reservas fiquem entre o computador da sala e o Google, sem nenhum outro serviço em nuvem no meio.",
      "Você tem um tablet ou um painel de parede para colocar ao lado da porta, com energia e rede.",
      "As suas salas estão em uma rede em que você confia, e você aceita um projeto jovem, sem suporte de fornecedor.",
    ],
    faq: [
      {
        q: "O Joan entra em reuniões por vídeo?",
        a: "As páginas do Joan descrevem uma plataforma para reservar salas, mesas de trabalho, vagas de estacionamento e ativos, com gestão de visitantes e sinalização digital. As páginas que lemos não descrevem câmera, microfone nem um jeito de entrar em uma chamada por um dispositivo Joan. A integração dele com o Zoom é descrita como a exibição, nos dispositivos Joan, dos eventos da agenda de uma Zoom Room.",
      },
      {
        q: "Uma tela Joan precisa de assinatura?",
        a: "Sim, segundo as páginas do Joan. A página do Joan 6 Pro diz que o dispositivo precisa de uma assinatura, com uma licença de dispositivo Joan para cada tela ou painel. A página de preços diz que a tela em si é comprada à parte, e que as pessoas que reservam salas pelo Outlook ou pelo Google Agenda não são cobradas como usuários.",
      },
      {
        q: "A placa da porta do Croom pode ser usada sem o resto do Croom?",
        a: "Não. A placa da porta é uma página servida pelo computador da sala, no endereço dele terminado em /sign, e mostra só aquela sala. Não existe versão hospedada nem serviço central de reservas: cada sala serve a sua própria placa.",
      },
      {
        q: "O Croom consegue reservar uma sala em uma agenda do Microsoft 365?",
        a: "Sim, quando a sala tem permissão para escrever na caixa de correio de sala; só com o acesso de leitura, a placa da porta diz Book this room in Outlook (reserve esta sala no Outlook) onde ficariam os botões. A leitura de uma agenda do Microsoft 365 e a reserva nela foram testadas só com um simulador, ainda não com um locatário (tenant) real.",
      },
    ],
    sources: [
      { label: "Joan: home page", url: "https://getjoan.com/" },
      { label: "Joan: room booking solution", url: "https://getjoan.com/room-booking-solution/" },
      { label: "Joan pricing", url: "https://getjoan.com/pricing/" },
      { label: "Joan 6 Pro product page", url: "https://getjoan.com/shop/joan-6-pro/" },
      { label: "Joan on any device brand", url: "https://getjoan.com/any-display-brand/" },
      { label: "Joan security center", url: "https://getjoan.com/security/" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-30",
  },
];
