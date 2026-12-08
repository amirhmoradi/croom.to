import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "Conferido em hardware real",
    body: "O início rápido, um PC como computador da sala, o controle da TV, a agenda do Microsoft 365 e as reservas nela, o pacote do sistema e a imagem para o cartão SD são testados só em contêineres ou com simuladores. O mesmo vale para o HTTPS nas páginas da sala, as telas da sala em outros idiomas, a entrada no Microsoft Teams, no Jitsi Meet, no BigBlueButton, no La Suite Meet, no Nextcloud Talk e no Element Call, as notas de reunião e o seu envio, as agendas no seu próprio servidor (CalDAV), o estado da sala para os sistemas do prédio (MQTT), o relato de um problema, as atualizações de um espelho e os números e alertas do painel de controle. Alguns também foram experimentados com servidores reais em contêineres: o Jitsi Meet, e a forma como uma sala avisa uma chamada do Jitsi Meet de que está fazendo anotações; o CalDAV com Radicale e Nextcloud; o MQTT com Mosquitto e Home Assistant; um espelho no Forgejo; os números e alertas com Prometheus, Grafana e ntfy; o relato de um problema enviado ao GLPI e ao Zammad; as notas de reunião enviadas ao Nextcloud e a um receptor de webhooks; e os serviços das notas de reunião em um computador seu. A sala também entrou em chamadas reais em contêineres, com uma câmera e um microfone simulados: no BigBlueButton 4.0.2 com Greenlight 3.9, com um moderador em um segundo navegador; no Nextcloud Talk, sem mais ninguém na chamada; e no Element Call, com a sua própria conta e como convidada, sozinha. Um La Suite Meet 1.39 real respondeu a uma entrada e a uma sala de espera como a sala as lê, mas a sala ainda não entrou em uma chamada lá. O Teams foi testado só com um simulador. A imagem para o cartão SD nunca foi iniciada em um Raspberry Pi, nenhuma sala esteve em uma reunião real do Teams nem em uma chamada em que pessoas de verdade se ouvem, em nenhuma plataforma, e nenhuma sala fez anotações com um microfone de verdade. O próximo passo é confirmar cada um deles em uma sala de verdade.",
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
  "la-suite-meet": {
    title: "La Suite Meet",
    body: "Entrar em chamadas no La Suite Meet, o serviço de vídeo de código aberto que o Estado francês criou para os seus funcionários públicos, em um servidor que você hospeda ou que indica.",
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
    body: "Hoje as notas ficam guardadas na sala e podem ser enviadas por e-mail a quem organizou a reunião. Em seguida: enviá-las para o Nextcloud, o La Suite Docs, o Outline ou uma sala de chat que você escolher, indicada na mesa antes que alguém comece.",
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
    description: "A seguir no Croom, a sala de reunião de código aberto no Raspberry Pi: verificações em hardware real, chamadas nos seus servidores, versões assinadas e IA.",
  },
};

export default { items: ITEMS, copy: COPY };
