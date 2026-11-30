import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "https": {
    title: "会議室のページの HTTPS 対応",
    body: "現在、会議室のページは暗号化なしの HTTP を使うので、会議室は信頼できるネットワークに置く必要があります。端末が HTTPS に対応すれば、共有のネットワークでもテーブルの画面とドアサインが保護されます。",
  },
  "real-hardware": {
    title: "実機での確認",
    body: "クイックスタート、会議室のコンピューターとしての PC、テレビの操作、Microsoft 365 のカレンダーとそこでの予約、システムのパッケージ、SD カードイメージは、コンテナの中か、模擬の機器やサービスを相手にしたテストしかしていません。SD カードイメージを Raspberry Pi で起動したことは、まだ一度もありません。次の一歩は、それぞれを実際の会議室で確認することです。",
  },
  "zoom-outside-hosts": {
    title: "ほかのアカウントが主催する Zoom ミーティングを、実際のミーティングで確認",
    body: "参加するための仕組みはできています。Zoom の審査で承認された、自前の Meeting SDK アプリを使う方法です。ただし、外部のアカウントが主催する実際のミーティングでは、まだ検証できていません。",
  },
  "self-hosted-meetings": {
    title: "自分でホストするサービスでのミーティング",
    body: "Jitsi Meet に参加できるようにして、通話そのものを自分のサーバーで動かせるようにします。現在、会議室が参加するのは Zoom と Google Meet で、その通話はそれぞれのサーバーで動きます。",
  },
  "ai-with-your-provider": {
    title: "会議室に AI の手助けを、自分で選んだプロバイダーで",
    body: "ミーティング後のメモと要約、リアルタイムの字幕と翻訳を、自分で選んだ AI サービスか、自分でホストするモデルで使えるようにします。オンにしないかぎりオフのままで、何がどこに送られるかはページに表示します。",
  },
  "teams-webex": {
    title: "Microsoft Teams と Webex",
    body: "会議室そのものから、Teams と Webex のミーティングに参加できるようにします。現在は、Laptop mode がこれらの通話をカバーしています。",
  },
  "screens-in-more-languages": {
    title: "会議室の画面をほかの言語でも",
    body: "テーブルの画面、ドアサイン、テレビのページを、英語以外の言語でも表示します。",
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
    description: "Raspberry Pi で動くオープンソースの会議室 Croom の今後の予定。会議室のページの HTTPS 対応、Jitsi Meet への参加、自分で選んだプロバイダーの AI による手助け。",
  },
};

export default { items: ITEMS, copy: COPY };
