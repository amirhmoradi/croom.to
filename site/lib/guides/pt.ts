import type { Guide } from "./types";

// Guias em português do Brasil, tratamento por "você".
// Só texto simples: sem links, sem HTML, sem markdown.
// As telas do produto são em inglês: os nomes de botões e telas ficam como aparecem no aparelho.
// 10.0.0.21 representa o endereço do aparelho da sala e 10.0.0.50 o do painel de controle, como nos manuais.

export const GUIDES_PT: Guide[] = [
  {
    slug: "raspberry-pi-conference-room-system",
    topic: "pi-room",
    title: "Como transformar um Raspberry Pi em um sistema de sala de reunião",
    metaTitle: "Transforme um Raspberry Pi em sistema de sala de reunião",
    description:
      "Transforme um Raspberry Pi atrás da TV em um sistema de sala de reunião: um comando de instalação, o endereço na TV, a primeira chamada e depois as telas.",
    intro:
      "O Croom transforma um Raspberry Pi atrás da TV da sala em um sistema de sala de reunião para Zoom e Google Meet. Comece pelo início rápido: uma sala, um comando. Para várias salas, cada sala recebe uma configuração preparada, mais abaixo.",
    body: [
      { type: "h2", text: "O que você precisa" },
      {
        type: "list",
        items: [
          "Um Raspberry Pi 4 (4 GB) ou Pi 5, a fonte de alimentação oficial e um cartão microSD de 32 GB. Um PC pode ficar no lugar dele, com Debian 13 ou Ubuntu 24.04 LTS instalado sem área de trabalho: essa instalação é verificada só em contêineres, ainda não em um PC real.",
          "Um cabo HDMI até a TV da sala, e uma câmera e um viva-voz USB. O Croom foi desenvolvido com base na Logitech MeetUp; qualquer câmera e viva-voz USB entram em reuniões.",
          "O seu celular ou notebook, na mesma rede do computador da sala.",
          "Para a primeira chamada, uma de duas coisas: uma conta do Google para a sala, para entrar no Google Meet, ou as chaves de um app do Meeting SDK do Zoom, para entrar no Zoom.",
        ],
      },
      { type: "h2", text: "Grave o Raspberry Pi OS" },
      {
        type: "steps",
        items: [
          "No seu computador, abra o Raspberry Pi Imager. Escolha o modelo do seu Pi, depois o Raspberry Pi OS (64-bit) com área de trabalho, e o seu cartão microSD.",
          "Quando o Imager oferecer a personalização, defina um nome de host, como croom-room-1, o usuário pi com uma senha que você vai guardar, a sua rede Wi-Fi e o seu fuso horário, e ative o SSH. Grave o cartão.",
          "Coloque o cartão no Pi. Conecte a TV por HDMI e a câmera e o viva-voz por USB, e depois a energia. Espere a área de trabalho aparecer na TV.",
          "Abra Preferences (preferências), depois Raspberry Pi Configuration, depois System, e ative Auto Login, para que a sala volte sozinha depois de uma queda de energia.",
        ],
      },
      { type: "h2", text: "Início rápido: uma sala" },
      {
        type: "p",
        text: "Abra um terminal no computador da sala, ou conecte-se por SSH, com o usuário habitual dele. Não há arquivo para editar:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "Leva vários minutos: ele baixa o software da sala e um navegador. Sem um nome, a sala recebe o nome da máquina. Para dar um nome a ela, troque o final da primeira linha por este:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Board room\"",
      },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "Depois de reiniciar, a TV mostra Set up this room (configure esta sala) e o endereço da página da sala em letras grandes, com o mesmo endereço em um código QR ao lado.",
          "Abra o endereço no seu celular ou notebook, ou aponte a câmera do celular para o código. Em uma sala nova, a página da sala mostra Get started (primeiros passos).",
          "Para o Google Meet, toque em Sign in to Google (fazer login no Google). Na primeira vez, você escolhe um PIN de 4 a 8 dígitos. A página de login do Google abre na TV, o seu celular vira um touchpad para ela, e Type on the TV (digitar na TV) abre um teclado. Faça login com a conta do Google da sala e toque em Done (concluído).",
          "Para o Zoom, toque em Add Zoom keys (adicionar as chaves do Zoom) e depois em Type the keys (digitar as chaves). Digite a chave e o segredo do SDK (SDK key e SDK secret), toque em Save the keys (salvar as chaves) e depois em Restart now (reiniciar agora).",
          "Em Join with a link (entrar com um link), cole um link ou digite um ID de reunião do Zoom ou um código do Meet, e toque em Join. A TV mostra a reunião, e o seu celular, os controles dela.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "Depois da primeira chamada da sala, a TV volta ao protetor de tela e Get started sai da página da sala. Uma agenda, o controle da TV, uma tela de mesa, uma placa de porta e o painel de controle podem ser acrescentados depois, cada um a seu tempo: tudo fica em Options (opções), depois Settings (configurações).",
      },
      {
        type: "warning",
        text: "Sendo honestos, o projeto ainda não experimentou o início rápido em hardware real. Ele é executado em um contêiner Debian 13 a cada mudança, até o endereço na TV e o Get started na página da sala.",
      },
      { type: "h2", text: "Várias salas: uma configuração preparada" },
      {
        type: "p",
        text: "Para várias salas, configure antes o painel de controle do Croom: a configuração de cada sala pede o endereço dele e um token. Dê a cada Pi um endereço fixo no seu roteador (uma reserva de DHCP), para que as outras telas sempre o encontrem. Depois, em um terminal no Pi, com o usuário da área de trabalho, baixe o software e crie o arquivo de configuração da sala:",
      },
      {
        type: "code",
        text: "sudo apt update && sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\ncp deploy/rooms/room-1.yaml ~/room.yaml\nnano ~/room.yaml",
      },
      {
        type: "p",
        text: "No arquivo, defina o nome da sala e substitua os três valores REPLACE: o endereço do painel de controle na porta 3001, o token de registro da página Provisioning do painel de controle e o endereço da agenda Google da sala. Se o endereço da agenda ficar como está, a sala funciona só com links digitados, até você adicioná-lo em Settings. Depois, instale e inicie a sala:",
      },
      {
        type: "code",
        text: "sudo bash installer/install.sh --config ~/room.yaml\nsudo systemctl start croom",
      },
      {
        type: "p",
        text: "O instalador leva de 10 a 20 minutos. Rode-o com sudo a partir da conta do usuário da área de trabalho, porque o serviço roda como esse usuário. Assim que o serviço inicia, o protetor de tela da sala ocupa a TV com o nome da sala, o status e a hora.",
      },
      {
        type: "p",
        text: "Depois, abra http://croom-room-1.local:8080, ou o endereço IP do Pi seguido de :8080, em um notebook ou celular na rede do escritório. Toque em Options e depois em Settings: na primeira vez, a página pede que você escolha um PIN de 4 a 8 dígitos, que abre todas as configurações da sala. Sendo honestos, uma primeira entrada pode ser recusada. O Zoom recusa a sala como convidado automatizado até que as chaves do Zoom estejam no aparelho, e o Google Meet exige que a sala faça login uma vez como o seu próprio usuário do Google Workspace. Cada um tem o seu guia, assim como o Google Agenda.",
      },
      { type: "h2", text: "Aponte uma tela de mesa e uma placa de porta para o aparelho" },
      {
        type: "p",
        text: "Nenhuma das duas telas é ligada por cabo ao Pi: cada uma só precisa de um navegador, de energia e da rede. Para uma tela de mesa em um segundo Raspberry Pi com tela sensível ao toque, clone o repositório nele como acima e rode este comando com o endereço do Pi da sala:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "A página da sala passa então a abrir em tela cheia a cada login, com o seu próprio teclado na tela. Nela, toque em Options, depois em Settings, depois em Software, e toque em Allow (permitir) ao lado do novo Pi, em Devices waiting to join (aparelhos esperando para entrar). Em um tablet, defina o mesmo endereço como página inicial do navegador de quiosque. Para a porta, defina como página inicial de uma tela pequena esse endereço terminado em /sign, por exemplo http://10.0.0.21:8080/sign. Use o endereço IP nas telas: muitos tablets não resolvem nomes .local.",
      },
      {
        type: "warning",
        text: "As páginas da sala ficam abertas na rede local de propósito, em HTTP simples. Qualquer pessoa que consiga acessar a porta 8080 pode controlar uma reunião e ler o título dela. Só Settings fica protegido pelo PIN. Coloque as salas em uma rede em que você confia.",
      },
    ],
    faq: [
      {
        q: "De qual Raspberry Pi e de qual sistema ele precisa?",
        a: "De um Raspberry Pi 4 com 4 GB ou de um Pi 5, com o Raspberry Pi OS de 64 bits com área de trabalho, Bookworm ou Trixie. Ou de um PC (x86-64) com Debian 13 ou Ubuntu 24.04 LTS, instalado sem área de trabalho: essa instalação é verificada só em contêineres, e um PC não tem chaveador para notebook.",
      },
      {
        q: "A sala entra em reuniões sozinha?",
        a: "Não. Nada entra em uma reunião nem sai dela sozinho. Alguém toca em Join now, que aparece a partir de dez minutos antes de uma reserva.",
      },
      {
        q: "Ela consegue entrar em reuniões do Microsoft Teams ou do Webex?",
        a: "Ainda não. A sala entra em reuniões do Zoom e do Google Meet. Para outras chamadas, o Laptop mode pode emprestar a câmera e a TV da sala a um notebook na mesa, em salas equipadas com o chaveador USB que ele usa.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "connect-meeting-room-google-calendar",
    topic: "google-calendar",
    title: "Como conectar uma sala de reunião ao Google Agenda",
    metaTitle: "Como conectar uma sala de reunião ao Google Agenda",
    description:
      "Mostre as reservas do Google Agenda nas telas da sala de reunião: recursos de sala, uma conta de serviço e sua chave, o compartilhamento e a verificação.",
    intro:
      "O Croom lê a agenda do Google Workspace de cada sala. Assim, as reservas aparecem na tela da mesa e na placa da porta, e Join now entra nelas. A parte do Google é feita uma vez para todas as salas e leva cerca de 30 minutos. A parte do aparelho leva cerca de cinco minutos por sala.",
    body: [
      { type: "h2", text: "Crie as salas como recursos" },
      {
        type: "p",
        text: "Você precisa de um superadministrador do Google Workspace, ou de alguém que possa gerenciar Buildings and resources (edifícios e recursos) e criar um projeto no Google Cloud.",
      },
      {
        type: "steps",
        items: [
          "Abra o Admin Console em admin.google.com, depois Directory (diretório), depois Buildings and resources, depois Manage resources (gerenciar recursos).",
          "Em Buildings (edifícios), clique em Add building (adicionar edifício) uma vez e preencha o nome, o endereço e os andares.",
          "Em Resources (recursos), clique em Add new resource (adicionar novo recurso) para cada sala. Escolha a categoria Meeting space (room) e o tipo Conference room, e dê a ela o mesmo nome que o aparelho usa, por exemplo Room 1.",
          "Abra cada sala e copie o Resource email (e-mail do recurso), que termina em @resource.calendar.google.com. Esse é o endereço da agenda da sala.",
        ],
      },
      { type: "h2", text: "Crie uma conta de serviço e a chave dela" },
      {
        type: "steps",
        items: [
          "Abra o console do Google Cloud em console.cloud.google.com, crie um projeto chamado Croom e confira se ele está selecionado.",
          "Vá em APIs & Services, depois em Library (biblioteca), procure Google Calendar API e clique em Enable (ativar).",
          "Vá em IAM & Admin, depois em Service accounts (contas de serviço). Clique em Create service account, dê o nome croom-rooms, clique em Create and continue, pule os papéis e clique em Done.",
          "Abra a conta, vá em Keys (chaves), clique em Add key, depois em Create new key, e escolha JSON. Um arquivo é baixado. Renomeie-o para google-service-account.json.",
          "Copie o e-mail da conta. Ele termina em .iam.gserviceaccount.com.",
        ],
      },
      {
        type: "tip",
        text: "Se o Google disser que a criação de chaves não é permitida, a política da organização Disable service account key creation está ativa, o que é o padrão nas organizações mais novas do Google Cloud. Em IAM & Admin, depois em Organization policies (políticas da organização), desative a aplicação dela para o projeto Croom e crie a chave de novo.",
      },
      {
        type: "warning",
        text: "A chave é uma senha para as agendas das salas. Não a mande por e-mail nem por chat, copie-a direto para os aparelhos e depois apague a cópia baixada.",
      },
      { type: "h2", text: "Compartilhe a agenda de cada sala" },
      {
        type: "steps",
        items: [
          "Uma única vez, no Admin Console, vá em Apps, depois em Google Workspace, depois em Calendar, depois em Sharing settings (configurações de compartilhamento). Em External sharing options for secondary calendars (opções de compartilhamento externo para agendas secundárias), escolha Share all information, and outsiders can change calendars (compartilhar todas as informações, e pessoas de fora podem alterar as agendas). As agendas de sala contam como agendas secundárias, e a conta de serviço é um endereço externo.",
          "Abra calendar.google.com. Ao lado de Other calendars (outras agendas), clique em +, escolha Browse resources (procurar recursos) e marque as salas.",
          "Para cada sala, abra Settings and sharing (configurações e compartilhamento). Em Share with specific people or groups (compartilhar com pessoas ou grupos específicos), adicione o e-mail da conta de serviço e defina a permissão como Make changes to events (fazer alterações nos eventos).",
        ],
      },
      {
        type: "p",
        text: "Make changes to events é a permissão a mais de que a reserva pelas telas precisa. Uma sala compartilhada com See all event details (ver todos os detalhes dos eventos) mostra as reservas, mas não pode ser reservada na placa da porta nem na mesa: o que for reservado ali fica no aparelho até o compartilhamento ser alterado.",
      },
      { type: "h2", text: "Coloque a chave no aparelho por Settings" },
      {
        type: "steps",
        items: [
          "Na tela da mesa, ou no navegador de um notebook, no endereço da página da sala, toque em Options, depois em Settings, digite o PIN e abra Calendar.",
          "Digite o endereço da agenda da sala.",
          "Forneça a chave com Upload, a partir de um notebook, ou com From USB stick, com o arquivo .json na raiz de um pen drive conectado ao Pi da sala. Depois disso, a página mostra só de quem é a chave e quando ela foi salva.",
          "A página diz Saved: applies after a restart (salvo: vale depois de reiniciar). Toque em Restart now (reiniciar agora).",
        ],
      },
      { type: "h2", text: "Confira" },
      {
        type: "p",
        text: "Abra Settings, depois Check, e toque em Calendar. A resposta informa a conta com que a sala se conectou, a agenda da sala e as próximas reservas, e diz se a placa da porta e a página da sala podem reservar nessa agenda. A mesma verificação roda em um terminal no Pi:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Depois, crie um evento de teste no Google Agenda para daqui a alguns minutos, com a sala adicionada em Rooms (salas) e um link do Google Meet ou do Zoom. Em até um minuto, a página da sala o lista em Today (hoje) e, dez minutos antes do início, mostra Join now.",
      },
    ],
    faq: [
      {
        q: "Isso funciona sem o Google Workspace?",
        a: "Este guia precisa dele: cada sala é um recurso de sala no Admin Console do Google Workspace. Em vez disso, uma sala pode ler uma caixa de correio de sala do Microsoft 365. Ela então mostra as reservas e entra nelas, mas não consegue reservar pelas próprias telas, e esse caminho foi testado só com um simulador. Os passos estão em docs/reference.md no repositório.",
      },
      {
        q: "O que a chave pode fazer?",
        a: "Ela só pode ler e reservar as agendas que você compartilhou com ela. Ela fica no aparelho da sala. Para retirar o acesso dela, apague a chave na página Keys da conta de serviço, no console do Google Cloud.",
      },
      {
        q: "O que acontece quando o Google está fora de alcance?",
        a: "A sala mantém uma cópia local do seu dia e continua funcionando. As reservas feitas nas telas dela ficam guardadas no aparelho e são enviadas ao Google Agenda assim que ele volta a ficar acessível.",
      },
      {
        q: "Por que uma reserva não aparece nas telas da sala?",
        a: "A sala não foi adicionada ao evento, a sala recusou o evento porque aquele horário já estava ocupado, ou ele está a mais de 7 dias de distância. Reservas canceladas nunca aparecem.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "conference-room-join-google-meet",
    topic: "google-meet",
    title: "Como fazer uma sala de reunião entrar no Google Meet sem ninguém precisar fazer login",
    metaTitle: "Entrar no Google Meet pelo aparelho da sala de reunião",
    description:
      "O Google Meet recusa convidados automatizados. Dê a cada sala um usuário do Workspace, evite que a sessão expire e faça login uma vez pela mesa.",
    intro:
      "O Google Meet recusa convidados que chegam por um navegador automatizado, e é assim que o aparelho de uma sala entra. A saída é dar a cada sala um usuário próprio do Google Workspace e fazer o login dele uma única vez. Depois disso, quem está na sala só toca em Join now.",
    body: [
      { type: "h2", text: "Por que o Meet recusa um convidado automatizado" },
      {
        type: "p",
        text: "O Meet aceita o navegador de uma pessoa como convidado. Ele recusa o mesmo navegador quando é um software que o controla, com a mensagem “You can't join this video call” (você não pode participar desta videochamada), porque um navegador controlado avisa que é automatizado. O Croom nunca disfarça o navegador para contornar isso. Em vez disso, a sala entra logada como um usuário do Workspace, a partir de um perfil de navegador guardado no aparelho. Uma sala logada entra nas reuniões da sua organização sem precisar pedir para participar, e pede para entrar nas de todos os outros com o próprio nome.",
      },
      { type: "h2", text: "Um usuário do Workspace por sala" },
      {
        type: "steps",
        items: [
          "No Admin Console, abra Directory, depois Users (usuários), depois Add new user (adicionar novo usuário). Por exemplo: nome Room, sobrenome 1, e-mail principal room1@example.com.",
          "Defina você mesmo uma senha forte, em vez de deixar o Google gerar uma que precisa ser trocada no primeiro login.",
          "Repita para cada sala. O nome de exibição é o que os anfitriões veem quando a sala entra, então mantenha o nome da sala.",
        ],
      },
      {
        type: "p",
        text: "Isso custa uma licença de usuário do Workspace por sala; a de qualquer edição serve. Uma única conta compartilhada por todas as salas sai mais barato, mas aí todas as salas aparecem com o mesmo nome nas chamadas e ninguém sabe qual sala é qual.",
      },
      { type: "h2", text: "Sessões que não expiram" },
      {
        type: "steps",
        items: [
          "Em Directory, depois em Organizational units (unidades organizacionais), crie uma unidade chamada Meeting rooms. Selecione os usuários das salas na lista de usuários e mova-os para ela com Change organizational unit (alterar unidade organizacional).",
          "Em Security (segurança), depois em Access and data control (controle de dados e acesso), depois em Google session control (controle de sessão do Google), selecione a unidade Meeting rooms e defina a duração da sessão na web para nunca expirar, ou para a opção mais longa disponível.",
          "Em Security, depois em Authentication (autenticação), depois em 2-Step Verification (verificação em duas etapas), para a mesma unidade: permita que os usuários a ativem, mas não a torne obrigatória, para que o login único precise só da senha.",
        ],
      },
      {
        type: "warning",
        text: "Sem a configuração de sessão, o Google desconecta as salas no ritmo dele, e alguém precisa fazer o login de cada uma de novo. Se uma sala é desconectada a cada duas semanas, mais ou menos, a configuração não está aplicada à unidade Meeting rooms.",
      },
      { type: "h2", text: "O login único, pela mesa, na TV" },
      {
        type: "steps",
        items: [
          "Na tela da mesa, toque em Options, depois em Settings, digite o PIN e abra Meetings. Se a sala ainda não tiver uma pasta de login, toque em Use /var/lib/croom/meet-profile e depois em Restart now.",
          "Toque em Sign in to Google (fazer login no Google). A página de login do Google ocupa a TV, e a mesa mostra um touchpad em tela cheia com Type on the TV (digitar na TV), Done (concluído) e Cancel (cancelar).",
          "Use o touchpad para clicar no campo de e-mail na TV e depois Type on the TV para digitar o endereço da sala, por exemplo room1@example.com. Digite a senha e aceite os avisos do Google do mesmo jeito.",
          "Quando o Google mostrar a conta, toque em Done. A mesa diz Signed in as (logado como), com o endereço, e a TV volta ao protetor de tela.",
        ],
      },
      {
        type: "p",
        text: "Cancel, ou 15 minutos sem nenhum toque, não muda nada. O login é recusado enquanto a sala está em reunião. Quando a mesa não pode ser usada, o mesmo login roda em um terminal, por VNC, com o serviço da sala parado antes. Aqui, pi é o usuário com que o serviço roda:",
      },
      {
        type: "code",
        text: "sudo -u pi DISPLAY=:0 /opt/croom/venv/bin/croom --sign-in-meet -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "Teste" },
      {
        type: "p",
        text: "Inicie uma reunião com uma conta da sua própria organização, digite o código ou o link na tela da mesa e toque em Join. A sala está na chamada em cerca de quinze segundos, e ninguém precisa admiti-la. Em uma reunião organizada por outra organização ou por uma conta pessoal do Google, a sala pede para entrar com o próprio nome, e o anfitrião tem cinco minutos para admiti-la.",
      },
      {
        type: "p",
        text: "Um limite a conhecer: os rótulos em inglês dos botões que a sala procura na página de chamada do Meet ainda não foram confirmados em um aparelho de sala real. Um controle cujo botão não é encontrado fica oculto, em vez de ser acionado errado.",
      },
    ],
    faq: [
      {
        q: "O que a sala pode fazer em uma chamada do Meet pela mesa?",
        a: "Silenciar o microfone, câmera, levantar a mão, legendas, layout, reações, a lista de participantes com Pin (fixar), chat e ações do anfitrião. A mesa mostra só o que o Meet oferece à sala naquele momento.",
      },
      {
        q: "Onde fica guardada a sessão logada?",
        a: "No aparelho da sala, em /var/lib/croom/meet-profile, que pertence ao usuário do serviço da sala e a mais ninguém. Para retirar o acesso de uma sala, suspenda o usuário dela no Admin Console.",
      },
      {
        q: "A página da sala diz que o login expirou ou nunca foi feito. E agora?",
        a: "A página de login do Google apareceu no lugar da reunião. Faça Sign in to Google de novo em Settings, depois Meetings.",
      },
      {
        q: "O Google pede um telefone ou um segundo fator durante o login. Por quê?",
        a: "A 2-Step Verification está obrigatória para os usuários das salas. Configure a unidade Meeting rooms para permitir, mas não exigir, espere alguns minutos e tente de novo.",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "join-zoom-meetings-raspberry-pi",
    topic: "zoom",
    title: "Como entrar em reuniões do Zoom a partir de um Raspberry Pi",
    metaTitle: "Como entrar em reuniões do Zoom com um Raspberry Pi",
    description:
      "O Zoom bloqueia convidados automatizados no cliente web. Entre por uma sala com Raspberry Pi pelo Meeting SDK do Zoom: o app, a revisão, as credenciais.",
    intro:
      "Uma sala Croom entra no Zoom pelo Meeting SDK do Zoom, o caminho com suporte do Zoom para um cliente personalizado. As reuniões da sua própria conta Zoom funcionam assim que as chaves do app do SDK estão no aparelho. As reuniões organizadas por outras contas precisam antes da revisão do Zoom, e isso leva semanas.",
    body: [
      { type: "h2", text: "Por que o cliente web público recusa a sala" },
      {
        type: "p",
        text: "O aparelho de uma sala não tem ninguém ao teclado, então é um software que controla o navegador. O cliente web público do Zoom responde a um navegador assim com “Automated bots aren't allowed to join this meeting” (robôs automatizados não podem entrar nesta reunião). Essa é a política do Zoom, não um problema de layout da página, e o Croom não disfarça o navegador para contorná-la. Uma sala sem arquivo de credenciais recorre a esse cliente web, e o Zoom a bloqueia.",
      },
      { type: "h2", text: "Crie o app do Meeting SDK" },
      {
        type: "steps",
        items: [
          "Faça login no App Marketplace, em marketplace.zoom.us, como proprietário da conta ou como um administrador cujo papel tenha a permissão Zoom for developers. Abra Develop e escolha Build App.",
          "Escolha General App e clique em Create. O Zoom incorporou o antigo tipo de app Meeting SDK ao General App.",
          "Em Basic Information, dê um nome a ele, por exemplo Croom rooms, e escolha Admin-managed.",
          "Abra Features e a aba Embed, ative Meeting SDK e salve. Deixe desativadas as três chaves logo abaixo.",
          "Em Scopes, adicione user:read:zak:admin. O fluxo de criação não continua com a página Scopes vazia.",
          "Em App Credentials, copie o Client ID e o Client Secret de Development.",
        ],
      },
      { type: "h2", text: "O que funciona de imediato com a sua própria conta" },
      {
        type: "p",
        text: "O par de desenvolvimento entra de imediato em reuniões organizadas na sua própria conta Zoom. Se essas forem as únicas reuniões em que as suas salas entram, coloque as duas chaves no aparelho e pare por aqui.",
      },
      { type: "h2", text: "O que a revisão do Zoom acrescenta" },
      {
        type: "p",
        text: "O Zoom só deixa um app do SDK entrar em reuniões organizadas por outras contas depois de ter revisado o app e, desde março de 2026, só como um usuário do Zoom logado. Para reuniões com clientes e fornecedores, você precisa de mais três coisas:",
      },
      {
        type: "list",
        items: [
          "A revisão. Escolha Request to publish para o app, preencha a ficha de listagem e um breve Technical Design Document, selecione o público External Zoom users e envie. Depois da aprovação, defina o app como Unlisted e use o Client ID e o Client Secret de Production.",
          "Um app Server-to-Server OAuth com os escopos user:read:zak:admin e user:read:token:admin, ativado. Copie o Account ID, o Client ID e o Client Secret dele.",
          "Um usuário do Zoom para cada sala, do tipo Basic, com o nome da sala como nome de exibição.",
        ],
      },
      {
        type: "p",
        text: "Quanto tempo esperar: a revisão leva semanas, e o Zoom pede que os desenvolvedores enviem o app com pelo menos um mês de antecedência. O Zoom pediu as páginas de documentação, privacidade e termos em um domínio verificado que pertença a você, e um vídeo de demonstração ou uma sessão ao vivo de uma sala entrando em uma reunião. Cada organização registra o seu próprio app; não existe um app do Croom compartilhado. Um envio completo, que serve de modelo, está em deploy/zoom-marketplace/ no repositório.",
      },
      {
        type: "warning",
        text: "O caminho para reuniões de anfitriões externos ainda não foi verificado em uma reunião real organizada por outra conta. Se o Zoom continuar recusando depois da aprovação, a alternativa é a autorização OAuth do próprio app do SDK, que não foi desenvolvida.",
      },
      { type: "h2", text: "O arquivo de credenciais" },
      {
        type: "p",
        text: "Copie deploy/rooms/zoom-credentials.example.json para zoom-credentials.json. Preencha sempre sdk_client_id e sdk_client_secret, e account_id, s2s_client_id, s2s_client_secret e room_user para reuniões externas. Esses quatro andam juntos: preencha todos ou nenhum. Cada sala recebe o seu próprio arquivo, porque room_user muda.",
      },
      {
        type: "steps",
        items: [
          "Na tela da mesa, toque em Options, depois em Settings, digite o PIN e abra Meetings.",
          "Forneça o arquivo por upload a partir de um notebook ou por um pen drive no Pi da sala, ou toque em Type the keys (digitar as chaves) para as duas chaves do SDK.",
          "Toque em Restart now.",
          "Abra Check e toque em Zoom keys. A resposta termina com Ready (pronto).",
        ],
      },
      {
        type: "p",
        text: "A mesma verificação roda em um terminal no Pi:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-zoom -c /etc/croom/config.yaml",
      },
    ],
    faq: [
      {
        q: "Cada sala precisa de uma licença paga do Zoom?",
        a: "Não. O usuário do Zoom da sala é um usuário Basic, que é gratuito em uma conta paga. Ele nunca organiza nada.",
      },
      {
        q: "O app fica público depois da revisão do Zoom?",
        a: "Não. Revisado não quer dizer público. Você define o app como Unlisted depois da aprovação. Ele não tem telas nem login próprios, então é inútil sem as credenciais nos seus aparelhos.",
      },
      {
        q: "O que a sala pode fazer em uma reunião do Zoom pela mesa?",
        a: "Silenciar o microfone, câmera, levantar a mão, reações, legendas, visualização em galeria ou do orador, ocultar a própria imagem, participantes, chat (somente leitura), controles do anfitrião e Magnify (ampliar), para aumentar uma tela compartilhada em até 4 vezes. Os rótulos dos botões que ela procura foram lidos nos arquivos do cliente web 6.5.0 do Zoom, ainda não em uma reunião real; um controle cujo botão não é encontrado fica oculto, em vez de ser acionado errado.",
      },
      {
        q: "Onde entra a senha da reunião?",
        a: "Ela pode estar no link, no texto do convite colado na reserva, ou ser digitada no campo Passcode, que aparece na tela da mesa para um ID de reunião sozinho ou para um link sem senha.",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "meeting-room-door-sign-free-or-busy",
    topic: "door-sign",
    title: "Como mostrar se uma sala de reunião está livre em uma tela ao lado da porta",
    metaTitle: "Mostre se a sala de reunião está livre em uma tela na porta",
    description:
      "Uma placa na porta da sala de reunião: qualquer navegador em /sign, status verde, âmbar e vermelho, reserva na porta e a barra de luz do painel SMT1019.",
    intro:
      "Toda sala Croom oferece uma página de placa da porta que diz se a sala está livre, quem está com ela e até quando. Qualquer tela pequena com navegador pode mostrá-la. Em um painel de parede SMT1019, um app também acende a borda do painel na cor do status.",
    body: [
      { type: "h2", text: "Qualquer navegador em /sign" },
      {
        type: "steps",
        items: [
          "Coloque uma tela pequena ao lado da porta, em uma rede que alcance o aparelho da sala. Ela só precisa de energia e da rede, por PoE ou Wi-Fi.",
          "Defina como página inicial do navegador dela o endereço do aparelho da sala na porta 8080, seguido de /sign. Por exemplo: http://10.0.0.21:8080/sign.",
        ],
      },
      {
        type: "p",
        text: "A placa mostra o nome da sala, o nome da organização ao lado do logotipo, a hora e a data, e as três próximas reservas de hoje; This week (esta semana) mostra os próximos sete dias. A página não pede login: ela é feita só para a rede do escritório. Os botões dela precisam de uma tela sensível ao toque.",
      },
      { type: "h2", text: "As cores e o que elas significam" },
      {
        type: "list",
        items: [
          "Verde: livre. Não há nada acontecendo agora e nada começa nos próximos dez minutos. A etiqueta diz, por exemplo, Free until 1:00 PM (livre até as 13h).",
          "Âmbar: começa em breve. Uma reserva começa nos próximos dez minutos.",
          "Vermelho: em uso ou reservada. Uma reunião ou uma reserva está em andamento, por exemplo Booked until 2:00 PM (reservada até as 14h).",
          "Cinza: Sign not connected (placa sem conexão). A placa não consegue alcançar o aparelho da sala.",
        ],
      },
      {
        type: "p",
        text: "O status aparece de três formas ao mesmo tempo, para poder ser lido do corredor: uma faixa colorida na borda esquerda, uma etiqueta de cor sólida sob o nome da sala e um contorno em volta da reserva em andamento.",
      },
      { type: "h2", text: "Reservar na porta" },
      {
        type: "p",
        text: "Para reservar, a sala precisa estar conectada ao Google Agenda, com a agenda compartilhada de modo que a sala possa fazer alterações nos eventos. Uma sala que lê uma agenda do Microsoft 365 mostra as reservas dela e diz Book this room in Outlook (reserve esta sala no Outlook) onde ficariam os botões. Ninguém precisa de login nem de PIN na placa.",
      },
      {
        type: "steps",
        items: [
          "Para ocupar uma sala livre na hora, toque em Use now (usar agora). Digite o seu nome ou o nome da reunião, escolha uma duração e toque em Start. A placa fica vermelha.",
          "Para reservar com antecedência, toque em Book (reservar). Escolha o dia, hoje ou um dos próximos seis, e depois um horário de início livre. Os horários vão de 15 em 15 minutos, das 8:00 às 18:00, a menos que o horário de reservas tenha sido alterado.",
          "Digite um nome, escolha How long (duração), de 15 minutos a 4 horas, e toque em Book.",
        ],
      },
      {
        type: "p",
        text: "A reserva vai para a agenda Google da sala. Uma reserva feita nas telas da sala e que ainda não começou tem Cancel ao lado. End now (encerrar agora) fica só na tela da mesa, para que ninguém no corredor encerre uma reunião. Uma reserva feita no Google Agenda é alterada no Google.",
      },
      {
        type: "tip",
        text: "Os títulos das reuniões são públicos: eles aparecem na placa da porta. Para uma reunião confidencial, use um título neutro.",
      },
      { type: "h2", text: "O painel de parede SMT1019 e a barra de luz" },
      {
        type: "p",
        text: "O SMT1019 é um painel de parede PoE de 10,1 polegadas com Android 14. O app Croom Door Sign mostra a mesma página em tela cheia e acende a barra de LED em volta do painel: verde quando a sala está livre, amarela quando uma reserva começa nos próximos dez minutos, vermelha quando a sala está em uso, e apagada quando a placa está sem conexão.",
      },
      {
        type: "p",
        text: "Configurado como proprietário do dispositivo (device owner) do painel, o app permite que a sala reinicie o painel, mude o Wi-Fi dele e atualize o app por Settings, na tela da mesa. Isso exige uma restauração de fábrica, o APK de release por USB e alguns comandos adb, cerca de 30 minutos por painel; eles estão em android/door-sign/README.md no repositório. O app também pode funcionar como uma câmera ONVIF para o UniFi Protect, o que vem desativado por padrão.",
      },
      {
        type: "warning",
        text: "Reiniciar, atualizar e mover um painel por Settings foram verificados até agora com simuladores de Android, ainda não em um painel real. Uma atualização do app não pode ser desfeita, porque o Android só instala uma versão mais nova.",
      },
      { type: "h2", text: "As escolhas em Options" },
      {
        type: "p",
        text: "A aparência da placa é escolhida na tela da mesa, em Options, depois Door sign, sem PIN. Todas as placas de porta da sala acompanham em poucos segundos.",
      },
      {
        type: "list",
        items: [
          "Door sign background (fundo da placa): oito fotografias de Austin, no Texas, sob uma camada azul-marinho, ou Plain, que deixa só o azul-marinho.",
          "Your pictures (suas imagens): fotografias suas, assim que a sala tiver alguma. Você as adiciona em Settings, depois Door sign pictures, atrás do PIN, em um notebook ou celular na rede do escritório: JPEG, PNG ou WebP, no máximo doze. Até agora, isso rodou com arquivos de imagem em um navegador de computador, ainda não em um Raspberry Pi, um painel de parede ou um celular.",
          "Football scores (placares de futebol americano): uma faixa na parte de baixo para Texas, Michigan, Texas A&M e Missouri, todos desativados por padrão. Enquanto algum estiver ativado, o aparelho da sala lê o feed público de calendário de jogos da ESPN.",
        ],
      },
    ],
    faq: [
      {
        q: "A tela da porta precisa ser o painel SMT1019?",
        a: "Não. Qualquer tela pequena com navegador mostra a placa. A barra de luz é do SMT1019; em outro tablet Android, o app mostra a placa sem luzes.",
      },
      {
        q: "Alguém pode encerrar uma reunião pela porta?",
        a: "Não. End now só existe na tela sensível ao toque da mesa.",
      },
      {
        q: "O que a placa mostra quando o aparelho da sala está desligado?",
        a: "Ela fica cinza e diz Sign not connected, e a barra de luz do painel se apaga. Ela se recupera sozinha quando o aparelho da sala volta a responder.",
      },
      {
        q: "A tela da porta precisa de acesso à internet?",
        a: "Não. Ela só precisa alcançar o aparelho da sala na porta 8080, em HTTP simples. Quem fala com o Google é o aparelho da sala.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "control-lg-samsung-tv-from-meeting-table",
    topic: "tv-control",
    title: "Como controlar a TV da sala pela mesa de reunião",
    metaTitle: "Controle a TV da sala pela mesa de reunião",
    description:
      "Pareie a TV da sala pela tela da mesa: LG, Samsung, Sony, Roku TV, Fire TV ou Google TV. Find TVs, ligar a TV antes da reunião, um controle e um touchpad.",
    intro:
      "Uma sala Croom controla a TV pela rede. Pela tela da mesa, você encontra a TV, faz o pareamento uma vez e passa a ter liga/desliga, entrada, volume, um controle remoto completo e um touchpad. Seis tipos de TV podem ser controlados; qualquer outra tela HDMI ainda mostra a reunião.",
    body: [
      { type: "h2", text: "Quais TVs, e o que a mesa consegue fazer com cada uma" },
      { type: "visual", name: "tv-brands" },
      { type: "h2", text: "O que precisa estar ativado em cada TV" },
      {
        type: "list",
        items: [
          "LG webOS: LG Connect Apps ativado, e Mobile TV On (algumas TVs chamam de Turn on via Wi-Fi), a menos que o Quick Start+ esteja ativado. Procure em Settings, General, Devices; as versões recentes do webOS costumam trazer essas opções em TV Management ou External Devices.",
          "Samsung Tizen: Power On with Mobile ativado, nas configurações de rede da TV. Se a TV ficar pedindo para permitir o Croom, defina Access Notification como First Time Only em Device Connection Manager.",
          "Sony Bravia: IP control, com Authentication definido como Normal and Pre-Shared Key, e Remote start.",
          "Roku TV: Control by mobile apps definido como Enabled, e Fast TV start.",
          "Fire TV: ADB debugging, em Settings, My Fire TV, Developer options.",
          "Google TV: nada na TV.",
          "Em todas: a TV e o Pi da sala na mesma rede local, e o endereço da TV reservado no roteador, para que continue o mesmo.",
        ],
      },
      { type: "h2", text: "Find TVs e o pareamento" },
      {
        type: "steps",
        items: [
          "Ligue a TV e deixe o controle remoto dela à mão.",
          "Na tela da mesa, toque em Options, depois em TV, depois em Find TVs (encontrar TVs). As TVs que a sala consegue reconhecer na rede aparecem na lista depois de alguns segundos.",
          "Toque em Connect ao lado da TV da sala. A sala salva a marca, o endereço e o endereço MAC que conseguiu descobrir, e inicia o pareamento.",
          "Faça o pareamento. Em uma LG ou uma Samsung, aceite o pedido do Croom com o controle remoto da própria TV, em até um minuto. Em uma Fire TV, marque Always allow from this computer (sempre permitir a partir deste computador) e depois escolha Allow (permitir). Para uma Sony ou uma Google TV, digite na mesa o código que a TV mostra. Uma Roku TV não pede nada.",
          "Toque em Change TV e abra Connection settings. Confira TV MAC address e Room Pi input, que é HDMI 1 a menos que você mude, e toque em Save connection.",
        ],
      },
      {
        type: "p",
        text: "Não é preciso editar arquivo de configuração nem reiniciar. Se o endereço MAC não pôde ser descoberto, digite o que aparece nas configurações de rede da TV para a conexão ativa. A mesa se conecta sem ele, mas ligar a TV depende dele.",
      },
      { type: "h2", text: "Ligar a TV antes de uma reunião" },
      {
        type: "p",
        text: "Uma LG ou uma Samsung é ligada com uma mensagem Wake-on-LAN, e é por isso que o endereço MAC dela importa. As outras quatro também recebem a ordem de ligar pela própria conexão delas, o que funciona enquanto a TV continua na rede em modo de espera. Por padrão, a sala liga a TV quando o software dela inicia e antes de cada entrada em uma reunião. Antes de entrar, ela também muda a TV para a entrada do Pi da sala, mesmo que a TV esteja exibindo TV ao vivo ou um app, exceto em uma Samsung. A entrada na reunião espera até 15 segundos pela TV e depois segue sem ela. Uma TV desligada pela mesa fica desligada até alguém ligá-la ou até a próxima entrada em uma reunião começar.",
      },
      { type: "h2", text: "O controle remoto" },
      {
        type: "p",
        text: "Abra-o em Options, depois TV, ou em TV, na barra superior, durante uma reunião: Power, Input, Home, Menu, o volume e Mute, as teclas de canal, um direcional redondo com OK, Back, Exit, Info e Guide, as teclas numéricas e as teclas de reprodução e coloridas. Power pede um segundo toque para desligar a TV. Input lista as entradas da TV, com a do Pi da sala marcada como Croom. Ligar uma TV leva até cerca de 23 segundos.",
      },
      { type: "h2", text: "O touchpad" },
      {
        type: "p",
        text: "Abaixo das teclas há três modos. Pointer transforma o direcional em um trackpad para o cursor da própria TV, na LG. Room Pi mouse move um mouse virtual no Pi atrás da TV, para clicar em uma janela de diálogo na TV durante uma chamada. Full-screen touchpad entrega a tela inteira da mesa a qualquer um dos dois. Um dedo move, um toque clica, dois dedos rolam, e tocar, segurar e depois mover arrasta.",
      },
      { type: "h2", text: "O que algumas TVs não conseguem informar" },
      {
        type: "p",
        text: "O controle da Samsung usa uma conexão local, sem conta SmartThings. Por ela, a TV não informa de forma confiável a entrada atual, o volume nem se está no mudo. Por isso, Input abre o menu de fontes da TV em vez de trocar direto, Mute alterna o som, e a sala não consegue selecionar sozinha a entrada HDMI antes de entrar em uma reunião. Pointer fica oculto em uma TV Samsung.",
      },
      {
        type: "p",
        text: "Só uma LG tem um ponteiro para o cursor da própria TV. Uma Roku TV e uma Fire TV não informam o volume nem se estão no mudo; as teclas de volume continuam funcionando. Uma Fire TV ou uma Google TV não consegue dizer qual entrada está exibindo, então a sala troca a entrada toda vez que entra em uma reunião. Se o Pi da sala não aparecer, tente a entrada HDMI seguinte em Connection settings.",
      },
      {
        type: "warning",
        text: "Sendo honestos sobre os testes: nenhuma das seis foi experimentada por este projeto com uma TV real. O controle remoto, o pareamento e o touchpad foram verificados com TVs simuladas e um mouse simulado. Uma sala confirma a sua própria TV na primeira vez em que é usada.",
      },
    ],
    faq: [
      {
        q: "Ele usa HDMI-CEC?",
        a: "Não. Todo o controle da TV é feito pela rede, e é por isso que a TV e o Pi da sala precisam estar na mesma rede local.",
      },
      {
        q: "Find TVs não lista nada. O que devo conferir?",
        a: "Que a TV está ligada, que LG Connect Apps está ativado, no caso de uma LG, e que a TV e o Pi da sala estão na mesma rede. Um firewall no Pi que bloqueie UDP de entrada esconde todas as TVs.",
      },
      {
        q: "A TV fica pedindo o pareamento de novo. E agora?",
        a: "A TV esqueceu a mesa, depois de uma restauração, por exemplo. Toque em Forget TV, depois em Pair, e aceite o novo pedido na TV com o controle remoto dela.",
      },
      {
        q: "Quem pode usar o controle remoto?",
        a: "Qualquer pessoa na rede que consiga abrir a página da sala: como o resto da página, o controle remoto não pede login. Coloque as salas em uma rede em que você confia.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-dashboard-raspberry-pi",
    topic: "dashboard",
    title: "Como acompanhar todas as salas de reunião em um único painel de controle em um Raspberry Pi",
    metaTitle: "Painel de controle de salas de reunião no Raspberry Pi",
    description:
      "Rode o painel do Croom em um Raspberry Pi próprio: todas as salas de relance, instalação em um comando, tokens de registro, backups noturnos, HTTP simples.",
    intro:
      "O painel de controle do Croom é um Raspberry Pi pequeno, sempre ligado, na rede do escritório, ao qual todas as salas se reportam. Um comando o instala, e o mesmo comando o atualiza. Reserve cerca de 30 minutos, a maior parte esperando o Pi baixar e compilar.",
    body: [
      { type: "h2", text: "O que ele mostra" },
      {
        type: "p",
        text: "O painel de controle mostra todas as salas de relance: quais aparelhos de sala estão online, o status e as reuniões deles. Abaixo de cada sala, ele lista as telas de mesa e as placas de porta da sala, como a sala as informa. A página Provisioning gera o token de registro de que cada sala precisa. As salas continuam entrando em chamadas enquanto o painel de controle está desligado. Elas só aparecem como Offline até ele voltar.",
      },
      { type: "h2", text: "O que você precisa" },
      {
        type: "list",
        items: [
          "Um Raspberry Pi 4 ou Pi 5 com 4 GB ou mais, a fonte de alimentação oficial dele, um cabo Ethernet e um cartão microSD de 32 GB. Qualquer outro computador de 64 bits com Docker também serve.",
          "Um computador com o Raspberry Pi Imager e SSH. O Pi do painel de controle não precisa de tela nem de teclado.",
          "O login do seu roteador, para reservar o endereço do Pi.",
        ],
      },
      {
        type: "tip",
        text: "Deixe o painel de controle em um Pi só para ele, não em um aparelho de sala. O Pi de uma sala fica ocupado durante as chamadas e é a primeira coisa a ser tirada da tomada ou reinstalada.",
      },
      { type: "h2", text: "Prepare o Pi" },
      {
        type: "steps",
        items: [
          "No Raspberry Pi Imager, escolha Raspberry Pi OS Lite (64-bit). Defina o nome de host como croom, um usuário e uma senha que você vai guardar, e o seu fuso horário, e ative o SSH. Pule o Wi-Fi e use o cabo.",
          "Ligue o Pi, espere dois minutos e conecte-se do seu computador com ssh pi@croom.local, com o seu usuário no lugar de pi.",
          "Digite hostname -I para ver o endereço do Pi e depois reserve esse endereço no roteador (uma reserva de DHCP). Ele entra na configuração de todas as salas.",
        ],
      },
      { type: "h2", text: "A instalação em um único comando" },
      {
        type: "code",
        text: "sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install-dashboard.sh --admin-email you@example.com",
      },
      {
        type: "p",
        text: "O instalador instala o Docker, copia o código para /opt/croom-dashboard, grava os segredos uma única vez em um arquivo privado, compila e inicia o painel de controle com o banco de dados PostgreSQL dele, e configura backups noturnos. A compilação leva cerca de dez minutos em um Pi. As últimas linhas mostram o endereço do painel de controle, o e-mail do administrador e uma senha exibida só dessa vez, então copie-a na hora. Depois, abra o painel de controle em um computador na rede do escritório, faça login e troque a senha em Settings.",
      },
      {
        type: "p",
        text: "Para atualizar mais tarde, rode o instalador de novo. Ele baixa as mudanças, recompila e reinicia; aparelhos, usuários e tokens são mantidos.",
      },
      {
        type: "code",
        text: "sudo bash /opt/croom-dashboard/installer/install-dashboard.sh",
      },
      { type: "h2", text: "Tokens de registro" },
      {
        type: "steps",
        items: [
          "Em Provisioning, digite o nome da sala e clique em Generate Token.",
          "Copie o token mostrado em Enrollment Token para a configuração dessa sala, junto com o endereço do painel de controle na porta 3001, por exemplo http://10.0.0.50:3001.",
          "Instale ou reinicie a sala. Ela aparece em Devices como online em até um minuto.",
        ],
      },
      {
        type: "p",
        text: "Um token funciona uma única vez, e por 24 horas. A sala o troca por uma chave só dela, que fica guardada no aparelho e com a qual ela prova quem é dali em diante. Se um aparelho for reinstalado, crie um novo token para ele. Para uma sala que já está funcionando, o endereço do painel de controle e o token também ficam na tela da mesa, em Settings, depois AI & dashboard.",
      },
      { type: "h2", text: "Backups" },
      {
        type: "p",
        text: "Um backup roda sozinho toda noite às 02:30 em /var/backups/croom-dashboard, legível só pelo root, e 14 dias são mantidos. Para fazer um agora mesmo:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom-dashboard-backup.service",
      },
      { type: "h2", text: "HTTP simples na rede do escritório" },
      {
        type: "warning",
        text: "O painel de controle fala HTTP simples, sem TLS. Ele é feito para a rede do escritório: nada fica acessível pela internet, a menos que você redirecione uma porta, o que a instalação nunca pede. O HTTPS não vem embutido.",
      },
      { type: "h2", text: "Atrás de um login único (SSO), ou no Kubernetes" },
      {
        type: "p",
        text: "Um proxy reverso seu pode colocar TLS e o login da sua organização na frente do painel de controle. É uma segunda barreira: as pessoas fazem login no proxy e depois no próprio painel de controle. O guia é deploy/dashboard/single-sign-on.md, no repositório, e os dois exemplos dele foram rodados só com simuladores.",
      },
      {
        type: "p",
        text: "Uma organização que usa o Kubernetes pode instalar o painel de controle com o chart do Helm em deploy/kubernetes/croom-dashboard, em vez do Docker Compose. Sendo honestos, o chart foi renderizado e conferido com os esquemas do Kubernetes, e nunca foi instalado em um cluster real.",
      },
    ],
    faq: [
      {
        q: "As salas param de funcionar quando o painel de controle cai?",
        a: "Não. As salas continuam entrando em chamadas. Elas só aparecem como Offline no painel de controle até ele voltar. Depois de uma queda de energia, o painel de controle volta sozinho em cerca de um minuto.",
      },
      {
        q: "Existe uma versão hospedada do painel de controle?",
        a: "Não. Não existe nuvem do Croom nem conta. O painel de controle roda no seu próprio Raspberry Pi ou computador com Docker, na sua própria rede.",
      },
      {
        q: "Esqueci a senha de administrador. E agora?",
        a: "Apague o usuário administrador do banco de dados e reinicie o painel de controle: a próxima inicialização cria o administrador de novo a partir do arquivo privado de configurações. Os dois comandos estão em deploy/dashboard/README.md no repositório.",
      },
      {
        q: "O que uma atualização faz com o banco de dados?",
        a: "A cada inicialização, o painel de controle primeiro atualiza as tabelas criadas por uma versão mais antiga, sem apagar nenhuma linha, e depois cria as tabelas que faltam. Depois de uma atualização a partir de uma versão sem chaves de aparelho, cada sala se registra de novo uma vez, com um novo token; usuários, salas e o histórico delas são mantidos.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "room-camera-tv-for-teams-webex-laptop",
    topic: "laptop-mode",
    title: "Como usar a câmera e a TV da sala em uma chamada do Teams ou do Webex feita de um notebook",
    metaTitle: "Use a câmera e a TV da sala em chamadas do Teams ou Webex",
    description:
      "As salas Croom não entram no Teams nem no Webex. O Laptop mode empresta a câmera, o viva-voz e a TV da sala a um notebook e reserva a sala enquanto isso.",
    intro:
      "Uma sala Croom entra em reuniões do Zoom e do Google Meet. Ela não entra em reuniões do Microsoft Teams nem do Webex. Para essas chamadas, o Laptop mode (modo notebook) passa a câmera, os microfones e o alto-falante da sala para um notebook na mesa e coloca o notebook na TV, sem ninguém precisar desconectar o equipamento da sala.",
    body: [
      { type: "h2", text: "O que o Laptop mode faz" },
      {
        type: "p",
        text: "A Logitech MeetUp da sala, que reúne a câmera, os microfones e o alto-falante em um único dispositivo USB, normalmente pertence ao Pi atrás da TV. Quando alguém toca em Laptop na tela da mesa, a MeetUp passa para um cabo USB na mesa e a TV muda para a entrada HDMI do notebook. O notebook faz a chamada no próprio aplicativo, com a MeetUp como câmera, microfone e alto-falante. Quando a reserva termina, ou quando alguém toca em Back to room (voltar para a sala), tudo volta, e Join now funciona como antes.",
      },
      {
        type: "p",
        text: "Enquanto o notebook está com a MeetUp, a sala se recusa a entrar em uma reunião e diz: The camera is on the laptop: press Back to room first (a câmera está no notebook: toque antes em Back to room). O enquadramento da câmera e o volume da sala ficam por conta do notebook durante esse tempo.",
      },
      { type: "h2", text: "O chaveador USB e o relé de que ele precisa" },
      {
        type: "list",
        items: [
          "Um Raspberry Pi como computador da sala. Um PC não tem o conector GPIO para o relé, então não tem chaveador para notebook.",
          "Um chaveador de compartilhamento USB ATEN US234: a MeetUp em uma das portas de dispositivo, o Pi da sala na porta de computador 1 e um cabo até a mesa na porta de computador 2.",
          "Um relé no GPIO 17 do Pi da sala (pino 11 do conector), ligado entre os dois contatos do botão remoto do US234. A sala aperta o botão por meio do relé, e o botão manual continua funcionando.",
          "Um cabo HDMI da mesa até uma entrada da TV só para ele, para a imagem do notebook.",
        ],
      },
      {
        type: "p",
        text: "Instalar o relé significa abrir a caixa do botão remoto e soldar um fio em cada contato. A ligação está em docs/superpowers/specs/2026-10-27-laptop-switch-design.md no repositório.",
      },
      {
        type: "warning",
        text: "Sendo honestos: o Laptop mode nunca rodou com o ATEN US234 e o relé reais. Todos os testes até agora usam um chaveador simulado, e o ID USB da MeetUp, 046d:0866, ainda precisa ser confirmado. Rode Test the switch (testar o chaveador) antes de contar com ele.",
      },
      { type: "h2", text: "Ative" },
      {
        type: "steps",
        items: [
          "Na tela da mesa, toque em Options, depois em Settings, digite o PIN e abra Laptop switch. Ative Laptop mode e toque em Restart now.",
          "De volta a Laptop switch, toque em Test the switch. Ele passa a MeetUp para o outro lado e a traz de volta, e diz o que viu.",
          "Em Options, depois TV, abra Connection settings e escolha a Laptop input, uma entrada HDMI diferente da do Pi da sala. Se ela ficar em Not set (não definida), o Laptop mode não mexe na TV.",
        ],
      },
      {
        type: "p",
        text: "Em um terminal no Pi, com o serviço da sala parado, porque é ele que ocupa o pino, este comando mostra o pino e onde a MeetUp está agora:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-laptop -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "Como iniciar e encerrar pela mesa" },
      {
        type: "steps",
        items: [
          "Conecte ao seu notebook o cabo USB da sala destinado ao notebook, e também o cabo HDMI da TV, se quiser mostrar a sua tela.",
          "Na tela principal da mesa, toque em Laptop. Se a sua reserva está em andamento, a troca acontece com um toque. Se a sala está livre, escolha uma duração em Use a laptop for (usar um notebook por) e toque em Switch to laptop (mudar para o notebook).",
          "A mesa diz The camera, microphones and speaker are on the laptop until (a câmera, os microfones e o alto-falante estão no notebook até), com o horário de término.",
          "No Teams, ou no outro aplicativo que você usa, abra as configurações de áudio e vídeo e escolha Logitech MeetUp como câmera, microfone e alto-falante.",
          "Quando terminar, toque em Back to room. Isso também acontece sozinho quando a reserva termina.",
        ],
      },
      { type: "h2", text: "A reserva que ele mantém" },
      {
        type: "p",
        text: "Se uma reserva está em andamento, o Laptop mode a usa: a sala pega a MeetUp de volta no fim dela, e acompanha o novo fim se alguém o mudar no Google Agenda. Se não há nada reservado, ele reserva a sala com o nome Laptop, a partir deste minuto, pela duração que você escolheu, para que a placa da porta e o Google Agenda mostrem a sala ocupada. Back to room encerra só uma reserva feita pelo próprio Laptop mode; uma reserva feita por outra pessoa nunca é alterada. Uma sala sem agenda Google empresta a MeetUp sem horário de término e sem reserva.",
      },
    ],
    faq: [
      {
        q: "A sala consegue entrar direto em uma reunião do Teams ou do Webex?",
        a: "Não. Não há suporte para entrar em reuniões do Teams e do Webex. Uma reserva do Teams ou do Webex ainda aparece na placa da porta e na mesa, para todos saberem que a sala está ocupada, mas não tem botão Join.",
      },
      {
        q: "E se a sala não tiver chaveador USB?",
        a: "Aí não há botão Laptop. Entre pelo seu notebook, com a câmera e o microfone dele ou com um headset. Para mostrar a sua tela, conecte o cabo HDMI da TV, se a sala tiver um, e escolha a entrada com TV, depois Input, na mesa.",
      },
      {
        q: "A TV não mostra o meu notebook. E agora?",
        a: "Toque em TV na mesa e use Input para escolher a entrada do notebook. A sala não consegue trocá-la por você quando nenhuma Laptop input está definida, quando a TV não responde, ou em uma TV Samsung.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "mini-pc-conference-room-system-debian-ubuntu",
    topic: "pc-room",
    title: "How to use a mini PC as the conference room computer, with Debian or Ubuntu",
    metaTitle: "A Mini PC as the Conference Room Computer: Debian, Ubuntu",
    description:
      "Put a mini PC behind the room's TV in place of a Raspberry Pi: Debian 13 or Ubuntu 24.04 LTS with no desktop, one installer, and what is not yet verified.",
    intro:
      "The room computer behind the TV can be an ordinary PC, such as a mini PC or a NUC, in place of the Raspberry Pi. The room software is the same on both. To be honest from the start: a PC has not been tried in a room yet. The PC install is verified in containers only, so treat the first PC room as a trial.",
    body: [
      { type: "h2", text: "What you need" },
      {
        type: "list",
        items: [
          "A PC with a 64-bit Intel or AMD processor (x86-64), such as a mini PC or a NUC, and an HDMI cable to the room's TV.",
          "Debian 13 (trixie) or Ubuntu 24.04 LTS (noble), installed without a desktop environment. Any other system, and any other release of these two, is refused. macOS and Windows are not supported.",
          "A USB camera and speakerphone. Croom is built on the Logitech MeetUp; any USB camera and speakerphone joins meetings.",
          "Your phone or laptop on the same network and, for the first call, a Google account for the room or the keys of a Zoom Meeting SDK app.",
        ],
      },
      { type: "h2", text: "Install the system without a desktop" },
      {
        type: "steps",
        items: [
          "For Debian 13: in Debian's installer, untick the desktop at Software selection, and keep SSH server and standard system utilities.",
          "For Ubuntu 24.04 LTS: install Ubuntu Server, not the desktop edition.",
          "Make one user account during the install. The room runs as that account.",
          "Plug in the TV over HDMI and the camera and speakerphone over USB, and connect the PC to the network.",
        ],
      },
      {
        type: "p",
        text: "Why without a desktop: the installer adds the one the TV's browser opens on. A PC that already starts a desktop of its own, such as GNOME's or KDE's, is refused with the words This PC already starts a desktop of its own, and nothing on it is changed.",
      },
      { type: "h2", text: "Install Croom" },
      {
        type: "p",
        text: "For one room, there is no file to edit. Sign in as the account you made, at the keyboard or over SSH, get the repository and run the installer. Without a name, the room is named after the machine:",
      },
      {
        type: "code",
        text: "sudo apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install.sh --name \"Board room\"\nsudo reboot",
      },
      {
        type: "p",
        text: "Debian installs no sudo when root is given a password. On such a PC, become root and run the installer with the name of the room's user instead:",
      },
      {
        type: "code",
        text: "apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nbash installer/install.sh --user <name>\nreboot",
      },
      {
        type: "p",
        text: "After the restart, the TV shows Set up this room and the address of the room page, with a QR code beside it. A PC installed without a desktop answers for no .local name, so the TV shows the address in numbers alone. Open it on your phone or laptop: everything else is under Options, then Settings, as on a Raspberry Pi. For several rooms, give each PC a prepared config, as the Raspberry Pi guide describes.",
      },
      { type: "h2", text: "What the installer does on a PC" },
      {
        type: "steps",
        items: [
          "It checks the PC, and changes nothing on one it cannot set up. The system must be Debian 13 or Ubuntu 24.04 LTS, started by systemd, with no desktop of its own, and every package the room needs must be installable. Each refusal ends with Nothing was changed.",
          "It fetches the room's software: the system packages, the room software as a release, the meeting browser, and the room's config and keys. If this step stops, nothing was enabled and the PC starts as it did before. Run the installer again.",
          "Only then it sets the PC up to start the room. The room's user is signed in at boot, straight into a bare desktop with no panel and no icons, the TV is set to 1920 by 1080 at 60 Hz, and the room's two services are enabled.",
        ],
      },
      {
        type: "p",
        text: "Running the installer again is safe at any point, and it is also how a PC is updated by hand.",
      },
      { type: "h2", text: "What differs from a Raspberry Pi" },
      {
        type: "list",
        items: [
          "No laptop switch. A PC has no GPIO header for the relay, so Settings, then Laptop switch says why, with no fields and no Test the switch.",
          "No VNC and no Start Croom icon. Sign the room in to Google from the table, under Settings, then Meetings, then Sign in to Google.",
          "Keys by upload only. A bare desktop mounts no USB stick by itself, so From USB stick finds none: use Upload from a laptop.",
          "Settings, then Network may have nothing to show. A PC installed without a desktop sets its network up without NetworkManager, and the installer leaves that alone. With NetworkManager installed and managing the interface, the page works as on a Pi.",
          "After a software update from Settings, if the TV stays blank, run the installer again. Only the installer adds the system libraries a newer meeting browser may come to need.",
          "The screens still say TV Pi, Room Pi mouse and Touch Pi. Those are names on the page, not checks of the hardware.",
        ],
      },
      {
        type: "p",
        text: "If the room's service ever stops, start it over SSH:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom",
      },
      { type: "h2", text: "The table screen on a PC" },
      {
        type: "p",
        text: "A second PC can be the table screen, on Debian 13 only. Ubuntu is refused there, because its Chromium is a snap. Clone the repository on it and run this with the room computer's address, then restart it once:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "The room page then opens full screen at every start. It runs at 1.5 times scale, chosen for a 1920 by 1200 touch panel, and there is no setting for that yet: on a touch screen of another size the page may not fit.",
      },
      { type: "h2", text: "What is verified, and what is not" },
      {
        type: "p",
        text: "Everything here was run in disposable Debian 13 and Ubuntu 24.04 containers, at every change: the refusals, the packages, the install as a release, the services' unit files, the room page, the door sign and the TV page answering on port 8080, and the TV's browser opening on a desktop with no screen. Nothing was run on real PC hardware.",
      },
      {
        type: "warning",
        text: "Not verified, because a container cannot show it: the sign-in at boot, the picture on a real TV, a real camera, microphone and speaker, sound over HDMI, the virtual mouse, a real Zoom or Google Meet call, Sign in to Google, a software update from Settings, and what the PC does after a power cut. The installer changes no power setting: set the PC's firmware to start when power returns.",
      },
    ],
    faq: [
      {
        q: "Can I use a PC that already has a desktop, such as Ubuntu Desktop?",
        a: "No. The installer refuses a PC that already starts a desktop of its own, and changes nothing on it. Install Debian 13 without a desktop, or Ubuntu Server 24.04 LTS.",
      },
      {
        q: "Does it work on Windows, macOS or another Linux?",
        a: "No. On a PC, Croom is installed on Debian 13 or Ubuntu 24.04 LTS, 64-bit. Any other system, and any other release of these two, is refused. macOS and Windows are not supported.",
      },
      {
        q: "Is a PC a better room computer than a Raspberry Pi?",
        a: "Nobody knows yet. The room software has run in real rooms on a Raspberry Pi. On a PC nothing has been tried on real hardware, and a PC has no laptop switch. Choose a PC if you have one to spare and are willing to say how it went.",
      },
      {
        q: "How is a PC room updated?",
        a: "From the table screen, under Options, then Settings, then Software, as on a Raspberry Pi, or by running the installer again on the PC. An update from Settings has not been verified on a PC yet.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "microsoft-365-room-calendar-meeting-room-display",
    topic: "microsoft-365-calendar",
    title: "How to show a Microsoft 365 room calendar on a meeting room's screens",
    metaTitle: "Show a Microsoft 365 Room Calendar on Meeting Room Screens",
    description:
      "Let a Croom room read a Microsoft 365 room mailbox: an app registration, read access to the room mailboxes only, four values in Settings, and the check.",
    intro:
      "A Croom room can read the bookings of a Microsoft 365 room mailbox in place of a Google calendar. They show on the table screen, the door sign and the TV, and Join now joins those with a Zoom or Google Meet link. To be honest from the start: this is verified against a stand-in for Microsoft Graph only, never against a real tenant.",
    body: [
      { type: "h2", text: "What a Microsoft 365 room does, and does not" },
      {
        type: "list",
        items: [
          "It shows the room mailbox's bookings for the week, with every occurrence of a recurring meeting, and checks the calendar every 15 seconds.",
          "Join now joins a booking that has a Zoom or Google Meet link. A Zoom or Meet link typed into the invitation wins over the Teams meeting Outlook attaches.",
          "A booking that has only a Teams or Webex link is shown as a booking and is not offered to join. The room joins Zoom and Google Meet.",
        ],
      },
      // Booking: the one block of this guide's body that says what a Microsoft 365 room cannot book. Change it when the reference does.
      {
        type: "p",
        text: "The room reads this calendar and does not book in it. Use now, Book room and End now need Google Calendar, so a Microsoft 365 room has none of them. Its screens say Book this room in Outlook: booking here needs Google Calendar. People book the room in Outlook.",
      },
      {
        type: "p",
        text: "While Microsoft cannot be reached, the room keeps the last bookings it read and says Calendar offline since, with the time. It keeps them in memory only, so a room that restarts while Microsoft is out of reach has no bookings to show until it answers.",
      },
      { type: "h2", text: "Register the application" },
      {
        type: "p",
        text: "This is done once, in the Microsoft Entra admin center. Microsoft's own page, Register an application, has the portal's current labels.",
      },
      {
        type: "steps",
        items: [
          "Open Identity, then Applications, then App registrations, then New registration. Name it, for example Croom rooms, choose Accounts in this organizational directory only, leave the redirect URI empty, and press Register.",
          "On the app's Overview, copy the Application (client) ID and the Directory (tenant) ID.",
          "Open Certificates & secrets, then New client secret. Copy the secret's Value at once: it is shown only then. The Secret ID beside it is not the secret.",
        ],
      },
      {
        type: "warning",
        text: "Do not add the Microsoft Graph application permission Calendars.Read under API permissions. Granted there, it lets the application read every mailbox's calendar in the organization. The permission is given for the room mailboxes only, in the next step.",
      },
      { type: "h2", text: "Let it read the room mailboxes, and no others" },
      {
        type: "p",
        text: "Microsoft's way to give an application a permission on some mailboxes only is RBAC for Applications in Exchange Online. It takes a member of the Organization Management role group. In Exchange Online PowerShell, after Connect-ExchangeOnline:",
      },
      {
        type: "code",
        text: "New-ServicePrincipal -AppId <Application ID> -ObjectId <Object ID of the enterprise application> -DisplayName \"Croom rooms\"\nSet-Mailbox -Identity room1@example.com -CustomAttribute1 \"CroomRoom\"\nNew-ManagementScope -Name \"Croom rooms\" -RecipientRestrictionFilter \"CustomAttribute1 -eq 'CroomRoom'\"\nNew-ManagementRoleAssignment -App <Application ID> -Role \"Application Calendars.Read\" -CustomResourceScope \"Croom rooms\"\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource room1@example.com\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource someone.else@example.com",
      },
      {
        type: "list",
        items: [
          "The first line makes the application known to Exchange. Both IDs are from Entra's Enterprise applications page, not from App registrations, whose Object ID is a different one.",
          "The next two mark the room mailboxes Croom reads and make a scope of them. Run the Set-Mailbox line once for each room.",
          "The fourth gives read-only access to the calendars of those mailboxes.",
          "The last two prove it: InScope is True for a room, and False for anybody else's mailbox.",
        ],
      },
      {
        type: "tip",
        text: "Microsoft says a change to an application's permissions can take from 30 minutes to 2 hours to apply. If the room's check fails right after this step, wait and try again.",
      },
      { type: "h2", text: "Keep the invitation in the room's calendar" },
      {
        type: "p",
        text: "A room mailbox, as Exchange makes it, deletes the text of each invitation and replaces its subject with the organizer's name. The room then shows the organizer's name for every meeting and finds no Zoom or Meet link to join. To keep both, for each room:",
      },
      {
        type: "code",
        text: "Set-CalendarProcessing -Identity room1@example.com -DeleteComments $false -DeleteSubject $false -AddOrganizerToSubject $false",
      },
      { type: "h2", text: "Put the values on the room" },
      {
        type: "steps",
        items: [
          "On the table screen, or in a laptop's browser at the room page's address, which is easier for pasting, tap Options, then Settings, enter the PIN and open Calendar.",
          "Under Calendar, choose Microsoft 365. The page then shows the Microsoft 365 settings in place of Google's.",
          "Enter the Directory (tenant) ID, the Application (client) ID and the Room mailbox, such as room1@example.com.",
          "For Client secret, tap Type the secret and paste the secret's Value. It is never shown again: the page says only when it was saved.",
          "Tap Save, then Restart now.",
        ],
      },
      { type: "h2", text: "Check it" },
      {
        type: "p",
        text: "Open Settings, then Check, and tap Calendar. It signs in, names the room mailbox and lists the next seven days' bookings with the link each has. For a Teams meeting it says Teams link (the room does not join Teams). When the calendar is not read, it says why: the tenant, the client ID or the secret refused, with Microsoft's code, or the room mailbox not found or not open to this application, which is the Exchange step. The same check runs from a terminal on the room computer:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Then read the first days' bookings on the room's screens against Outlook. Nobody has yet run a room against Microsoft 365, so this first comparison matters.",
      },
      {
        type: "warning",
        text: "A client secret expires on the date chosen when it was made, and the calendar stops being read that day. Make a new one and save it in Settings before then. National clouds, such as US Government and China, are not supported.",
      },
    ],
    faq: [
      // Booking: the one answer about booking in a Microsoft 365 calendar. Change it with the block above.
      {
        q: "Can people book the room at the door sign or the table?",
        a: "Not with a Microsoft 365 calendar. The room reads it and does not book in it, and its screens say Book this room in Outlook. Booking from the room's screens needs Google Calendar.",
      },
      {
        q: "Will the room join a Teams meeting from the calendar?",
        a: "No. A booking that has only a Teams link is shown as a booking, with no Join button. If a Zoom or Google Meet link is typed into the invitation, the room joins that one.",
      },
      {
        q: "What can the application read?",
        a: "Only the calendars of the room mailboxes you put in its scope, and it never writes. The role is Application Calendars.Read because the room needs each invitation's text to find its Zoom or Meet link and passcode.",
      },
      {
        q: "Where is the client secret kept?",
        a: "On the room computer, in /etc/croom/microsoft-credentials.json, readable by the room's user only. It is never written to the config file, never logged, and never shown again.",
      },
      {
        q: "How are private meetings shown?",
        a: "A room mailbox clears the private mark of an invitation unless RemovePrivateProperty is set to false with Set-CalendarProcessing. A booking that still carries the mark is shown as Private meeting on the room's screens.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "small-meeting-room-huddle-room-setup",
    topic: "quick-start",
    title: "How to set up a small meeting room or huddle room for video calls",
    metaTitle: "Small Meeting Room or Huddle Room Setup for Video Calls",
    description:
      "Set up one small meeting room with a Raspberry Pi, a TV and a USB camera: one command, no dashboard, no config file, then a first Zoom or Meet call.",
    intro:
      "A small meeting room or huddle room needs little: a TV, a camera with a microphone, and something that joins the call. With Croom, that is a Raspberry Pi behind the TV, with your phone as the remote. This is the quick start for one room: no dashboard, no table screen, no door sign, no calendar and no file to edit.",
    body: [
      { type: "h2", text: "What a small room needs" },
      {
        type: "list",
        items: [
          "A room computer: a Raspberry Pi 4 (4 GB) or Pi 5 with Raspberry Pi OS, 64-bit, with the desktop. A PC with Debian 13 or Ubuntu 24.04 LTS can take its place; that install is verified in containers only.",
          "A TV on its HDMI port.",
          "A USB camera with a microphone, and a speaker: the camera's own, or the TV's.",
          "Your network. The room computer and your phone or laptop must be on the same one.",
          "For the first call, one of two: a Google account for the room, to join Google Meet, or the keys of a Zoom Meeting SDK app, to join Zoom.",
        ],
      },
      {
        type: "p",
        text: "Without either, the room starts and shows its pages, but it joins no call. Google Meet refuses a guest that arrives through an automated browser, and Zoom blocks one in its web client. Croom does not disguise its browser to get around that. The project's rooms use a Google Workspace user; a personal Google account has not been tried.",
      },
      { type: "h2", text: "Install: one command" },
      {
        type: "p",
        text: "On the room computer, signed in as its usual user, with a keyboard or over SSH:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "That is the whole install. It takes several minutes: it downloads the room software and a browser. The installer writes the room's config itself: one room, no dashboard, no calendar, no TV control. Without a name, the room is named after the machine. To name it, give the first line this ending instead:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Huddle room\"",
      },
      {
        type: "tip",
        text: "To read the script before you run it as root, clone the repository and run installer/install.sh from there with the same --name option, then restart.",
      },
      { type: "h2", text: "What you see" },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "After the restart, the TV shows Set up this room and an address in large type, such as http://192.168.1.20:8080, with the same address as a QR code beside it.",
          "Open the address on your phone or laptop, or point your phone's camera at the code. This is the room page.",
          "On a new room, the room page shows Get started: Sign in to Google, Add Zoom keys, Choose a Settings PIN, Connect a calendar and Pair the TV. Each row says where it stands now, and a tap opens the screen that does it.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "If the TV shows nothing new a few minutes after the restart, look at the room software on the room computer:",
      },
      {
        type: "code",
        text: "sudo systemctl status croom\nsudo journalctl -u croom -n 50",
      },
      { type: "h2", text: "The first call" },
      {
        type: "steps",
        items: [
          "With Google Meet: tap Sign in to Google. The first time, you choose a PIN of 4 to 8 digits. Google's sign-in page opens on the TV, your phone becomes a touchpad for it, and Type on the TV brings up a keyboard. Sign in as the room's Google account, then tap Done.",
          "With Zoom: tap Add Zoom keys, then Type the keys. Enter the SDK key and the SDK secret, tap Save the keys, then Restart now.",
          "Under Join with a link, paste a link or type a Zoom meeting ID or a Meet code, and tap Join.",
          "During the call, your phone shows the meeting's controls: mute, camera and Leave.",
        ],
      },
      {
        type: "p",
        text: "A Meet call hosted by someone else may ask its host to let the room in. Zoom meetings on your own account work with the two keys alone; meetings hosted by another account also need Zoom's review of your app. After the room's first call, the TV goes back to its screensaver and Get started leaves the room page, for good.",
      },
      { type: "h2", text: "What to add next" },
      {
        type: "list",
        items: [
          "A calendar, so that the room shows its bookings and Join now: Options, then Settings, then Calendar.",
          "TV control, for power, input, volume and a remote: Options, then TV, then Find TVs.",
          "A table screen: any tablet's browser at the same address.",
          "A door sign: any small screen with a browser at the same address ending in /sign.",
          "The dashboard, to watch several rooms: it is installed on another machine.",
        ],
      },
      { type: "h2", text: "Good to know" },
      {
        type: "warning",
        text: "The room's pages are open on your network, over plain HTTP. Anyone who can reach the room computer on port 8080 can join and leave a meeting from it. Settings is the one part behind the PIN. Put the room on a network you trust.",
      },
      {
        type: "warning",
        text: "To be honest, the project has not yet tried the quick start on real hardware. It is run in a Debian 13 container at every change, up to the address on the TV and Get started on the room page. The room software it installs has run in real rooms on a Raspberry Pi.",
      },
    ],
    faq: [
      {
        q: "Do I need a dashboard, a table screen or a calendar first?",
        a: "No. Each of those is a next step, not something you need before the first call. Everything Get started listed stays under Options, then Settings.",
      },
      {
        q: "Can the room join Microsoft Teams or Webex?",
        a: "No. The room joins Zoom and Google Meet. For another call, join from your own laptop with its camera and microphone.",
      },
      {
        q: "I forgot the Settings PIN. What now?",
        a: "It is reset on the room computer, at its keyboard or over SSH: delete the file /var/lib/croom/settings-pin.json with sudo. The next person to open Settings chooses a new PIN.",
      },
      {
        q: "How do I update the room later?",
        a: "Open Options, then Settings, then Software, or run the installer again. Running it again updates the software and keeps your settings.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "meeting-room-settings-updates-rollback-no-terminal",
    topic: "settings-updates",
    title: "How to change a room's settings, update it and roll it back from the table screen",
    metaTitle: "Room Settings, Updates and Rollback from the Table Screen",
    description:
      "Look after a Croom room with no terminal: Settings behind a PIN, saving with an undo, updates that go back by themselves, and Wi-Fi with a safety net.",
    intro:
      "After the install, a Croom room is looked after from its table screen. Options, then Settings holds every room setting that used to take SSH: the config, the keys, the Google sign-in, the checks, the log, restarts, software updates and Wi-Fi. The same pages work in a laptop's browser at the room page's address.",
    body: [
      { type: "h2", text: "The PIN" },
      {
        type: "steps",
        items: [
          "On the table screen, tap Options, then Settings. The first time, it asks you to choose a PIN of 4 to 8 digits and to enter it again.",
          "After that it asks for the PIN, and stays unlocked for 5 minutes after the last thing done in it. The top bar counts down, for example Locks in 4 min.",
          "Tap Lock to end it at once. Leaving Settings for the idle screen or a meeting, or reloading the page, ends it too.",
        ],
      },
      {
        type: "p",
        text: "Five wrong PINs lock the pad for 10 minutes. Security changes the PIN: the current one, then the new one twice. The everyday controls stay outside the PIN: Camera framing, Mic level, the Screensaver, the Door sign's look, the TV remote and Key click.",
      },
      { type: "h2", text: "The pages" },
      {
        type: "list",
        items: [
          "Room: the room's name, location and company, and the time zone.",
          "Calendar: Google Calendar, Microsoft 365 or none, with the chosen one's settings and its key.",
          "Meetings: the platforms, the Zoom SDK keys, and Sign in to Google.",
          "Devices: the speaker, the microphone and the camera, and the camera preset names.",
          "Laptop switch, and AI & dashboard: Laptop mode, auto framing, and the dashboard's address and enrollment token.",
          "Network: a card per device, with Change Wi-Fi.",
          "Check: one button each for Calendar, TV, Laptop switch, Google sign-in, Zoom keys and Dashboard.",
          "Logs: the room software's log, newest first, as All or Warnings and errors.",
          "Software: a card per device, with its version, the newest on GitHub, Update and Reboot.",
        ],
      },
      {
        type: "tip",
        text: "The screens call the room computer the TV Pi and a table screen the Touch Pi, whatever the computers are.",
      },
      { type: "h2", text: "Saving, restarting and the undo" },
      {
        type: "p",
        text: "Every field is checked before anything is written. A refused value says why beside it, and nothing is saved. A setting the room applies at once, such as the booking hours, says Saved. Any other says Saved: applies after a restart, and the page shows Restart now.",
      },
      {
        type: "p",
        text: "After Restart now, the room is watched for 2 minutes. If it does not answer and a saved change was waiting for the restart, the config the room last started with is put back and the room restarts again. The page then says Your last change was undone: the room did not start with it. A change is undone once only. The five versions before each save are kept beside the config file.",
      },
      { type: "h2", text: "Update the room" },
      {
        type: "steps",
        items: [
          "Open Options, then Settings, then Software. Each device has a card with its version, the newest on GitHub and the changes between.",
          "Tap Update on a device's card, or Update all. Update all updates the room computer last, because its update restarts the room.",
          "Follow the progress on the card. The room computer builds the new version beside the running one, then moves to it in one step and restarts the room.",
          "The table screen's Pi installs the new version and restarts by itself. A door sign panel set up as its device owner installs the newest release of its app without asking.",
        ],
      },
      {
        type: "p",
        text: "Versions are commits of the main branch on GitHub. The room computer asks GitHub for the newest one, without an account, and keeps the answer 10 minutes. When GitHub does not answer, Software says Can't check for updates right now, and everything else works. An update is refused during a meeting, and while a saved change waits for a restart: Restart now first, then update.",
      },
      { type: "h2", text: "What goes back by itself, and Switch back to" },
      {
        type: "list",
        items: [
          "The room computer: if the room does not answer within 3 minutes of an update, it goes back to the version before, restarts, and says the update was undone because the room did not start with it.",
          "A build that fails, or is cut off by the power, never touched the running version.",
          "The table screen's Pi: if it has not checked in with the new version within 5 minutes of its restart, it switches back and restarts again.",
          "The door sign panel: there is no going back, because Android installs only a newer version.",
        ],
      },
      {
        type: "p",
        text: "The room computer keeps the two newest versions. Switch back to, on its card, goes to the one before by hand.",
      },
      { type: "h2", text: "Wi-Fi with a safety net" },
      {
        type: "p",
        text: "Change Wi-Fi on a device's card moves that device to another network. The device keeps the network it is on, joins the new one, and within 90 seconds must do its job there: a table screen or a door sign must reach the room computer, and the room computer its gateway and its table screen. Otherwise it goes back to the old network and says why. WPA-Enterprise and WEP networks are refused, and so is a Wi-Fi change during a meeting.",
      },
      { type: "h2", text: "When a terminal is still needed" },
      {
        type: "p",
        text: "The first install is a command, and a forgotten PIN is reset only at the room computer, at its keyboard or over SSH. No restart is needed: the next person to open Settings chooses a new PIN.",
      },
      {
        type: "code",
        text: "sudo rm /var/lib/croom/settings-pin.json",
      },
      {
        type: "warning",
        text: "To be honest about testing: saving and the undo, software updates and rollback, and Wi-Fi with its safety net are tested against stand-ins for the system's own tools, GitHub and Android, not yet on a room's own devices. The Settings pages are plain HTTP on the office network, so the PIN and an uploaded key cross it unencrypted.",
      },
    ],
    faq: [
      {
        q: "What if an update breaks the room?",
        a: "The room computer goes back by itself: if the room does not answer within 3 minutes, it returns to the version before and restarts. You can also go back by hand with Switch back to on its card. A door sign panel's app update cannot be undone.",
      },
      {
        q: "Can I update during a meeting?",
        a: "No. Restart, reboot, update, Wi-Fi changes and the Google sign-in are refused during a meeting, with the words Leave the meeting first. Before it moves to a new version, an update also waits for a meeting in progress to end, up to 30 minutes.",
      },
      {
        q: "Do the same pages work from a laptop?",
        a: "Yes. Open the room page's address, for example http://10.0.0.21:8080, in a laptop's browser on the office network, then Options, then Settings. It is easier for pasting keys. Only the on-screen keyboard is missing.",
      },
      {
        q: "Who can open Settings?",
        a: "Anyone on the network who knows the PIN. The rest of the room page takes no sign-in. Five wrong PINs lock the pad for 10 minutes.",
      },
      {
        q: "Does this work when the room computer is a PC?",
        a: "The same pages are there. A software update from Settings has not been verified on a PC, and Network may say the PC's network is set up another way. If the TV stays blank after an update on a PC, run the installer again.",
      },
    ],
    updated: "2026-11-29",
  },
];
