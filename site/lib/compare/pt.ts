import type { Comparison } from "./types";

// Comparativos em português do Brasil, tratamento por "você".
// Só texto simples: sem links, sem HTML, sem markdown.
// Cada afirmação sobre outro produto vem das páginas públicas do próprio fabricante,
// listadas em `sources` e lidas na data `checked`. Os preços mudam e variam por
// região, por isso nenhum é citado: só o tipo de custo que a página do fabricante informa.
// Cada afirmação sobre o Croom vem da documentação do próprio produto.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-28";

// O que o Croom é e faz, dito do mesmo jeito em todos os comparativos.
const C = {
  what: "Software de código aberto (Apache License 2.0) que você instala em um Raspberry Pi atrás da TV.",
  fee: "Sem licença, sem conta, sem taxa.",
  hardware: "Raspberry Pi 4 (4 GB) ou Pi 5, qualquer câmera e viva-voz USB, qualquer tela HDMI.",
  zoom: "Entrada pelo Meeting SDK do Zoom. As reuniões da sua própria conta Zoom funcionam. As reuniões organizadas por outra conta exigem o seu próprio app do Meeting SDK aprovado na revisão do Zoom.",
  meet: "A sala entra logada como o seu próprio usuário do Google Workspace, com microfone, câmera, legendas, layout, chat e ações do anfitrião pela mesa.",
  laptop: "Sem suporte. Em vez disso, o Laptop mode empresta a câmera, o viva-voz e a TV da sala a um notebook na mesa.",
  calendar: "Só o Google Agenda, por meio de uma agenda de recurso do Google Workspace.",
  management:
    "Um painel de controle que você mesmo hospeda. As páginas da sala ficam abertas a qualquer pessoa na rede local, em HTTP simples; só Settings fica protegido por um PIN.",
  none: "Não há. Um projeto comunitário jovem, sem suporte de fornecedor, sem certificação e sem garantia.",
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
    body: [
      { type: "h2", text: "O que é cada um" },
      {
        type: "p",
        text: "O Zoom Rooms é um software do Zoom que controla a tela, a câmera e o controlador de uma sala de reunião. O guia de configuração do Zoom diz que cada sala precisa de um appliance do Zoom Rooms, de um iPad ou de um computador macOS ou Windows, além de um controlador, a menos que a tela seja um dispositivo sensível ao toque. As salas são adicionadas e gerenciadas no portal web do Zoom. O Croom é um agente de código aberto para um Raspberry Pi atrás da TV. Ele mostra um protetor de tela entre as reuniões, lê a agenda Google da sala e entra quando alguém toca em Join now na tela da mesa. Não existe nuvem do Croom nem conta.",
      },
      { type: "h2", text: "As diferenças de verdade" },
      {
        type: "p",
        text: "A primeira é o alcance. O plano Zoom Rooms lista a entrada em reuniões do Microsoft Teams, do Google Meet e do Webex, além das do próprio Zoom, e a integração de agenda com Microsoft 365, Exchange e Google. O Croom só entra em reuniões do Zoom e do Google Meet e só lê o Google Agenda, por isso precisa do Google Workspace. Para uma chamada do Teams ou do Webex, o Laptop mode passa a câmera, o viva-voz e a TV da sala para um notebook na mesa.",
      },
      {
        type: "p",
        text: "A segunda é a forma de entrar no próprio Zoom. O Croom usa o Meeting SDK do Zoom. As reuniões da sua própria conta Zoom funcionam. As reuniões organizadas por outra conta exigem o seu próprio app do Meeting SDK aprovado na revisão do Zoom, um usuário gratuito do Zoom por sala e um app Server-to-Server, e esse caminho ainda não foi verificado em uma reunião real organizada por uma conta externa. Sendo honestos, se a maioria das suas chamadas do Zoom é organizada por clientes ou parceiros, esse é um obstáculo real hoje.",
      },
      {
        type: "p",
        text: "A terceira é a maturidade. O Zoom Rooms é um produto comercial com hardware certificado e gerenciamento central. O Croom é um projeto jovem. As páginas da sala ficam abertas na rede local em HTTP simples, com apenas Settings protegido por um PIN, e o controle da TV foi testado até agora com TVs simuladas.",
      },
      { type: "h2", text: "Que tipo de custo cada um tem" },
      {
        type: "p",
        text: "O Zoom Rooms exige uma licença para cada sala, cobrada por mês ou por ano, além do hardware da sala. O Croom não tem taxa de licença. Você compra o Raspberry Pi, uma câmera e um viva-voz USB, uma tela e, se quiser, uma tela sensível ao toque para a mesa e um painel para a porta. Você também paga em tempo: é você quem instala, quem atualiza e quem conserta quando algo quebra.",
      },
      { type: "h2", text: "Quem deve escolher qual" },
      {
        type: "p",
        text: "Escolha o Zoom Rooms se a sala precisa funcionar para qualquer pessoa que entre nela, em qualquer grande plataforma, com um fornecedor por trás. Escolha o Croom se você tem poucas salas, o Google Workspace, reuniões principalmente na sua própria conta Zoom ou no Meet, e alguém na equipe que se sente à vontade com um Raspberry Pi e uma linha de comando.",
      },
    ],
    chooseOther: [
      "As suas reuniões costumam ser organizadas por outras organizações no Zoom, no Teams ou no Webex, e a sala precisa entrar nelas a partir do convite da agenda.",
      "As agendas das suas salas estão no Microsoft 365 ou no Exchange.",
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
        croom: "Obrigatório: uma agenda de recurso para a sala e um usuário do Google Workspace para cada sala.",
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
    body: [
      { type: "h2", text: "O que é cada um" },
      {
        type: "p",
        text: "O Google descreve o Meet hardware como dispositivos para salas de reunião, dos seus parceiros, que levam o Google Meet a salas de qualquer tamanho. Os dispositivos vêm como kits, barras de vídeo e quadros. Cada um é registrado no seu Google Workspace, recebe uma licença e uma agenda no Admin Console do Google, e então as pessoas entram em reuniões por ele pelo Agenda. O Croom é um agente de código aberto para um Raspberry Pi atrás da TV. Ele lê a agenda Google da sala com uma conta de serviço, mostra um protetor de tela entre as reuniões e entra quando alguém toca em Join now na tela da mesa.",
      },
      { type: "h2", text: "As diferenças de verdade" },
      {
        type: "p",
        text: "Os dois exigem o Google Workspace. A diferença está em como a sala entra em uma reunião. Um dispositivo Meet hardware é um dispositivo licenciado do Google. O Croom não tem esse status: o Meet recusa convidados automatizados, então cada sala Croom entra logada como o seu próprio usuário do Google Workspace, a partir de um perfil de navegador em que o login é feito uma vez, na TV.",
      },
      {
        type: "p",
        text: "O Meet hardware também vai mais longe. As páginas de ajuda do Google dizem que os dispositivos entram em reuniões do Zoom, do Webex e do Microsoft Teams por uma interoperabilidade integrada, ativada por padrão, com alguns recursos ausentes nessas chamadas. O Croom só entra em reuniões do Zoom e do Google Meet. Teams e Webex não têm suporte; em vez disso, o Laptop mode empresta a sala a um notebook. No Zoom, as reuniões da sua própria conta funcionam, mas as reuniões organizadas por outra conta exigem que o seu próprio app do Meeting SDK passe pela revisão do Zoom.",
      },
      {
        type: "p",
        text: "Sendo honestos, o Croom é um projeto jovem. As páginas da sala ficam abertas na rede local em HTTP simples, com apenas Settings protegido por um PIN. Não há suporte de fornecedor, certificação nem garantia, e o controle da TV foi testado até agora com TVs simuladas.",
      },
      { type: "h2", text: "Que tipo de custo cada um tem" },
      {
        type: "p",
        text: "Meet hardware significa comprar um dispositivo de um parceiro e uma licença do Meet hardware para ele. O Google diz que a licença é vendida por um período de um ano, além da sua assinatura do Google Workspace, e que uma pequena quantidade pode ser comprada direto no Admin Console e quantidades maiores por meio de um revendedor. O Croom não tem taxa de licença. Você compra o Raspberry Pi, uma câmera e um viva-voz USB e uma tela, e dá a cada sala um usuário do Google Workspace. Você também paga em tempo: é você mesmo quem instala, atualiza e conserta.",
      },
      { type: "h2", text: "Quem deve escolher qual" },
      {
        type: "p",
        text: "Escolha o Meet hardware se as salas precisam ser gerenciadas de forma central, entrar em qualquer plataforma que o convite indicar e ser trabalho de outra pessoa mantê-las funcionando. Escolha o Croom se você tem poucas salas em uma rede em que confia, se reúne no Google Meet ou na sua própria conta Zoom e tem alguém que se sente à vontade com um Raspberry Pi.",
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
        a: "Não. O Croom lê uma agenda de recurso do Google Workspace para a sala, e cada sala entra no Google Meet como o seu próprio usuário do Google Workspace. As agendas do Microsoft 365 não têm suporte.",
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
      "Para uma organização que usa o Microsoft 365, o Teams Rooms é a ferramenta certa. Ele entra em reuniões do Teams de forma nativa, lê as agendas de sala do Exchange e pode entrar como convidado em reuniões do Zoom, do Webex e do Google Meet. O Croom não oferece suporte ao Teams nem às agendas do Microsoft 365. O Croom só faz sentido onde a organização usa o Google Workspace, se reúne no Zoom ou no Meet e está disposta a manter ela mesma um projeto jovem de código aberto.",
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
        croom: "Só o Google Agenda, por meio de uma agenda de recurso do Google Workspace. As agendas do Microsoft 365 não têm suporte.",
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
    body: [
      { type: "h2", text: "O que é cada um" },
      {
        type: "p",
        text: "O Microsoft Teams Rooms é o aplicativo do Teams para uma sala compartilhada. A Microsoft define um sistema Teams Rooms como um módulo de computação Windows com um console sensível ao toque, um dispositivo Android com um console ou um Surface Hub. Cada dispositivo faz login com uma conta de recurso que tem uma caixa de correio do Exchange, e é também ela que as pessoas convidam para reservar a sala. O Croom é um agente de código aberto para um Raspberry Pi atrás da TV. Ele lê a agenda Google da sala, mostra um protetor de tela entre as reuniões e entra em uma reunião do Zoom ou do Google Meet quando alguém toca em Join now na tela da mesa.",
      },
      { type: "h2", text: "As diferenças de verdade" },
      {
        type: "p",
        text: "Os dois vivem em mundos diferentes. O Teams Rooms pertence ao Microsoft 365: reuniões do Teams, agendas do Exchange, o centro de administração do Teams. O Croom pertence ao Google Workspace: Google Agenda e Google Meet, além do Zoom. O Croom não entra em reuniões do Teams e não lê agendas do Microsoft 365. A saída dele é o Laptop mode, que empresta a câmera, o viva-voz e a TV da sala a um notebook na mesa e bloqueia a agenda da sala durante esse tempo.",
      },
      {
        type: "p",
        text: "O Teams Rooms também atravessa plataformas. A documentação da Microsoft descreve o Direct Guest Join para reuniões do Webex, do Zoom e do Google Meet, em até 720p em uma tela, e um caminho por SIP com a licença Pro. O Croom entra no Zoom pelo Meeting SDK do Zoom, e as reuniões organizadas por outra conta Zoom exigem que o seu próprio app do Meeting SDK passe pela revisão do Zoom.",
      },
      {
        type: "p",
        text: "Sendo honestos sobre o resto: o Croom é um projeto jovem, sem suporte de fornecedor, sem certificação e sem garantia. As páginas da sala ficam abertas na rede local em HTTP simples, com apenas Settings protegido por um PIN, e o controle da TV foi testado até agora com TVs simuladas.",
      },
      { type: "h2", text: "Que tipo de custo cada um tem" },
      {
        type: "p",
        text: "Teams Rooms significa comprar um sistema certificado e atribuir a ele uma licença do Teams Rooms. A Microsoft diz que a Basic vem sem custo adicional para até 25 salas, e que a Pro é uma licença paga por sala que acrescenta recursos como duas telas, gerenciamento remoto e análises dos dispositivos. O Croom não tem taxa de licença. Você compra o Raspberry Pi, uma câmera e um viva-voz USB e uma tela, precisa do Google Workspace e gasta o seu próprio tempo instalando e mantendo tudo.",
      },
      { type: "h2", text: "Quem deve escolher qual" },
      {
        type: "p",
        text: "Se a sua organização usa o Microsoft 365 e se reúne no Teams, escolha o Teams Rooms. O Croom não é uma alternativa nesse caso. Se você usa o Google Workspace, se reúne no Google Meet ou na sua própria conta Zoom e só de vez em quando recebe um convite do Teams, o Croom com o Laptop mode pode atender uma sala pequena.",
      },
    ],
    chooseOther: [
      "A sua organização se reúne no Microsoft Teams. O Croom não entra em reuniões do Teams.",
      "As agendas das suas salas estão no Exchange ou no Microsoft 365. O Croom só lê o Google Agenda.",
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
        a: "Não. O Croom lê uma agenda de recurso do Google Workspace. O suporte a agendas do Microsoft 365 não está disponível hoje.",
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
        croom: "Raspberry Pi 4 (4 GB) ou Pi 5 e qualquer câmera e viva-voz USB. Desenvolvido com base na Logitech MeetUp.",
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
    body: [
      { type: "h2", text: "O que é cada um" },
      {
        type: "p",
        text: "Um Cisco Room Kit é um conjunto de hardware da Cisco. A ficha técnica do Room Kit Pro G2 lista um codec, uma câmera e um controlador sensível ao toque Room Navigator. Os dispositivos rodam o RoomOS e são gerenciados no Control Hub, o painel de controle em nuvem da Cisco. A ficha técnica do Room Kit EQ diz que esse dispositivo pode se registrar na nuvem Webex ou localmente (on-premises). O Croom é um agente de código aberto para um Raspberry Pi atrás da TV, com uma câmera e um viva-voz USB. Ele lê a agenda Google da sala, mostra um protetor de tela entre as reuniões e entra quando alguém toca em Join now na tela da mesa.",
      },
      { type: "h2", text: "As diferenças de verdade" },
      {
        type: "p",
        text: "Comece pelas plataformas. Os dispositivos da Cisco entram no Webex de forma nativa, e as páginas de ajuda da Cisco descrevem a entrada no Microsoft Teams e no Google Meet por WebRTC, e no Zoom de quatro formas diferentes. Alguns modelos podem rodar o Microsoft Teams Rooms ou o Zoom Rooms como a interface da própria sala. O Croom só entra em reuniões do Zoom e do Google Meet. Webex e Teams não têm suporte; em vez disso, o Laptop mode passa a câmera, o viva-voz e a TV da sala para um notebook. No Zoom, as reuniões organizadas por outra conta exigem que o seu próprio app do Meeting SDK passe pela revisão do Zoom.",
      },
      {
        type: "p",
        text: "Depois, segurança e gerenciamento. As fichas técnicas da Cisco listam administração por HTTPS e SSH, mídia criptografada e criptografia de ponta a ponta para reuniões do Webex. As páginas da sala do Croom ficam abertas na rede local em HTTP simples, e só Settings fica protegido por um PIN. O HTTPS nos aparelhos não foi desenvolvido. O painel de controle do Croom é algo que você mesmo hospeda.",
      },
      {
        type: "p",
        text: "Sendo honestos, esta não é uma disputa entre iguais. A Cisco vende hardware projetado por engenheiros, com garantia e uma organização de suporte. O Croom é um projeto jovem, sem suporte de fornecedor, sem certificação e sem garantia, e o controle da TV foi testado até agora com TVs simuladas.",
      },
      { type: "h2", text: "Que tipo de custo cada um tem" },
      {
        type: "p",
        text: "Com a Cisco, você compra o kit. As fichas técnicas listam algumas opções de software como pedidas separadamente, e a ajuda da Cisco diz que a experiência logada do Zoom também exige uma assinatura do Zoom Rooms. Quaisquer outros termos de licença ou de assinatura são uma pergunta para a Cisco ou para um revendedor. Com o Croom, não há taxa de licença. Você compra um Raspberry Pi, uma câmera e um viva-voz USB e uma tela, precisa do Google Workspace e gasta o seu próprio tempo com a instalação e a manutenção.",
      },
      { type: "h2", text: "Quem deve escolher qual" },
      {
        type: "p",
        text: "Escolha a Cisco para salas de diretoria, para organizações que usam o Webex ou o Teams e onde quer que a TI precise de gerenciamento criptografado e de um contrato. Escolha o Croom para uma sala pequena em uma rede confiável, em uma organização que usa o Google Workspace, se reúne no Google Meet ou na própria conta Zoom e tem alguém que cuida de um Raspberry Pi com gosto.",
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
        croom: "Peças que você escolhe: Raspberry Pi 4 (4 GB) ou Pi 5, qualquer câmera e viva-voz USB, qualquer tela HDMI.",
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
    body: [
      { type: "h2", text: "O que é cada um" },
      {
        type: "p",
        text: "A Neat faz o hardware para uma sala de reunião: barras, quadros e o controlador sensível ao toque Neat Pad. A Neat diz que os seus dispositivos são certificados para Google Meet, Microsoft Teams e Zoom, e eles rodam o software de sala dessa plataforma. O Neat Open é mais uma opção, para salas que não estão presas a uma única plataforma de vídeo. O Croom é só software. Ele roda em um Raspberry Pi atrás da TV, com uma câmera e um viva-voz USB, lê a agenda Google da sala e entra em uma reunião do Zoom ou do Google Meet quando alguém toca em Join now na tela da mesa.",
      },
      { type: "h2", text: "As diferenças de verdade" },
      {
        type: "p",
        text: "Um dispositivo Neat é um único produto de uma única empresa. O Croom é um conjunto de peças: um Pi, uma câmera, um viva-voz, uma TV, talvez um segundo Pi com tela sensível ao toque para a mesa e um painel ao lado da porta. É você quem escolhe as peças e quem as monta. Os controles de câmera do Croom foram desenvolvidos com base na Logitech MeetUp, e o controle de TVs LG e Samsung foi testado até agora com TVs simuladas.",
      },
      {
        type: "p",
        text: "As plataformas também são diferentes. Um dispositivo Neat pode rodar o Microsoft Teams Rooms, o Zoom Rooms ou o Google Meet. O Croom só entra em reuniões do Zoom e do Google Meet, precisa do Google Workspace e não oferece suporte ao Teams nem ao Webex. Para reuniões do Zoom organizadas por outra conta, a sua organização precisa do seu próprio app do Meeting SDK aprovado na revisão do Zoom.",
      },
      {
        type: "p",
        text: "Sendo honestos, o Croom é um projeto jovem. As páginas da sala ficam abertas na rede local em HTTP simples, com apenas Settings protegido por um PIN, e não há suporte de fornecedor, certificação nem garantia. A Neat vende os seus dispositivos com garantia e com um serviço de gerenciamento, o Neat Pulse.",
      },
      { type: "h2", text: "Que tipo de custo cada um tem" },
      {
        type: "p",
        text: "Com a Neat, você compra o dispositivo, e o guia de licenciamento da Neat diz que a licença da plataforma se soma a isso: uma licença do Zoom Rooms por espaço, o Teams Rooms Basic ou Pro, ou uma licença do Google Meet hardware. O Neat Pulse tem um plano gratuito Starter e planos pagos com mais suporte. O Neat Open não exige assinatura paga. Com o Croom, não há taxa de licença. Você compra as peças e gasta o seu próprio tempo instalando, atualizando e consertando a sala.",
      },
      { type: "h2", text: "Quem deve escolher qual" },
      {
        type: "p",
        text: "Escolha a Neat se você quer fixar um único dispositivo, fazer o login nele e ter uma garantia. Escolha o Croom se você gosta de montar coisas, a sua organização usa o Google Workspace, as suas reuniões são no Google Meet ou na sua própria conta Zoom, e uma sala que precisa de atenção de vez em quando é aceitável.",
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
        a: "Por um terminal no Raspberry Pi OS: você clona o repositório, copia e edita um arquivo de configuração da sala e roda o instalador. Depois disso, as configurações, as atualizações e a reversão ficam na tela da mesa, protegidas por um PIN. Se você não tem familiaridade com um terminal, um dispositivo pronto é o melhor caminho.",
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
];
