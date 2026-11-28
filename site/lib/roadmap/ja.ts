import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "https": {
    title: "会議室のページの HTTPS 対応",
    body: "現在、会議室のページは暗号化なしの HTTP を使うので、会議室は信頼できるネットワークに置く必要があります。端末が HTTPS に対応すれば、共有のネットワークでもテーブルの画面とドアサインが保護されます。",
  },
  "zoom-outside-hosts": {
    title: "ほかのアカウントが主催する Zoom ミーティングを、実際のミーティングで確認",
    body: "参加するための仕組みはできています。Zoom の審査で承認された、自前の Meeting SDK アプリを使う方法です。ただし、外部のアカウントが主催する実際のミーティングでは、まだ検証できていません。",
  },
  "tv-real-sets": {
    title: "LG と Samsung の実機でテレビの操作を確認",
    body: "テレビの操作は、これまでのところ模擬のテレビでテストしています。次の一歩は、LG webOS と Samsung Tizen の実機で確認することです。",
  },
  "sd-card-image": {
    title: "すぐに使える SD カードイメージ",
    body: "メモリーカードにコピーするだけのイメージです。インストーラーを手作業で実行しなくても、会議室を立ち上げられるようにします。",
  },
  "teams-webex": {
    title: "Microsoft Teams と Webex",
    body: "会議室そのものから、Teams と Webex のミーティングに参加できるようにします。現在は、Laptop mode がこれらの通話をカバーしています。",
  },
  "microsoft-365-calendar": {
    title: "Microsoft 365 のカレンダー",
    body: "いま Google カレンダーでできているように、Microsoft 365 のカレンダーから会議室の予定を読み取り、予約できるようにします。",
  },
  "screens-in-more-languages": {
    title: "会議室の画面をほかの言語でも",
    body: "テーブルの画面、ドアサイン、テレビのページを、英語以外の言語でも表示します。",
  },
  "door-sign-photos": {
    title: "ドアサインに自分の写真を",
    body: "ドアサインの背景の写真を、自分で選べるようにします。",
  },
  "packaged-installer": {
    title: "パッケージ形式のインストーラー",
    body: "リポジトリをコピーしてスクリプトを実行する代わりに、Croom をパッケージとしてインストールできるようにします。",
  },
};

const COPY: RoadmapCopy = {
  nav: "ロードマップ",
  title: "これからの予定",
  lead: "次に取り組むこと、検討中のアイデア、そして会議室がすでにできること。正直に言うと、日付はありません。Croom は、使う人たち自身が作っているからです。",
  next: "次の予定",
  idea: "検討中のアイデア",
  shipped: "会議室がいまできること",
  suggest: "アイデアを提案する",
  suggestBody: "足りないものはありますか？GitHub で Issue を作成してください。アイデアは何語でも歓迎です。",
  meta: {
    title: "ロードマップ：Croom のこれから",
    description: "Raspberry Pi で動くオープンソースの会議室 Croom の今後の予定。会議室のページの HTTPS 対応、対応するミーティングサービスの追加、そして会議室がすでにできること。",
  },
};

export default { items: ITEMS, copy: COPY };
