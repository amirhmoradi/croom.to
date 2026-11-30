import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "実機での確認",
    body: "クイックスタート、会議室のコンピューターとしての PC、テレビの操作、Microsoft 365 のカレンダーとそこでの予約、システムのパッケージ、SD カードイメージ、会議室のページの HTTPS、ほかの言語での会議室の画面、Microsoft Teams への参加は、コンテナの中か、模擬の機器やサービスを相手にしたテストしかしていません。Jitsi Meet への参加は、コンテナの中のサーバーを相手にも試しました。SD カードイメージを Raspberry Pi で起動したことは、まだ一度もありません。実際の Teams ミーティングに入った会議室も、まだありません。次の一歩は、それぞれを実際の会議室で確認することです。",
  },
  "zoom-outside-hosts": {
    title: "ほかのアカウントが主催する Zoom ミーティングを、実際のミーティングで確認",
    body: "参加するための仕組みはできています。Zoom の審査で承認された、自前の Meeting SDK アプリを使う方法です。ただし、外部のアカウントが主催する実際のミーティングでは、まだ検証できていません。",
  },
  "ai-with-your-provider": {
    title: "会議室に AI の手助けを、自分で選んだプロバイダーで",
    body: "ミーティング後のメモと要約、リアルタイムの字幕と翻訳を、自分で選んだ AI サービスか、自分でホストするモデルで使えるようにします。オンにしないかぎりオフのままで、何がどこに送られるかはページに表示します。",
  },
  "door-sign-https": {
    title: "ドアサインのアプリの HTTPS 対応",
    body: "会議室のページは HTTPS でも配信でき、テーブルの画面はそれを使うように設定できます。ドアサインのアプリは、まだ暗号化なしの HTTP で会議室とやり取りしています。",
  },
  "webex": {
    title: "Webex",
    body: "会議室そのものから、Webex のミーティングに参加できるようにします。現在は、Laptop mode がこれらの通話をカバーしています。",
  },
  "settings-in-more-languages": {
    title: "Settings（設定）をほかの言語でも",
    body: "ドアサイン、テレビのページ、テーブルのふだん使う画面は、会議室の言語で表示されます。Settings（設定）と、会議室のソフトウェアが出すメッセージは、まだ英語のままです。",
  },
};

const COPY: RoadmapCopy = {
  nav: "ロードマップ",
  title: "これからの予定",
  lead: "次の予定、検討中のこと、そして会議室がすでにできること。正直に言うと、日付はありません。Croom は、使う人たち自身が作っているからです。",
  next: "次の予定",
  idea: "検討中のアイデア",
  shipped: "会議室がいまできること",
  suggest: "アイデアを提案する",
  suggestBody: "足りないものはありますか？GitHub で Issue を作成してください。アイデアは何語でも歓迎です。",
  meta: {
    title: "ロードマップ：Croom のこれから",
    description: "Raspberry Pi で動くオープンソースの会議室 Croom の今後の予定。実機での確認、自分で選んだプロバイダーの AI による手助け、Webex への参加。",
  },
};

export default { items: ITEMS, copy: COPY };
