// A página de custo, em português do Brasil, tratamento por "você".
// Nenhum preço é escrito aqui: cada um chega como parâmetro de lib/cost/data.ts.

import type { CostCopy } from "./types";

const COPY: CostCopy = {
  nav: "Custo",
  home: {
    title: "O que você economiza",
    caption: (rooms, years) => `${rooms} salas em ${years} anos, a preços de tabela`,
    link: "Todos os preços e uma calculadora",
  },
  title: "Quanto custa uma sala de reunião",
  lead: "Uma sala licenciada são alguns milhares de dólares em hardware, e depois uma taxa por sala, todo ano. Uma sala Croom é o hardware, comprado uma única vez. Aqui estão os preços de tabela, com as fontes, e uma calculadora para as suas próprias salas.",
  calc: {
    title: "As suas salas, ao longo dos anos",
    lead: "Mude os números. Tudo está a preço de tabela, em dólares americanos, sem nenhum desconto.",
    rooms: "Salas",
    years: "Anos",
    croomRoom: "A sala Croom",
    full: "Barra de câmera e tela de mesa",
    small: "Câmera pequena, o seu celular como controle remoto",
    chartTitle: (rooms, years) => `Custo de ${rooms} salas em ${years} anos`,
    headline: (amount, name) => `Com o Croom, você gasta ${amount} a menos do que com ${name}.`,
    legendHardware: "Hardware, comprado uma única vez",
    legendFees: "Taxas de licença",
    colSystem: "Sistema",
    colHardware: "Hardware",
    colFees: "Taxas de licença",
    colTotal: "Total",
    colVsCroom: "Em comparação com o Croom",
    dearer: (amount, percent) => `${amount} a mais. O Croom custa ${percent} a menos.`,
    cheaper: (amount) => `${amount} a menos que o Croom`,
    notPublished: "Não divulgado",
    from: (amount) => `a partir de ${amount}`,
    googleNote: (kit) => `O Google não divulga a taxa anual de um dispositivo Meet hardware, por isso não há total. O número que o próprio Google informa para um kit é que eles começam em torno de ${kit}.`,
    basicNote: (rooms) => `O Teams Rooms Basic é gratuito para até ${rooms} salas, com menos recursos. A Microsoft diz que as salas além desse número precisam do Teams Rooms Pro, e é assim que elas são contadas aqui.`,
    listNote: "Todas as salas licenciadas têm o preço calculado com a mesma barra de vídeo e o mesmo controlador sensível ao toque.",
  },
  parts: {
    title: "O que entra em cada preço",
    lead: "Cada peça, com o preço que o vendedor mostrava no dia em que consultamos.",
    full: "Uma sala Croom com barra de câmera e tela de mesa",
    small: "A menor sala Croom",
    licensed: "O hardware de uma sala licenciada",
    colPart: "Peça",
    colPrice: "Preço",
    sum: "Total",
    notBuilt: "Sendo honestos, o projeto não montou uma sala com exatamente esta lista. A sala em que o Croom foi desenvolvido usa a Logitech MeetUp anterior e uma tela sensível ao toque de 10,1 polegadas.",
    feesTitle: "As taxas",
    fees: (f) => [
      `Zoom Rooms: ${f.zoomMonth} por sala por mês, com cobrança anual. Isso dá ${f.zoomYear} por sala por ano. Com cobrança mensal, são ${f.zoomMonthMonthly}.`,
      `Microsoft Teams Rooms Pro: ${f.teamsMonth} por sala por mês, com pagamento anual. Isso dá ${f.teamsYear} por sala por ano.`,
      `Microsoft Teams Rooms Basic: gratuito, para até ${f.basicRooms} salas, em um dispositivo certificado.`,
      `Google Meet hardware: uma licença e uma taxa anual para cada dispositivo. O Google não divulga o valor.`,
      `Croom: sem licença e sem taxa.`,
    ],
  },
  leftOut: {
    title: "O que estes números deixam de fora",
    items: [
      "A TV, a fixação, os cabos, os impostos e o frete. Toda sala precisa deles, seja qual for o sistema que a faz funcionar.",
      "O seu tempo. Você mesmo instala uma sala Croom e cuida dela. Uma sala licenciada vem com o suporte de um fornecedor, uma garantia e hardware certificado. Isso vale dinheiro, e não está nestes números.",
      "Em que cada sala entra. O Zoom Rooms e o Teams Rooms entram em mais tipos de reunião do que o Croom, que entra no Zoom, no Google Meet, no Jitsi Meet em um servidor que você indica e no Teams pelo Azure Communication Services (testado só com um simulador). Cada página de comparativo diz quando o outro sistema é a melhor escolha.",
      "As assinaturas que o seu pessoal já tem do Zoom, do Google ou da Microsoft. Essas você paga de qualquer jeito.",
      "Descontos. Os revendedores costumam vender abaixo do preço de tabela, e os fornecedores negociam quando são muitas salas.",
      "A diferença entre as barras de câmera. As salas licenciadas têm o preço calculado com uma barra de vídeo que traz o computador embutido. A sala Croom tem uma barra USB do mesmo fabricante e um Raspberry Pi como computador.",
    ],
  },
  switch: {
    title: "Uma taxa também é um interruptor",
    paras: [
      "Uma licença faz mais do que custar dinheiro. Ela decide se a sala funciona. A página de ajuda do Google diz que um dispositivo Meet hardware cuja licença não é renovada não consegue entrar em reuniões.",
      "Uma sala Croom não tem licença para renovar, então ninguém pode desligá-la.",
    ],
    link: "O que fica nas suas mãos",
  },
  faq: (f) => [
    {
      q: "Quanto custa o Zoom Rooms?",
      a: `O Zoom lista a licença do Zoom Rooms por ${f.zoomMonth} por sala por mês com cobrança anual, ou ${f.zoomMonthMonthly} com cobrança mensal. O hardware é à parte. Com uma barra de vídeo pequena e um controlador sensível ao toque a preço de tabela, são ${f.barKit} pela sala, e depois ${f.zoomYear} todo ano.`,
    },
    {
      q: "Quanto custa o Microsoft Teams Rooms?",
      a: `A Microsoft lista o Teams Rooms Pro por ${f.teamsMonth} por sala por mês, com pagamento anual. O Teams Rooms Basic é gratuito para até ${f.basicRooms} salas, com menos recursos. Os dois exigem um dispositivo certificado, que é comprado à parte.`,
    },
    {
      q: "Quanto custa uma sala de reunião com Raspberry Pi?",
      a: `Pelos preços de tabela desta página, ${f.croomSmall} pela menor sala: um Raspberry Pi 5, com a fonte de alimentação, o cooler e o cartão de memória dele, e uma câmera com viva-voz. Uma sala com barra de câmera e tela de mesa sai por ${f.croomFull}. A TV é à parte, como em toda sala.`,
    },
    {
      q: "Existe um sistema de sala de reunião sem assinatura?",
      a: `Sim. O Croom não tem licença nem taxa: você paga pelo hardware. O Microsoft Teams Rooms Basic também é gratuito, para até ${f.basicRooms} salas em dispositivos certificados.`,
    },
    {
      q: "Por que os preços do Raspberry Pi estão mais altos do que eu lembrava?",
      a: "A memória ficou mais cara em 2025 e 2026, e a Raspberry Pi aumentou os preços várias vezes. Esta página usa o que um revendedor autorizado mostrava no dia em que consultamos.",
    },
  ],
  meta: {
    title: "Custo de sala de reunião: Croom, Zoom Rooms, Teams Rooms",
    description: "Quanto custa uma sala de reunião ao longo dos anos, a preços de tabela com fontes: Zoom Rooms, Teams Rooms, Google Meet hardware e um Raspberry Pi com Croom.",
  },
};

export default COPY;
