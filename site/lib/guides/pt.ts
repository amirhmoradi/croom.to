import type { Guide } from "./types";

// Guias em português do Brasil, tratamento por "você".
// Só texto simples: sem links, sem HTML, sem markdown.
// As telas da sala seguem o idioma da sala, inglês por padrão. Os guias mantêm os nomes em inglês dos botões e telas da sala,
// como a sala os mostra até que o idioma seja trocado, com ao lado a palavra que as telas em português mostram
// (src/croom/control/static/i18n-pt.js): mantenha as duas iguais. Os nomes nos consoles do Google, do Zoom e dos fabricantes
// de TV ficam como estavam.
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
        text: "As páginas da sala ficam abertas na rede local de propósito, em HTTP simples na porta 8080 e em HTTPS na porta 8443. Qualquer pessoa que consiga acessá-las pode controlar uma reunião e ler o título dela. Só Settings fica protegido pelo PIN. O HTTPS usa um certificado da autoridade da própria sala e protege uma tela que confia nela. Ele não foi experimentado em aparelhos reais. Coloque as salas em uma rede em que você confia.",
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
        a: "No Webex, ainda não. No Teams, onde a sua organização configura o Azure Communication Services, testado com um simulador e nunca em uma reunião real. A sala entra em reuniões do Zoom e do Google Meet. Para outras chamadas, o Laptop mode pode emprestar a câmera e a TV da sala a um notebook na mesa, em salas equipadas com o chaveador USB que ele usa.",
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
        a: "Este guia precisa dele: cada sala é um recurso de sala no Admin Console do Google Workspace. Em vez disso, uma sala pode ler uma caixa de correio de sala do Microsoft 365. Ela então mostra as reservas e entra nelas, e reserva pelas próprias telas quando tem permissão para escrever na caixa de correio; esse caminho foi testado só com um simulador. Os passos estão em docs/reference.md no repositório.",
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
        text: "Para reservar, a sala precisa estar conectada a uma agenda em que ela possa escrever: o Google Agenda, compartilhado de modo que a sala possa fazer alterações nos eventos, ou uma caixa de correio de sala do Microsoft 365 em que a sala tenha permissão para escrever. Uma sala do Microsoft 365 que só pode ler a agenda mostra as reservas dela e diz Book this room in Outlook (reserve esta sala no Outlook) onde ficariam os botões. Ninguém precisa de login nem de PIN na placa.",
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
      "Para o Webex, ou uma reunião do Teams em que a sala não consegue entrar: o Laptop mode empresta a câmera, o viva-voz e a TV da sala a um notebook.",
    intro:
      "Uma sala Croom entra em reuniões do Zoom e do Google Meet, e do Microsoft Teams onde a sua organização configurou o Azure Communication Services (testado com um simulador, nunca em uma reunião real). Ela não entra em reuniões do Webex. Para uma chamada do Webex, ou uma reunião do Teams em que a sala não consegue entrar, o Laptop mode (modo notebook) passa a câmera, os microfones e o alto-falante da sala para um notebook na mesa e coloca o notebook na TV, sem ninguém precisar desconectar o equipamento da sala.",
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
        a: "No Webex, não. No Teams, só onde a sua organização configurou o Azure Communication Services, e isso foi testado só com um simulador. Uma reserva do Webex, ou uma do Teams em que a sala não entra, ainda aparece na placa da porta e na mesa, para todos saberem que a sala está ocupada, mas não tem botão Join.",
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
  {
    slug: "mini-pc-conference-room-system-debian-ubuntu",
    topic: "pc-room",
    title: "Como usar um mini PC como computador da sala de reunião, com Debian ou Ubuntu",
    metaTitle: "Mini PC como computador da sala de reunião: Debian, Ubuntu",
    description:
      "Coloque um mini PC atrás da TV da sala no lugar do Raspberry Pi: Debian 13 ou Ubuntu 24.04 LTS sem área de trabalho, um instalador e o que falta verificar.",
    intro:
      "O computador da sala, atrás da TV, pode ser um PC comum, como um mini PC ou um NUC, no lugar do Raspberry Pi. O software da sala é o mesmo nos dois. Sendo honestos desde o início: um PC ainda não foi experimentado em uma sala. A instalação em um PC é verificada só em contêineres, então trate a primeira sala com PC como um teste.",
    body: [
      { type: "h2", text: "O que você precisa" },
      {
        type: "list",
        items: [
          "Um PC com processador Intel ou AMD de 64 bits (x86-64), como um mini PC ou um NUC, e um cabo HDMI até a TV da sala.",
          "Debian 13 (trixie) ou Ubuntu 24.04 LTS (noble), instalado sem ambiente de área de trabalho. Qualquer outro sistema, e qualquer outra versão desses dois, é recusado. O macOS e o Windows não têm suporte.",
          "Uma câmera e um viva-voz USB. O Croom foi desenvolvido com base na Logitech MeetUp; qualquer câmera e viva-voz USB entram em reuniões.",
          "O seu celular ou notebook na mesma rede e, para a primeira chamada, uma conta do Google para a sala ou as chaves de um app do Meeting SDK do Zoom.",
        ],
      },
      { type: "h2", text: "Instale o sistema sem área de trabalho" },
      {
        type: "steps",
        items: [
          "No Debian 13: no instalador do Debian, desmarque a área de trabalho em Software selection (seleção de software) e mantenha SSH server e standard system utilities.",
          "No Ubuntu 24.04 LTS: instale o Ubuntu Server, não a edição desktop.",
          "Crie uma única conta de usuário durante a instalação. A sala roda com essa conta.",
          "Conecte a TV por HDMI e a câmera e o viva-voz por USB, e ligue o PC à rede.",
        ],
      },
      {
        type: "p",
        text: "Por que sem área de trabalho: o instalador acrescenta aquela em que o navegador da TV abre. Um PC que já inicia uma área de trabalho própria, como a do GNOME ou a do KDE, é recusado com as palavras This PC already starts a desktop of its own (este PC já inicia uma área de trabalho própria), e nada nele é alterado.",
      },
      { type: "h2", text: "Instale o Croom" },
      {
        type: "p",
        text: "Para uma única sala, não há arquivo para editar. Faça login com a conta que você criou, no teclado ou por SSH, baixe o repositório e rode o instalador. Sem um nome, a sala recebe o nome da máquina:",
      },
      {
        type: "code",
        text: "sudo apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install.sh --name \"Board room\"\nsudo reboot",
      },
      {
        type: "p",
        text: "O Debian não instala o sudo quando o root recebe uma senha. Em um PC assim, torne-se root e rode o instalador com o nome do usuário da sala:",
      },
      {
        type: "code",
        text: "apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nbash installer/install.sh --user <name>\nreboot",
      },
      {
        type: "p",
        text: "Depois de reiniciar, a TV mostra Set up this room (configure esta sala) e o endereço da página da sala, com um código QR ao lado. Um PC instalado sem área de trabalho não responde por nenhum nome .local, então a TV mostra o endereço só em números. Abra-o no seu celular ou notebook: todo o resto fica em Options (opções), depois Settings (configurações), como em um Raspberry Pi. Para várias salas, dê a cada PC uma configuração preparada, como descreve o guia do Raspberry Pi.",
      },
      { type: "h2", text: "O que o instalador faz em um PC" },
      {
        type: "steps",
        items: [
          "Ele verifica o PC, e não altera nada em um PC que não consegue configurar. O sistema precisa ser Debian 13 ou Ubuntu 24.04 LTS, iniciado pelo systemd, sem área de trabalho própria, e todos os pacotes de que a sala precisa têm de poder ser instalados. Cada recusa termina com Nothing was changed (nada foi alterado).",
          "Ele baixa o software da sala: os pacotes do sistema, o software da sala na forma de uma release, o navegador das reuniões, e a configuração e as chaves da sala. Se essa etapa parar, nada foi ativado e o PC inicia como antes. Rode o instalador de novo.",
          "Só então ele configura o PC para iniciar a sala. O usuário da sala é logado na inicialização, direto em uma área de trabalho vazia, sem painel e sem ícones, a TV é ajustada para 1920 por 1080 a 60 Hz, e os dois serviços da sala são ativados.",
        ],
      },
      {
        type: "p",
        text: "Rodar o instalador de novo é seguro a qualquer momento, e é também assim que um PC é atualizado manualmente.",
      },
      { type: "h2", text: "O que muda em relação a um Raspberry Pi" },
      {
        type: "list",
        items: [
          "Sem chaveador para notebook. Um PC não tem o conector GPIO para o relé, então Settings, depois Laptop switch, diz o motivo, sem campos e sem Test the switch.",
          "Sem VNC e sem o ícone Start Croom. Faça o login da sala no Google pela mesa, em Settings, depois Meetings, depois Sign in to Google.",
          "Chaves só por upload. Uma área de trabalho vazia não monta nenhum pen drive sozinha, então From USB stick não encontra nenhum: use Upload a partir de um notebook.",
          "Settings, depois Network, pode não ter nada para mostrar. Um PC instalado sem área de trabalho configura a rede sem o NetworkManager, e o instalador não mexe nisso. Com o NetworkManager instalado e gerenciando a interface, a página funciona como em um Pi.",
          "Depois de uma atualização de software por Settings, se a TV ficar sem imagem, rode o instalador de novo. Só o instalador acrescenta as bibliotecas do sistema de que um navegador de reuniões mais novo pode vir a precisar.",
          "As telas ainda dizem TV Pi, Room Pi mouse e Touch Pi. São nomes na página, não verificações do hardware.",
        ],
      },
      {
        type: "p",
        text: "Se o serviço da sala parar algum dia, inicie-o por SSH:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom",
      },
      { type: "h2", text: "A tela da mesa em um PC" },
      {
        type: "p",
        text: "Um segundo PC pode ser a tela da mesa, só com o Debian 13. O Ubuntu é recusado nesse caso, porque o Chromium dele é um snap. Clone o repositório nele e rode este comando com o endereço do computador da sala, e depois reinicie-o uma vez:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "A página da sala passa então a abrir em tela cheia a cada inicialização. Ela roda com escala de 1,5 vez, escolhida para um painel sensível ao toque de 1920 por 1200, e ainda não há uma configuração para isso: em uma tela sensível ao toque de outro tamanho, a página pode não caber.",
      },
      { type: "h2", text: "O que foi verificado, e o que não foi" },
      {
        type: "p",
        text: "Tudo o que está aqui foi executado em contêineres descartáveis de Debian 13 e Ubuntu 24.04, a cada mudança: as recusas, os pacotes, a instalação na forma de uma release, os arquivos de unidade dos serviços, a página da sala, a placa da porta e a página da TV respondendo na porta 8080, e o navegador da TV abrindo em uma área de trabalho sem tela. Nada foi executado em hardware de PC real.",
      },
      {
        type: "warning",
        text: "Não verificado, porque um contêiner não consegue mostrar: o login na inicialização, a imagem em uma TV real, uma câmera, um microfone e um alto-falante reais, o som por HDMI, o mouse virtual, uma chamada real do Zoom ou do Google Meet, Sign in to Google, uma atualização de software por Settings, e o que o PC faz depois de uma queda de energia. O instalador não altera nenhuma configuração de energia: configure o firmware do PC para ligar quando a energia voltar.",
      },
    ],
    faq: [
      {
        q: "Posso usar um PC que já tem área de trabalho, como o Ubuntu Desktop?",
        a: "Não. O instalador recusa um PC que já inicia uma área de trabalho própria, e não altera nada nele. Instale o Debian 13 sem área de trabalho, ou o Ubuntu Server 24.04 LTS.",
      },
      {
        q: "Funciona no Windows, no macOS ou em outro Linux?",
        a: "Não. Em um PC, o Croom é instalado no Debian 13 ou no Ubuntu 24.04 LTS, de 64 bits. Qualquer outro sistema, e qualquer outra versão desses dois, é recusado. O macOS e o Windows não têm suporte.",
      },
      {
        q: "Um PC é um computador de sala melhor do que um Raspberry Pi?",
        a: "Ninguém sabe ainda. O software da sala já rodou em salas de verdade em um Raspberry Pi. Em um PC, nada foi experimentado em hardware real, e um PC não tem chaveador para notebook. Escolha um PC se você tem um sobrando e está disposto a contar como foi.",
      },
      {
        q: "Como uma sala com PC é atualizada?",
        a: "Pela tela da mesa, em Options, depois Settings, depois Software, como em um Raspberry Pi, ou rodando o instalador de novo no PC. Uma atualização por Settings ainda não foi verificada em um PC.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "microsoft-365-room-calendar-meeting-room-display",
    topic: "microsoft-365-calendar",
    title: "Como mostrar uma agenda de sala do Microsoft 365 nas telas de uma sala de reunião",
    metaTitle: "Agenda de sala do Microsoft 365 nas telas da sala de reunião",
    description:
      "Deixe uma sala Croom ler uma caixa de correio de sala do Microsoft 365: um registro de app, leitura só das caixas das salas, quatro valores em Settings.",
    intro:
      "Uma sala Croom consegue ler as reservas de uma caixa de correio de sala do Microsoft 365 no lugar de uma agenda do Google. Elas aparecem na tela da mesa, na placa da porta e na TV, e Join now entra nas que têm um link do Zoom ou do Google Meet. Sendo honestos desde o início: isso foi verificado só com um simulador do Microsoft Graph, nunca com um locatário (tenant) real.",
    body: [
      { type: "h2", text: "O que uma sala com Microsoft 365 faz, e o que não faz" },
      {
        type: "list",
        items: [
          "Ela mostra as reservas da semana da caixa de correio da sala, com todas as ocorrências de uma reunião recorrente, e consulta a agenda a cada 15 segundos.",
          "Join now entra em uma reserva que tem um link do Zoom ou do Google Meet, e na reunião do Teams que o Outlook anexa quando a sala entra no Teams. Um link do Zoom ou do Meet digitado no convite prevalece sobre a reunião do Teams.",
          "Uma reserva que tem só um link do Webex, ou só um link do Teams em uma sala que não entra no Teams, aparece como reserva, e a sala não oferece a entrada nela.",
        ],
      },
      {
        type: "p",
        text: "Com o acesso de leitura que este guia configura, a sala lê essa agenda e não reserva nela: as telas dela dizem Book this room in Outlook: booking here is not set up (reserve esta sala no Outlook: a reserva aqui não está configurada), e as pessoas reservam a sala no Outlook. Use now, Book room, Cancel e End now funcionam assim que o aplicativo também tem permissão para escrever na caixa de correio de sala: a função Application Calendars.ReadWrite, atribuída com o mesmo escopo, portanto ainda só para as caixas de correio de sala. A sala então começa a reservar sozinha. Esse passo está em docs/reference.md no repositório, e ele também foi testado só com um simulador.",
      },
      {
        type: "p",
        text: "Enquanto a Microsoft está fora de alcance, a sala mantém as últimas reservas que leu e diz Calendar offline since (agenda offline desde), com o horário. Ela as guarda só na memória, então uma sala que reinicia enquanto a Microsoft está fora de alcance não tem reservas para mostrar até a Microsoft responder.",
      },
      { type: "h2", text: "Registre o aplicativo" },
      {
        type: "p",
        text: "Isso é feito uma única vez, no centro de administração do Microsoft Entra. A página da própria Microsoft, Register an application, traz os rótulos atuais do portal.",
      },
      {
        type: "steps",
        items: [
          "Abra Identity, depois Applications, depois App registrations, depois New registration. Dê um nome a ele, por exemplo Croom rooms, escolha Accounts in this organizational directory only, deixe o URI de redirecionamento vazio e clique em Register.",
          "Na página Overview do aplicativo, copie o Application (client) ID e o Directory (tenant) ID.",
          "Abra Certificates & secrets, depois New client secret. Copie na hora o Value do segredo: ele só é mostrado nesse momento. O Secret ID ao lado não é o segredo.",
        ],
      },
      {
        type: "warning",
        text: "Não adicione a permissão de aplicativo Calendars.Read do Microsoft Graph em API permissions. Concedida ali, ela permite que o aplicativo leia a agenda de todas as caixas de correio da organização. A permissão é dada só para as caixas de correio das salas, no próximo passo.",
      },
      { type: "h2", text: "Deixe o aplicativo ler as caixas de correio das salas, e nenhuma outra" },
      {
        type: "p",
        text: "O caminho da Microsoft para dar a um aplicativo uma permissão só em algumas caixas de correio é o RBAC for Applications no Exchange Online. Ele exige um membro do grupo de funções Organization Management. No PowerShell do Exchange Online, depois de Connect-ExchangeOnline:",
      },
      {
        type: "code",
        text: "New-ServicePrincipal -AppId <Application ID> -ObjectId <Object ID of the enterprise application> -DisplayName \"Croom rooms\"\nSet-Mailbox -Identity room1@example.com -CustomAttribute1 \"CroomRoom\"\nNew-ManagementScope -Name \"Croom rooms\" -RecipientRestrictionFilter \"CustomAttribute1 -eq 'CroomRoom'\"\nNew-ManagementRoleAssignment -App <Application ID> -Role \"Application Calendars.Read\" -CustomResourceScope \"Croom rooms\"\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource room1@example.com\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource someone.else@example.com",
      },
      {
        type: "list",
        items: [
          "A primeira linha torna o aplicativo conhecido pelo Exchange. Os dois IDs vêm da página Enterprise applications do Entra, não de App registrations, cujo Object ID é outro.",
          "As duas seguintes marcam as caixas de correio de sala que o Croom lê e criam um escopo com elas. Rode a linha Set-Mailbox uma vez para cada sala.",
          "A quarta dá acesso somente leitura às agendas dessas caixas de correio.",
          "As duas últimas comprovam isso: InScope é True para uma sala, e False para a caixa de correio de qualquer outra pessoa.",
        ],
      },
      {
        type: "tip",
        text: "A Microsoft diz que uma mudança nas permissões de um aplicativo pode levar de 30 minutos a 2 horas para valer. Se a verificação da sala falhar logo depois deste passo, espere e tente de novo.",
      },
      { type: "h2", text: "Mantenha o convite na agenda da sala" },
      {
        type: "p",
        text: "Uma caixa de correio de sala, do jeito que o Exchange a cria, apaga o texto de cada convite e troca o assunto pelo nome do organizador. A sala então mostra o nome do organizador em todas as reuniões e não encontra nenhum link do Zoom ou do Meet para entrar. Para manter os dois, em cada sala:",
      },
      {
        type: "code",
        text: "Set-CalendarProcessing -Identity room1@example.com -DeleteComments $false -DeleteSubject $false -AddOrganizerToSubject $false",
      },
      { type: "h2", text: "Coloque os valores na sala" },
      {
        type: "steps",
        items: [
          "Na tela da mesa, ou no navegador de um notebook, no endereço da página da sala, o que facilita colar, toque em Options, depois em Settings, digite o PIN e abra Calendar.",
          "Em Calendar, escolha Microsoft 365. A página passa a mostrar as configurações do Microsoft 365 no lugar das do Google.",
          "Digite o Directory (tenant) ID, o Application (client) ID e a Room mailbox (caixa de correio da sala), por exemplo room1@example.com.",
          "Em Client secret, toque em Type the secret (digitar o segredo) e cole o Value do segredo. Ele nunca mais é mostrado: a página diz só quando ele foi salvo.",
          "Toque em Save e depois em Restart now.",
        ],
      },
      { type: "h2", text: "Confira" },
      {
        type: "p",
        text: "Abra Settings, depois Check, e toque em Calendar. A verificação faz login, informa a caixa de correio da sala e lista as reservas dos próximos sete dias, com o link que cada uma tem. Para uma reunião do Teams em uma sala que não entra no Teams, ela diz Teams link (the room does not join Teams), isto é, link do Teams (a sala não entra no Teams). Quando a agenda não é lida, ela diz por quê: o locatário, o client ID ou o segredo foi recusado, com o código da Microsoft, ou a caixa de correio da sala não foi encontrada ou não está aberta a este aplicativo, o que remete ao passo do Exchange. A mesma verificação roda em um terminal no computador da sala:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Depois, compare as reservas dos primeiros dias nas telas da sala com o Outlook. Ninguém ainda rodou uma sala com o Microsoft 365, então essa primeira comparação é importante.",
      },
      {
        type: "warning",
        text: "Um client secret expira na data escolhida quando ele foi criado, e a agenda deixa de ser lida nesse dia. Crie um novo e salve-o em Settings antes disso. As nuvens nacionais, como a do governo dos EUA e a da China, não têm suporte.",
      },
    ],
    faq: [
      {
        q: "As pessoas conseguem reservar a sala na placa da porta ou na mesa?",
        a: "Só quando o aplicativo tem permissão para escrever na caixa de correio de sala. Com o acesso de leitura que este guia configura, a sala lê a agenda e as telas dela dizem Book this room in Outlook. Com a função Application Calendars.ReadWrite nas caixas de correio de sala, Use now, Book, Cancel e End now escrevem nessa agenda. Isso foi testado só com um simulador, nunca com um locatário (tenant) real.",
      },
      {
        q: "A sala entra em uma reunião do Teams a partir da agenda?",
        a: "Só quando a sala entra no Teams, o que exige o Azure Communication Services configurado pela sua organização e foi testado só com um simulador. Fora isso, uma reserva que tem só um link do Teams aparece como reserva, sem botão Join. Se um link do Zoom ou do Google Meet for digitado no convite, a sala entra por esse link.",
      },
      {
        q: "O que o aplicativo consegue ler?",
        a: "Só as agendas das caixas de correio de sala que você colocou no escopo dele, e com essa função ele nunca grava nada. A função é Application Calendars.Read porque a sala precisa do texto de cada convite para encontrar o link do Zoom ou do Meet e a senha da reunião.",
      },
      {
        q: "Onde fica guardado o client secret?",
        a: "No computador da sala, em /etc/croom/microsoft-credentials.json, legível só pelo usuário da sala. Ele nunca é gravado no arquivo de configuração, nunca vai para os registros e nunca mais é mostrado.",
      },
      {
        q: "Como as reuniões particulares aparecem?",
        a: "Uma caixa de correio de sala remove a marca de particular de um convite, a menos que RemovePrivateProperty seja definido como false com Set-CalendarProcessing. Uma reserva que ainda traz a marca aparece como Private meeting (reunião particular) nas telas da sala.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "small-meeting-room-huddle-room-setup",
    topic: "quick-start",
    title: "Como montar uma sala de reunião pequena ou huddle room para videochamadas",
    metaTitle: "Sala de reunião pequena ou huddle room para videochamadas",
    description:
      "Sala de reunião pequena com Raspberry Pi, TV e câmera USB: um comando, sem painel de controle nem arquivo a editar, e a primeira chamada no Zoom ou Meet.",
    intro:
      "Uma sala de reunião pequena ou huddle room precisa de pouco: uma TV, uma câmera com microfone e algo que entre na chamada. Com o Croom, esse algo é um Raspberry Pi atrás da TV, com o seu celular como controle remoto. Este é o início rápido para uma sala: sem painel de controle, sem tela de mesa, sem placa de porta, sem agenda e sem arquivo para editar.",
    body: [
      { type: "h2", text: "Do que uma sala pequena precisa" },
      {
        type: "list",
        items: [
          "Um computador da sala: um Raspberry Pi 4 (4 GB) ou Pi 5 com o Raspberry Pi OS de 64 bits com área de trabalho. Um PC com Debian 13 ou Ubuntu 24.04 LTS pode ficar no lugar dele; essa instalação é verificada só em contêineres.",
          "Uma TV, ligada à porta HDMI dele.",
          "Uma câmera USB com microfone, e um alto-falante: o da própria câmera ou o da TV.",
          "A sua rede. O computador da sala e o seu celular ou notebook precisam estar na mesma rede.",
          "Para a primeira chamada, uma de duas coisas: uma conta do Google para a sala, para entrar no Google Meet, ou as chaves de um app do Meeting SDK do Zoom, para entrar no Zoom.",
        ],
      },
      {
        type: "p",
        text: "Sem nenhuma das duas, a sala inicia e mostra as páginas dela, mas não entra em nenhuma chamada. O Google Meet recusa um convidado que chega por um navegador automatizado, e o Zoom bloqueia um convidado assim no cliente web dele. O Croom não disfarça o navegador para contornar isso. As salas do projeto usam um usuário do Google Workspace; uma conta pessoal do Google não foi experimentada.",
      },
      { type: "h2", text: "Instalação: um comando" },
      {
        type: "p",
        text: "No computador da sala, logado com o usuário habitual dele, com um teclado ou por SSH:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "Essa é a instalação inteira. Leva vários minutos: ela baixa o software da sala e um navegador. O próprio instalador grava a configuração da sala: uma sala, sem painel de controle, sem agenda, sem controle da TV. Sem um nome, a sala recebe o nome da máquina. Para dar um nome a ela, troque o final da primeira linha por este:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Huddle room\"",
      },
      {
        type: "tip",
        text: "Para ler o script antes de rodá-lo como root, clone o repositório e rode installer/install.sh a partir dele, com a mesma opção --name, e depois reinicie.",
      },
      { type: "h2", text: "O que você vê" },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "Depois de reiniciar, a TV mostra Set up this room (configure esta sala) e um endereço em letras grandes, como http://192.168.1.20:8080, com o mesmo endereço em um código QR ao lado.",
          "Abra o endereço no seu celular ou notebook, ou aponte a câmera do celular para o código. Essa é a página da sala.",
          "Em uma sala nova, a página da sala mostra Get started (primeiros passos): Sign in to Google, Add Zoom keys, Choose a Settings PIN, Connect a calendar e Pair the TV. Cada linha diz em que pé está, e um toque abre a tela que cuida dela.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "Se a TV não mostrar nada de novo alguns minutos depois de reiniciar, veja como está o software da sala, no computador da sala:",
      },
      {
        type: "code",
        text: "sudo systemctl status croom\nsudo journalctl -u croom -n 50",
      },
      { type: "h2", text: "A primeira chamada" },
      {
        type: "steps",
        items: [
          "Com o Google Meet: toque em Sign in to Google (fazer login no Google). Na primeira vez, você escolhe um PIN de 4 a 8 dígitos. A página de login do Google abre na TV, o seu celular vira um touchpad para ela, e Type on the TV (digitar na TV) abre um teclado. Faça login com a conta do Google da sala e toque em Done (concluído).",
          "Com o Zoom: toque em Add Zoom keys (adicionar as chaves do Zoom) e depois em Type the keys (digitar as chaves). Digite a chave e o segredo do SDK (SDK key e SDK secret), toque em Save the keys (salvar as chaves) e depois em Restart now (reiniciar agora).",
          "Em Join with a link (entrar com um link), cole um link ou digite um ID de reunião do Zoom ou um código do Meet, e toque em Join.",
          "Durante a chamada, o seu celular mostra os controles da reunião: o microfone, a câmera e Leave (sair).",
        ],
      },
      {
        type: "p",
        text: "Uma chamada do Meet organizada por outra pessoa pode pedir ao anfitrião que deixe a sala entrar. As reuniões do Zoom na sua própria conta funcionam só com as duas chaves; as reuniões organizadas por outra conta também exigem a revisão do seu app pelo Zoom. Depois da primeira chamada da sala, a TV volta ao protetor de tela e Get started sai da página da sala, de vez.",
      },
      { type: "h2", text: "O que acrescentar depois" },
      {
        type: "list",
        items: [
          "Uma agenda, para que a sala mostre as reservas dela e o Join now: Options, depois Settings, depois Calendar.",
          "O controle da TV, para liga/desliga, entrada, volume e um controle remoto: Options, depois TV, depois Find TVs.",
          "Uma tela de mesa: o navegador de qualquer tablet, no mesmo endereço.",
          "Uma placa de porta: qualquer tela pequena com navegador, no mesmo endereço terminado em /sign.",
          "O painel de controle, para acompanhar várias salas: ele é instalado em outra máquina.",
        ],
      },
      { type: "h2", text: "Bom saber" },
      {
        type: "warning",
        text: "As páginas da sala ficam abertas na sua rede, em HTTP simples. Qualquer pessoa que consiga acessar o computador da sala na porta 8080 pode entrar em uma reunião e sair dela por ali. Settings é a única parte protegida pelo PIN. As mesmas páginas respondem em HTTPS na porta 8443, com um certificado da autoridade da própria sala: um celular ou notebook que confia nela fica protegido de alguém que esteja escutando a rede, e o endereço da página da sala seguido de /trust explica como fazer isso. Isso não foi experimentado em aparelhos reais. Coloque a sala em uma rede em que você confia.",
      },
      {
        type: "warning",
        text: "Sendo honestos, o projeto ainda não experimentou o início rápido em hardware real. Ele é executado em um contêiner Debian 13 a cada mudança, até o endereço na TV e o Get started na página da sala. O software da sala que ele instala já rodou em salas de verdade em um Raspberry Pi.",
      },
    ],
    faq: [
      {
        q: "Preciso antes de um painel de controle, de uma tela de mesa ou de uma agenda?",
        a: "Não. Cada um deles é um passo seguinte, não algo necessário antes da primeira chamada. Tudo o que o Get started listava continua em Options, depois Settings.",
      },
      {
        q: "A sala consegue entrar no Microsoft Teams ou no Webex?",
        a: "No Webex, não. No Teams, onde a sua organização o configurou. A sala entra no Zoom e no Google Meet. Para outra chamada, entre pelo seu próprio notebook, com a câmera e o microfone dele.",
      },
      {
        q: "Esqueci o PIN de Settings. E agora?",
        a: "Ele é redefinido no computador da sala, no teclado dele ou por SSH: apague o arquivo /var/lib/croom/settings-pin.json com sudo. A próxima pessoa que abrir Settings escolhe um novo PIN.",
      },
      {
        q: "Como atualizo a sala mais tarde?",
        a: "Abra Options, depois Settings, depois Software, ou rode o instalador de novo. Rodá-lo de novo atualiza o software e mantém as suas configurações.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-settings-updates-rollback-no-terminal",
    topic: "settings-updates",
    title: "Como alterar as configurações de uma sala, atualizá-la e voltar à versão anterior pela tela da mesa",
    metaTitle: "Configurações, atualizações e reversão pela tela da mesa",
    description:
      "Cuide de uma sala Croom sem terminal: Settings com PIN, salvar com um desfazer, atualizações que voltam atrás sozinhas e Wi-Fi com rede de segurança.",
    intro:
      "Depois da instalação, uma sala Croom é cuidada pela tela da mesa. Options (opções), depois Settings (configurações), reúne todas as configurações da sala que antes exigiam SSH: a configuração, as chaves, o login do Google, as verificações, o registro, as reinicializações, as atualizações de software e o Wi-Fi. As mesmas páginas funcionam no navegador de um notebook, no endereço da página da sala.",
    body: [
      { type: "h2", text: "O PIN" },
      {
        type: "steps",
        items: [
          "Na tela da mesa, toque em Options e depois em Settings. Na primeira vez, a página pede que você escolha um PIN de 4 a 8 dígitos e o digite de novo.",
          "Depois disso, ela pede o PIN e fica desbloqueada por 5 minutos depois da última coisa feita nela. A barra superior faz a contagem regressiva, por exemplo Locks in 4 min (bloqueia em 4 min).",
          "Toque em Lock (bloquear) para encerrar na hora. Sair de Settings para a tela de espera ou para uma reunião, ou recarregar a página, também encerra.",
        ],
      },
      {
        type: "p",
        text: "Cinco PINs errados bloqueiam o teclado numérico por 10 minutos. Security troca o PIN: o atual e depois o novo, duas vezes. Também mostra os endereços HTTPS da sala e a impressão digital da autoridade certificadora da própria sala, e pode restringir Settings ao HTTPS. Os controles do dia a dia ficam fora do PIN: Camera framing, Mic level, o Screensaver, a aparência do Door sign, o controle remoto da TV e Key click.",
      },
      { type: "h2", text: "As páginas" },
      {
        type: "list",
        items: [
          "Room: o nome, o local e a empresa da sala, e o fuso horário.",
          "Calendar: Google Calendar, Microsoft 365 ou nenhuma, com as configurações da agenda escolhida e a chave dela.",
          "Meetings: as plataformas, as chaves do SDK do Zoom e Sign in to Google.",
          "Devices: o alto-falante, o microfone e a câmera, e os nomes das predefinições da câmera.",
          "Laptop switch e AI & dashboard: o Laptop mode, o enquadramento automático, e o endereço e o token de registro do painel de controle.",
          "Network: um cartão por aparelho, com Change Wi-Fi.",
          "Check: um botão para cada verificação (Calendar, TV, Laptop switch, Google sign-in, Zoom keys, Dashboard e HTTPS).",
          "Logs: o registro do software da sala, do mais recente para o mais antigo, em All ou Warnings and errors.",
          "Software: um cartão por aparelho, com a versão dele, a mais nova no GitHub, Update e Reboot.",
        ],
      },
      {
        type: "tip",
        text: "As telas chamam o computador da sala de TV Pi e uma tela de mesa de Touch Pi, sejam quais forem os computadores.",
      },
      { type: "h2", text: "Salvar, reiniciar e desfazer" },
      {
        type: "p",
        text: "Todo campo é verificado antes que qualquer coisa seja gravada. Um valor recusado diz o motivo ao lado, e nada é salvo. Uma configuração que a sala aplica na hora, como o horário de reservas, diz Saved (salvo). Qualquer outra diz Saved: applies after a restart (salvo: vale depois de reiniciar), e a página mostra Restart now (reiniciar agora).",
      },
      {
        type: "p",
        text: "Depois de Restart now, a sala é observada por 2 minutos. Se ela não responder e uma mudança salva estava esperando a reinicialização, a configuração com que a sala iniciou pela última vez é restaurada e a sala reinicia de novo. A página então diz Your last change was undone: the room did not start with it (a sua última mudança foi desfeita: a sala não iniciou com ela). Uma mudança é desfeita uma única vez. As cinco versões anteriores a cada salvamento ficam guardadas ao lado do arquivo de configuração.",
      },
      { type: "h2", text: "Atualize a sala" },
      {
        type: "steps",
        items: [
          "Abra Options, depois Settings, depois Software. Cada aparelho tem um cartão com a versão dele, a mais nova no GitHub e as mudanças entre as duas.",
          "Toque em Update no cartão de um aparelho, ou em Update all. Update all atualiza o computador da sala por último, porque a atualização dele reinicia a sala.",
          "Acompanhe o andamento no cartão. O computador da sala prepara a nova versão ao lado da que está rodando, depois passa para ela de uma só vez e reinicia a sala.",
          "O Pi da tela da mesa instala a nova versão e reinicia sozinho. Um painel de placa de porta configurado como proprietário do dispositivo (device owner) instala a release mais nova do app dele sem perguntar.",
        ],
      },
      {
        type: "p",
        text: "As versões são commits da branch main no GitHub. O computador da sala pergunta ao GitHub qual é a mais nova, sem conta, e guarda a resposta por 10 minutos. Quando o GitHub não responde, Software diz Can't check for updates right now (não é possível verificar atualizações agora), e todo o resto funciona. Uma atualização é recusada durante uma reunião, e enquanto uma mudança salva espera uma reinicialização: toque antes em Restart now e depois atualize.",
      },
      { type: "h2", text: "O que volta atrás sozinho, e Switch back to" },
      {
        type: "list",
        items: [
          "O computador da sala: se a sala não responder em até 3 minutos depois de uma atualização, ele volta à versão anterior, reinicia e diz que a atualização foi desfeita porque a sala não iniciou com ela.",
          "Uma preparação que falha, ou que é interrompida por uma queda de energia, nunca chega a tocar na versão que está rodando.",
          "O Pi da tela da mesa: se ele não tiver se apresentado com a nova versão em até 5 minutos depois de reiniciar, ele volta à anterior e reinicia de novo.",
          "O painel da placa da porta: não há como voltar atrás, porque o Android só instala uma versão mais nova.",
        ],
      },
      {
        type: "p",
        text: "O computador da sala guarda as duas versões mais novas. Switch back to (voltar para), no cartão dele, vai para a anterior manualmente.",
      },
      { type: "h2", text: "Wi-Fi com rede de segurança" },
      {
        type: "p",
        text: "Change Wi-Fi (mudar o Wi-Fi), no cartão de um aparelho, passa esse aparelho para outra rede. O aparelho guarda a rede em que está, entra na nova e, em até 90 segundos, precisa fazer o trabalho dele ali: uma tela de mesa ou uma placa de porta precisa alcançar o computador da sala, e o computador da sala, o gateway dele e a tela de mesa dele. Caso contrário, ele volta para a rede antiga e diz por quê. Redes WPA-Enterprise e WEP são recusadas, assim como uma mudança de Wi-Fi durante uma reunião.",
      },
      { type: "h2", text: "Quando um terminal ainda é necessário" },
      {
        type: "p",
        text: "A primeira instalação é um comando, e um PIN esquecido só é redefinido no computador da sala, no teclado dele ou por SSH. Não é preciso reiniciar: a próxima pessoa que abrir Settings escolhe um novo PIN.",
      },
      {
        type: "code",
        text: "sudo rm /var/lib/croom/settings-pin.json",
      },
      {
        type: "warning",
        text: "Sendo honestos sobre os testes: salvar e desfazer, as atualizações de software e a volta à versão anterior, e o Wi-Fi com a rede de segurança dele são testados com simuladores das ferramentas do próprio sistema, do GitHub e do Android, ainda não nos aparelhos de uma sala. Em HTTP simples, o PIN e uma chave enviada por upload passam pela rede do escritório sem criptografia. Pelo endereço HTTPS da sala, em uma tela que confia na autoridade da própria sala, isso não acontece. O HTTPS é testado em uma máquina de desenvolvimento e em contêineres, ainda não nos aparelhos de uma sala.",
      },
    ],
    faq: [
      {
        q: "E se uma atualização quebrar a sala?",
        a: "O computador da sala volta atrás sozinho: se a sala não responder em até 3 minutos, ele retorna à versão anterior e reinicia. Você também pode voltar manualmente com Switch back to, no cartão dele. A atualização do app de um painel de placa de porta não pode ser desfeita.",
      },
      {
        q: "Posso atualizar durante uma reunião?",
        a: "Não. Reiniciar o software, reiniciar o aparelho, atualizar, mudar o Wi-Fi e fazer o login do Google são recusados durante uma reunião, com as palavras Leave the meeting first (saia da reunião primeiro). Antes de passar para uma nova versão, uma atualização também espera uma reunião em andamento terminar, por até 30 minutos.",
      },
      {
        q: "As mesmas páginas funcionam em um notebook?",
        a: "Sim. Abra o endereço da página da sala, por exemplo http://10.0.0.21:8080, no navegador de um notebook na rede do escritório, e depois Options, depois Settings. Fica mais fácil colar chaves. Só falta o teclado na tela.",
      },
      {
        q: "Quem pode abrir Settings?",
        a: "Qualquer pessoa na rede que saiba o PIN. O resto da página da sala não pede login. Cinco PINs errados bloqueiam o teclado numérico por 10 minutos.",
      },
      {
        q: "Isso funciona quando o computador da sala é um PC?",
        a: "As mesmas páginas estão lá. Uma atualização de software por Settings não foi verificada em um PC, e Network pode dizer que a rede do PC é configurada de outro jeito. Se a TV ficar sem imagem depois de uma atualização em um PC, rode o instalador de novo.",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-join-jitsi-meet-own-server",
    topic: "jitsi-meet",
    title: "Como fazer uma sala de reunião entrar no Jitsi Meet em um servidor seu",
    metaTitle: "Entrar no Jitsi Meet em um servidor seu pela sala de reunião",
    description:
      "Sala Croom no Jitsi Meet em um servidor que você hospeda: indique-o em Settings e use Join now. Testado em contêineres, ainda não em uma sala de verdade.",
    intro:
      "O Jitsi Meet é um software livre que uma organização pode rodar em um servidor próprio. Uma sala Croom entra em uma reunião ali por Join now, ou por um link digitado na mesa, e a chamada então roda no servidor que você indicou. Sendo honestos desde o início: isso é testado com um simulador e com um servidor auto-hospedado em contêineres, e ainda não em uma sala de verdade.",
    body: [
      { type: "h2", text: "Por que um servidor seu" },
      {
        type: "p",
        text: "Uma chamada do Zoom roda nos servidores do Zoom, e uma chamada do Google Meet, nos do Google, seja qual for o sistema que entra nelas. O Jitsi Meet é diferente: você mesmo pode hospedar o servidor, e uma chamada nele então roda nas suas próprias máquinas. A sala entra pela interface do próprio Jitsi para as páginas que o incorporam, a IFrame API. Cada controle na mesa é um dos comandos dela, e o que a mesa mostra depois é o que o Jitsi respondeu.",
      },
      {
        type: "warning",
        text: "Em que pé isso está: a entrada no Jitsi Meet é testada com um simulador de um servidor Jitsi Meet, e foi experimentada com um servidor auto-hospedado em contêineres, em uma máquina de desenvolvimento, com um navegador sem interface gráfica (headless). Ela ainda não foi experimentada em uma sala de verdade, com uma câmera, um microfone e uma TV, e nada verificou o som nem a imagem.",
      },
      { type: "h2", text: "Antes de começar" },
      {
        type: "list",
        items: [
          "Um servidor Jitsi Meet seu, que a sala consiga alcançar por HTTPS, e o nome dele, por exemplo meet.example.org.",
          "O PIN de Settings da sala.",
          "Só se o servidor pedir um token: o ID do aplicativo e o segredo que foi dado ao servidor.",
        ],
      },
      { type: "h2", text: "Indique o servidor em Settings" },
      {
        type: "steps",
        items: [
          "Na página da sala, toque em Options, depois em Settings, digite o PIN e abra Meetings.",
          "Em Platforms (plataformas), ative Jitsi Meet.",
          "Em Jitsi Meet servers (servidores Jitsi Meet), digite o nome do servidor, um por linha: meet.example.org, ou meet.example.org:8443 para um servidor em uma porta própria. Digite só o nome, sem https na frente e sem o nome de uma reunião depois.",
          "Toque em Save e reinicie o software da sala quando a página pedir.",
        ],
      },
      {
        type: "p",
        text: "A lista fica vazia até alguém indicar um servidor, e um link só é uma reunião do Jitsi quando o servidor dele está na lista. A correspondência é exata: sub.meet.example.org é outro servidor. Um link para um servidor que não está na lista nunca é aberto. Uma reserva que tem um link assim aparece sem Join now, e um link assim, quando digitado, recebe a resposta “Unsupported meeting link” (link de reunião sem suporte).",
      },
      { type: "h2", text: "Coloque o link em uma reserva, ou digite-o na mesa" },
      {
        type: "p",
        text: "O link de uma reunião é o nome do servidor e o nome da reunião:",
      },
      {
        type: "code",
        text: "https://meet.example.org/WeeklyReview",
      },
      {
        type: "p",
        text: "Em uma reserva, no Google Agenda ou no Microsoft 365, a sala lê o link no local e na descrição, e Join now entra na reunião. Na mesa, digite ou cole o link inteiro na caixa da tela de espera: não existe uma forma curta, como é o ID de reunião do Zoom. A sala lê o servidor e o nome da reunião, e mais nada do link, porque ela entra com as próprias configurações e em nome próprio. O nome dela na reunião é o nome da sala, a menos que Name in meetings esteja preenchido em Settings, Meetings.",
      },
      { type: "h2", text: "O que a mesa consegue fazer na reunião, e o que não consegue" },
      {
        type: "list",
        items: [
          "Mute (silenciar), Turn camera off (desligar a câmera) e Raise hand (levantar a mão), como nas outras plataformas.",
          "Gallery view (galeria) e Speaker view (orador): a visualização em blocos do Jitsi, ligada e desligada.",
          "Participants (participantes): a lista do próprio Jitsi, com Muted (no mudo), Video off (vídeo desligado), Hand raised (mão levantada), e Host (anfitrião) para um moderador.",
          "Chat: ler, e enviar uma mensagem.",
          "Enquanto a sala é moderadora: Mute all (silenciar todos), e Mute e Remove (remover) na linha de uma pessoa.",
          "Leave (sair), e os controles da própria sala: Magnify (ampliar), TV, Touchpad, o volume e a câmera.",
        ],
      },
      {
        type: "p",
        text: "Não oferecidos, porque a interface do Jitsi não dá meios para isso: Reactions (reações), Captions (legendas), Hide self view (ocultar a própria imagem), Pin (fixar), admitir pessoas de uma sala de espera pela mesa, gravar, bloquear a reunião e encerrá-la para todos. A sala não compartilha a tela dela. A imagem ao vivo da câmera não aparece na mesa durante uma reunião do Jitsi, e Frame people (enquadrar as pessoas) e Auto framing (enquadramento automático) ficam então sem imagem com que trabalhar: a sala obtém essa imagem da página da própria chamada, e o Jitsi abre a câmera dentro do frame dele. As predefinições e os pequenos ajustes de posição movem a câmera como sempre. Um controle cujo comando não existe na versão do Jitsi Meet do servidor não aparece.",
      },
      { type: "h2", text: "Uma senha e uma sala de espera" },
      {
        type: "list",
        items: [
          "Uma senha. Um link do Jitsi não traz nenhuma. Quando a reunião tem uma, a entrada termina com “Jitsi needs the meeting password” (o Jitsi precisa da senha da reunião), e o cartão na mesa traz o link de volta, com o campo Passcode e Join again (entrar de novo).",
          "Uma sala de espera (lobby). A sala pede para entrar sozinha, com o nome dela, e a mesa diz “Waiting for the host to let the room in.” (esperando o anfitrião deixar a sala entrar) por até cinco minutos. Se um moderador recusar, a entrada termina com “The meeting's moderator did not let the room in” (o moderador da reunião não deixou a sala entrar).",
          "A sala não foi admitida, seja qual for o motivo. A mesa diz por quê em palavras simples, e a TV volta ao protetor de tela. A sala nunca fica pedindo para entrar em uma reunião sem ninguém diante da TV para ver.",
        ],
      },
      { type: "h2", text: "Um servidor que pede um token" },
      {
        type: "p",
        text: "Um servidor Jitsi Meet pode ser configurado para deixar só as pessoas dele iniciarem reuniões ou entrarem nelas, com um JSON Web Token (JWT). A sala então guarda um arquivo de chave, mantido como as outras chaves dela. O arquivo indica o único servidor a que ele se destina, e contém o ID do aplicativo e o segredo dele:",
      },
      {
        type: "code",
        text: '{"domain": "meet.example.org", "app_id": "croom", "app_secret": "the secret the server was given"}',
      },
      {
        type: "steps",
        items: [
          "Na página da sala, toque em Options, depois em Settings, digite o PIN e abra Meetings.",
          "Em Jitsi server key (chave do servidor Jitsi), toque em Upload para fornecer o arquivo a partir de um notebook, ou em From USB stick (de um pen drive).",
          "Leia o que a página mostra em seguida: o aplicativo e o servidor a que a chave se destina, e a data. A chave em si nunca mais é mostrada.",
        ],
      },
      {
        type: "p",
        text: "Com esse arquivo, a sala assina um token a cada entrada: só para aquela reunião, válido por três horas, com o nome dela na reunião. A chave vai para o servidor que ela indica e para nenhum outro, e uma entrada em qualquer outro servidor da lista é feita como convidado. Há um único arquivo de chave, portanto um único servidor protegido. Sem chave, um servidor assim recusa a sala, e a mesa diz para adicionar a chave do servidor em Settings, Meetings.",
      },
      { type: "h2", text: "O que a página da sala carrega" },
      {
        type: "p",
        text: "A reunião aparece em uma página da própria sala, servida ao navegador da própria sala e a mais ninguém. A política de segurança dessa página permite que ela carregue um script e um frame do servidor que você indicou, e de nenhum outro lugar. Ela entrega a câmera, o microfone e os alto-falantes só a esse servidor, e não entrega a tela.",
      },
      {
        type: "p",
        text: "O que isso não cobre: a página da reunião dentro do frame é do servidor, sob as regras do próprio servidor. O que ela carrega, e por onde passam o som e a imagem da chamada, quem decide é quem opera esse servidor. É esse o sentido de indicar o servidor.",
      },
      { type: "h2", text: "Por que não o meet.jit.si" },
      {
        type: "p",
        text: "O meet.jit.si é o serviço público do próprio Jitsi. Ele só está na lista da sala se você o digitar, e não é um servidor seu. Ele pede que a primeira pessoa em uma reunião faça login com uma conta do Google, do GitHub ou do Facebook. A própria interface dele diz, sobre uma chamada incorporada em outra página, como é a da sala, que a incorporação se destina apenas a demonstrações e que a chamada é desconectada depois de alguns minutos. Nada foi experimentado com ele. Não conte com ele para uma sala.",
      },
    ],
    faq: [
      {
        q: "A sala precisa de uma conta para entrar no Jitsi Meet?",
        a: "Não, a menos que o servidor peça um token. A sala precisa do nome do servidor em Settings, e entra com o nome da própria sala. Para um servidor que pede um token, a sala assina um a partir do arquivo de chave que você forneceu em Settings.",
      },
      {
        q: "Isso já foi experimentado em uma sala de reunião de verdade?",
        a: "Não. Isso é testado com um simulador de um servidor Jitsi Meet a cada mudança, e foi experimentado com um servidor auto-hospedado em contêineres, em uma máquina de desenvolvimento, com um navegador sem interface gráfica (headless) e uma câmera e um microfone simulados. Ainda não foi experimentado em uma sala de verdade, e nada verificou o som nem a imagem.",
      },
      {
        q: "Uma chamada do Jitsi Meet fica nas nossas próprias máquinas?",
        a: "A chamada roda no servidor que você indicou. Se você mesmo hospeda esse servidor, a chamada roda nas suas próprias máquinas. O que a página de reunião do servidor carrega, e por onde passam o som e a imagem, quem decide é quem opera o servidor. Uma chamada do Zoom ou do Google Meet roda nos servidores do Zoom ou do Google.",
      },
      {
        q: "A mesa diz “Unsupported meeting link” (link de reunião sem suporte). Por quê?",
        a: "O servidor do link não está na lista da sala. Adicione o nome dele em Settings, depois Meetings, depois Jitsi Meet servers, exatamente como está escrito no link, e depois salve e reinicie o software da sala. Um nome com algo na frente, como sub.meet.example.org, é outro servidor.",
      },
      {
        q: "A mesa consegue deixar entrar as pessoas da sala de espera, ou gravar a reunião?",
        a: "Não. A interface do Jitsi para as páginas que o incorporam não dá meios para isso, então a mesa não oferece nenhuma das duas coisas. Quando alguém pede para entrar, o aviso do próprio Jitsi aparece na TV, e o Touchpad na mesa responde a ele.",
      },
    ],
    updated: "2026-11-30",
  },
];
