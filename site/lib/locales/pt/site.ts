import type { SiteCopy } from "@/lib/site-copy";

export const SITE_PT: SiteCopy = {
  ui: {
    langMenu: "Escolher idioma",
    share: "Compartilhar",
    shareCopied: "Link copiado",
    shareLang: (name: string) => `Copiar o link deste site em ${name}`,
    breadcrumb: "Trilha de navegação",
    /** On the small pages that send an address of the previous site to its new place. */
    moved: "Esta página mudou de endereço.",
  },
  nav: {
    guides: "Guias",
    compare: "Comparativos",
    hardware: "Hardware",
    why: "Por que o Croom",
    privacy: "Privacidade",
    contact: "Contato",
    menu: "Menu",
    close: "Fechar o menu",
    github: "GitHub",
    githubLabel: "Croom no GitHub",
    /** The name in a few words, under the logo in the navigation bar. */
    nameShort: "uma sala de reunião que é sua",
  },
  hero: {
    title: "A sala de reunião que roda em um Raspberry Pi",
    lead: "Entre, toque em Join now (entrar agora) e a chamada aparece na TV. O Croom é um software gratuito e de código aberto para salas de Zoom e Google Meet, em um hardware que é seu.",
    pills: ["Gratuito e de código aberto", "Sem conta do Croom", "Roda na sua rede", "Zoom e Google Meet"],
    ctaSetup: "Configurar uma sala",
    ctaCode: "Ver o código no GitHub",
    tableAlt: "A tela da mesa da sala Room 1. Uma reunião começa em 6 minutos, com um botão Join now e as reservas de hoje ao lado.",
    signAlt: "A placa da porta da sala Room 1, com uma etiqueta vermelha In use (em uso) e as reservas de hoje.",
    chipsLabel: "Os três estados que a placa da porta mostra",
    chips: { free: "Livre", soon: "Começa em breve", busy: "Em uso" },
  },
  /** The marks of every grid and table: what works, what is only tested against a stand-in, what is not there. */
  marks: {
    works: "Funciona",
    partly: "Em parte",
    standIn: "Só simulado",
    notYet: "Ainda não",
    yes: "Sim",
    no: "Não",
    legendTitle: "O que os indicadores significam",
    legend: {
      works: "Já rodou em salas de verdade.",
      partly: "Funciona, com um limite.",
      standIn: "Testado em um contêiner ou com um simulador. Ainda não experimentado com o aparelho ou o serviço real.",
      notYet: "Não foi desenvolvido, ou não tem suporte.",
    },
  },
  landing: {
    startTitle: "Uma sala em três passos",
    startLead: "Sem painel de controle, sem tela de mesa e sem arquivo para editar.",
    needsLabel: "O que você precisa",
    /** Four things, each under its picture: the room computer, the TV, the camera, the phone. */
    needs: ["Um Raspberry Pi ou um PC", "Uma TV", "Uma câmera USB com microfone", "O seu celular ou notebook"],
    /** Three steps: the command, the TV, the phone. */
    start: [
      { title: "Rode um único comando", body: "No computador da sala. Depois, reinicie-o." },
      { title: "Leia o endereço na TV", body: "A TV mostra onde fica a página da sala, com um código QR." },
      { title: "Abra no seu celular", body: "Siga ali o Get started (primeiros passos) e depois entre na sua primeira chamada." },
    ],
    startCommandLabel: "O comando de instalação",
    startTvAlt: "A TV de uma sala nova. Ela diz Set up this room (configure esta sala), mostra o endereço da página da sala em letras grandes e um código QR ao lado.",
    startPhoneAlt: "A página da sala em um celular. Uma lista Get started: Sign in to Google, Add Zoom keys, Choose a Settings PIN, Connect a calendar, Pair the TV.",
    firstCallTitle: "Para a primeira chamada, uma destas duas coisas",
    firstCall: ["Uma conta do Google para a sala, para entrar no Google Meet.", "As chaves de um app do Meeting SDK do Zoom, para entrar no Zoom."],
    startNote: "Sendo honestos, o projeto ainda não experimentou o início rápido em hardware real. Ele é executado em um contêiner Debian 13 a cada mudança.",
    startMore: "Todos os passos, em uma única página",
    roomTitle: "Do que uma sala é feita",
    room: {
      caption: "O computador da sala fica ligado por cabo à TV e à câmera. As outras telas chegam a ele pela sua rede, e cada uma é opcional.",
      wired: "Por cabo",
      network: "A sua rede",
      optional: "Opcional",
      talksTo: "Ele fala com",
      computer: {
        title: "O computador da sala",
        body: "Um Raspberry Pi ou um PC atrás da TV. Ele entra na chamada quando alguém toca em Join now.",
      },
      tv: {
        title: "A TV",
        body: "A reunião, e um protetor de tela entre as reuniões.",
        alt: "A TV entre as reuniões: o nome da sala, a hora e a próxima reunião, que começa em 6 minutos.",
      },
      camera: { title: "Câmera, microfone, alto-falante", body: "Qualquer câmera e viva-voz USB." },
      table: {
        title: "A tela da mesa",
        body: "Join now, os controles da reunião e todas as configurações, protegidas por um PIN. Um tablet, ou qualquer navegador.",
        alt: "A tela da mesa durante uma reunião do Zoom: Mute, Turn camera off, Raise hand, Reactions, controles da câmera, volume do alto-falante e um botão vermelho Leave.",
      },
      sign: {
        title: "A placa da porta",
        body: "Verde quando livre, âmbar dez minutos antes de uma reserva, vermelha em uso.",
        alt: "A placa da porta enquanto a sala está em uso: uma faixa vermelha na lateral, uma etiqueta vermelha In use e as reservas de hoje.",
      },
      dashboard: { title: "O painel de controle", body: "Todas as salas de relance, em um computador seu." },
    },
    trustTitle: "Nada fica entre a sua sala e as reuniões dela",
    trust: [
      { title: "Sem servidores do Croom", body: "A sala fala com o Zoom, com o Google e com o seu próprio painel de controle." },
      { title: "Sem conta do Croom, sem taxa de licença", body: "Nada a pagar por sala, por mês ou por usuário." },
      { title: "Cada linha é pública", body: "Um único repositório, sob a licença Apache 2.0." },
      { title: "As chaves ficam na sala", body: "No aparelho, e só o usuário da própria sala consegue lê-las." },
    ],
    featuresTitle: "O que ele faz",
    features: [
      { title: "Zoom, pela via oficial", body: "O Croom entra pelo Meeting SDK do próprio Zoom, não por um navegador disfarçado." },
      { title: "Google Meet, com identidade própria", body: "Cada sala entra como o seu próprio usuário do Google Workspace, e por isso o Meet a deixa entrar." },
      { title: "Reserve na porta", body: "Use now, Book, Cancel e End now nas telas da própria sala, gravados na agenda da sala." },
      { title: "A TV faz parte da sala", body: "O Croom encontra a TV na rede, liga-a antes de uma reunião e dá à mesa um controle remoto e um touchpad." },
      { title: "Uma câmera que enquadra todo mundo", body: "Movimento horizontal, vertical e zoom, três posições salvas e Frame people (enquadrar as pessoas), para câmeras que podem ser movidas." },
      { title: "Configurações sem terminal", body: "Chaves, verificações, registros, Wi-Fi e o login do Google ficam na tela da mesa, protegidos por um PIN." },
      { title: "Atualizações que se desfazem sozinhas", body: "A sala é atualizada pela mesa e retorna sozinha à versão anterior se não voltar funcionando bem." },
      { title: "Um notebook é bem-vindo", body: "Para uma chamada do Webex, ou uma reunião do Teams em que a sala não consegue entrar, o Laptop mode (modo notebook) empresta a câmera e a TV da sala a um notebook na mesa." },
    ],
    worksTitle: "O que funciona hoje e o que não funciona",
    works: {
      /** Four groups, in the order of WORKS (lib/works.ts), each with as many rows. A row with nothing to add has no note. */
      groups: [
        {
          title: "Reuniões",
          rows: [
            { name: "Zoom, na sua própria conta" },
            { name: "Zoom, organizado por outra conta", note: "O seu app do Meeting SDK precisa passar pela revisão do Zoom. Ainda não verificado em uma reunião real." },
            { name: "Google Meet", note: "A sala faz login em uma conta do Google só dela. Experimentado só com contas do Google Workspace." },
            { name: "Jitsi Meet, em um servidor que você indica", note: "Experimentado com um servidor auto-hospedado em contêineres. Ainda não em uma sala de verdade." },
            { name: "Microsoft Teams", note: "Pelo Azure Communication Services, que a sua organização configura e paga. Testado com um simulador, nunca em uma reunião real." },
            { name: "Webex", note: "Use o Laptop mode." },
          ],
        },
        {
          title: "Agendas",
          rows: [
            { name: "Google Agenda", note: "Mostra as reservas, entra nelas e reserva. Exige o Google Workspace." },
            { name: "Microsoft 365", note: "Mostra as reservas e entra nelas. Reserva pelas telas da sala quando a sala tem permissão para escrever na caixa de correio de sala." },
            { name: "Sem agenda", note: "Entre com um link ou um ID de reunião." },
          ],
        },
        {
          title: "Computadores da sala",
          rows: [
            { name: "Raspberry Pi 5" },
            { name: "Raspberry Pi 4 (4 GB)" },
            { name: "PC com Debian 13 ou Ubuntu 24.04 LTS", note: "A instalação é verificada em contêineres. Sem chaveador para notebook." },
          ],
        },
        {
          title: "Controle da TV pela mesa",
          rows: [
            { name: "LG webOS" },
            { name: "Samsung Tizen" },
            { name: "Sony Bravia" },
            { name: "Roku TV" },
            { name: "Fire TV" },
            { name: "Google TV" },
          ],
        },
      ],
      tvNote: "Qualquer tela HDMI mostra a reunião. O controle pela mesa vale para estas seis.",
      network: "As páginas da sala ficam abertas na sua rede, sem login. Só Settings fica protegido por um PIN. As páginas respondem em HTTP simples e em HTTPS: cada sala tem a sua própria autoridade certificadora, e uma tela fica protegida assim que confia nessa autoridade. O app da placa da porta ainda não usa HTTPS, e o HTTPS não foi experimentado em aparelhos reais. Mantenha as salas em uma rede em que você confia.",
      closing: "Sendo honestos, o Croom é jovem. A maior parte dele foi construída e usada em salas de reunião de verdade, em um Raspberry Pi, no fork de onde ele veio. Este projeto ainda não o verificou por conta própria em hardware real.",
    },
    faqTitle: "Perguntas frequentes",
    faq: [
      { q: "O Croom é mesmo gratuito?", a: "Sim. O software é gratuito e de código aberto, sob a licença Apache 2.0. Você paga pelo hardware. Não há conta do Croom, assinatura nem versão paga." },
      { q: "De quais contas eu preciso?", a: "De nenhuma do Croom. Para entrar no Google Meet, a sala precisa de uma conta do Google só dela: as salas do projeto usam usuários do Google Workspace, e uma conta pessoal não foi experimentada. Para entrar no Zoom, ela precisa das chaves de um app do Meeting SDK, criado com uma conta de desenvolvedor do Zoom. Para entrar no Jitsi Meet, ela precisa do nome do seu servidor em Settings, e não precisa de conta, a menos que o servidor peça um token. Reservar pelas telas da sala exige uma agenda em que a sala possa escrever: o Google Workspace, ou uma caixa de correio de sala do Microsoft 365 (testada só com um simulador)." },
      { q: "A sala escuta ou grava?", a: "Não. A câmera e o microfone são usados pela reunião, na página da própria reunião, e por mais nada. O Croom não grava, não transcreve e não envia nada a lugar nenhum." },
      { q: "É seguro colocar na rede do meu escritório?", a: "As páginas da sala ficam abertas a qualquer pessoa na mesma rede, para que a tela da mesa e a placa da porta não precisem de login. As configurações ficam protegidas por um PIN. As páginas respondem em HTTP simples e em HTTPS, com um certificado da autoridade da própria sala: uma tela que confia nessa autoridade fica protegida de alguém que esteja escutando a rede. Isso ainda não foi experimentado em aparelhos reais. Coloque as salas em uma rede em que você confia, como faria com uma impressora." },
    ],
    guidesTitle: "Guias",
    guidesAll: "Todos os guias",
    originTitle: "Desenvolvido na França, às claras",
    originBody: "O Croom começou como uma forma de parar de alugar salas de reunião das empresas que vendem as reuniões. Ele é feito pelas pessoas que o usam.",
    originBy: "Desenvolvido por",
    supportTitle: "Ajude a melhorar",
    supportBody: "Testou o Croom em uma TV, uma câmera ou um painel que nós ainda não testamos? Conte o que aconteceu.",
    supportIssue: "Abrir uma issue",
    supportContributing: "Ler o guia de contribuição",
    cta: "Configurar uma sala",
    backHome: "Voltar à página inicial",
  },
  hardware: {
    title: "Hardware para uma sala Croom",
    lead: "O Croom é software. Você compra as peças, e a maioria pode ser algo que você já tem.",
    needTitle: "O que você precisa",
    /** Two lists of four, each line under its picture: one room, then what several rooms add. */
    one: {
      title: "Uma sala",
      note: "O bastante para uma primeira chamada.",
      items: [
        "Um Raspberry Pi 4 (4 GB) ou 5, ou um PC",
        "Uma TV, ou qualquer tela HDMI",
        "Uma câmera USB com microfone",
        "O seu celular ou notebook, como controle remoto",
      ],
    },
    fleet: {
      title: "Várias salas",
      note: "Acrescente o que cada sala precisa.",
      items: [
        "Uma tela de mesa: um tablet, ou um segundo Raspberry Pi com uma tela sensível ao toque",
        "Uma placa de porta: qualquer tela pequena com navegador",
        "O painel de controle: qualquer computador de 64 bits que rode Docker",
        "Um arquivo de configuração para cada sala",
      ],
    },
    firstCall: "Para a primeira chamada, a sala também precisa de uma conta do Google só dela, ou das chaves de um app do Meeting SDK do Zoom.",
    tableTitle: "A sala de referência",
    tableLead: "A sala em que o Croom foi desenvolvido e usado, e o que mais funciona em cada lugar.",
    colPart: "Peça",
    colReference: "A sala de referência usa",
    colOther: "O que mais funciona",
    /** Seven rows: room device, camera and sound, TV, table screen, door sign, dashboard, Laptop mode. */
    rows: [
      {
        part: "Aparelho da sala",
        reference: "Um Raspberry Pi 5, ou um Raspberry Pi 4 com 4 GB de memória, com o Raspberry Pi OS de 64 bits com área de trabalho (Bookworm ou Trixie).",
        other: "Um PC (x86-64) com Debian 13 ou Ubuntu 24.04 LTS, instalado sem área de trabalho. Verificado só em contêineres, ainda não em um PC real.",
      },
      {
        part: "Câmera, microfone e alto-falante",
        reference: "Uma Logitech MeetUp. Os controles de câmera do Croom foram desenvolvidos com base nela.",
        other: "Qualquer câmera e viva-voz USB entram em reuniões. Movimento horizontal, vertical, zoom e Frame people exigem uma câmera que possa ser movida.",
      },
      {
        part: "TV",
        reference: "Uma smart TV LG webOS ou Samsung Tizen, para que a mesa possa ligá-la, trocar a entrada e ajustar o volume.",
        other: "Uma Sony Bravia, uma Roku TV, uma Fire TV ou uma Google TV: veja a tabela abaixo. Qualquer outra tela HDMI mostra a reunião, mas não pode ser controlada pela mesa.",
      },
      {
        part: "Tela da mesa",
        reference: "Um segundo Raspberry Pi com uma tela sensível ao toque de 10,1 polegadas.",
        other: "Qualquer tablet ou notebook com navegador. Ou um PC com Debian 13 e uma tela sensível ao toque, verificado só em contêineres.",
      },
      {
        part: "Placa da porta",
        reference: "Um painel de parede SMT1019 PoE com Android 14, rodando o app Door Sign. A barra de LED dele acende na cor do status.",
        other: "Qualquer tela pequena com navegador. A barra de LED só existe no painel de parede.",
      },
      {
        part: "Painel de controle",
        reference: "Um Raspberry Pi 4 ou 5 com 4 GB de memória ou mais, só para ele.",
        other: "Qualquer computador de 64 bits que rode Docker. Ou o Kubernetes, com um chart do Helm que nunca foi instalado em um cluster real. Uma sala sozinha não precisa de painel de controle.",
      },
      {
        part: "Laptop mode",
        reference: "Um chaveador USB ATEN US234 e um relé ligado ao Raspberry Pi. Um PC não tem chaveador para notebook.",
        other: "Dispense, se todas as chamadas da sala forem no Zoom, no Google Meet ou no seu servidor Jitsi Meet.",
      },
    ],
    tvTitle: "As TVs que a mesa consegue controlar",
    tvLead: "Qualquer tela HDMI mostra a reunião. Estas seis também podem ser ligadas e controladas pela mesa, pela sua rede.",
    costTitle: "Quanto custa",
    costParas: [
      "O software não custa nada. Não há licença por sala, por mês ou por usuário, nem versão paga.",
      "Você paga pelo hardware, uma única vez. A página de custo lista cada peça com o preço e compara o total com os sistemas de sala licenciados.",
    ],
  },
  /** The table of TV brands (the hardware page and the TV guide). The brands' names are in lib/tv-brands.ts. */
  tvGrid: {
    caption: "O que a mesa consegue fazer com cada tipo de TV",
    colTv: "TV",
    colOn: "Ligar",
    colInput: "Trocar a entrada",
    colVolume: "Volume",
    colPointer: "Cursor da TV",
    colTested: "Testado",
    samsungInput: "Input abre o menu de fontes da própria TV.",
    tested: "Nenhuma das seis foi experimentada por este projeto com uma TV real. Uma sala confirma a sua própria TV na primeira vez em que é usada.",
  },
  why: {
    title: "Por que o Croom existe",
    lead: "Uma sala de reunião deveria funcionar para qualquer reunião, em um hardware que é seu.",
    sections: [
      {
        title: "Uma sala não deveria pertencer a uma única plataforma",
        paras: [
          "A maioria dos sistemas de sala é vendida pelas empresas que vendem as reuniões. Eles custam milhares por sala, e depois uma licença todo mês. E prendem a sala a uma única plataforma.",
          "Achamos que isso está invertido. A sala é sua. Ela deveria entrar na reunião para a qual você foi convidado.",
        ],
      },
      {
        title: "Um Raspberry Pi basta",
        paras: [
          "Entrar em uma reunião por vídeo não é trabalho pesado. Um Raspberry Pi atrás da TV dá conta. Acrescente uma câmera com microfone e um navegador na mesa, e você tem uma sala.",
        ],
      },
      {
        title: "Aberto, para você poder ler e consertar",
        paras: [
          "Uma sala de reunião tem uma câmera e um microfone. Você deveria poder ler o que o software por trás deles faz. Cada linha do Croom é pública, sob a licença Apache 2.0.",
          "Se algo não serve para a sua sala, você pode mudar, ou pedir a alguém que saiba. Ninguém precisa esperar por um fornecedor.",
        ],
      },
      {
        title: "Sendo honestos, ele é jovem",
        paras: [
          "O Croom ainda não entra em reuniões do Webex e nunca entrou em uma reunião real do Teams: a entrada no Teams foi testada só com um simulador. As páginas da sala não pedem login, e o HTTPS só protege uma tela que confia na autoridade da própria sala, então o lugar das salas é em uma rede em que você confia.",
          "A maior parte do Croom foi construída e usada em salas de reunião de verdade, em um Raspberry Pi. Este projeto ainda não o verificou por conta própria em hardware real. As partes mais novas são testadas só em contêineres ou com simuladores: o início rápido, um PC como computador da sala, o controle da TV, a agenda do Microsoft 365 e o Jitsi Meet. A página inicial indica qual é qual.",
        ],
      },
      {
        title: "Quem desenvolve o Croom",
        paras: [
          "O Croom é desenvolvido na França por Amir Moradi, às claras: cada mudança é pública.",
          "Ele se apoia no trabalho de outras pessoas, que recebem os agradecimentos no repositório. Configure uma sala, conte o que aconteceu, e você também ajuda a desenvolvê-lo.",
        ],
      },
    ],
  },
  privacy: {
    title: "Privacidade e segurança",
    updated: "Atualizado em 30 de novembro de 2026",
    lead: "Este site não guarda nada sobre você. Uma sala Croom não tem nenhuma nuvem por trás. Veja o que cada um faz.",
    /** The first section is shown in a highlighted box. */
    sections: [
      {
        title: "Este site",
        items: [
          "Não grava cookies.",
          "Não tem estatísticas de visitas, publicidade nem rastreamento.",
          "Não carrega nada de outros sites. Fontes, imagens e scripts vêm todos de croom.to.",
          "Guarda uma única coisa no seu navegador: o idioma que você escolheu. Nada mais é armazenado.",
        ],
      },
      {
        title: "O formulário de contato",
        paras: [
          "O formulário de contato envia o que você digita, e a hora do envio, às pessoas que mantêm o projeto. Nada mais é acrescentado: nenhum cookie, nenhum identificador, nenhum detalhe sobre o seu navegador.",
          "Ele passa por um pequeno serviço de retransmissão em contact.croom.to. Esse é o único endereço fora de croom.to que este site tem permissão para acessar, e só quando você toca em Enviar mensagem.",
        ],
      },
      {
        title: "Com quem uma sala fala",
        paras: [
          "Não há servidores do Croom, conta nem telemetria. Uma sala nunca nos envia relatórios. Ela fala com:",
        ],
        items: [
          "O Zoom, para entrar em reuniões do Zoom.",
          "O Google, para a agenda da sala e para o Google Meet.",
          "Um servidor Jitsi Meet, só se você indicar um: a sala carrega a página da reunião a partir desse servidor, e de nenhum outro.",
          "A Microsoft, só se a sala ler uma agenda do Microsoft 365.",
          "O seu próprio painel de controle, se você tiver um.",
          "O GitHub, para procurar uma versão mais nova do Croom.",
          "O feed público da ESPN, só se você ativar os placares de futebol americano na placa da porta. Eles vêm desativados por padrão.",
        ],
      },
      {
        title: "Câmera e microfone",
        paras: [
          "A câmera e o microfone são usados pela reunião, na página da própria reunião, e por mais nada. O Croom não grava, não transcreve e não envia nada a lugar nenhum.",
          "No painel de parede SMT1019, o app Door Sign pode funcionar como câmera para o UniFi Protect. Isso vem desativado por padrão e continua assim até você ativar.",
        ],
      },
      {
        title: "Na sua rede",
        paras: [
          "As páginas da sala ficam abertas a qualquer pessoa na mesma rede. Isso é intencional: a tela da mesa e a placa da porta não precisam de login.",
          "Isso também significa que qualquer pessoa que consiga acessar o aparelho da sala na porta 8080 pode controlar uma reunião e ler o título, o link e quem está nela. Só Settings (as configurações) fica protegido por um PIN, de 4 a 8 dígitos.",
          "Os aparelhos falam HTTP simples e HTTPS. Para o HTTPS, cada sala cria uma autoridade certificadora própria, sem nenhum serviço externo: uma tela que confia nela fala com a sala de forma criptografada, e uma tela que não confia nela recebe o aviso do navegador. O app da placa da porta ainda usa HTTP simples, e o HTTPS não foi experimentado em aparelhos reais. Coloque as salas em uma rede em que você confia, como faria com uma impressora.",
          "O painel de controle também fala HTTP simples. Um proxy reverso seu pode colocar TLS e o login da sua organização na frente dele. Isso não protege as páginas da sala na porta 8080.",
        ],
      },
      {
        title: "Chaves",
        paras: [
          "A chave da agenda, as chaves do Zoom, a chave de pareamento da TV e a chave da própria sala para o painel de controle ficam no aparelho da sala, e só o usuário da própria sala consegue lê-las. Elas não são enviadas a nós, porque não existe para onde enviar.",
        ],
      },
      {
        title: "Como conferir você mesmo",
        items: [
          "O código-fonte é público: o software da sala, o app da placa da porta, o painel de controle e este site.",
          "Coloque uma sala em uma rede que você possa observar e veja com o que ela se conecta.",
          "A política de segurança deste site proíbe o seu navegador de se conectar a qualquer lugar que não seja croom.to e o serviço de retransmissão do formulário de contato.",
        ],
      },
    ],
    source: "Código-fonte",
  },
  contact: {
    title: "Contato",
    lead: "Uma pergunta, uma nota sobre hardware ou uma ideia? Escreva para as pessoas que mantêm o Croom.",
    required: "obrigatório",
    name: "Nome",
    namePlaceholder: "Seu nome",
    email: "E-mail",
    emailPlaceholder: "you@example.com",
    type: "Sobre o que é a mensagem?",
    typePlaceholder: "Escolha uma opção",
    /** The six values the relay accepts, in the order of the list. */
    types: {
      general: "Pergunta geral",
      technical: "Suporte técnico",
      enterprise: "Uso em empresas",
      partnership: "Parceria",
      contribution: "Contribuir com o projeto",
      other: "Outro",
    },
    organization: "Organização",
    organizationPlaceholder: "O nome da sua organização",
    subject: "Assunto",
    subjectPlaceholder: "Algumas palavras",
    message: "Mensagem",
    messagePlaceholder: "Conte mais",
    check: (a: number, b: number) => `Verificação de segurança: quanto é ${a} + ${b}?`,
    checkPlaceholder: "A resposta",
    checkHelp: "Isso barra o spam automático.",
    submit: "Enviar mensagem",
    sending: "Enviando…",
    note: "O formulário envia o que você digita às pessoas que mantêm o projeto, e nada mais.",
    successTitle: "Mensagem enviada",
    successBody: "Obrigado por escrever. Respondemos por e-mail.",
    errorTitle: "A mensagem não foi enviada",
    errorCheck: "Essa não é a resposta certa para a verificação de segurança. Aqui vai uma nova.",
    errorGeneric: "Algo deu errado no caminho. Tente de novo mais tarde ou use uma das outras formas abaixo.",
    otherTitle: "Outras formas de falar conosco",
    discussionsTitle: "GitHub Discussions",
    discussionsBody: "Perguntas, ideias e conversas gerais sobre o Croom, abertas a todos.",
    issuesTitle: "Relatar um problema",
    issuesBody: "Encontrou um erro ou testou um hardware que nós não testamos? Abra uma issue no GitHub.",
  },
  guidesUi: {
    title: "Guias",
    lead: "Configure uma sala passo a passo: o Raspberry Pi, a agenda, o Zoom, o Google Meet, o Jitsi Meet, a placa da porta, a TV e o painel de controle.",
    read: "Ler o guia",
    faqTitle: "Perguntas frequentes",
    related: "Leia em seguida",
    cta: "Obter o Croom no GitHub",
    ctaNote: "Gratuito e de código aberto. Sem conta do Croom e sem nada a pagar por sala.",
    updated: (date: string) => `Atualizado em ${date}`,
    allGuides: "Todos os guias",
  },
  compareUi: {
    title: "O Croom comparado com outros sistemas de sala de reunião",
    lead: "Comparativos em linguagem simples e com fatos conferidos, com os sistemas de sala mais usados: quanto custa uma sala, em quais reuniões ela entra e quando outro sistema é a melhor escolha.",
    read: "Ler o comparativo",
    verdictTitle: "Resumindo",
    tableTitle: "Lado a lado",
    criterion: "Critério",
    edgeCroom: "Vantagem: Croom",
    edgeOther: (name: string) => `Vantagem: ${name}`,
    chooseOther: (name: string) => `Quando ${name} é a melhor escolha`,
    chooseCroom: "Quando o Croom é a melhor escolha",
    sourcesTitle: "Fontes",
    checked: (date: string) =>
      `Fatos conferidos em ${date} nas páginas públicas de cada empresa. Os produtos mudam: se algo aqui estiver desatualizado, avise no GitHub e nós corrigimos.`,
    disclosure: "Escrito pelas pessoas que fazem o Croom. Buscamos ser objetivos e justos: cada afirmação sobre outro produto tem link para a fonte.",
    allComparisons: "Todos os comparativos",
    related: "Outros comparativos",
  },
  footer: {
    tagline: "A sala de reunião que roda em um Raspberry Pi. Gratuita e de código aberto.",
    /** One line that explains the name. */
    name: "Croom: uma sala de reunião que é sua",
    builtBy: "Desenvolvido na França por",
    icons: "Ícones",
    typeface: "Fonte",
    /** A small link to the repository's ACKNOWLEDGEMENTS.md: the site itself names nobody else. */
    acknowledgements: "Agradecimentos",
    source: "Código-fonte",
    /** Followed by a link to Cachety. */
    licenseSite: "Código do site sob AGPL-3.0, derivado do",
    licenseCroom: "O Croom em si, sob Apache-2.0",
  },
  notFound: {
    message: "Esta página não existe.",
    back: "Voltar ao Croom",
  },
};
