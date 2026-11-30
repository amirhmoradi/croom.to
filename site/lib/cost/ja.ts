// The cost page, in Japanese: a translation of lib/cost/en.ts. No price is
// written here: each one arrives as a parameter from lib/cost/data.ts.

import type { CostCopy } from "./types";

const COPY: CostCopy = {
  nav: "費用",
  home: {
    title: "節約できる金額",
    caption: (rooms, years) => `定価で、${rooms}部屋を${years}年間使った場合`,
    link: "すべての価格と、計算ツール",
  },
  title: "会議室にかかる費用",
  lead: "ライセンス制の会議室では、まず数千ドルのハードウェアを買い、そのあと部屋ごとに毎年料金を払います。Croom の会議室は、ハードウェアを一度買うだけです。ここでは、定価とその出典を示し、あなたの会議室の数で試せる計算ツールを用意しました。",
  calc: {
    title: "あなたの会議室の数と年数で試算する",
    lead: "数字を変えてみてください。すべて米ドルの定価で、割引は含みません。",
    rooms: "会議室の数",
    years: "年数",
    croomRoom: "Croom の会議室",
    full: "カメラバーとテーブルの画面",
    small: "小型カメラ、リモコンは自分のスマートフォン",
    chartTitle: (rooms, years) => `${rooms}部屋を${years}年間使う費用`,
    headline: (amount, name) => `Croom なら、支出は ${name} より ${amount} 少なくなります。`,
    legendHardware: "ハードウェア（購入は一度きり）",
    legendFees: "ライセンス料",
    colSystem: "システム",
    colHardware: "ハードウェア",
    colFees: "ライセンス料",
    colTotal: "合計",
    colVsCroom: "Croom との比較",
    dearer: (amount, percent) => `${amount} 高くなります。Croom なら ${percent} 安くすみます。`,
    cheaper: (amount) => `Croom より ${amount} 安くなります`,
    notPublished: "非公表",
    from: (amount) => `${amount} から`,
    googleNote: (kit) => `Google は、Meet hardware のデバイスにかかる年額料金を公表していません。そのため、合計はありません。Google 自身は、キットは ${kit} 前後からとしています。`,
    basicNote: (rooms) => `Teams Rooms Basic は、機能は少なくなりますが、${rooms}部屋まで無料です。Microsoft によると、それを超える会議室には Teams Rooms Pro が必要で、ここでもそのように計算しています。`,
    listNote: "ライセンス制の会議室は、すべて同じビデオバーとタッチコントローラーで価格を出しています。",
  },
  parts: {
    title: "それぞれの価格に含まれるもの",
    lead: "すべての部品と、私たちが確認した日に販売元が示していた価格です。",
    full: "カメラバーとテーブルの画面を備えた Croom の会議室",
    small: "最小構成の Croom の会議室",
    licensed: "ライセンス制の会議室のハードウェア",
    colPart: "部品",
    colPrice: "価格",
    sum: "合計",
    notBuilt: "正直に言うと、プロジェクトは、このリストどおりの構成で会議室を組んだことはありません。Croom が作られた会議室では、ひとつ前の機種の Logitech MeetUp と、10.1 インチのタッチディスプレイを使っています。",
    feesTitle: "料金",
    fees: (f) => [
      `Zoom Rooms：年払いの場合、1部屋あたり月額 ${f.zoomMonth}。つまり、1部屋あたり年額 ${f.zoomYear} です。月払いの場合は ${f.zoomMonthMonthly} です。`,
      `Microsoft Teams Rooms Pro：年払いで、1部屋あたり月額 ${f.teamsMonth}。つまり、1部屋あたり年額 ${f.teamsYear} です。`,
      `Microsoft Teams Rooms Basic：認定デバイスで使う場合、${f.basicRooms}部屋まで無料。`,
      `Google Meet hardware：デバイスごとに、ライセンスと年額料金が必要です。Google は金額を公表していません。`,
      `Croom：ライセンスも料金もありません。`,
    ],
  },
  leftOut: {
    title: "この数字に含まれていないもの",
    items: [
      "テレビ、取り付け、ケーブル、税金、送料。どのシステムで動かすにしても、どの会議室にも必要なものです。",
      "あなたの時間。Croom の会議室は、自分でインストールし、自分で面倒を見ます。ライセンス制の会議室には、ベンダーのサポート、保証、認定ハードウェアが付いてきます。それにはお金に換算できる価値がありますが、この数字には入っていません。",
      "それぞれの会議室が参加できるミーティング。Zoom Rooms と Teams Rooms は、Croom より多くの種類のミーティングに参加できます。Croom が参加するのは、Zoom、Google Meet、自分で指定したサーバーの Jitsi Meet、そして Azure Communication Services を通した Teams（模擬のライブラリを相手にテストしただけ）です。それぞれの比較ページに、ほかのシステムのほうが向いている場合を書いています。",
      "組織のメンバーがすでに Zoom、Google、Microsoft と契約しているサブスクリプション。これは、どちらにしても支払うものです。",
      "割引。販売店は定価より安く売ることが多く、ベンダーは会議室の数が多ければ価格交渉に応じます。",
      "カメラバーの違い。ライセンス制の会議室は、コンピューターを内蔵したビデオバーで価格を出しています。Croom の会議室は、同じメーカーの USB 接続のバーを使い、コンピューターは Raspberry Pi です。",
    ],
  },
  switch: {
    title: "料金は、スイッチでもあります",
    paras: [
      "ライセンスは、お金がかかるだけではありません。会議室が動くかどうかも、ライセンスが決めます。Google のヘルプページには、ライセンスが更新されなかった Meet hardware のデバイスはミーティングに参加できない、と書かれています。",
      "Croom の会議室には、更新するライセンスがありません。だから、誰にもスイッチを切ることはできません。",
    ],
    link: "自分の手に残るもの",
  },
  faq: (f) => [
    {
      q: "Zoom Rooms の会議室の費用はいくらですか？",
      a: `Zoom は Zoom Rooms のライセンスの定価を、年払いで1部屋あたり月額 ${f.zoomMonth}、月払いで ${f.zoomMonthMonthly} としています。ハードウェアは別です。小型のビデオバーとタッチコントローラーを定価で買うと、会議室1つにつき ${f.barKit}、そのあと毎年 ${f.zoomYear} がかかります。`,
    },
    {
      q: "Microsoft Teams Rooms の費用はいくらですか？",
      a: `Microsoft は Teams Rooms Pro の定価を、年払いで1部屋あたり月額 ${f.teamsMonth} としています。Teams Rooms Basic は、機能は少なくなりますが、${f.basicRooms}部屋まで無料です。どちらにも認定デバイスが必要で、これは別に購入します。`,
    },
    {
      q: "Raspberry Pi で作る会議室の費用はいくらですか？",
      a: `このページの定価で計算すると、最小構成の会議室で ${f.croomSmall} です。内訳は、Raspberry Pi 5、その電源、クーラー、メモリーカード、そしてスピーカーフォン付きのカメラです。カメラバーとテーブルの画面を備えた会議室は ${f.croomFull} になります。テレビは、どの会議室でもそうであるように、別に必要です。`,
    },
    {
      q: "サブスクリプションのいらない会議室システムはありますか？",
      a: `はい。Croom にはライセンスも料金もありません。費用がかかるのはハードウェアです。Microsoft Teams Rooms Basic も、認定デバイスで使う場合、${f.basicRooms}部屋まで無料です。`,
    },
    {
      q: "Raspberry Pi の価格が、覚えているより高いのはなぜですか？",
      a: "2025年と2026年にメモリの価格が上がり、Raspberry Pi は何度か値上げをしました。このページでは、私たちが確認した日に正規販売店が示していた価格を使っています。",
    },
  ],
  meta: {
    title: "会議室の費用：Croom、Zoom Rooms、Teams Rooms",
    description: "会議室に何年間でいくらかかるかを、出典付きの定価で比較します。Zoom Rooms、Microsoft Teams Rooms、Google Meet hardware、そして Raspberry Pi と Croom。",
  },
};

export default COPY;
