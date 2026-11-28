import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "https": {
    title: "HTTPS nas páginas da sala",
    body: "Hoje as páginas da sala usam HTTP simples, então o lugar das salas é em uma rede em que você confia. Com HTTPS nos aparelhos, a tela da mesa e a placa da porta ficariam protegidas também em uma rede compartilhada.",
  },
  "zoom-outside-hosts": {
    title: "Reuniões do Zoom organizadas por outras contas, conferidas em uma reunião real",
    body: "O caminho está pronto: o seu próprio app do Meeting SDK, aprovado na revisão do Zoom. Ele ainda não foi verificado em uma reunião real organizada por uma conta externa.",
  },
  "tv-real-sets": {
    title: "Controle da TV confirmado em aparelhos LG e Samsung reais",
    body: "Até agora, o controle da TV foi testado com TVs simuladas. O próximo passo é confirmá-lo em aparelhos LG webOS e Samsung Tizen reais.",
  },
  "sd-card-image": {
    title: "Uma imagem pronta para o cartão SD",
    body: "Uma imagem para copiar em um cartão de memória, para que a sala comece a funcionar sem rodar o instalador à mão.",
  },
  "teams-webex": {
    title: "Microsoft Teams e Webex",
    body: "Entrar em reuniões do Teams e do Webex pela própria sala. Hoje, o Laptop mode cobre essas chamadas.",
  },
  "microsoft-365-calendar": {
    title: "Agenda do Microsoft 365",
    body: "Ler e reservar uma sala a partir de uma agenda do Microsoft 365, como a sala já faz hoje com o Google Agenda.",
  },
  "screens-in-more-languages": {
    title: "As telas da sala em mais idiomas",
    body: "A tela da mesa, a placa da porta e a página da TV em outros idiomas além do inglês.",
  },
  "door-sign-photos": {
    title: "As suas próprias fotos na placa da porta",
    body: "Escolher você mesmo as imagens de fundo da placa da porta.",
  },
  "packaged-installer": {
    title: "Um instalador em pacote",
    body: "Instalar o Croom como um pacote, em vez de copiar o repositório e rodar um script.",
  },
};

const COPY: RoadmapCopy = {
  nav: "Próximos passos",
  title: "O que vem por aí",
  lead: "No que vamos trabalhar a seguir, as ideias que estamos avaliando e o que uma sala já faz. Sendo honestos, não há datas: o Croom é feito pelas pessoas que o usam.",
  next: "Em seguida",
  idea: "Ideias que estamos avaliando",
  shipped: "O que uma sala faz hoje",
  suggest: "Sugerir uma ideia",
  suggestBody: "Sentiu falta de algo? Abra uma issue no GitHub. Ideias são bem-vindas em qualquer idioma.",
  meta: {
    title: "Próximos passos: o que vem por aí no Croom",
    description: "O que vem a seguir no Croom, a sala de reunião de código aberto no Raspberry Pi: HTTPS nas páginas da sala, mais serviços de reunião e o que a sala já faz.",
  },
};

export default { items: ITEMS, copy: COPY };
