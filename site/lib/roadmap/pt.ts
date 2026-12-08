import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "Conferido em hardware real",
    body: "O início rápido, um PC como computador da sala, o controle da TV, a agenda do Microsoft 365 e as reservas nela, o pacote do sistema e a imagem para o cartão SD são testados só em contêineres ou com simuladores. O mesmo vale para o HTTPS nas páginas da sala, as telas da sala em outros idiomas, a entrada no Microsoft Teams e as notas de reunião. A entrada no Jitsi Meet, e a forma como uma sala avisa uma chamada do Jitsi Meet de que está fazendo anotações, também foram experimentadas com um servidor em contêineres. A imagem para o cartão SD nunca foi iniciada em um Raspberry Pi, nenhuma sala esteve em uma reunião real do Teams, e nenhuma sala fez anotações com um microfone de verdade. O próximo passo é confirmar cada um deles em uma sala de verdade.",
  },
  "zoom-outside-hosts": {
    title: "Reuniões do Zoom organizadas por outras contas, conferidas em uma reunião real",
    body: "O caminho está pronto: o seu próprio app do Meeting SDK, aprovado na revisão do Zoom. Ele ainda não foi verificado em uma reunião real organizada por uma conta externa.",
  },
  "ai-with-your-provider": {
    title: "Mais ajuda de IA na sala, com o provedor que você escolher",
    body: "As notas de reunião já estão prontas: um resumo, as decisões e as tarefas de uma reunião feita na sala, ou de uma chamada no seu próprio servidor Jitsi Meet, com o serviço de IA que você escolher ou um modelo que você mesmo hospeda, guardadas na sala ou também enviadas por e-mail a quem organizou a reunião. Em seguida: legendas e tradução ao vivo. Desativadas até você ativá-las, e a tela da mesa diz o que é enviado e para onde antes que alguém comece.",
  },
  "door-sign-https": {
    title: "HTTPS para o app da placa da porta",
    body: "As páginas da sala podem ser servidas em HTTPS, e uma tela da mesa pode ser configurada para usá-lo. O app da placa da porta ainda fala com a sala em HTTP simples.",
  },
  "caldav-calendars": {
    title: "Agendas no seu próprio servidor",
    body: "Hoje uma sala lê o Google Agenda ou o Microsoft 365. Em seguida: uma agenda em um servidor que você mantém, via CalDAV, como Nextcloud, SOGo ou Radicale, com reservas pela mesa e pela placa da porta, como nas outras duas.",
  },
  "notes-on-your-network": {
    title: "Notas de reunião na sua própria rede, prontas para usar",
    body: "As notas de reunião já podem usar um serviço de transcrição de fala e um modelo de linguagem nas suas próprias máquinas. Em seguida: um guia e uma configuração pronta para iniciar os dois em um computador seu, para que nada do que se diz em uma reunião saia da sua rede.",
  },
  "bigbluebutton": {
    title: "BigBlueButton",
    body: "Entrar em reuniões do BigBlueButton em um servidor que você indica, pela própria sala, como no Jitsi Meet. Uma chamada em um servidor seu roda nas suas próprias máquinas.",
  },
  "la-suite-meet": {
    title: "La Suite Meet",
    body: "Entrar em chamadas no La Suite Meet, o serviço de vídeo de código aberto que o Estado francês criou para os seus funcionários públicos, em um servidor que você hospeda ou que indica.",
  },
  "building-systems": {
    title: "O estado da sala para os sistemas do seu prédio",
    body: "Se a sala está reservada, se está em uso e quantas pessoas estão nela, enviado via MQTT ao Home Assistant ou a outro sistema do prédio, para que a iluminação, o aquecimento e as persianas possam acompanhar. Só esses dados, nunca uma imagem ou um som.",
  },
  "fleet-alerts": {
    title: "Alertas e monitoramento das salas",
    body: "O painel de controle mostra a saúde de cada sala. Em seguida: os mesmos números para o Prometheus e o Grafana, e um alerta para um chat ou um telefone, via webhook, quando uma sala fica offline.",
  },
  "updates-from-your-mirror": {
    title: "Atualizações de uma fonte que você controla",
    body: "Uma sala instala uma nova versão só quando alguém toca em Update, e a busca no GitHub. Em seguida: atualizações de um espelho na sua própria rede, e uma versão que você escolhe, para salas que não podem acessar a internet.",
  },
  "webex": {
    title: "Webex",
    body: "Entrar em reuniões do Webex pela própria sala. Hoje, o Laptop mode cobre essas chamadas.",
  },
  "settings-in-more-languages": {
    title: "As configurações em mais idiomas",
    body: "A placa da porta, a página da TV e as telas do dia a dia da mesa seguem o idioma da sala. Settings (as configurações) e as mensagens que o software da sala escreve continuam em inglês.",
  },
  "nextcloud-talk": {
    title: "Nextcloud Talk",
    body: "Entrar em chamadas do Nextcloud Talk no seu próprio servidor Nextcloud, pela sala.",
  },
  "element-call": {
    title: "Element Call",
    body: "Entrar em reuniões do Element Call, as chamadas de vídeo da rede Matrix, em um servidor que você mantém.",
  },
  "jitsi-own-transcripts": {
    title: "Notas a partir da transcrição do seu servidor Jitsi",
    body: "Onde o seu servidor Jitsi Meet já transcreve as chamadas, a sala poderia usar esse texto nas notas dela em vez de gravar a chamada de novo.",
  },
  "signed-releases": {
    title: "Versões assinadas e uma lista do que há dentro",
    body: "Uma assinatura para conferir cada versão, e uma lista de materiais de software (SBOM) com cada pacote que ela contém, para quem audita o que roda nas suas salas.",
  },
  "notes-to-your-tools": {
    title: "Notas de reunião enviadas para as suas próprias ferramentas",
    body: "Hoje as notas ficam guardadas na sala e podem ser enviadas por e-mail a quem organizou a reunião. Uma ideia: enviá-las para o Nextcloud, o La Suite Docs, o Outline ou uma sala de chat que você escolher, indicada na mesa antes que alguém comece.",
  },
  "report-a-problem": {
    title: "Relatar um problema pela mesa",
    body: "Um botão na mesa que abre um chamado no seu helpdesk, como GLPI ou Zammad, com o estado da sala anexado.",
  },
};

const COPY: RoadmapCopy = {
  nav: "Próximos passos",
  title: "O que vem por aí",
  lead: "O que vem a seguir, o que estamos avaliando e o que uma sala já faz. Sendo honestos, não há datas: o Croom é feito pelas pessoas que o usam.",
  next: "Em seguida",
  idea: "Ideias que estamos avaliando",
  shipped: "O que uma sala faz hoje",
  suggest: "Sugerir uma ideia",
  suggestBody: "Sentiu falta de algo? Abra uma issue no GitHub. Ideias são bem-vindas em qualquer idioma.",
  meta: {
    title: "Próximos passos: o que vem por aí no Croom",
    description: "A seguir no Croom, a sala de reunião de código aberto no Raspberry Pi: verificações em hardware real, agendas e chamadas nos seus servidores, e ajuda de IA.",
  },
};

export default { items: ITEMS, copy: COPY };
