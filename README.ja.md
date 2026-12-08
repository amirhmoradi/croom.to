# Croom

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · **日本語** · [简体中文](README.zh.md) · [العربية](README.ar.md) · [فارسی](README.fa.md) · [Bahasa Indonesia](README.id.md)

**Raspberry Pi で動く、オープンソースの会議室。** テレビの裏の Pi が Zoom と Google Meet の通話に参加し、テーブルの上のタッチ画面でミーティングを操作し、ドアの横の小さな画面が会議室の空き状況を示し、1つのダッシュボードですべての会議室を見守ります。自分のネットワークの上で、自分で所有するハードウェアで動きます。

### 👉 日本語のウェブサイト：**[croom.to/ja](https://croom.to/ja)**

| テーブルの画面 | ミーティング中 |
|---|---|
| ![テーブルの画面に表示した会議室のページ：今日の予約、Join now、Options](deploy/zoom-marketplace/gallery-2-room-page.png) | ![ミーティングの画面：ミュート、カメラ、リアクション、参加者、退出](deploy/zoom-marketplace/gallery-3-in-meeting.png) |
| **ミーティングのないときのテレビ** | **ドアサイン** |
| ![テレビのスクリーンセーバー。会議室の名前と次の予約が表示されています](deploy/zoom-marketplace/gallery-4-tv.png) | ![ドアサイン：会議室の状態、時刻、今日の予約](deploy/zoom-marketplace/gallery-5-door-sign.png) |

## Croom がある理由

会議室に必要なことは1つです。誰かが部屋に入り、ボタンを押すと、通話がテレビに映る。これを実現するシステムは、1部屋あたり数十万円規模の費用がかかり、そのうえ毎月ライセンス料がかかります。しかも、会議室をひとつのミーティングプラットフォームに縛りつけます。

Croom は、同じことを Raspberry Pi でこなします。私たちのところで作るアカウントはなく、会議室とミーティングのあいだにクラウドサービスははさまらず、ソフトウェアに支払うものもありません。会議室がすることはすべてこのリポジトリにあり、読むことも、変えることもできます。

- **節約できるもの。** ライセンス制の会議室は、ハードウェアを買い、そのあと部屋ごとに毎年料金を払います。Croom の会議室は、ハードウェアを一度買うだけです。[会議室にかかる費用](https://croom.to/ja/cost)に、定価、その出典、計算ツールがあります。
- **自分の手に残るもの。** 更新するライセンスも、ベンダーのクラウドも、アカウントもありません。外部の誰も、会議室のスイッチを切ることはできません。Zoom や Google Meet の通話は、やはり Zoom や Google のサーバーの上で動きます。自前の Jitsi Meet サーバーでの通話は、自分のサーバーの上で動きます。これは、模擬のサーバーと、コンテナで動かした自前のサーバーを相手にテストしました。実際の会議室では、まだ試していません。[自分の手に残るもの、残らないもの](https://croom.to/ja/sovereignty)。
- **ほかとの比較。** [Croom と、Zoom Rooms、Google Meet hardware、Microsoft Teams Rooms、Cisco、Neat の比較](https://croom.to/ja/compare)。出典付きで、ほかのシステムのほうが向いている場合も書いています。

## 会議室を1つ、3ステップで

必要なものは、Raspberry Pi OS（64 ビット版、デスクトップ付き）を入れた Raspberry Pi 4（4 GB）か 5、その HDMI ポートにつないだテレビ、マイクとスピーカーの付いた USB カメラです。

1. 会議室のコンピューターで、次を実行します。

   ```bash
   curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash
   sudo reboot
   ```

2. 再起動のあと、テレビに会議室のページのアドレスが QR コード付きで表示されます。
3. それをスマートフォンで開き、**Get started** に沿って進めます。最初の通話には、次のどちらかが必要です。Google Meet に参加するための会議室用の Google アカウントか、Zoom に参加するための Zoom Meeting SDK アプリの鍵です。

[ガイド](https://croom.to/ja/guides)では、各ステップを順に説明しています。カレンダー、Zoom、Google Meet、ドアサイン、テレビ、ダッシュボードです。

## 規制の厳しい業界と、機密を扱う仕事のために

行政機関、医療、金融、法律事務所、研究機関のために、Croom はすべての行を監査できるようにしています。コードは Apache 2.0 で公開されています。会議室、その鍵、そのダッシュボードは自分のハードウェアとネットワークで動き、自分の Jitsi Meet サーバーと自分のモデルで動く会議メモを使えば、通話もメモも自分のマシンにとどまります。Croom は作り手に何も送りません。Croom のサーバーも、アカウントも、作り手へのテレメトリーもありません。会議室は、だれかが **Update** を押したときにだけ新しいバージョンをインストールします。起動しなければ、会議室のコンピューターとテーブルの Raspberry Pi は自分で前のバージョンに戻ります。会議室の更新元を自分のネットワーク上にあるコードのミラーにして、指定したバージョンにとどめておくこともできます。まだできていないこととして、Croom は認証を取得しておらず、独立したセキュリティ監査も受けておらず、実機でも試していません。更新は、自前のミラーを指定しない限り GitHub から届き、コミットの署名はまだ検証していません。また、Zoom、Google Meet、Teams の通話は、それぞれの会社のサーバーで動きます。

## 正直に言うと

- Croom は若いプロジェクトです。その大部分は、もとになったフォークで、Raspberry Pi を使って実際の会議室で作られ、運用されてきました。このプロジェクト自身は、まだ実機で検証していません。
- Zoom と Google Meet に参加します。指定したサーバーの Jitsi Meet にも参加します（[設定](docs/reference.md#join-jitsi-meet-on-a-server-of-your-own)）。これは、模擬のサーバーと、コンテナで動かした自前のサーバーを相手にテストしました。実際の会議室では、まだ試していません。Microsoft Teams には、組織が用意して費用を払う Azure Communication Services を通して、外部の参加者として参加します（[設定](docs/reference.md#join-microsoft-teams-through-azure-communication-services)）。これは模擬のライブラリを相手にテストしただけで、実際の Teams ミーティングでは一度も試していません。Webex には参加しません。Webex の通話や、会議室が参加できない Teams ミーティングには Laptop mode（ノートパソコンモード）を使います。会議室のカメラとテレビを、テーブルのノートパソコンに貸し出します。
- 会議室のページは、あなたのネットワーク上で、サインインなしで開かれていて、暗号化なしの HTTP と HTTPS の両方で応答します。HTTPS は、会議室自身の認証局が発行した証明書を使い、画面は、その認証局を信頼してはじめて保護されます。HTTPS は、実機ではまだ試していません。PIN で守られているのは Settings（設定）だけです。会議室は信頼できるネットワークに置いてください。
- 会議室自身の画面（ドアサイン、テレビ、テーブルの画面のふだんの画面）は、会議室の言語で表示されます。言語は Settings、Room（会議室）、Language（言語）の順に開いて選びます。英語か、このページの10の言語のどれかです。Settings と、Options（オプション）の奥の画面は英語のままです。翻訳はまだネイティブスピーカーが読んでいません。また、試したのはブラウザーの中だけで、実際の会議室ではまだ試していません。

## ドキュメント

このページは短縮版です。完全なドキュメントは英語です。[README](README.md)、[クイックスタート](docs/quick-start.md)、[リファレンス](docs/reference.md)。

この翻訳に間違いを見つけましたか？[Issue を作成してください](https://github.com/amirhmoradi/croom.to/issues/new/choose)。

## ライセンス

Croom は [Apache License 2.0](LICENSE) のもとで公開されています。`site/` にあるウェブサイトのコードは AGPL-3.0 です。[Cachety](https://github.com/cachety/cachety) のコードをもとに作られているからです。
