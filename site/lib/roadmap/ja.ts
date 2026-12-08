import type { RoadmapCopy, RoadmapId, Text } from "./types";

const ITEMS: Record<RoadmapId, Text> = {
  "real-hardware": {
    title: "実機での確認",
    body: "クイックスタート、会議室のコンピューターとしての PC、テレビの操作、Microsoft 365 のカレンダーとそこでの予約、システムのパッケージ、SD カードイメージは、コンテナの中か、模擬の機器やサービスを相手にしたテストしかしていません。会議室のページの HTTPS、ほかの言語での会議室の画面、Microsoft Teams、Jitsi Meet、BigBlueButton、La Suite Meet、Nextcloud Talk、Element Call への参加、会議メモとその送信、自分のサーバーのカレンダー（CalDAV）、建物の設備に送る会議室の状態（MQTT）、問題の報告、ミラーからの更新、ダッシュボードの数値とアラートも同じです。このうちいくつかは、コンテナの中の本物のサーバーを相手にも試しました。Jitsi Meet と、会議室がメモを取っていることを Jitsi Meet の通話に知らせる仕組み、Radicale と Nextcloud を相手にした CalDAV、Mosquitto と Home Assistant を相手にした MQTT、Forgejo 上のミラー、Prometheus、Grafana、ntfy を使った数値とアラート、GLPI と Zammad に送った問題の報告、Nextcloud と Webhook の受信側に送った会議メモ、そして自分のコンピューターで動かす会議メモのサービスです。会議室は、コンテナの中の本物の通話にも、模擬のカメラとマイクで参加しました。BigBlueButton 4.0.2 と Greenlight 3.9 では 2 つ目のブラウザーにいる司会者と一緒に、Nextcloud Talk ではほかに誰もいない通話に、Element Call では自分のアカウントとゲストの両方で、ひとりで参加しています。本物の La Suite Meet 1.39 は、参加と待合室に会議室が読むとおりに応答しましたが、会議室はまだそこで通話に参加していません。Teams は、模擬のサーバーを相手にしたテストだけです。SD カードイメージを Raspberry Pi で起動したことは、まだ一度もありません。実際の Teams のミーティングに入った会議室も、どのプラットフォームでも本物の人どうしが声を聞き合う通話に入った会議室も、本物のマイクでメモを取った会議室も、まだありません。次の一歩は、それぞれを実際の会議室で確認することです。",
  },
  "zoom-outside-hosts": {
    title: "ほかのアカウントが主催する Zoom ミーティングを、実際のミーティングで確認",
    body: "参加するための仕組みはできています。Zoom の審査で承認された、自前の Meeting SDK アプリを使う方法です。ただし、外部のアカウントが主催する実際のミーティングでは、まだ検証できていません。",
  },
  "ai-with-your-provider": {
    title: "会議室にもっと AI の手助けを、自分で選んだプロバイダーで",
    body: "会議メモはできあがりました。会議室で開かれたミーティング、または自分の Jitsi Meet サーバー上の通話について、要約、決定事項、アクションアイテムを、自分で選んだ AI サービスか、自分でホストするモデルで作ります。メモは会議室に保管され、ミーティングの主催者にメールで送ることもできます。次は、リアルタイムの字幕と翻訳です。オンにしないかぎりオフのままで、誰かが始める前に、何がどこに送られるかをテーブルの画面に表示します。",
  },
  "door-sign-https": {
    title: "ドアサインのアプリの HTTPS 対応",
    body: "会議室のページは HTTPS でも配信でき、テーブルの画面はそれを使うように設定できます。ドアサインのアプリは、まだ暗号化なしの HTTP で会議室とやり取りしています。",
  },
  "la-suite-meet": {
    title: "La Suite Meet",
    body: "フランス政府が職員のために作ったオープンソースのビデオサービス La Suite Meet の通話に、自分でホストするサーバー、または指定したサーバーで参加できるようにします。",
  },
  "settings-in-more-languages": {
    title: "Settings（設定）をほかの言語でも",
    body: "ドアサイン、テレビのページ、テーブルのふだん使う画面は、会議室の言語で表示されます。Settings（設定）と、会議室のソフトウェアが出すメッセージは、まだ英語のままです。",
  },
  "nextcloud-talk": {
    title: "Nextcloud Talk",
    body: "自分の Nextcloud サーバーの Nextcloud Talk の通話に、会議室から参加できるようにします。",
  },
  "element-call": {
    title: "Element Call",
    body: "Matrix ネットワークのビデオ通話である Element Call のミーティングに、自分で運用するサーバーで参加できるようにします。",
  },
  "jitsi-own-transcripts": {
    title: "Jitsi サーバー自身の文字起こしからメモを",
    body: "Jitsi Meet サーバーがすでに通話を文字起こししている場合、会議室は通話をもう一度録音する代わりに、そのテキストをメモに使えるかもしれません。",
  },
  "signed-releases": {
    title: "署名付きのリリースと、中身の一覧",
    body: "各バージョンを確かめるための署名と、含まれるすべてのパッケージを一覧にしたソフトウェア部品表（SBOM）。会議室で何が動いているかを監査する人のためのものです。",
  },
  "notes-to-your-tools": {
    title: "会議メモを自分のツールへ",
    body: "現在、メモは会議室に保存され、ミーティングの主催者にメールで送ることもできます。次は、Nextcloud、La Suite Docs、Outline、または選んだチャットルームに送ることです。送り先は、だれかが始める前にテーブルで示されます。",
  },
  "report-a-problem": {
    title: "テーブルから問題を報告",
    body: "GLPI や Zammad などのヘルプデスクに、会議室の状態を添えてチケットを作成する、テーブルのボタン。",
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
    description: "Raspberry Pi で動くオープンソースの会議室 Croom の今後の予定。実機での確認、自分のサーバーでの通話、署名付きのリリース、AI による手助け。",
  },
};

export default { items: ITEMS, copy: COPY };
