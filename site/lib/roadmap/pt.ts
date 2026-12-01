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
  "webex": {
    title: "Webex",
    body: "Entrar em reuniões do Webex pela própria sala. Hoje, o Laptop mode cobre essas chamadas.",
  },
  "settings-in-more-languages": {
    title: "As configurações em mais idiomas",
    body: "A placa da porta, a página da TV e as telas do dia a dia da mesa seguem o idioma da sala. Settings (as configurações) e as mensagens que o software da sala escreve continuam em inglês.",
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
    description: "A seguir no Croom, a sala de reunião de código aberto no Raspberry Pi: verificações em hardware real, ajuda de IA com o provedor que você escolher e Webex.",
  },
};

export default { items: ITEMS, copy: COPY };
