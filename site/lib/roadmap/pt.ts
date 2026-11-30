import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "https": {
    title: "HTTPS nas páginas da sala",
    body: "Hoje as páginas da sala usam HTTP simples, então o lugar das salas é em uma rede em que você confia. Com HTTPS nos aparelhos, a tela da mesa e a placa da porta ficariam protegidas também em uma rede compartilhada.",
  },
  "real-hardware": {
    title: "Conferido em hardware real",
    body: "O início rápido, um PC como computador da sala, o controle da TV, a agenda do Microsoft 365 e as reservas nela, o pacote do sistema e a imagem para o cartão SD são testados só em contêineres ou com simuladores. A imagem para o cartão SD nunca foi iniciada em um Raspberry Pi. O próximo passo é confirmar cada um deles em uma sala de verdade.",
  },
  "zoom-outside-hosts": {
    title: "Reuniões do Zoom organizadas por outras contas, conferidas em uma reunião real",
    body: "O caminho está pronto: o seu próprio app do Meeting SDK, aprovado na revisão do Zoom. Ele ainda não foi verificado em uma reunião real organizada por uma conta externa.",
  },
  "self-hosted-meetings": {
    title: "Reuniões em um serviço que você mesmo hospeda",
    body: "Entrar no Jitsi Meet, para que a própria chamada possa rodar em um servidor seu. Hoje uma sala entra no Zoom e no Google Meet, cujas chamadas rodam nos servidores deles.",
  },
  "ai-with-your-provider": {
    title: "Ajuda de IA na sala, com o provedor que você escolher",
    body: "Notas e um resumo depois de uma reunião, legendas e tradução ao vivo, com o serviço de IA que você escolher ou um modelo que você mesmo hospeda. Desligada até que você a ligue, e a página dirá o que é enviado e para onde.",
  },
  "teams-webex": {
    title: "Microsoft Teams e Webex",
    body: "Entrar em reuniões do Teams e do Webex pela própria sala. Hoje, o Laptop mode cobre essas chamadas.",
  },
  "screens-in-more-languages": {
    title: "As telas da sala em mais idiomas",
    body: "A tela da mesa, a placa da porta e a página da TV em outros idiomas além do inglês.",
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
    description: "A seguir no Croom, a sala de reunião de código aberto no Raspberry Pi: HTTPS nas páginas da sala, Jitsi Meet e ajuda de IA com o provedor que você escolher.",
  },
};

export default { items: ITEMS, copy: COPY };
