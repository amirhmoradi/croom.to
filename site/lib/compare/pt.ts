import type { Comparison } from "./types";

// Comparativos em português do Brasil, tratamento por "você".
// Só texto simples: sem links, sem HTML, sem markdown.
// Cada afirmação sobre outro produto vem das páginas públicas do próprio fabricante,
// listadas em `sources` e lidas na data `checked`. Os preços mudam e variam por
// região, por isso nenhum é citado: só o tipo de custo que a página do fabricante informa.
// Cada afirmação sobre o Croom vem da documentação do próprio produto.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-29";

// O que o Croom é e faz, dito do mesmo jeito em todos os comparativos.
const C = {
  what: "Software de código aberto (Apache License 2.0) que você instala em um Raspberry Pi ou em um PC atrás da TV.",
  fee: "Sem licença, sem conta do Croom, sem taxa.",
  hardware: "Um Raspberry Pi 4 (4 GB) ou Pi 5, ou um PC, cuja instalação é verificada só em contêineres. Qualquer câmera e viva-voz USB, qualquer tela HDMI.",
  zoom: "Entrada pelo Meeting SDK do Zoom. As reuniões da sua própria conta Zoom funcionam. As reuniões organizadas por outra conta exigem o seu próprio app do Meeting SDK aprovado na revisão do Zoom.",
  meet: "A sala entra logada como o seu próprio usuário do Google Workspace, com microfone, câmera, legendas, layout, chat e ações do anfitrião pela mesa.",
  laptop: "Sem suporte. Em vez disso, o Laptop mode empresta a câmera, o viva-voz e a TV da sala a um notebook na mesa.",
  calendar: "Google Agenda, com reserva pelas telas da sala. Uma caixa de correio de sala do Microsoft 365 é apenas lida, e isso foi testado só com um simulador.",
  management:
    "Um painel de controle que você mesmo hospeda. As páginas da sala ficam abertas a qualquer pessoa na rede local, em HTTP simples; só Settings fica protegido por um PIN.",
  none: "Não há. Um projeto comunitário jovem, sem suporte de fornecedor, sem certificação e sem garantia. O projeto ainda não verificou o Croom por conta própria em hardware real.",
  servers: "Sem servidores, conta ou telemetria do Croom. A sala fala com o Zoom, o Google, o seu próprio painel de controle e o GitHub.",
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
        croom: C.laptop,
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
        croom: C.servers,
        other: "As salas são adicionadas e administradas no portal web do Zoom, na sua conta Zoom.",
      },
    ],
    chooseOther: [
      "As suas reuniões costumam ser organizadas por outras organizações no Zoom, no Teams ou no Webex, e a sala precisa entrar nelas a partir do convite da agenda.",
      "As agendas das suas salas estão no Microsoft 365 ou no Exchange. O Croom só lê uma caixa de correio de sala do Microsoft 365, e ainda não foi experimentado com uma real.",
      "Você quer hardware certificado, um fornecedor por trás do produto e gerenciamento central para muitas salas.",
      "A sua política de segurança não permite controles de sala servidos em HTTP simples, sem login.",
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
        croom: C.laptop,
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
      "A sua política de segurança não permite controles de sala servidos em HTTP simples, sem login.",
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
        a: "Em parte. Uma sala entra no Zoom com as chaves de um app do Meeting SDK do Zoom, e consegue ler uma agenda de sala do Microsoft 365. Entrar no Google Meet e reservar pelas telas da sala exigem o Google: um usuário do Google Workspace e uma agenda de recurso para cada sala.",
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
      "O Teams Rooms roda em dispositivos certificados com licença Basic ou Pro e entra no Teams, Zoom, Webex e Meet. O Croom é gratuito, mas não entra no Teams.",
    intro:
      "O Microsoft Teams Rooms é o sistema de sala da Microsoft para reuniões do Teams, executado em dispositivos Windows ou Android certificados, com uma licença do Teams Rooms. O Croom é um software gratuito e de código aberto para um Raspberry Pi que entra em reuniões do Zoom e do Google Meet. A resposta curta: se as suas reuniões são no Teams, o Croom não consegue substituir uma Teams Room hoje.",
    verdict:
      "Para uma organização que usa o Microsoft 365, o Teams Rooms é a ferramenta certa. Ele entra em reuniões do Teams de forma nativa, lê as agendas de sala do Exchange e pode entrar como convidado em reuniões do Zoom, do Webex e do Google Meet. O Croom não entra em reuniões do Teams e só lê uma agenda de sala do Microsoft 365: ele não consegue reservar nela. O Croom só faz sentido onde a organização usa o Google Workspace, se reúne no Zoom ou no Meet e está disposta a manter ela mesma um projeto jovem de código aberto.",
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
        croom: C.laptop,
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
        croom: C.servers,
        other: "O dispositivo faz login no Microsoft 365 com a conta de recurso dele e precisa de acesso de rede aos serviços da Microsoft.",
      },
    ],
    chooseOther: [
      "A sua organização se reúne no Microsoft Teams. O Croom não entra em reuniões do Teams.",
      "As agendas das suas salas estão no Exchange ou no Microsoft 365. O Croom só lê uma caixa de correio de sala do Microsoft 365, e ainda não foi experimentado com uma real.",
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
        a: "Não. O Teams não tem suporte. Para uma chamada do Teams, o Laptop mode empresta a câmera, o viva-voz e a TV da sala a um notebook na mesa e bloqueia a agenda da sala durante esse tempo.",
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
        a: "Em parte. Uma sala consegue ler uma caixa de correio de sala do Microsoft 365: ela mostra as reservas e entra nas que têm um link do Zoom ou do Google Meet. Ela não reserva nessa agenda, e uma reserva só com um link do Teams aparece, mas a sala não entra nela. Isso foi testado só com um simulador, ainda não com um locatário (tenant) real.",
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
      "Os dispositivos da Cisco são a escolha para salas maiores, plataformas mistas e equipes de TI que precisam de gerenciamento central, administração criptografada e garantia. O Croom atende uma sala pequena no Google Workspace que se reúne no Zoom ou no Google Meet, pelo custo das peças e do seu próprio tempo. O Croom não entra no Webex nem no Teams, não tem suporte de fornecedor e é um projeto jovem.",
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
        croom: "Sem suporte.",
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
        croom: "Em lugar nenhum. Sem servidores, conta ou telemetria do Croom. A sala fala com o Zoom, o Google, o seu próprio painel de controle e o GitHub.",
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
      "Você se reúne no Webex ou no Microsoft Teams. O Croom não entra em nenhum dos dois.",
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
        a: "Não. As fichas técnicas da Cisco listam administração por HTTPS e SSH e mídia criptografada. As páginas da sala do Croom ficam abertas na rede local em HTTP simples, com apenas Settings protegido por um PIN, então qualquer pessoa que consiga acessar o aparelho pode controlar uma reunião. Coloque as salas Croom em uma rede em que você confia.",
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
      "Um dispositivo Neat é o caminho mais simples se você quer um produto pronto, com garantia, que rode o software de sala da sua própria plataforma, inclusive o Microsoft Teams. O Croom não tem taxa de licença e deixa você escolher cada peça, mas é você quem monta e mantém, e ele só entra em reuniões do Zoom e do Google Meet. O Croom é um projeto jovem, sem suporte de fornecedor, por isso combina com equipes que querem mexer no sistema, não com equipes que querem esquecer que a sala existe.",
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
        croom: "Zoom e Google Meet.",
        other: "Certificados para Google Meet, Microsoft Teams e Zoom, além do Neat Open, para uso sem uma plataforma de vídeo única.",
        edge: "other",
      },
      {
        criterion: "Reuniões do Microsoft Teams",
        croom: C.laptop,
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
        a: "Não. O Croom não oferece suporte ao Teams. O Laptop mode empresta a câmera, o viva-voz e a TV da sala a um notebook na mesa para essas chamadas.",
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
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom vs Logitech Rally Bar: should you buy a video bar or build the room on a Raspberry Pi?",
    metaTitle: "Croom vs Logitech Rally Bar: Video Bar or Raspberry Pi?",
    description:
      "Logitech Rally Bar video bars are certified for Microsoft Teams, Zoom and Google Meet. Croom is free software for a Raspberry Pi that joins Zoom and Meet.",
    intro:
      "Logitech's Rally Bar family is a range of all-in-one video bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms. Logitech calls CollabOS the unifying operating system for its devices. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Rally Bar is the simpler route if you want one finished device, with the camera, microphones and speakers built in, that is certified for Microsoft Teams, Zoom and Google Meet and comes with a two-year warranty and cloud management. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, so it fits teams that want to tinker, not teams that want to forget the room exists.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars with a camera, microphones and speakers. Logitech calls CollabOS the unifying operating system for its devices.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Logitech says a platform license is required when Rally Bar Huddle is set up with Microsoft Teams Rooms, Zoom Rooms or Google Meet, and none in BYOD mode.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone. Built on the Logitech MeetUp.",
        other: "Logitech's own bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "The Rally Bar 2 page says it is certified for use with Microsoft Teams, Zoom and Google Meet.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The Rally Bar 2 page lists Microsoft Teams Rooms among its platforms. The bar is set up as a PC-based or an Android-based room system.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "A BYOD mode on Rally Bar 2. Rally Bar Huddle connects to a room PC or a laptop as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "Tap IP, a touch controller, and Tap Scheduler, a scheduling panel with colored LED lights that show availability at a distance.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Logitech Sync, a cloud platform. Monitoring, settings and updates are in the plan included with the purchase; remote access to the device's screen and email alerts need a paid service plan.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A standard two-year warranty and help desk support in business hours. The Select service plan, paid per room and per year, adds 24/7 support and next-business-day replacement where possible.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Devices are managed from Logitech Sync, a cloud platform. Logitech says a Rally Bar Huddle set up with Teams Rooms, Zoom Rooms or Google Meet also needs that platform's license.",
      },
    ],
    chooseOther: [
      "You want one finished device with the camera, microphones and speakers built in, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams and wants a Teams Rooms device.",
      "You want your platform's own certified room software, on hardware with a two-year warranty.",
      "You want cloud management, and a paid service plan with support around the clock.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "You already own a USB camera and speakerphone, such as a Logitech MeetUp, and want to put a Raspberry Pi behind it.",
      "You want no room license from any platform and no vendor account for the room system.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want open-source software you can read and change.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does a Logitech Rally Bar need a license?",
        a: "Logitech's Rally Bar Huddle page says a platform license is required when the bar is configured with a third-party video conferencing service, such as Microsoft Teams Rooms, Zoom Rooms or Google Meet, and that no additional license is required in BYOD mode. The basic plan of Logitech Sync is included in the purchase.",
      },
      {
        q: "Can Croom use a Logitech camera?",
        a: "Yes, over USB. Croom is built on the Logitech MeetUp, and any USB camera and speakerphone joins meetings. Croom does not run on a Rally Bar: it runs on a Raspberry Pi or a PC beside the camera. A Rally Bar used as a USB camera has not been tried with Croom.",
      },
      {
        q: "What is CollabOS?",
        a: "Logitech calls CollabOS the unifying operating system for its devices. Its page says CollabOS unifies video, audio, touch panels and sensors, and names its framing and noise suppression RightSight 2 and RightSound 2. Croom has no equal to that: the camera is framed with presets from the table screen, and its auto framing is tested against stand-ins only.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a Rally Bar running Teams Rooms?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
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
    updated: "2026-11-29",
  },

  // ─────────────────────────── Poly Studio X (HP) ───────────────────────────
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-poly-studio-x",
    competitor: "poly-studio-x",
    competitorName: "Poly Studio X",
    competitorUrl: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html",
    title: "Croom vs Poly Studio X: is a Raspberry Pi room a fair alternative to HP's video bars?",
    metaTitle: "Croom vs Poly Studio X: Open-Source Room Compared",
    description:
      "HP Poly Studio X video bars have Teams, Zoom and Google Meet apps built in, with that provider's license. Croom is free and joins Zoom and Meet.",
    intro:
      "Poly Studio X is HP's family of all-in-one video bars: the Studio X32 for small rooms, the X52 for medium rooms and the X72 for large rooms, each with a camera, microphones, speakers and video apps built in. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Poly Studio X bar is the better choice if you want a finished device certified for Microsoft Teams, Zoom and Google Meet, with cloud management and a vendor's support plans behind it. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, and Zoom meetings hosted by other accounts need your own Meeting SDK app approved by Zoom first.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars from HP, under the Poly name, with a camera, microphones, speakers and video apps built in.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. HP's guide says a provider mode such as Teams Rooms, Zoom Rooms or Google Meet needs an account and a license per the provider's requirements.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "HP's own bars: Studio X32 for huddle or small rooms, X52 for mid-sized rooms and X72 for large rooms, with a TC8 or TC10 touch controller.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "Each bar's page lists it as certified for Microsoft Teams, Zoom and Google Meet. HP's guide also names Dialpad, GoToRoom, RingCentral Rooms and Tencent, not all on every system.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "Microsoft Teams Rooms is one of the provider modes in HP's guide.",
        edge: "other",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "Poly Video Mode, the default, offers standards-based video conferencing over SIP and H.323.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Poly Device Mode: a laptop connected over USB uses the bar as its external camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The TC10 touch controller. Paired with a video system it controls the room; on its own outside a room it runs Zoom Rooms Scheduler or a Microsoft Teams panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "HP Poly Lens, a cloud service: inventory, monitoring, troubleshooting and software updates for HP Poly devices from one place, with single sign-on.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "HP sells HP Poly+ support, with 24x7 technical support and advance hardware replacement. The pages we read state no warranty length.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Systems register with HP Poly Lens in the cloud. For Google Meet, HP's guide has the system registered in the Google Workspace admin portal.",
      },
    ],
    chooseOther: [
      "You want a finished video bar sized for the room, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams, or the room must place SIP or H.323 calls.",
      "You want your platform's own certified room software, with its admin tools.",
      "You want cloud management of every device, and a vendor's support plan with hardware replacement.",
      "Nobody on the team has time to assemble, install and maintain a room system.",
    ],
    chooseCroom: [
      "You have a small room, and a Raspberry Pi with a USB camera and speakerphone is enough.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Poly Studio X need a license?",
        a: "HP's Poly Partner Mode guide says that to use the system in a third-party provider mode, such as Teams Rooms, Zoom Rooms or Google Meet, you must have an account and license per the provider's requirements. For Google Meet it says you need a Google Workspace account with Google Meet licenses. By default the system is set to Poly Video Mode.",
      },
      {
        q: "Can a Poly Studio X join Zoom, Teams and Google Meet?",
        a: "Each Studio X page lists the bar as certified for Microsoft Teams, Zoom and Google Meet, and the Studio X32 page says the cloud video apps are built in, with no PC or separate gateway required. HP's guide describes choosing one provider at setup and changing it later in the system's web interface, after which the system restarts.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom place SIP or H.323 calls?",
        a: "No. Croom joins Zoom and Google Meet meetings only. For any other call, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table, in rooms fitted with its USB switch.",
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
    updated: "2026-11-29",
  },

  // ─────────────────────────── Yealink MeetingBar ───────────────────────────
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-yealink-meetingbar",
    competitor: "yealink-meetingbar",
    competitorName: "Yealink MeetingBar",
    competitorUrl: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
    title: "Croom vs Yealink MeetingBar: a certified Teams or Zoom bar, or an open-source room you build?",
    metaTitle: "Croom vs Yealink MeetingBar: A Fair Comparison",
    description:
      "Yealink MeetingBar video bars are certified for Microsoft Teams and Zoom and run on Android. Croom is free software for a Raspberry Pi: Zoom and Google Meet.",
    intro:
      "Yealink's MeetingBar is a family of all-in-one video bars based on Android: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, sold as Microsoft Teams Rooms on Android devices, and the A40 also as a Zoom Rooms appliance. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A MeetingBar is the better choice if your organization meets on Microsoft Teams, or wants a finished, certified Zoom Rooms device with a two-year hardware warranty. Croom fits a small team on Google Workspace that meets on Google Meet or on its own Zoom account: the MeetingBar pages we read name Microsoft Teams and Zoom as platforms, and do not mention Google Meet. Croom is a young project with no vendor support, and you install and maintain it yourself.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars based on Android 13, sold as Microsoft Teams Rooms on Android devices or as Zoom Rooms appliances.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Yealink's how-to page says both Zoom Rooms and Microsoft Teams Rooms require licenses for the respective platforms.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "Yealink's own bars: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, with the CTP25 touch console.",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The A40 and A50 are sold as Microsoft Teams Rooms on Android devices. Yealink says the A40 and its CTP25 console are certified for Microsoft Teams.",
        edge: "other",
      },
      {
        criterion: "Zoom meetings",
        croom: "Joined through Zoom's Meeting SDK. Meetings on your own Zoom account work. Meetings hosted by another account need your own Meeting SDK app approved by Zoom's review.",
        other: "The MeetingBar A40 is also sold as a Zoom Rooms appliance, and Yealink says it is certified for Zoom.",
        edge: "other",
      },
      {
        criterion: "Google Meet meetings",
        croom: "The room joins signed in as its own Google Workspace user, with mute, camera, captions, layout, chat and host actions from the table.",
        other: "The MeetingBar pages we read do not mention Google Meet. For another conferencing app, Yealink's answer is BYOD mode: a laptop runs the call with the bar as its camera and audio.",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "General Mode makes and receives SIP and H.323 calls. Yealink lists it for the MeetingBar A10, A30 and A40 and the MeetingBoard series.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Wired BYOD mode: a laptop on a USB-C cable uses the bar as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The CTP25 touch console, on the desk or the wall. Yealink's product list also has the RoomPanel E2, a meeting room scheduling panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Yealink Management Cloud Service, or the platform's own console, such as the Teams admin center: firmware updates in bulk, alarms by email and scheduled tasks.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A two-year hardware warranty by default, per Yealink's PrimeCare page for its Teams and Zoom room systems. PrimeCare, resold by certified partners in some regions, adds priority support and next-business-day replacement.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Yealink Management Cloud Service runs on Microsoft Azure. A bar set up for Teams Rooms or Zoom Rooms is signed in or activated with that platform.",
      },
    ],
    chooseOther: [
      "Your organization meets on Microsoft Teams. Croom does not join Teams meetings.",
      "You want a certified Zoom Rooms appliance, not a room that joins Zoom through an SDK app you file yourself.",
      "You want a finished device with a two-year hardware warranty rather than a kit of parts.",
      "The room must place SIP or H.323 calls.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "Your organization runs on Google Workspace and meets on Google Meet, which the MeetingBar pages we read do not mention.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want to use a Raspberry Pi and a USB camera and speakerphone you already own or can choose freely.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Yealink MeetingBar need a license?",
        a: "Yealink's how-to page for connecting its devices says both Zoom Rooms and Microsoft Teams Rooms require specific licenses for the respective platforms: a Zoom Rooms license, or a Microsoft Teams Rooms license from the Microsoft 365 admin center.",
      },
      {
        q: "Can a MeetingBar join Google Meet?",
        a: "The MeetingBar A40 and A50 pages we read name Microsoft Teams and Zoom, and do not mention Google Meet. For a third-party conferencing app, Yealink's A50 page answers with BYOD mode: connect a laptop to the bar, open the app, and select the bar as the audio and video device.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a MeetingBar?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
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
    updated: "2026-11-29",
  },

  // ───────────────────────────── Joan ─────────────────────────────
  // Joan books rooms and shows them at the door; it does not run the meeting. The page compares it with Croom's door sign and booking.
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-joan",
    competitor: "joan",
    competitorName: "Joan",
    competitorUrl: "https://getjoan.com/",
    title: "Croom vs Joan: a room booking display, or a room system with a door sign?",
    metaTitle: "Croom vs Joan: Room Booking Display or Room System?",
    description:
      "Joan is a room booking platform with ePaper door displays and a subscription per device. Croom is a free room system whose door sign books Google Calendar.",
    intro:
      "Joan is a workplace platform for booking rooms, desks, parking and assets, with its own ePaper displays for meeting room doors. Its pages describe booking and displays, not a camera or a way to join a video call. Croom is free open-source software that runs the meeting on the room's TV and also serves a door sign. So this page compares one part of Croom, its door sign and booking, with what Joan is made for.",
    verdict:
      "For booking alone, Joan does much more than Croom. It syncs with Google Workspace, Microsoft 365 and Exchange, releases rooms nobody checked in to, shows usage analytics, and its ePaper displays run on a battery with no cable. Croom's door sign is one page served by the room computer. It books a Google calendar only, on a screen you supply and power, and it is open on the local network over plain HTTP. Croom makes sense when you want the room's video system and its door sign from one free project you host yourself, and you accept a young project with no vendor support.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) for the room computer behind the TV. It joins the meeting and serves a table screen and a door sign.",
        other: "A cloud platform for booking rooms, desks, parking and assets, with visitor management and digital signage, and Joan's own ePaper door displays.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A subscription. One plan covers users and device licenses, and every screen connected to Joan needs a device license. The hardware is bought separately. Joan offers a 30-day free trial.",
        edge: "croom",
      },
      {
        criterion: "Door display hardware",
        croom: "Any small screen with a browser, on power and the network. On an SMT1019 wall panel, an app also lights the panel's edge in the status color.",
        other: "Joan's ePaper displays. The Joan 6 Pro is wireless, with a battery Joan says lasts up to 6 months on a charge, and has an optional PoE mount. Joan also runs on tablets and LCD displays.",
        edge: "other",
      },
      {
        criterion: "Video meetings",
        croom: "The room joins Zoom and Google Meet on its TV, with the controls on the table screen.",
        other: "Not what Joan is for. The pages we read describe no camera, no microphone and no way to join a call from a Joan device.",
        edge: "croom",
      },
      {
        criterion: "Calendar",
        croom: "Google Calendar, with booking from the room's screens. A Microsoft 365 room mailbox is read only, and that is tested against a stand-in only.",
        other: "Google Workspace, Microsoft 365, Exchange and iCal.",
        edge: "other",
      },
      {
        criterion: "Booking at the door",
        croom: "Use now and Book on the door sign, for 15 minutes to 4 hours, today or on one of the next six days. It needs Google Calendar.",
        other: "Walk-up booking on the display for 15, 30, 45 or 60 minutes, with no app and no login.",
      },
      {
        criterion: "Check-in and release of unused rooms",
        croom: "Releasing a booking nobody came to exists, with a camera that counts the people in the room. It is off by default and tested against stand-ins only.",
        other: "Check-in at the door, and rooms released automatically when nobody checks in within the window you set.",
        edge: "other",
      },
      {
        criterion: "Other ways to book",
        croom: "Google Calendar itself, and the room's table screen.",
        other: "A mobile app, the MyJoan web portal, Outlook or Google Calendar, and a bot for Microsoft Teams and Slack.",
        edge: "other",
      },
      {
        criterion: "Usage analytics",
        croom: "No booking analytics. The dashboard you host shows each room's status and its meetings, and how many people the camera counted where that is switched on.",
        other: "Utilization rates, peak demand and no-show trends by room, floor or building.",
        edge: "other",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "The MyJoan web portal, with single sign-on through Google or Microsoft 365 and role-based access. Devices and servers talk over TLS 1.3.",
        edge: "other",
      },
      {
        criterion: "Where the data is",
        croom: "On the room computer. No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "In Joan's cloud, hosted in EU data centers on Google Cloud. Joan stores room calendar events for the next three months, with organizers' and attendees' names and email addresses.",
      },
      {
        criterion: "Certification and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A commercial product from Visionect, which holds ISO/IEC 27001:2022 certification. The Joan 6 Pro page lists a one-year limited warranty.",
        edge: "other",
      },
    ],
    chooseOther: [
      "You only need room booking and door displays. The rooms already have a video system, or need none.",
      "Your room calendars are in Microsoft 365 or Exchange. Croom only reads a Microsoft 365 room mailbox, and has not yet been tried against a real one.",
      "You want displays that run for months on a battery, with no cable to the door.",
      "You want check-in, automatic release of unused rooms and usage analytics across many rooms.",
      "You also want desk booking, visitor management or digital signage from the same product.",
      "Your security policy does not allow pages served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "You want the room's video system and its door sign from one project, with no subscription for either.",
      "Your rooms are booked in Google Calendar, and booking at the door and on the table is all you need.",
      "You want bookings to stay between the room computer and Google, with no other cloud service in between.",
      "You have a tablet or a wall panel to put by the door, with power and the network.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does Joan join video meetings?",
        a: "Joan's pages describe a platform for booking rooms, desks, parking and assets, with visitor management and digital signage. The pages we read describe no camera, microphone or way to join a call from a Joan device. Its Zoom integration is described as showing a Zoom Room's calendar events on Joan devices.",
      },
      {
        q: "Does a Joan display need a subscription?",
        a: "Yes, according to Joan's pages. The Joan 6 Pro page says the device needs a subscription, with one Joan device license for each screen or panel. The pricing page says the display itself is bought separately, and that people who book rooms through Outlook or Google Calendar are not billed as users.",
      },
      {
        q: "Can Croom's door sign be used without the rest of Croom?",
        a: "No. The door sign is a page served by the room computer, at its address ending in /sign, and it shows that one room. There is no hosted version and no central booking service: each room serves its own sign.",
      },
      {
        q: "Can Croom book a room in a Microsoft 365 calendar?",
        a: "No. A room can read a Microsoft 365 room mailbox and show its bookings, and the door sign then says Book this room in Outlook where the buttons would be. Reading a Microsoft 365 calendar is tested against a stand-in only, not yet against a real tenant.",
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
    updated: "2026-11-29",
  },
];
