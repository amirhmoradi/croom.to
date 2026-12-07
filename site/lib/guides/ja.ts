import type { Guide } from "./types";

// Japanese guides (ja): a faithful translation of lib/guides/en.ts.
// Plain text only: no links, no HTML, no markdown.
// The room's screens follow the room's language, English by default. The guides keep the English names of the room's buttons and
// screens, as a room shows them until its language is changed, with the word the Japanese screens show beside them
// (src/croom/control/static/i18n-ja.js): keep the two the same. Names in Google's, Zoom's and the TV makers' own consoles stay as
// they were.
// 10.0.0.21 stands for the room device's address and 10.0.0.50 for the dashboard's, as in the manuals.

export const GUIDES_JA: Guide[] = [
  {
    slug: "raspberry-pi-conference-room-system",
    topic: "pi-room",
    title: "Raspberry Pi を会議室システムにする方法",
    metaTitle: "Raspberry Pi を会議室システムにする方法",
    description:
      "テレビの裏の Raspberry Pi を会議室システムにする手順。インストールコマンド1つ、テレビに出るアドレス、最初の通話、そしてテーブルとドアの画面まで。",
    intro:
      "Croom は、会議室のテレビの裏に置いた Raspberry Pi を、Zoom と Google Meet に対応した会議室システムに変えます。まずはクイックスタートから始めてください。会議室1つを、コマンド1つで。複数の会議室の場合は、会議室ごとに設定ファイルを用意します。その手順は、このページの下のほうにあります。",
    body: [
      { type: "h2", text: "必要なもの" },
      {
        type: "list",
        items: [
          "Raspberry Pi 4（4 GB）または Pi 5、純正の電源アダプター、32 GB の microSD カード。代わりに PC も使えます。Debian 13 または Ubuntu 24.04 LTS を、デスクトップなしでインストールしたものです。このインストールはコンテナの中でだけ検証していて、実機の PC ではまだ確認していません。",
          "会議室のテレビにつなぐ HDMI ケーブルと、USB カメラ、スピーカーフォン。Croom は Logitech MeetUp をもとに作られていますが、USB カメラとスピーカーフォンならどれでもミーティングに参加できます。",
          "自分のスマートフォンかノートパソコン。会議室のコンピューターと同じネットワークにつなぎます。",
          "最初の通話には、次のどちらかが必要です。Google Meet に参加するための会議室用の Google アカウント、または Zoom に参加するための Zoom Meeting SDK アプリの鍵です。",
        ],
      },
      { type: "h2", text: "Raspberry Pi OS を書き込む" },
      {
        type: "steps",
        items: [
          "パソコンで Raspberry Pi Imager を開きます。お使いの Pi の機種、デスクトップ付きの Raspberry Pi OS (64-bit)、microSD カードの順に選びます。",
          "Imager がカスタマイズを勧めてきたら、croom-room-1 のようなホスト名、ユーザー名 pi と自分で控えておくパスワード、Wi-Fi ネットワーク、タイムゾーンを設定し、SSH を有効にします。カードに書き込みます。",
          "カードを Pi に差し込みます。テレビを HDMI で、カメラとスピーカーフォンを USB でつなぎ、最後に電源をつなぎます。テレビにデスクトップが表示されるまで待ちます。",
          "Preferences（設定）、Raspberry Pi Configuration、System の順に開き、Auto Login をオンにします。停電のあとも、会議室が自動で元に戻るようにするためです。",
        ],
      },
      { type: "h2", text: "クイックスタート：会議室を1つ" },
      {
        type: "p",
        text: "会議室のコンピューターでターミナルを開くか、SSH で接続します。どちらも、そのコンピューターのふだんのユーザーで行います。編集するファイルはありません。",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "数分かかります。会議室のソフトウェアとブラウザをダウンロードするからです。名前を指定しなければ、会議室にはマシンの名前が付きます。名前を付けるには、1行目の末尾を次のものに置き換えます。",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Board room\"",
      },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "再起動のあと、テレビに Set up this room と、会議室のページのアドレスが大きな文字で表示されます。その横には、同じアドレスの QR コードがあります。",
          "スマートフォンかノートパソコンでそのアドレスを開くか、スマートフォンのカメラをコードに向けます。新しい会議室では、会議室のページに Get started が表示されます。",
          "Google Meet を使うには、Sign in to Google（Google にサインイン）をタップします。初回は、4〜8桁の PIN を決めます。Google のサインインページがテレビに開き、スマートフォンがそのタッチパッドになり、Type on the TV でキーボードが出ます。会議室の Google アカウントでサインインし、Done をタップします。",
          "Zoom を使うには、Add Zoom keys、続けて Type the keys をタップします。SDK key と SDK secret を入力し、Save the keys、Restart now の順にタップします。",
          "Join with a link の下の欄に、リンクを貼り付けるか、Zoom のミーティング ID か Meet のコードを入力して、Join をタップします。テレビにミーティングが映り、スマートフォンにはその操作ボタンが表示されます。",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "会議室の最初の通話が終わると、テレビはスクリーンセーバーに戻り、会議室のページから Get started が消えます。カレンダー、テレビの操作、テーブルの画面、ドアサイン、ダッシュボードは、どれもあとから追加できます。すべて、Options、Settings の順に開いたところにあります。",
      },
      {
        type: "warning",
        text: "正直に言うと、プロジェクトはこのクイックスタートを、実機ではまだ試していません。変更のたびに、Debian 13 のコンテナの中で、テレビにアドレスが出て、会議室のページに Get started が出るところまで実行しています。",
      },
      { type: "h2", text: "複数の会議室：用意した設定ファイルを使う" },
      {
        type: "p",
        text: "複数の会議室をまとめて運用するなら、先に Croom のダッシュボードをセットアップします。各会議室の設定で、そのアドレスとトークンを入力するからです。それぞれの Pi には、ルーターで固定のアドレスを割り当てます（DHCP 予約）。ほかの画面がいつでも Pi を見つけられるようにするためです。次に、Pi のターミナルで、デスクトップのユーザーとして、ソフトウェアを取得し、会議室の設定ファイルを作ります。",
      },
      {
        type: "code",
        text: "sudo apt update && sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\ncp deploy/rooms/room-1.yaml ~/room.yaml\nnano ~/room.yaml",
      },
      {
        type: "p",
        text: "ファイルの中で会議室の名前を設定し、3つの REPLACE の値を置き換えます。ポート 3001 のダッシュボードのアドレス、ダッシュボードの Provisioning ページで作った登録トークン、会議室の Google カレンダーのアドレスです。カレンダーのアドレスをそのままにしておくと、Settings で追加するまで、会議室は入力したリンクでだけ使えます。次に、会議室をインストールして起動します。",
      },
      {
        type: "code",
        text: "sudo bash installer/install.sh --config ~/room.yaml\nsudo systemctl start croom",
      },
      {
        type: "p",
        text: "インストーラーの実行には10〜20分かかります。サービスはデスクトップのユーザーとして動くので、そのユーザーのアカウントから sudo を付けて実行してください。サービスが起動すると、会議室のスクリーンセーバーがテレビいっぱいに表示され、会議室の名前、状態、時刻が出ます。",
      },
      {
        type: "p",
        text: "次に、オフィスのネットワークにあるノートパソコンかスマートフォンで http://croom-room-1.local:8080 を開きます。Pi の IP アドレスに :8080 を付けたものでも開けます。Options、Settings の順にタップします。初回は、4〜8桁の PIN を決めるよう求められます。この PIN で、会議室のすべての設定が開きます。正直に言うと、最初の参加は断られることがあります。Zoom は、端末に Zoom の鍵が入るまで、会議室を自動化されたゲストとして拒否します。Google Meet では、会議室専用の Google Workspace ユーザーで一度サインインしておく必要があります。どちらにも専用のガイドがあり、Google カレンダーにもあります。",
      },
      { type: "h2", text: "テーブルの画面とドアサインをルーム端末に向ける" },
      {
        type: "p",
        text: "どちらの画面も、Pi とケーブルでつなぐわけではありません。必要なのは、ブラウザ、電源、ネットワークだけです。タッチディスプレイを付けた2台目の Raspberry Pi をテーブルの画面にする場合は、その Pi で上と同じようにリポジトリをクローンし、会議室の Pi のアドレスを指定して次のコマンドを実行します。",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "これで、ログインのたびに会議室のページが全画面で開き、専用の画面キーボードも使えます。その画面で Options、Settings、Software の順にタップし、Devices waiting to join の下に出る新しい Pi の横の Allow をタップします。タブレットの場合は、キオスクブラウザのスタートページを同じアドレスにします。ドア用には、小さな画面のスタートページを、そのアドレスの末尾に /sign を付けたものにします。たとえば http://10.0.0.21:8080/sign です。画面側では IP アドレスを使ってください。多くのタブレットは .local の名前を解決できません。",
      },
      {
        type: "warning",
        text: "会議室のページは、意図した設計として、ローカルネットワーク上で開かれています。ポート 8080 では暗号化なしの HTTP で、ポート 8443 では HTTPS で応答します。そこに届く人なら誰でも、ミーティングを操作でき、そのタイトルを読めます。PIN で守られているのは Settings だけです。HTTPS は、会議室自身の認証局が発行した証明書を使い、その認証局を信頼する画面を保護します。HTTPS は、実機ではまだ試していません。会議室は信頼できるネットワークに置いてください。",
      },
    ],
    faq: [
      {
        q: "どの Raspberry Pi と OS が必要ですか？",
        a: "4 GB の Raspberry Pi 4 または Pi 5 で、デスクトップ付きの Raspberry Pi OS 64 ビット版（Bookworm または Trixie）を動かします。または、Debian 13 か Ubuntu 24.04 LTS をデスクトップなしでインストールした PC（x86-64）です。このインストールはコンテナの中でだけ検証していて、PC ではノートパソコンへの切替は使えません。",
      },
      {
        q: "会議室は自動でミーティングに参加しますか？",
        a: "いいえ。ミーティングへの参加も退出も、自動では行われません。誰かが Join now を押します。このボタンは、予約の10分前から表示されます。",
      },
      {
        q: "Microsoft Teams や Webex に参加できますか？",
        a: "Webex には、まだ参加できません。Teams には、組織が Azure Communication Services を用意した場合に参加します。これは模擬のライブラリを相手にテストしただけで、実際のミーティングでは試していません。会議室が参加できるのは Zoom と Google Meet です。それ以外の通話では、専用の USB 切替器を取り付けた会議室なら、Laptop mode で会議室のカメラとテレビをテーブルのノートパソコンに貸し出せます。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "connect-meeting-room-google-calendar",
    topic: "google-calendar",
    title: "会議室を Google カレンダーにつなぐ方法",
    metaTitle: "会議室を Google カレンダーにつなぐ方法",
    description:
      "会議室の Google カレンダーの予約を、会議室の画面に表示する方法。会議室リソース、サービスアカウントとその鍵、各カレンダーの共有、動作の確認まで。",
    intro:
      "Croom は、各会議室専用の Google Workspace カレンダーを読み取ります。予約はテーブルの画面とドアサインに表示され、Join now でそのミーティングに参加できます。Google 側の作業は全会議室ぶんを一度で済ませられ、約30分かかります。端末側の作業は、1部屋につき約5分です。",
    body: [
      { type: "h2", text: "会議室をリソースとして作成する" },
      {
        type: "p",
        text: "Google Workspace の特権管理者、または Buildings and resources（ビルディングとリソース）を管理でき、Google Cloud プロジェクトを作成できる人が必要です。",
      },
      {
        type: "steps",
        items: [
          "admin.google.com で管理コンソールを開き、Directory（ディレクトリ）、Buildings and resources（ビルディングとリソース）、Manage resources（リソースの管理）の順に進みます。",
          "Buildings（ビルディング）で Add building を一度押し、名前、住所、階を入力します。",
          "Resources（リソース）で、会議室ごとに Add new resource を押します。カテゴリは Meeting space (room)、タイプは Conference room を選び、端末で使うのと同じ名前を付けます。たとえば Room 1 です。",
          "各会議室を開き、Resource email（リソースのメールアドレス）をコピーします。末尾は @resource.calendar.google.com です。これが会議室のカレンダーのアドレスです。",
        ],
      },
      { type: "h2", text: "サービスアカウントとその鍵を1つ作る" },
      {
        type: "steps",
        items: [
          "console.cloud.google.com で Cloud コンソールを開き、Croom という名前の新しいプロジェクトを作成して、それが選択されていることを確認します。",
          "APIs & Services（API とサービス）、Library（ライブラリ）の順に進み、Google Calendar API を検索して Enable（有効にする）を押します。",
          "IAM & Admin（IAM と管理）、Service accounts（サービスアカウント）の順に進みます。Create service account を押し、croom-rooms という名前を付け、Create and continue を押します。ロールは飛ばして、Done を押します。",
          "作成したアカウントを開いて Keys（鍵）に進み、Add key、Create new key の順に押して、JSON を選びます。ファイルが1つダウンロードされます。名前を google-service-account.json に変えます。",
          "アカウントのメールアドレスをコピーします。末尾は .iam.gserviceaccount.com です。",
        ],
      },
      {
        type: "tip",
        text: "鍵の作成が許可されていないと Google に表示された場合は、組織のポリシー Disable service account key creation が有効になっています。新しい Google Cloud 組織では、これが初期設定です。IAM & Admin、Organization policies（組織のポリシー）の順に開き、Croom プロジェクトについてこのポリシーの適用をオフにしてから、もう一度鍵を作成します。",
      },
      {
        type: "warning",
        text: "この鍵は、会議室のカレンダーに対するパスワードにあたります。メールやチャットには載せず、端末に直接コピーし、ダウンロードしたファイルはあとで削除してください。",
      },
      { type: "h2", text: "各会議室のカレンダーを共有する" },
      {
        type: "steps",
        items: [
          "最初に一度だけ、管理コンソールで Apps（アプリ）、Google Workspace、Calendar（カレンダー）、Sharing settings（共有設定）の順に進みます。External sharing options for secondary calendars（予備のカレンダーの外部共有オプション）で、Share all information, and outsiders can change calendars を選びます。会議室のカレンダーは予備のカレンダーとして扱われ、サービスアカウントは外部のアドレスにあたるからです。",
          "calendar.google.com を開きます。Other calendars（他のカレンダー）の横の + を押し、Browse resources を選んで、会議室にチェックを入れます。",
          "会議室ごとに Settings and sharing（設定と共有）を開きます。Share with specific people or groups で、サービスアカウントのメールアドレスを追加し、権限を Make changes to events（予定の変更）にします。",
        ],
      },
      {
        type: "p",
        text: "Make changes to events は、画面からの予約に必要な追加の権限です。See all event details（予定の詳細をすべて表示）で共有した会議室は、予約を表示できますが、ドアサインやテーブルからは予約できません。そこで行った予約は、共有の設定を変えるまで端末の中にとどまります。",
      },
      { type: "h2", text: "Settings から鍵を端末に入れる" },
      {
        type: "steps",
        items: [
          "テーブルの画面、または会議室のページのアドレスを開いたノートパソコンのブラウザで、Options、Settings の順にタップし、PIN を入力して Calendar を開きます。",
          "会議室のカレンダーのアドレスを入力します。",
          "鍵は、ノートパソコンからなら Upload で、USB メモリからなら From USB stick で渡します。USB メモリの場合は、.json ファイルをメモリの最上位に置き、会議室の Pi に差し込みます。そのあとページに表示されるのは、誰の鍵か、いつ保存したかだけです。",
          "ページに Saved: applies after a restart と表示されます。Restart now をタップします。",
        ],
      },
      { type: "h2", text: "確認する" },
      {
        type: "p",
        text: "Settings、Check の順に開き、Calendar をタップします。結果には、接続に使ったアカウント、会議室のカレンダー、次の予約が示され、ドアサインと会議室のページからこのカレンダーを予約できるかどうかもわかります。同じチェックは、Pi のターミナルからも実行できます。",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "次に、Google カレンダーで数分後に始まるテスト用の予定を作ります。Rooms（会議室）でその会議室を追加し、Google Meet か Zoom のリンクを付けます。1分以内に会議室のページの Today に表示され、開始の10分前になると Join now が出ます。",
      },
    ],
    faq: [
      {
        q: "Google Workspace なしでも使えますか？",
        a: "このガイドの手順には必要です。各会議室は、Google Workspace 管理コンソールの会議室リソースだからです。代わりに、会議室は Microsoft 365 の会議室メールボックスを読み取ることもできます。その場合、予約の表示と参加ができ、メールボックスへの書き込みを許可されていれば、会議室の画面から予約もできます。ただし、この方法は模擬のサービスを相手にテストしただけです。手順は、リポジトリの docs/reference.md にあります。",
      },
      {
        q: "この鍵で何ができますか？",
        a: "できるのは、共有したカレンダーの読み取りと予約だけです。鍵はルーム端末の中にとどまります。アクセスを取り消すには、Cloud コンソールのサービスアカウントの Keys ページで鍵を削除します。",
      },
      {
        q: "Google につながらないときはどうなりますか？",
        a: "会議室はその日の予定の写しを端末の中に持っていて、そのまま動き続けます。会議室の画面で行った予約は端末に保存され、Google カレンダーに再びつながったときに送信されます。",
      },
      {
        q: "予約が会議室の画面に出ないのはなぜですか？",
        a: "会議室が予定に追加されていない、その時間がすでに埋まっていて会議室が辞退した、または7日より先の予約である、のいずれかです。キャンセルされた予約は表示されません。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "conference-room-join-google-meet",
    topic: "google-meet",
    title: "誰もサインインしなくても、会議室から Google Meet に参加できるようにする方法",
    metaTitle: "会議室の端末から Google Meet に参加する方法",
    description:
      "Google Meet は自動化されたゲストを拒否します。会議室ごとに専用の Workspace ユーザーを用意し、セッションが切れないようにして、テーブルから一度だけサインインします。",
    intro:
      "Google Meet は、自動操作されたブラウザから来るゲストを拒否します。ルーム端末は、まさにその方法で参加します。解決策は、会議室ごとに専用の Google Workspace ユーザーを用意し、一度だけサインインしておくことです。そのあとは、会議室にいる人が Join now を押すだけです。",
    body: [
      { type: "h2", text: "Meet が自動化されたゲストを拒否する理由" },
      {
        type: "p",
        text: "Meet は、人が操作するブラウザをゲストとして受け入れます。ところが、同じブラウザでもソフトウェアが操作していると、「You can't join this video call」（このビデオ通話には参加できません）というメッセージで拒否します。自動操作されているブラウザは、自動化されていることを自分から知らせるからです。Croom は、これをすり抜けるためにブラウザを偽装することは決してしません。代わりに会議室は、端末に保存されたブラウザプロファイルから、Workspace ユーザーとしてサインインした状態で参加します。サインイン済みの会議室は、自分の組織のミーティングには承認を待たずに入れます。それ以外のミーティングには、会議室自身の名前で参加をリクエストします。",
      },
      { type: "h2", text: "会議室ごとに Workspace ユーザーを1人" },
      {
        type: "steps",
        items: [
          "管理コンソールで Directory（ディレクトリ）、Users（ユーザー）、Add new user（新しいユーザーの追加）の順に開きます。たとえば、名を Room、姓を 1、メインのメールアドレスを room1@example.com にします。",
          "強力なパスワードを自分で設定します。Google に自動生成させると、最初のサインインで変更が必要になります。",
          "会議室ごとに繰り返します。表示名は、会議室が参加したときに主催者に見える名前です。会議室の名前にしておきます。",
        ],
      },
      {
        type: "p",
        text: "この方法では、会議室ごとに Workspace のユーザーライセンスが1つ必要です。エディションは問いません。全会議室で1つのアカウントを共有すれば安く済みますが、通話ではどの会議室も同じ名前で表示され、どれがどの会議室か誰にも区別できなくなります。",
      },
      { type: "h2", text: "切れないセッション" },
      {
        type: "steps",
        items: [
          "Directory、Organizational units（組織部門）の順に開き、Meeting rooms という名前の組織部門を作ります。ユーザーの一覧で会議室のユーザーを選び、Change organizational unit（組織部門を変更）でそこに移します。",
          "Security（セキュリティ）、Access and data control（アクセスとデータ管理）、Google session control（Google のセッション管理）の順に開き、Meeting rooms の組織部門を選んで、ウェブセッションの継続時間を無期限にします。無期限がなければ、選べるなかでいちばん長いものにします。",
          "同じ組織部門について、Security、Authentication（認証）、2-Step Verification（2段階認証プロセス）の順に開きます。ユーザーが有効にすることは許可しますが、強制はしません。一度きりのサインインを、パスワードだけで済ませるためです。",
        ],
      },
      {
        type: "warning",
        text: "セッションの設定をしないと、Google は独自のタイミングで会議室をサインアウトさせ、そのたびに誰かが会議室ごとにサインインし直すことになります。会議室が2週間ほどおきにサインアウトされるなら、この設定が Meeting rooms の組織部門に適用されていません。",
      },
      { type: "h2", text: "一度きりのサインインを、テーブルからテレビの画面で" },
      {
        type: "steps",
        items: [
          "テーブルの画面で Options、Settings の順にタップし、PIN を入力して Meetings を開きます。会議室にサインイン用のフォルダーがまだない場合は、Use /var/lib/croom/meet-profile、続けて Restart now をタップします。",
          "Sign in to Google（Google にサインイン）をタップします。Google のサインインページがテレビいっぱいに表示され、テーブルには全画面のタッチパッドと、Type on the TV、Done、Cancel が表示されます。",
          "タッチパッドでテレビ上のメールアドレス欄をクリックし、Type on the TV で会議室のアドレスを入力します。たとえば room1@example.com です。同じやり方でパスワードを入力し、Google からの確認に応じます。",
          "Google がアカウントを表示したら、Done をタップします。テーブルには Signed in as とそのアドレスが表示され、テレビはスクリーンセーバーに戻ります。",
        ],
      },
      {
        type: "p",
        text: "Cancel を押すか、15分間何も触れなければ、何も変わりません。会議室がミーティング中のあいだは、サインインは受け付けられません。テーブルが使えないときは、同じサインインをターミナルから VNC 経由で実行できます。先に会議室のサービスを止めておきます。ここでの pi は、サービスを動かしているユーザーです。",
      },
      {
        type: "code",
        text: "sudo -u pi DISPLAY=:0 /opt/croom/venv/bin/croom --sign-in-meet -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "テストする" },
      {
        type: "p",
        text: "自分の組織のアカウントでミーティングを始め、そのコードかリンクをテーブルの画面に入力して Join を押します。会議室は15秒ほどで通話に入り、誰かが承認する必要はありません。ほかの組織や個人の Google アカウントが主催するミーティングでは、会議室は自身の名前で参加をリクエストします。主催者が承認できる時間は5分です。",
      },
      {
        type: "p",
        text: "知っておくべき制限が1つあります。会議室が Meet の通話ページで探す英語のボタン名は、実際のルーム端末ではまだ確認できていません。ボタンが見つからない操作は、誤って別のものを押すのではなく、非表示になります。",
      },
    ],
    faq: [
      {
        q: "Meet の通話中、テーブルから会議室は何ができますか？",
        a: "ミュート、カメラ、挙手、字幕、レイアウト、リアクション、Pin（固定）付きの参加者リスト、チャット、主催者の操作です。テーブルに表示されるのは、その時点で Meet が会議室に提供しているものだけです。",
      },
      {
        q: "サインイン済みのセッションはどこに保存されますか？",
        a: "ルーム端末の /var/lib/croom/meet-profile です。このフォルダーは会議室のサービスのユーザーのもので、ほかの誰のものでもありません。会議室のアクセスを取り消すには、管理コンソールでそのユーザーを停止します。",
      },
      {
        q: "会議室のページに、サインインの期限が切れた、または一度も行われていないと表示されます。どうすればよいですか？",
        a: "ミーティングの代わりに、Google のサインインページが表示されたということです。Settings、Meetings の順に開き、Sign in to Google をもう一度行ってください。",
      },
      {
        q: "サインイン中に、Google から電話や2つ目の認証要素を求められます。なぜですか？",
        a: "会議室のユーザーに 2-Step Verification（2段階認証プロセス）が強制されています。Meeting rooms の組織部門で、許可はするが強制はしない設定にし、数分待ってからもう一度試してください。",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "join-zoom-meetings-raspberry-pi",
    topic: "zoom",
    title: "Raspberry Pi から Zoom ミーティングに参加する方法",
    metaTitle: "Raspberry Pi から Zoom ミーティングに参加する方法",
    description:
      "Zoom のウェブクライアントは自動化されたゲストをブロックします。Raspberry Pi の会議室から Zoom の Meeting SDK で参加する方法：アプリ、Zoom の審査、認証情報ファイル。",
    intro:
      "Croom の会議室は、Zoom の Meeting SDK を通して Zoom に参加します。これは、Zoom が独自のクライアント向けにサポートしている方法です。自分の Zoom アカウントのミーティングは、SDK アプリの鍵を端末に入れればすぐに使えます。ほかのアカウントが主催するミーティングには、先に Zoom の審査が必要で、それには数週間かかります。",
    body: [
      { type: "h2", text: "公開のウェブクライアントが会議室を拒否する理由" },
      {
        type: "p",
        text: "ルーム端末にはキーボードの前に座る人がいないので、ソフトウェアがブラウザを操作します。Zoom の公開ウェブクライアントは、そうしたブラウザに「Automated bots aren't allowed to join this meeting」（自動化されたボットはこのミーティングに参加できません）と返します。これは Zoom の方針であって、ページのレイアウトの問題ではありません。Croom は、これをすり抜けるためにブラウザを偽装することはしません。認証情報ファイルのない会議室は、このウェブクライアントを使うことになり、Zoom にブロックされます。",
      },
      { type: "h2", text: "Meeting SDK アプリを作成する" },
      {
        type: "steps",
        items: [
          "marketplace.zoom.us の App Marketplace に、アカウントのオーナーとして、または Zoom for developers の権限を含むロールを持つ管理者としてサインインします。Develop を開き、Build App を選びます。",
          "General App を選び、Create を押します。以前の Meeting SDK アプリの種類は、Zoom によって General App に統合されました。",
          "Basic Information でアプリに名前を付け（たとえば Croom rooms）、Admin-managed を選びます。",
          "Features を開いて Embed タブに進み、Meeting SDK をオンにして保存します。その下の3つのスイッチは、オフのままにします。",
          "Scopes で user:read:zak:admin を追加します。Scopes のページが空のままだと、作成の手順は先に進みません。",
          "App Credentials で、Development の Client ID と Client Secret をコピーします。",
        ],
      },
      { type: "h2", text: "自分のアカウントですぐに使えるもの" },
      {
        type: "p",
        text: "Development の鍵の組は、自分の Zoom アカウントで主催されるミーティングにすぐ参加できます。会議室が参加するのがそうしたミーティングだけなら、2つの鍵を端末に入れて、ここで終わりです。",
      },
      { type: "h2", text: "Zoom の審査で加わるもの" },
      {
        type: "p",
        text: "Zoom が、SDK アプリにほかのアカウントが主催するミーティングへの参加を認めるのは、Zoom がそのアプリを審査したあとだけです。さらに2026年3月以降は、サインインした Zoom ユーザーとして参加する場合に限られます。顧客や取引先とのミーティングには、さらに次の3つが必要です。",
      },
      {
        type: "list",
        items: [
          "審査。アプリで Request to publish を選び、掲載情報と短い Technical Design Document（技術設計書）を記入し、対象として External Zoom users を選んで提出します。承認されたら、アプリを Unlisted（非掲載）に設定し、Production の Client ID と Client Secret を使います。",
          "スコープ user:read:zak:admin と user:read:token:admin を付けて有効化した、Server-to-Server OAuth アプリ。その Account ID、Client ID、Client Secret をコピーします。",
          "会議室ごとの Zoom ユーザー。種類は Basic で、表示名は会議室の名前にします。",
        ],
      },
      {
        type: "p",
        text: "かかる時間の目安です。審査には数週間かかり、Zoom は開発者に、少なくとも1か月前に提出するよう求めています。Zoom からは、自分が所有する検証済みドメイン上のドキュメント、プライバシー、利用規約のページと、会議室が参加する様子のデモ動画またはライブセッションを求められました。アプリは組織ごとに自分で申請します。共有の Croom アプリはありません。手本にできる申請の実例が、リポジトリの deploy/zoom-marketplace/ にあります。",
      },
      {
        type: "warning",
        text: "外部のホストのミーティングに参加するこの方法は、ほかのアカウントが主催する実際のミーティングではまだ検証できていません。承認後も Zoom に拒否される場合の代替手段は、SDK アプリ自身の OAuth 認可ですが、これは実装されていません。",
      },
      { type: "h2", text: "認証情報ファイル" },
      {
        type: "p",
        text: "deploy/rooms/zoom-credentials.example.json を zoom-credentials.json にコピーします。sdk_client_id と sdk_client_secret は必ず入力し、外部のミーティング用には account_id、s2s_client_id、s2s_client_secret、room_user も入力します。この4つはひと組です。すべて入力するか、どれも入力しないかのどちらかにしてください。room_user が異なるので、ファイルは会議室ごとに用意します。",
      },
      {
        type: "steps",
        items: [
          "テーブルの画面で Options、Settings の順にタップし、PIN を入力して Meetings を開きます。",
          "ファイルを、ノートパソコンからのアップロードか、会議室の Pi に差した USB メモリで渡します。または Type the keys をタップして、SDK の2つの鍵を入力します。",
          "Restart now をタップします。",
          "Check を開き、Zoom keys をタップします。結果の最後に Ready と表示されます。",
        ],
      },
      {
        type: "p",
        text: "同じチェックは、Pi のターミナルからも実行できます。",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-zoom -c /etc/croom/config.yaml",
      },
    ],
    faq: [
      {
        q: "会議室ごとに有料の Zoom ライセンスが必要ですか？",
        a: "いいえ。会議室の Zoom ユーザーは Basic ユーザーで、有料アカウントでは無料です。このユーザーが何かを主催することはありません。",
      },
      {
        q: "Zoom の審査のあと、アプリは公開されますか？",
        a: "いいえ。審査済みは、公開という意味ではありません。承認後に、アプリを Unlisted（非掲載）に設定します。アプリ自体には画面もサインインもないので、あなたの端末にある認証情報がなければ役に立ちません。",
      },
      {
        q: "Zoom ミーティング中、テーブルから会議室は何ができますか？",
        a: "ミュート、カメラ、挙手、リアクション、字幕、ギャラリービューまたはスピーカービュー、自分の映像を隠す、参加者、チャット（読むだけ）、ホスト操作、そして共有画面を最大4倍まで拡大する Magnify（拡大）です。会議室が探すボタン名は、Zoom のウェブクライアント 6.5.0 のファイルから読み取ったもので、実際のミーティングではまだ確認していません。ボタンが見つからない操作は、誤って別のものを押すのではなく、非表示になります。",
      },
      {
        q: "ミーティングのパスコードはどこに入れますか？",
        a: "リンクの中、予約に貼り付けた招待文の中、またはテーブルの画面に表示される Passcode 欄に入れます。この欄は、ミーティング ID だけを入力した場合や、パスコードを含まないリンクの場合に表示されます。",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "meeting-room-door-sign-free-or-busy",
    topic: "door-sign",
    title: "会議室が空いているかどうかを、ドアの横の画面に表示する方法",
    metaTitle: "会議室の空き状況をドアの横の画面に表示する方法",
    description:
      "会議室のドアの横にサインを置く方法。ブラウザで /sign を開くだけです。緑、アンバー、赤の状態表示、ドアの前での予約、SMT1019 壁掛けパネルのライトバーまで。",
    intro:
      "Croom の会議室はどれも、ドアサインのページを配信します。会議室が空いているか、誰がいつまで使うのかがわかります。ブラウザのある小さな画面なら、どれでも表示できます。SMT1019 壁掛けパネルでは、アプリがパネルの縁も状態の色で光らせます。",
    body: [
      { type: "h2", text: "ブラウザで /sign を開くだけ" },
      {
        type: "steps",
        items: [
          "ドアの横に小さな画面を置き、ルーム端末に届くネットワークにつなぎます。必要なのは電源とネットワークだけで、PoE でも Wi-Fi でもかまいません。",
          "その画面のブラウザのスタートページを、ルーム端末のアドレスのポート 8080 に /sign を付けたものにします。たとえば http://10.0.0.21:8080/sign です。",
        ],
      },
      {
        type: "p",
        text: "サインには、会議室の名前、ロゴの横の組織名、時刻と日付、今日のこれからの予約3件が表示されます。This week を押すと、今後7日間が表示されます。このページにサインインはありません。オフィスのネットワークの中だけで使うためのものです。ボタンの操作にはタッチ画面が必要です。",
      },
      { type: "h2", text: "色とその意味" },
      {
        type: "list",
        items: [
          "緑：空き。いま何も行われておらず、10分以内に始まるものもありません。チップには、たとえば Free until 1:00 PM と表示されます。",
          "アンバー（琥珀色）：まもなく開始。10分以内に予約が始まります。",
          "赤：使用中または予約済み。ミーティングまたは予約が進行中です。たとえば Booked until 2:00 PM と表示されます。",
          "グレー：Sign not connected。サインがルーム端末に接続できません。",
        ],
      },
      {
        type: "p",
        text: "状態は、廊下からでも読み取れるように、3つの方法で同時に示されます。左端に沿った色の帯、会議室の名前の下の塗りつぶしのチップ、そして進行中の予約を囲む枠です。",
      },
      { type: "h2", text: "ドアの前で予約する" },
      {
        type: "p",
        text: "予約するには、会議室が書き込めるカレンダーにつながっている必要があります。会議室が予定を変更できるように共有された Google カレンダーか、会議室が書き込みを許可された Microsoft 365 の会議室メールボックスです。カレンダーを読み取ることしか許可されていない Microsoft 365 の会議室では、予約は表示されますが、ボタンがあるはずの場所には Book this room in Outlook と表示されます。サインでは、ログインも PIN も必要ありません。",
      },
      {
        type: "steps",
        items: [
          "空いている会議室をすぐに使うには、Use now をタップします。自分の名前かミーティングの名前を入力し、長さを選んで Start をタップします。サインが赤に変わります。",
          "先の時間を予約するには、Book をタップします。日を今日または翌日からの6日間のなかから選び、空いている開始時刻を選びます。予約できる時間帯を変更していなければ、時刻は午前8時から午後6時まで15分きざみです。",
          "名前を入力し、How long で15分から4時間までの長さを選んで、Book をタップします。",
        ],
      },
      {
        type: "p",
        text: "予約は会議室の Google カレンダーに入ります。会議室の画面で行った予約のうち、まだ始まっていないものには、横に Cancel が表示されます。End now はテーブルの画面にしかないので、廊下にいる人がミーティングを終わらせることはありません。Google カレンダーで作った予約は、Google 側で変更します。",
      },
      {
        type: "tip",
        text: "ミーティングのタイトルは公開されます。ドアサインに表示されるからです。内密のミーティングには、差し障りのないタイトルを付けてください。",
      },
      { type: "h2", text: "SMT1019 壁掛けパネルとライトバー" },
      {
        type: "p",
        text: "SMT1019 は、Android 14 で動く 10.1 インチの PoE 壁掛けパネルです。Croom Door Sign アプリは、同じページを全画面で表示し、パネルの周囲の LED バーを光らせます。空きは緑、10分以内に予約が始まるときは黄色、使用中は赤で、サインが接続されていないときは消灯します。",
      },
      {
        type: "p",
        text: "アプリをパネルのデバイスオーナーとして設定すると、会議室は、テーブルの画面の Settings からパネルの再起動、Wi-Fi の変更、アプリの更新ができるようになります。それには、工場出荷時へのリセット、USB 経由でのリリース版 APK の導入、いくつかの adb コマンドが必要で、パネル1台につき約30分かかります。コマンドは、リポジトリの android/door-sign/README.md にあります。このアプリは UniFi Protect 用の ONVIF カメラとしても動かせますが、初期設定ではオフです。",
      },
      {
        type: "warning",
        text: "Settings からのパネルの再起動、更新、移動は、これまでのところ Android の代役となる模擬環境で検証した段階で、実機のパネルではまだ確認していません。アプリの更新は元に戻せません。Android は新しいバージョンしかインストールしないからです。",
      },
      { type: "h2", text: "Options で選べること" },
      {
        type: "p",
        text: "サインの見た目は、テーブルの画面の Options、Door sign の順に開いて選びます。PIN はいりません。その会議室のすべてのドアサインが、数秒以内に反映します。",
      },
      {
        type: "list",
        items: [
          "Door sign background：ネイビーのオーバーレイをかけた、テキサス州オースティンの写真8枚。または Plain を選ぶと、ネイビーだけになります。",
          "Your pictures：会議室に独自の写真を追加してあれば、ここに並びます。写真は、オフィスのネットワークにあるノートパソコンかスマートフォンで、Settings、Door sign pictures の順に開いて追加します。PIN が必要です。JPEG、PNG、WebP に対応し、12枚までです。これまでのところ、パソコンのブラウザで画像ファイルを使って動かした段階で、Raspberry Pi、壁掛けパネル、スマートフォンではまだ確認していません。",
          "Football scores：画面の下に沿って表示される帯で、Texas、Michigan、Texas A&M、Missouri があり、どれも初期設定ではオフです。1つでもオンになっているあいだは、ルーム端末が ESPN の公開スケジュールフィードを読み取ります。",
        ],
      },
    ],
    faq: [
      {
        q: "ドアの画面は SMT1019 パネルでなければいけませんか？",
        a: "いいえ。ブラウザのある小さな画面なら、どれでもサインを表示できます。ライトバーは SMT1019 のものです。ほかの Android タブレットでは、アプリはライトなしでサインを表示します。",
      },
      {
        q: "ドアの前からミーティングを終わらせることはできますか？",
        a: "いいえ。End now があるのは、テーブルのタッチ画面だけです。",
      },
      {
        q: "ルーム端末の電源が切れているとき、サインには何が表示されますか？",
        a: "グレーになって Sign not connected と表示され、パネルのライトバーは消えます。ルーム端末が再び応答するようになると、自動で元に戻ります。",
      },
      {
        q: "ドアの画面にインターネット接続は必要ですか？",
        a: "いいえ。必要なのは、暗号化なしの HTTP でルーム端末のポート 8080 に届くことだけです。Google と通信するのは、ルーム端末のほうです。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "control-lg-samsung-tv-from-meeting-table",
    topic: "tv-control",
    title: "会議室のテレビをテーブルから操作する方法",
    metaTitle: "会議室のテレビをテーブルから操作する方法",
    description:
      "会議室のテレビを、テーブルの画面からペアリングする方法。LG、Samsung、Sony、Roku TV、Fire TV、Google TV が対象です。Find TVs、ミーティング前のテレビの起動、リモコン、タッチパッド。",
    intro:
      "Croom の会議室は、ネットワーク経由でテレビを操作します。テーブルの画面からテレビを探し、一度ペアリングすれば、電源、入力、音量、フル機能のリモコン、タッチパッドが使えます。操作できるテレビは6種類です。それ以外の HDMI 画面でも、ミーティングは映せます。",
    body: [
      { type: "h2", text: "対応するテレビと、テーブルからそれぞれにできること" },
      { type: "visual", name: "tv-brands" },
      { type: "h2", text: "テレビ側でオンにしておく設定" },
      {
        type: "list",
        items: [
          "LG webOS：LG Connect Apps をオンにします。Quick Start+ がオンでなければ、Mobile TV On（Turn on via Wi-Fi と呼ぶ機種もあります）もオンにします。Settings、General、Devices の下を探してください。最近の webOS では、たいてい TV Management か External Devices の下にあります。",
          "Samsung Tizen：テレビのネットワーク設定で、Power On with Mobile をオンにします。テレビが Croom の許可を何度も求めてくる場合は、Device Connection Manager で Access Notification を First Time Only にします。",
          "Sony Bravia：IP control をオンにし、Authentication を Normal and Pre-Shared Key にします。Remote start もオンにします。",
          "Roku TV：Control by mobile apps を Enabled にし、Fast TV start をオンにします。",
          "Fire TV：ADB debugging をオンにします。Settings、My Fire TV、Developer options の下にあります。",
          "Google TV：テレビ側ですることはありません。",
          "すべてに共通：テレビと会議室の Pi を同じローカルネットワークに置き、テレビのアドレスが変わらないようにルーターで予約します。",
        ],
      },
      { type: "h2", text: "Find TVs とペアリング" },
      {
        type: "steps",
        items: [
          "テレビの電源を入れ、テレビ付属のリモコンを手元に置いておきます。",
          "テーブルの画面で Options、TV、Find TVs（テレビを探す）の順にタップします。数秒後に、ネットワーク上で見分けられたテレビが一覧に出ます。",
          "会議室のテレビの横の Connect をタップします。会議室は、メーカー、アドレス、検出できた MAC アドレスを保存し、ペアリングを始めます。",
          "ペアリングします。LG と Samsung では、1分以内に、テレビ付属のリモコンを使って Croom からのリクエストを承認します。Fire TV では、Always allow from this computer にチェックを入れてから Allow を選びます。Sony と Google TV では、テレビに表示されたコードをテーブルで入力します。Roku TV は何も求めません。",
          "Change TV をタップし、Connection settings を開きます。TV MAC address と Room Pi input を確認し、Save connection をタップします。Room Pi input は、変更しないかぎり HDMI 1 です。",
        ],
      },
      {
        type: "p",
        text: "設定ファイルの編集も再起動も必要ありません。MAC アドレスを検出できなかった場合は、テレビのネットワーク設定で、使用中の接続について表示されている MAC アドレスを入力します。MAC アドレスがなくてもテーブルは接続できますが、テレビの電源を入れるには必要です。",
      },
      { type: "h2", text: "ミーティングの前にテレビを起動する" },
      {
        type: "p",
        text: "LG と Samsung のテレビは、Wake-on-LAN のメッセージで起動します。MAC アドレスが重要なのはこのためです。ほかの4種類には、それに加えて、それぞれの接続を通して電源を入れる指示も送ります。これは、テレビがスタンバイ中もネットワークにつながっていれば働きます。初期設定では、会議室はソフトウェアの起動時と、毎回の参加の前にテレビを起動します。参加の前には、テレビを会議室の Pi の入力にも切り替えます。テレビ放送やアプリを表示していても切り替わります。ただし、Samsung は例外です。参加の処理はテレビを最大15秒待ち、そのあとはテレビなしで先に進みます。テーブルから電源を切ったテレビは、誰かが電源を入れるか、次の参加が始まるまで、切れたままです。",
      },
      { type: "h2", text: "リモコン" },
      {
        type: "p",
        text: "リモコンは、Options、TV の順に開くか、ミーティング中なら上部のバーの TV から開きます。Power、Input、Home、Menu、音量と Mute、チャンネルキー、OK の付いた円形の十字キー、Back、Exit、Info、Guide、数字キー、再生キーとカラーキーがあります。Power でテレビの電源を切るときは、もう一度タップするよう求められます。Input にはテレビの入力が一覧表示され、会議室の Pi の入力には Croom と表示されます。テレビの電源が入るまでには、最大で約23秒かかります。",
      },
      { type: "h2", text: "タッチパッド" },
      {
        type: "p",
        text: "キーの下に3つのモードがあります。Pointer は、十字キーをテレビ自身のカーソル用のトラックパッドに変えます。これは LG で使えます。Room Pi mouse は、テレビの裏の Pi で仮想マウスを動かし、通話中にテレビに出たダイアログをクリックできます。Full-screen touchpad は、テーブルの画面全体をそのどちらかのために使います。1本指で移動、タップでクリック、2本指でスクロール、長押ししてから動かすとドラッグです。",
      },
      { type: "h2", text: "一部のテレビが知らせてくれないこと" },
      {
        type: "p",
        text: "Samsung の操作にはローカル接続を使い、SmartThings アカウントは使いません。この接続では、テレビは現在の入力、音量、ミュートされているかどうかを確実には知らせてくれません。そのため、Input は入力を直接切り替える代わりにテレビの入力切替メニューを開き、Mute は音のオンとオフを交互に切り替え、会議室は参加の前に HDMI 入力を自分で選ぶことができません。Samsung のテレビでは、Pointer は表示されません。",
      },
      {
        type: "p",
        text: "テレビ自身のカーソルを動かすポインターがあるのは、LG だけです。Roku TV と Fire TV は、音量も、ミュートされているかどうかも知らせてくれません。それでも音量キーは使えます。Fire TV と Google TV は、どの入力を表示しているかを知らせることができないので、会議室は参加のたびに入力を切り替えます。会議室の Pi が映らない場合は、Connection settings で次の端子を試してください。",
      },
      {
        type: "warning",
        text: "テストについて正直に言うと、この6種類のどれも、このプロジェクトでは実機のテレビで動かしたことがありません。リモコン、ペアリング、タッチパッドは、模擬のテレビと模擬のマウスで検証しています。それぞれの会議室が、最初に使うときに自分のテレビで確かめることになります。",
      },
    ],
    faq: [
      {
        q: "HDMI-CEC を使いますか？",
        a: "いいえ。テレビの操作はすべてネットワーク経由です。テレビと会議室の Pi が同じローカルネットワークになければならないのは、このためです。",
      },
      {
        q: "Find TVs に何も表示されません。何を確認すればよいですか？",
        a: "テレビの電源が入っていること、LG の場合は LG Connect Apps がオンであること、テレビと会議室の Pi が同じネットワークにあることを確認してください。Pi のファイアウォールが受信 UDP をブロックしていると、どのテレビも見つかりません。",
      },
      {
        q: "テレビが何度もペアリングを求めてきます。どうすればよいですか？",
        a: "リセットのあとなどに、テレビがテーブルを忘れています。Forget TV、Pair の順にタップし、テレビ付属のリモコンで新しいリクエストを承認してください。",
      },
      {
        q: "リモコンは誰が使えますか？",
        a: "ネットワーク上で会議室のページを開ける人なら、誰でも使えます。ページのほかの部分と同じく、リモコンにもサインインはありません。会議室は信頼できるネットワークに置いてください。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-dashboard-raspberry-pi",
    topic: "dashboard",
    title: "Raspberry Pi のダッシュボード1つで、すべての会議室を見渡す方法",
    metaTitle: "Raspberry Pi で動かす会議室ダッシュボード",
    description:
      "Croom のダッシュボードを専用の Raspberry Pi で動かす方法。全会議室をひと目で確認、コマンド1つでインストール、登録トークン、毎晩のバックアップ、暗号化なしの HTTP。",
    intro:
      "Croom のダッシュボードは、オフィスのネットワークに置く、常時稼働の小さな Raspberry Pi 1台です。すべての会議室がここに状態を報告します。コマンド1つでインストールでき、同じコマンドで更新もできます。所要時間は約30分で、その大半は Pi がダウンロードとビルドを終えるのを待つ時間です。",
    body: [
      { type: "h2", text: "表示されるもの" },
      {
        type: "p",
        text: "ダッシュボードでは、すべての会議室をひと目で確認できます。どのルーム端末がオンラインか、その状態、そしてミーティングがわかります。各会議室の下には、その会議室のテーブルの画面とドアサインが、会議室が報告したとおりに並びます。Provisioning ページでは、各会議室に必要な登録トークンを作ります。ダッシュボードが止まっていても、会議室は通話に参加し続けます。復旧するまで Offline と表示されるだけです。",
      },
      { type: "h2", text: "必要なもの" },
      {
        type: "list",
        items: [
          "4 GB 以上の Raspberry Pi 4 または Pi 5、純正の電源アダプター、Ethernet ケーブル、32 GB の microSD カード。64 ビットの Docker ホストなら、ほかのものでも使えます。",
          "Raspberry Pi Imager と SSH が使えるパソコン。ダッシュボードの Pi には、画面もキーボードもいりません。",
          "ルーターのログイン情報。Pi のアドレスを予約するために使います。",
        ],
      },
      {
        type: "tip",
        text: "ダッシュボードは、ルーム端末ではなく専用の Pi に置いてください。会議室の Pi は通話中に手一杯になりますし、真っ先に電源を抜かれたり再インストールされたりするのも会議室の Pi です。",
      },
      { type: "h2", text: "Pi を準備する" },
      {
        type: "steps",
        items: [
          "Raspberry Pi Imager で Raspberry Pi OS Lite (64-bit) を選びます。ホスト名を croom にし、ユーザー名と自分で控えておくパスワード、タイムゾーンを設定して、SSH を有効にします。Wi-Fi は設定せず、ケーブルを使います。",
          "Pi を起動して2分待ち、パソコンから ssh pi@croom.local でサインインします。pi の部分は、自分のユーザー名に置き換えます。",
          "hostname -I と入力して Pi のアドレスを確認し、そのアドレスをルーターで予約します（DHCP 予約）。このアドレスは、すべての会議室の設定に入れます。",
        ],
      },
      { type: "h2", text: "コマンド1つでインストール" },
      {
        type: "code",
        text: "sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install-dashboard.sh --admin-email you@example.com",
      },
      {
        type: "p",
        text: "インストーラーは Docker をインストールし、コードを /opt/croom-dashboard にコピーし、シークレットを非公開のファイルに一度だけ書き込み、ダッシュボードとその PostgreSQL データベースをビルドして起動し、毎晩のバックアップを設定します。ビルドには、Pi で約10分かかります。最後の数行に、ダッシュボードのアドレス、管理者のメールアドレス、そしてこのとき一度だけ表示されるパスワードが出るので、すぐに控えてください。次に、オフィスのネットワークにあるパソコンからダッシュボードを開いてサインインし、Settings でパスワードを変更します。",
      },
      {
        type: "p",
        text: "あとで更新するには、インストーラーをもう一度実行します。最新のコードを取得し、ビルドし直して再起動します。端末、ユーザー、トークンはそのまま残ります。",
      },
      {
        type: "code",
        text: "sudo bash /opt/croom-dashboard/installer/install-dashboard.sh",
      },
      { type: "h2", text: "登録トークン" },
      {
        type: "steps",
        items: [
          "Provisioning で会議室の名前を入力し、Generate Token を押します。",
          "Enrollment Token の下に表示されたトークンを、その会議室の設定にコピーします。あわせて、ポート 3001 のダッシュボードのアドレスも入れます。たとえば http://10.0.0.50:3001 です。",
          "会議室をインストールするか、再起動します。1分以内に、Devices にオンラインとして表示されます。",
        ],
      },
      {
        type: "p",
        text: "トークンが使えるのは一度だけで、有効なのは24時間です。会議室はトークンを自分専用の鍵と引き換え、その鍵を端末に保存して、以後はその鍵で自分であることを証明します。端末を再インストールした場合は、新しいトークンを作ります。すでに動いている会議室では、ダッシュボードのアドレスとトークンは、テーブルの画面の Settings、AI & dashboard にもあります。",
      },
      { type: "h2", text: "バックアップ" },
      {
        type: "p",
        text: "バックアップは毎晩 02:30 に自動で実行され、root だけが読める /var/backups/croom-dashboard に保存されます。14日分が保持されます。いますぐバックアップを取るには、次のコマンドを実行します。",
      },
      {
        type: "code",
        text: "sudo systemctl start croom-dashboard-backup.service",
      },
      { type: "h2", text: "オフィスのネットワークでの、暗号化なしの HTTP" },
      {
        type: "warning",
        text: "ダッシュボードの通信は暗号化なしの HTTP で、TLS は使いません。オフィスのネットワークの中で使うためのものです。ポートを転送しないかぎり、インターネットからは何にも届きません。セットアップの手順が、ポートの転送を求めることはありません。HTTPS は組み込まれていません。",
      },
      { type: "h2", text: "シングルサインオンの背後に置く、または Kubernetes で動かす" },
      {
        type: "p",
        text: "自分で用意したリバースプロキシを使えば、ダッシュボードの手前に TLS と組織のサインインを置けます。これは2つ目の関門です。利用者はまずプロキシにサインインし、次にダッシュボードそのものにサインインします。手引きはリポジトリの deploy/dashboard/single-sign-on.md で、そこにある2つの例は、模擬のサービスを相手に動かしただけです。",
      },
      {
        type: "p",
        text: "Kubernetes を運用している組織は、Docker Compose の代わりに、deploy/kubernetes/croom-dashboard にある Helm チャートでダッシュボードをインストールできます。正直に言うと、このチャートは、レンダリングして Kubernetes のスキーマと照合しただけで、実際のクラスターにインストールしたことは一度もありません。",
      },
    ],
    faq: [
      {
        q: "ダッシュボードが止まると、会議室は使えなくなりますか？",
        a: "いいえ。会議室は通話に参加し続けます。ダッシュボードが復旧するまで、ダッシュボード上で Offline と表示されるだけです。停電のあと、ダッシュボードは約1分以内に自動で復旧します。",
      },
      {
        q: "ダッシュボードのホスティング版はありますか？",
        a: "いいえ。Croom のクラウドもアカウントもありません。ダッシュボードは、あなた自身の Raspberry Pi か Docker ホストで、あなた自身のネットワークの中で動きます。",
      },
      {
        q: "管理者のパスワードを忘れました。どうすればよいですか？",
        a: "データベースから管理者ユーザーを削除し、ダッシュボードを再起動します。次の起動時に、非公開の設定ファイルをもとに管理者が作り直されます。2つのコマンドは、リポジトリの deploy/dashboard/README.md にあります。",
      },
      {
        q: "更新すると、データベースはどうなりますか？",
        a: "ダッシュボードは起動のたびに、まず古いバージョンが作ったテーブルを、行を1つも削除せずに新しい形に更新し、次に足りないテーブルを作ります。端末の鍵がなかったバージョンから更新したあとは、すべての会議室が、新しいトークンで一度だけ登録し直します。ユーザー、会議室、その履歴はそのまま残ります。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "room-camera-tv-for-teams-webex-laptop",
    topic: "laptop-mode",
    title: "ノートパソコンでの Teams や Webex の通話に、会議室のカメラとテレビを使う方法",
    metaTitle: "Teams・Webex の通話で会議室のカメラとテレビを使う",
    description:
      "Webex の通話や、会議室が参加できない Teams ミーティングに。Laptop mode は、会議室のカメラ、スピーカーフォン、テレビをテーブルのノートパソコンに貸し出します。",
    intro:
      "Croom の会議室は、Zoom と Google Meet に参加します。組織が Azure Communication Services を用意していれば、Microsoft Teams にも参加します（模擬のライブラリを相手にテストしただけで、実際のミーティングでは試していません）。Webex には参加しません。Webex の通話や、会議室が参加できない Teams ミーティングでは、Laptop mode（ノートパソコンモード）が、会議室のカメラ、マイク、スピーカーをテーブルのノートパソコンに渡し、ノートパソコンの画面をテレビに映します。会議室の機器のケーブルを、誰かが抜く必要はありません。",
    body: [
      { type: "h2", text: "Laptop mode がすること" },
      {
        type: "p",
        text: "会議室の Logitech MeetUp は、カメラ、マイク、スピーカーが1つになった USB 機器で、ふだんはテレビの裏の Pi につながっています。誰かがテーブルの画面で Laptop をタップすると、MeetUp はテーブルの上の USB ケーブルのほうに切り替わり、テレビはノートパソコンの HDMI 入力に切り替わります。ノートパソコンは、MeetUp をカメラ、マイク、スピーカーとして使い、自分のアプリで通話を行います。予約が終わるか、誰かが Back to room をタップすると、すべてが元に戻り、Join now は以前と同じように使えます。",
      },
      {
        type: "p",
        text: "ノートパソコンが MeetUp を使っているあいだ、会議室はミーティングへの参加を断り、The camera is on the laptop: press Back to room first と表示します。カメラはノートパソコン側にあるので、先に Back to room を押してください、という意味です。そのあいだ、カメラのフレーミングと会議室の音量は、ノートパソコンのものになります。",
      },
      { type: "h2", text: "必要な USB 切替器とリレー" },
      {
        type: "list",
        items: [
          "会議室のコンピューターとしての Raspberry Pi。PC にはリレー用の GPIO ヘッダーがないので、ノートパソコンへの切替は使えません。",
          "ATEN US234 USB 切替器。デバイス用ポートの1つに MeetUp を、コンピューター用ポート 1 に会議室の Pi を、コンピューター用ポート 2 にテーブルへのケーブルをつなぎます。",
          "会議室の Pi の GPIO 17（ヘッダーの 11 番ピン）につないだリレー。US234 のリモートボタンの2つの接点にまたがるように配線します。会議室はリレーを通してボタンを押し、手で押すボタンもそのまま使えます。",
          "テーブルからテレビの専用の入力につなぐ HDMI ケーブル。ノートパソコンの映像用です。",
        ],
      },
      {
        type: "p",
        text: "リレーを取り付けるには、リモートボタンのケースを開け、それぞれの接点に線をはんだ付けします。配線は、リポジトリの docs/superpowers/specs/2026-10-27-laptop-switch-design.md にあります。",
      },
      {
        type: "warning",
        text: "正直に言うと、Laptop mode は、実物の ATEN US234 とリレーで動かしたことが一度もありません。これまでのテストはすべて模擬の切替器を使ったもので、MeetUp の USB ID である 046d:0866 も、まだ確認が必要です。頼りにする前に、Test the switch を実行してください。",
      },
      { type: "h2", text: "オンにする" },
      {
        type: "steps",
        items: [
          "テーブルの画面で Options、Settings の順にタップし、PIN を入力して Laptop switch を開きます。Laptop mode をオンにして、Restart now をタップします。",
          "Laptop switch に戻り、Test the switch をタップします。MeetUp を切り替えてから元に戻し、何が見えたかを知らせます。",
          "Options、TV の順に開いて Connection settings を開き、Laptop input を選びます。会議室の Pi の入力とは別の HDMI 入力にします。Not set のままにすると、Laptop mode はテレビには触れません。",
        ],
      },
      {
        type: "p",
        text: "Pi のターミナルから次のコマンドを実行すると、ピンと、MeetUp がいまどちらにあるかが表示されます。会議室のサービスがピンを使っているので、先にサービスを止めておきます。",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-laptop -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "テーブルから開始し、終了する" },
      {
        type: "steps",
        items: [
          "会議室のノートパソコン用 USB ケーブルを、自分のノートパソコンに差し込みます。画面を映したい場合は、テレビの HDMI ケーブルも差し込みます。",
          "テーブルのメイン画面で Laptop をタップします。自分の予約が進行中なら、1回のタップで切り替わります。会議室が空いている場合は、Use a laptop for で長さを選び、Switch to laptop をタップします。",
          "テーブルに、The camera, microphones and speaker are on the laptop until と終了時刻が表示されます。",
          "Teams などのアプリで音声とビデオの設定を開き、カメラ、マイク、スピーカーとして Logitech MeetUp を選びます。",
          "終わったら、Back to room をタップします。予約が終わると、これは自動でも行われます。",
        ],
      },
      { type: "h2", text: "Laptop mode が押さえる予約" },
      {
        type: "p",
        text: "予約が進行中なら、Laptop mode はその予約を使います。会議室は予約の終了時に MeetUp を取り戻し、誰かが Google カレンダーで終了時刻を動かせば、それに従います。予約が何もない場合は、いまこの時点から選んだ長さだけ、Laptop という名前で会議室を予約します。これで、ドアサインと Google カレンダーに、会議室が使用中と表示されます。Back to room が終了させるのは、Laptop mode 自身が作った予約だけです。ほかの人が作った予約には、決して触れません。Google カレンダーのない会議室では、終了時刻も予約もなしで MeetUp を貸し出します。",
      },
    ],
    faq: [
      {
        q: "会議室から Teams や Webex のミーティングに直接参加できますか？",
        a: "Webex には参加できません。Teams には、組織が Azure Communication Services で用意した場合に限って参加でき、これは模擬のライブラリを相手にテストしただけです。Webex の予約や、会議室が参加しない Teams の予約もドアサインとテーブルには表示されるので、会議室が使われることは全員にわかりますが、Join ボタンはありません。",
      },
      {
        q: "会議室に USB 切替器がない場合はどうなりますか？",
        a: "その場合、Laptop ボタンはありません。ノートパソコン自身のカメラとマイク、またはヘッドセットを使って、ノートパソコンから参加してください。画面を映すには、会議室にテレビの HDMI ケーブルがあればそれを差し込み、テーブルで TV、Input の順に進んで入力を選びます。",
      },
      {
        q: "テレビにノートパソコンの画面が映りません。どうすればよいですか？",
        a: "テーブルで TV をタップし、Input でノートパソコンの入力を選びます。Laptop input が設定されていないとき、テレビが応答しないとき、または Samsung のテレビでは、会議室が代わりに切り替えることはできません。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "mini-pc-conference-room-system-debian-ubuntu",
    topic: "pc-room",
    title: "ミニ PC を会議室のコンピューターにする方法（Debian または Ubuntu）",
    metaTitle: "ミニ PC を会議室のコンピューターにする方法：Debian、Ubuntu",
    description:
      "Raspberry Pi の代わりに、ミニ PC を会議室のテレビの裏に置く方法。デスクトップなしの Debian 13 または Ubuntu 24.04 LTS、インストーラー1つ、そしてまだ検証できていないこと。",
    intro:
      "テレビの裏に置く会議室のコンピューターは、Raspberry Pi の代わりに、ミニ PC や NUC のようなふつうの PC でもかまいません。会議室のソフトウェアは、どちらでも同じです。最初に正直に言っておくと、PC はまだ実際の会議室で試していません。PC へのインストールは、コンテナの中でだけ検証しています。最初の PC の会議室は、試験運用として扱ってください。",
    body: [
      { type: "h2", text: "必要なもの" },
      {
        type: "list",
        items: [
          "64 ビットの Intel または AMD プロセッサー（x86-64）を搭載した PC。たとえばミニ PC や NUC です。それに、会議室のテレビにつなぐ HDMI ケーブル。",
          "Debian 13（trixie）または Ubuntu 24.04 LTS（noble）を、デスクトップ環境なしでインストールしたもの。これ以外のシステムと、この2つのほかのリリースは、インストーラーに拒否されます。macOS と Windows には対応していません。",
          "USB カメラとスピーカーフォン。Croom は Logitech MeetUp をもとに作られていますが、USB カメラとスピーカーフォンならどれでもミーティングに参加できます。",
          "同じネットワークにつないだ、自分のスマートフォンかノートパソコン。最初の通話には、会議室用の Google アカウントか、Zoom Meeting SDK アプリの鍵も必要です。",
        ],
      },
      { type: "h2", text: "システムをデスクトップなしでインストールする" },
      {
        type: "steps",
        items: [
          "Debian 13 の場合：Debian のインストーラーの Software selection（ソフトウェアの選択）でデスクトップのチェックを外し、SSH server と standard system utilities は残します。",
          "Ubuntu 24.04 LTS の場合：デスクトップ版ではなく、Ubuntu Server をインストールします。",
          "インストール中に、ユーザーアカウントを1つ作ります。会議室は、そのアカウントで動きます。",
          "テレビを HDMI で、カメラとスピーカーフォンを USB でつなぎ、PC をネットワークに接続します。",
        ],
      },
      {
        type: "p",
        text: "デスクトップなしにするのは、テレビのブラウザが開くデスクトップを、インストーラーが自分で追加するからです。GNOME や KDE のような独自のデスクトップをすでに起動する PC は、This PC already starts a desktop of its own（この PC は、すでに独自のデスクトップを起動しています）というメッセージで拒否され、その PC では何も変更されません。",
      },
      { type: "h2", text: "Croom をインストールする" },
      {
        type: "p",
        text: "会議室が1つなら、編集するファイルはありません。作ったアカウントで、キーボードから、または SSH でサインインし、リポジトリを取得して、インストーラーを実行します。名前を指定しなければ、会議室にはマシンの名前が付きます。",
      },
      {
        type: "code",
        text: "sudo apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install.sh --name \"Board room\"\nsudo reboot",
      },
      {
        type: "p",
        text: "Debian は、root にパスワードを設定すると、sudo をインストールしません。そうした PC では、root になり、代わりに会議室のユーザーの名前を指定してインストーラーを実行します。",
      },
      {
        type: "code",
        text: "apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nbash installer/install.sh --user <name>\nreboot",
      },
      {
        type: "p",
        text: "再起動のあと、テレビに Set up this room と会議室のページのアドレスが表示され、その横に QR コードが出ます。デスクトップなしでインストールした PC は .local の名前に応答しないので、テレビにはアドレスが数字だけで表示されます。そのアドレスを、スマートフォンかノートパソコンで開きます。残りはすべて、Raspberry Pi の場合と同じく、Options、Settings の順に開いたところにあります。会議室が複数ある場合は、Raspberry Pi のガイドにあるとおり、PC ごとに用意した設定ファイルを渡します。",
      },
      { type: "h2", text: "インストーラーが PC で行うこと" },
      {
        type: "steps",
        items: [
          "PC を確認し、セットアップできない PC では何も変更しません。システムは Debian 13 または Ubuntu 24.04 LTS で、systemd で起動し、独自のデスクトップがなく、会議室に必要なパッケージがすべてインストールできなければなりません。拒否するときのメッセージは、どれも Nothing was changed.（何も変更していません）で終わります。",
          "会議室のソフトウェアを取得します。システムのパッケージ、リリースとしての会議室のソフトウェア、ミーティング用のブラウザ、会議室の設定と鍵です。この段階で止まった場合は、まだ何も有効になっておらず、PC は以前と同じように起動します。インストーラーをもう一度実行してください。",
          "そのあとで初めて、PC が会議室を起動するように設定します。起動時に会議室のユーザーが自動でサインインし、パネルもアイコンもない最小限のデスクトップに直接入ります。テレビは 1920×1080、60 Hz に設定され、会議室の2つのサービスが有効になります。",
        ],
      },
      {
        type: "p",
        text: "インストーラーは、いつもう一度実行しても安全です。PC を手動で更新するときも、同じようにインストーラーを実行します。",
      },
      { type: "h2", text: "Raspberry Pi と違うところ" },
      {
        type: "list",
        items: [
          "ノートパソコンへの切替はありません。PC にはリレー用の GPIO ヘッダーがないので、Settings、Laptop switch の順に開くと、その理由が表示されます。入力欄も Test the switch もありません。",
          "VNC も、Start Croom のアイコンもありません。会議室の Google へのサインインは、テーブルから Settings、Meetings、Sign in to Google の順に進んで行います。",
          "鍵は、アップロードでだけ渡せます。最小限のデスクトップは USB メモリを自動ではマウントしないので、From USB stick では何も見つかりません。ノートパソコンから Upload を使ってください。",
          "Settings、Network の順に開いても、何も表示されないことがあります。デスクトップなしでインストールした PC は、NetworkManager を使わずにネットワークを設定していて、インストーラーはそこには手を付けません。NetworkManager がインストールされていて、インターフェースを管理していれば、このページは Pi と同じように動きます。",
          "Settings からソフトウェアを更新したあと、テレビに何も映らないままなら、インストーラーをもう一度実行します。新しいミーティング用ブラウザが必要とするかもしれないシステムライブラリを追加するのは、インストーラーだけです。",
          "画面には、PC でも TV Pi、Room Pi mouse、Touch Pi と表示されます。これらはページ上の名前であって、ハードウェアを調べた結果ではありません。",
        ],
      },
      {
        type: "p",
        text: "会議室のサービスが止まってしまったときは、SSH から起動します。",
      },
      {
        type: "code",
        text: "sudo systemctl start croom",
      },
      { type: "h2", text: "PC をテーブルの画面にする" },
      {
        type: "p",
        text: "2台目の PC をテーブルの画面にできますが、Debian 13 に限ります。Ubuntu は、Chromium が snap なので、ここでは拒否されます。その PC にリポジトリをクローンし、会議室のコンピューターのアドレスを指定して次のコマンドを実行してから、一度再起動します。",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "これで、起動のたびに会議室のページが全画面で開きます。ページは 1.5 倍に拡大して表示されます。これは 1920×1200 のタッチパネルに合わせて選んだ倍率で、変更する設定はまだありません。ほかの大きさのタッチ画面では、ページが収まらないことがあります。",
      },
      { type: "h2", text: "検証できていること、できていないこと" },
      {
        type: "p",
        text: "ここに書いたことはすべて、変更のたびに、使い捨ての Debian 13 と Ubuntu 24.04 のコンテナの中で実行しています。拒否の動作、パッケージ、リリースとしてのインストール、サービスのユニットファイル、ポート 8080 で応答する会議室のページ、ドアサイン、テレビのページ、そして画面のないデスクトップで開くテレビのブラウザです。実機の PC では、何も実行していません。",
      },
      {
        type: "warning",
        text: "コンテナでは確かめられないので、次のことは検証できていません。起動時のサインイン、実際のテレビでの映像、実際のカメラ、マイク、スピーカー、HDMI 経由の音声、仮想マウス、実際の Zoom や Google Meet の通話、Sign in to Google、Settings からのソフトウェアの更新、そして停電のあとの PC の動作です。インストーラーは、電源の設定を何も変更しません。電源が戻ったら起動するように、PC のファームウェアを設定してください。",
      },
    ],
    faq: [
      {
        q: "Ubuntu Desktop のように、すでにデスクトップがある PC は使えますか？",
        a: "いいえ。インストーラーは、独自のデスクトップをすでに起動する PC を拒否し、その PC では何も変更しません。Debian 13 をデスクトップなしでインストールするか、Ubuntu Server 24.04 LTS をインストールしてください。",
      },
      {
        q: "Windows、macOS、ほかの Linux でも動きますか？",
        a: "いいえ。PC では、Croom は 64 ビットの Debian 13 または Ubuntu 24.04 LTS にインストールします。これ以外のシステムと、この2つのほかのリリースは拒否されます。macOS と Windows には対応していません。",
      },
      {
        q: "会議室のコンピューターとして、PC は Raspberry Pi より優れていますか？",
        a: "まだ誰にもわかりません。会議室のソフトウェアは、Raspberry Pi では実際の会議室で動いてきました。PC では、実機で試したことは何もなく、ノートパソコンへの切替もありません。余っている PC があり、結果がどうだったかを知らせてもよいと思えるなら、PC を選んでください。",
      },
      {
        q: "PC の会議室は、どうやって更新しますか？",
        a: "Raspberry Pi の場合と同じく、テーブルの画面で Options、Settings、Software の順に開いて行います。または、PC でインストーラーをもう一度実行します。Settings からの更新は、PC ではまだ検証できていません。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "microsoft-365-room-calendar-meeting-room-display",
    topic: "microsoft-365-calendar",
    title: "Microsoft 365 の会議室カレンダーを、会議室の画面に表示する方法",
    metaTitle: "Microsoft 365 の会議室カレンダーを会議室の画面に表示する方法",
    description:
      "Croom の会議室に、Microsoft 365 の会議室メールボックスを読み取らせる方法。アプリの登録、会議室メールボックスだけの読み取り権限、Settings に入れる4つの値、動作の確認まで。",
    intro:
      "Croom の会議室は、Google カレンダーの代わりに、Microsoft 365 の会議室メールボックスの予約を読み取れます。予約はテーブルの画面、ドアサイン、テレビに表示され、Zoom か Google Meet のリンクがある予約には Join now で参加できます。最初に正直に言っておくと、これは Microsoft Graph の代わりの模擬のサービスを相手に検証しただけで、実際のテナントでは一度も検証していません。",
    body: [
      { type: "h2", text: "Microsoft 365 の会議室ができること、できないこと" },
      {
        type: "list",
        items: [
          "会議室メールボックスの1週間分の予約を、定期的なミーティングの各回も含めて表示し、15秒ごとにカレンダーを確認します。",
          "Join now で、Zoom か Google Meet のリンクがある予約に参加します。会議室が Teams に参加する設定なら、Outlook が付ける Teams ミーティングにも参加します。招待に入力された Zoom か Meet のリンクは、Teams ミーティングより優先されます。",
          "Webex のリンクしかない予約や、Teams に参加しない会議室で Teams のリンクしかない予約は、予約として表示されますが、参加の操作は出ません。",
        ],
      },
      {
        type: "p",
        text: "このガイドで設定する読み取りのアクセスでは、会議室はこのカレンダーを読み取りますが、そこに予約はしません。会議室の画面には、Book this room in Outlook: booking here is not set up と表示されます。この会議室は Outlook で予約してください、ここでの予約は設定されていません、という意味です。利用者は、Outlook で会議室を予約します。Use now、Book room、Cancel、End now は、アプリが会議室メールボックスへの書き込みも許可されると使えるようになります。同じスコープで割り当てる Application Calendars.ReadWrite ロールで、対象は引き続き会議室メールボックスだけです。許可されると、会議室は自分で予約を始めます。この手順はリポジトリの docs/reference.md にあり、これも模擬のサービスを相手にテストしただけです。",
      },
      {
        type: "p",
        text: "Microsoft につながらないあいだ、会議室は最後に読み取った予約を保持し、Calendar offline since と時刻を表示します。予約はメモリの中にしか保持しないので、Microsoft につながらないあいだに再起動した会議室には、Microsoft が応答するまで、表示できる予約がありません。",
      },
      { type: "h2", text: "アプリケーションを登録する" },
      {
        type: "p",
        text: "これは、Microsoft Entra 管理センターで一度だけ行います。ポータルの現在の表示名は、Microsoft 自身のページ Register an application（アプリケーションの登録）にあります。",
      },
      {
        type: "steps",
        items: [
          "Identity、Applications、App registrations、New registration の順に開きます。名前を付け（たとえば Croom rooms）、Accounts in this organizational directory only を選び、リダイレクト URI は空のままにして、Register を押します。",
          "アプリの Overview で、Application (client) ID と Directory (tenant) ID をコピーします。",
          "Certificates & secrets、New client secret の順に開きます。シークレットの Value を、その場ですぐにコピーします。表示されるのは、このときだけです。その横にある Secret ID は、シークレットではありません。",
        ],
      },
      {
        type: "warning",
        text: "API permissions で、Microsoft Graph のアプリケーションのアクセス許可 Calendars.Read を追加しないでください。そこで付与すると、アプリケーションは組織内のすべてのメールボックスのカレンダーを読み取れるようになります。この権限は、次の手順で、会議室メールボックスに対してだけ与えます。",
      },
      { type: "h2", text: "会議室メールボックスだけを読み取れるようにする" },
      {
        type: "p",
        text: "アプリケーションに、一部のメールボックスに対してだけ権限を与える Microsoft の方法が、Exchange Online の RBAC for Applications です。これには、Organization Management 役割グループのメンバーが必要です。Exchange Online PowerShell で、Connect-ExchangeOnline のあとに次を実行します。",
      },
      {
        type: "code",
        text: "New-ServicePrincipal -AppId <Application ID> -ObjectId <Object ID of the enterprise application> -DisplayName \"Croom rooms\"\nSet-Mailbox -Identity room1@example.com -CustomAttribute1 \"CroomRoom\"\nNew-ManagementScope -Name \"Croom rooms\" -RecipientRestrictionFilter \"CustomAttribute1 -eq 'CroomRoom'\"\nNew-ManagementRoleAssignment -App <Application ID> -Role \"Application Calendars.Read\" -CustomResourceScope \"Croom rooms\"\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource room1@example.com\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource someone.else@example.com",
      },
      {
        type: "list",
        items: [
          "1行目は、アプリケーションを Exchange に知らせます。2つの ID はどちらも、Entra の Enterprise applications のページのものです。App registrations のページのものではありません。そちらの Object ID は、別のものです。",
          "次の2行は、Croom が読み取る会議室メールボックスに印を付け、それらを1つのスコープにまとめます。Set-Mailbox の行は、会議室ごとに1回実行します。",
          "4行目は、それらのメールボックスのカレンダーに、読み取り専用のアクセスを与えます。",
          "最後の2行で、それを確かめます。InScope は、会議室では True、ほかの人のメールボックスでは False になります。",
        ],
      },
      {
        type: "tip",
        text: "Microsoft によると、アプリケーションの権限の変更が反映されるまでに、30分から2時間かかることがあります。この手順の直後に会議室のチェックが失敗したら、待ってからもう一度試してください。",
      },
      { type: "h2", text: "招待の内容を会議室のカレンダーに残す" },
      {
        type: "p",
        text: "Exchange が作ったままの会議室メールボックスは、招待の本文を削除し、件名を主催者の名前に置き換えます。すると会議室は、どのミーティングにも主催者の名前を表示し、参加に使う Zoom や Meet のリンクを見つけられません。両方を残すには、会議室ごとに次を実行します。",
      },
      {
        type: "code",
        text: "Set-CalendarProcessing -Identity room1@example.com -DeleteComments $false -DeleteSubject $false -AddOrganizerToSubject $false",
      },
      { type: "h2", text: "値を会議室に入れる" },
      {
        type: "steps",
        items: [
          "テーブルの画面で、または会議室のページのアドレスを開いたノートパソコンのブラウザで、Options、Settings の順にタップし、PIN を入力して Calendar を開きます。貼り付けには、ノートパソコンのほうが簡単です。",
          "Calendar で Microsoft 365 を選びます。ページには、Google の設定の代わりに Microsoft 365 の設定が表示されます。",
          "Directory (tenant) ID、Application (client) ID、Room mailbox を入力します。Room mailbox は、たとえば room1@example.com です。",
          "Client secret では、Type the secret をタップし、シークレットの Value を貼り付けます。これが再び表示されることはありません。ページに出るのは、いつ保存したかだけです。",
          "Save、Restart now の順にタップします。",
        ],
      },
      { type: "h2", text: "確認する" },
      {
        type: "p",
        text: "Settings、Check の順に開き、Calendar をタップします。チェックはサインインし、会議室メールボックスの名前を示し、今後7日間の予約を、それぞれに付いているリンクとともに一覧表示します。Teams に参加しない会議室では、Teams ミーティングに Teams link (the room does not join Teams) と表示されます。会議室は Teams には参加しない、という意味です。カレンダーを読み取れないときは、理由が示されます。テナント、クライアント ID、シークレットのどれかが拒否された場合は、Microsoft のコードが付きます。会議室メールボックスが見つからない、またはこのアプリケーションに開かれていない場合は、Exchange の手順に原因があります。同じチェックは、会議室のコンピューターのターミナルからも実行できます。",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "次に、最初の数日分の予約を、会議室の画面と Outlook で見比べます。会議室を Microsoft 365 につないで動かした人はまだいないので、この最初の見比べが大切です。",
      },
      {
        type: "warning",
        text: "クライアントシークレットは、作成時に選んだ日に期限が切れ、その日からカレンダーは読み取られなくなります。その前に新しいシークレットを作り、Settings で保存してください。US Government や China などのナショナルクラウドには対応していません。",
      },
    ],
    faq: [
      {
        q: "ドアサインやテーブルから、会議室を予約できますか？",
        a: "アプリが会議室メールボックスへの書き込みを許可されている場合だけ、できます。このガイドで設定する読み取りのアクセスでは、会議室はカレンダーを読み取り、画面には Book this room in Outlook と表示されます。会議室メールボックスに Application Calendars.ReadWrite ロールがあれば、Use now、Book、Cancel、End now はそのカレンダーに書き込みます。これは模擬のサービスを相手にテストしただけで、実際のテナントでは試していません。",
      },
      {
        q: "会議室は、カレンダーから Teams ミーティングに参加しますか？",
        a: "会議室が Teams に参加する場合だけです。それには組織が Azure Communication Services を用意する必要があり、模擬のライブラリを相手にテストしただけです。それ以外では、Teams のリンクしかない予約は、予約として表示されますが、Join ボタンはありません。招待に Zoom か Google Meet のリンクが入力されていれば、会議室はそちらに参加します。",
      },
      {
        q: "アプリケーションは何を読み取れますか？",
        a: "スコープに入れた会議室メールボックスのカレンダーだけで、このロールでは書き込みは一切しません。ロールが Application Calendars.Read なのは、Zoom や Meet のリンクとパスコードを見つけるために、会議室が招待の本文を必要とするからです。",
      },
      {
        q: "クライアントシークレットはどこに保存されますか？",
        a: "会議室のコンピューターの /etc/croom/microsoft-credentials.json です。読めるのは、会議室のユーザーだけです。設定ファイルに書き込まれることも、ログに記録されることも、再び表示されることもありません。",
      },
      {
        q: "非公開のミーティングはどう表示されますか？",
        a: "会議室メールボックスは、Set-CalendarProcessing で RemovePrivateProperty を false にしないかぎり、招待の非公開の印を外します。印が残っている予約は、会議室の画面に Private meeting と表示されます。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "small-meeting-room-huddle-room-setup",
    topic: "quick-start",
    title: "小さな会議室やハドルルームを、ビデオ通話用にセットアップする方法",
    metaTitle: "小さな会議室・ハドルルームをビデオ通話用にセットアップする方法",
    description:
      "Raspberry Pi、テレビ、USB カメラで、小さな会議室を1つセットアップする方法。コマンド1つで、ダッシュボードも設定ファイルもいりません。最初の Zoom か Meet の通話まで。",
    intro:
      "小さな会議室やハドルルームに必要なものは、わずかです。テレビ、マイク付きのカメラ、そして通話に参加する何かです。Croom では、それがテレビの裏の Raspberry Pi で、リモコンは自分のスマートフォンです。これは、会議室1つのためのクイックスタートです。ダッシュボードも、テーブルの画面も、ドアサインも、カレンダーも、編集するファイルもありません。",
    body: [
      { type: "h2", text: "小さな会議室に必要なもの" },
      {
        type: "list",
        items: [
          "会議室のコンピューター。Raspberry Pi 4（4 GB）または Pi 5 で、デスクトップ付きの Raspberry Pi OS 64 ビット版を動かします。Debian 13 か Ubuntu 24.04 LTS の PC でも代わりになります。このインストールは、コンテナの中でだけ検証しています。",
          "その HDMI 端子につなぐテレビ。",
          "マイク付きの USB カメラと、スピーカー。スピーカーは、カメラのものでもテレビのものでもかまいません。",
          "自分のネットワーク。会議室のコンピューターと、自分のスマートフォンかノートパソコンは、同じネットワークにつなぎます。",
          "最初の通話には、次のどちらかが必要です。Google Meet に参加するための会議室用の Google アカウント、または Zoom に参加するための Zoom Meeting SDK アプリの鍵です。",
        ],
      },
      {
        type: "p",
        text: "どちらもない場合、会議室は起動してページを表示しますが、通話には参加しません。Google Meet は、自動操作されたブラウザから来るゲストを拒否し、Zoom はウェブクライアントでそうしたゲストをブロックします。Croom は、これをすり抜けるためにブラウザを偽装することはしません。プロジェクトの会議室は、Google Workspace ユーザーを使っています。個人の Google アカウントは、まだ試していません。",
      },
      { type: "h2", text: "インストール：コマンド1つ" },
      {
        type: "p",
        text: "会議室のコンピューターに、ふだんのユーザーでサインインし、キーボードから、または SSH で実行します。",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "インストールは、これですべてです。数分かかります。会議室のソフトウェアとブラウザをダウンロードするからです。会議室の設定は、インストーラーが自分で書き込みます。会議室1つ、ダッシュボードなし、カレンダーなし、テレビの操作なしです。名前を指定しなければ、会議室にはマシンの名前が付きます。名前を付けるには、1行目の末尾を次のものに置き換えます。",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Huddle room\"",
      },
      {
        type: "tip",
        text: "root として実行する前にスクリプトを読みたい場合は、リポジトリをクローンし、そこから installer/install.sh を同じ --name オプションを付けて実行して、再起動します。",
      },
      { type: "h2", text: "表示されるもの" },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "再起動のあと、テレビに Set up this room と、アドレスが大きな文字で表示されます。たとえば http://192.168.1.20:8080 です。その横には、同じアドレスの QR コードがあります。",
          "スマートフォンかノートパソコンでそのアドレスを開くか、スマートフォンのカメラをコードに向けます。これが会議室のページです。",
          "新しい会議室では、会議室のページに Get started が表示されます。Sign in to Google、Add Zoom keys、Choose a Settings PIN、Connect a calendar、Pair the TV の5行です。各行にはいまの状態が表示され、タップすると、それを行う画面が開きます。",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "再起動から数分たっても、テレビに新しいものが何も出ない場合は、会議室のコンピューターで、会議室のソフトウェアの様子を確認します。",
      },
      {
        type: "code",
        text: "sudo systemctl status croom\nsudo journalctl -u croom -n 50",
      },
      { type: "h2", text: "最初の通話" },
      {
        type: "steps",
        items: [
          "Google Meet の場合：Sign in to Google（Google にサインイン）をタップします。初回は、4〜8桁の PIN を決めます。Google のサインインページがテレビに開き、スマートフォンがそのタッチパッドになり、Type on the TV でキーボードが出ます。会議室の Google アカウントでサインインし、Done をタップします。",
          "Zoom の場合：Add Zoom keys、続けて Type the keys をタップします。SDK key と SDK secret を入力し、Save the keys、Restart now の順にタップします。",
          "Join with a link の下の欄に、リンクを貼り付けるか、Zoom のミーティング ID か Meet のコードを入力して、Join をタップします。",
          "通話中、スマートフォンにはミーティングの操作ボタンが表示されます。ミュート、カメラ、Leave です。",
        ],
      },
      {
        type: "p",
        text: "ほかの人が主催する Meet の通話では、会議室を入れてよいか、主催者に確認が求められることがあります。自分のアカウントの Zoom ミーティングは、2つの鍵だけで動作します。ほかのアカウントが主催するミーティングには、それに加えて、自分のアプリが Zoom の審査を通っている必要があります。会議室の最初の通話が終わると、テレビはスクリーンセーバーに戻り、会議室のページから Get started が消えます。その後、再び出ることはありません。",
      },
      { type: "h2", text: "次に追加するもの" },
      {
        type: "list",
        items: [
          "カレンダー。会議室に予約と Join now が表示されるようになります。Options、Settings、Calendar の順に開きます。",
          "テレビの操作。電源、入力、音量、リモコンが使えます。Options、TV、Find TVs の順に開きます。",
          "テーブルの画面。タブレットのブラウザで、同じアドレスを開きます。タブレットはどれでもかまいません。",
          "ドアサイン。ブラウザのある小さな画面ならどれでも使えます。同じアドレスの末尾に /sign を付けたものを開きます。",
          "ダッシュボード。複数の会議室を見渡すためのもので、別のマシンにインストールします。",
        ],
      },
      { type: "h2", text: "知っておくとよいこと" },
      {
        type: "warning",
        text: "会議室のページは、自分のネットワーク上で、暗号化なしの HTTP のまま開かれています。ポート 8080 で会議室のコンピューターに届く人なら誰でも、そこからミーティングに参加し、退出できます。PIN で守られているのは Settings だけです。同じページは、ポート 8443 では HTTPS でも応答します。証明書は、会議室自身の認証局が発行したものです。その認証局を信頼するスマートフォンやノートパソコンは、ネットワークを盗聴する人から守られます。その方法は、会議室のページのアドレスの末尾に /trust を付けたページに書いてあります。これは、実機ではまだ試していません。会議室は信頼できるネットワークに置いてください。",
      },
      {
        type: "warning",
        text: "正直に言うと、プロジェクトはこのクイックスタートを、実機ではまだ試していません。変更のたびに、Debian 13 のコンテナの中で、テレビにアドレスが出て、会議室のページに Get started が出るところまで実行しています。クイックスタートがインストールする会議室のソフトウェアは、Raspberry Pi では実際の会議室で動いてきました。",
      },
    ],
    faq: [
      {
        q: "先にダッシュボード、テーブルの画面、カレンダーが必要ですか？",
        a: "いいえ。どれも次のステップで、最初の通話の前に必要なものではありません。Get started に並んでいた項目はすべて、Options、Settings の順に開いたところに残ります。",
      },
      {
        q: "会議室は Microsoft Teams や Webex に参加できますか？",
        a: "Webex には参加しません。Teams には、組織が用意した場合に参加します。会議室が参加するのは、Zoom と Google Meet です。それ以外の通話には、自分のノートパソコンから、そのカメラとマイクを使って参加してください。",
      },
      {
        q: "Settings の PIN を忘れました。どうすればよいですか？",
        a: "PIN は、会議室のコンピューターで、キーボードから、または SSH でリセットします。sudo を付けて、ファイル /var/lib/croom/settings-pin.json を削除します。次に Settings を開いた人が、新しい PIN を決めます。",
      },
      {
        q: "あとで会議室を更新するには、どうすればよいですか？",
        a: "Options、Settings、Software の順に開くか、インストーラーをもう一度実行します。もう一度実行すると、ソフトウェアが更新され、設定はそのまま残ります。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-settings-updates-rollback-no-terminal",
    topic: "settings-updates",
    title: "会議室の設定の変更、更新、前のバージョンへの切り戻しを、テーブルの画面から行う方法",
    metaTitle: "会議室の設定・更新・切り戻しをテーブルの画面から行う方法",
    description:
      "Croom の会議室を、ターミナルなしで管理する方法。PIN で守られた Settings、取り消しのきく保存、自動で元に戻る更新、安全網のある Wi-Fi の変更。",
    intro:
      "インストールのあと、Croom の会議室は、テーブルの画面から管理します。Options、Settings の順に開いたところに、以前は SSH が必要だった会議室の設定がすべてあります。設定ファイル、鍵、Google へのサインイン、チェック、ログ、再起動、ソフトウェアの更新、Wi-Fi です。同じページは、会議室のページのアドレスを開いたノートパソコンのブラウザでも使えます。",
    body: [
      { type: "h2", text: "PIN" },
      {
        type: "steps",
        items: [
          "テーブルの画面で Options、Settings の順にタップします。初回は、4〜8桁の PIN を決めて、もう一度入力するよう求められます。",
          "それ以降は PIN を求められ、Settings の中で最後に何かをしてから5分間は、ロックが解除されたままです。上部のバーに、たとえば Locks in 4 min のように、残り時間が表示されます。",
          "すぐに終わらせるには、Lock をタップします。Settings を離れて待機画面やミーティングに移ったときや、ページを再読み込みしたときにも終わります。",
        ],
      },
      {
        type: "p",
        text: "PIN を5回間違えると、入力パッドが10分間ロックされます。PIN の変更は Security で行います。現在の PIN を入力し、次に新しい PIN を2回入力します。Security には、会議室の HTTPS のアドレスと、会議室自身の認証局のフィンガープリントも表示されます。Settings を HTTPS だけに限ることもできます。ふだん使う操作は、PIN の外にあります。Camera framing、Mic level、Screensaver、Door sign の見た目、テレビのリモコン、Key click です。",
      },
      { type: "h2", text: "各ページ" },
      {
        type: "list",
        items: [
          "Room：会議室の名前、場所、会社名と、タイムゾーン。",
          "Calendar：Google カレンダー、Microsoft 365、またはなし。選んだものの設定と、その鍵。",
          "Meetings：プラットフォーム、Zoom SDK の鍵、Sign in to Google。",
          "Devices：スピーカー、マイク、カメラと、カメラのプリセットの名前。",
          "Laptop switch と AI & dashboard：Laptop mode、自動フレーミング、ダッシュボードのアドレスと登録トークン。",
          "Network：端末ごとのカードと、Change Wi-Fi。",
          "Check：Calendar、TV、Laptop switch、Google sign-in、Zoom keys、Dashboard、HTTPS のそれぞれにボタンが1つ。",
          "Logs：会議室のソフトウェアのログ。新しい順に並び、All または Warnings and errors を選べます。",
          "Software：端末ごとのカード。そのバージョン、GitHub 上の最新バージョン、Update、Reboot があります。",
        ],
      },
      {
        type: "tip",
        text: "画面では、実際のコンピューターが何であっても、会議室のコンピューターを TV Pi、テーブルの画面を Touch Pi と呼びます。",
      },
      { type: "h2", text: "保存、再起動、取り消し" },
      {
        type: "p",
        text: "どの欄も、何かを書き込む前に確認されます。受け付けられなかった値には、その横に理由が表示され、何も保存されません。予約できる時間帯のように、会議室がすぐに反映する設定には、Saved と表示されます。それ以外の設定には Saved: applies after a restart と表示され、ページに Restart now が出ます。",
      },
      {
        type: "p",
        text: "Restart now のあと、会議室は2分間見守られます。会議室が応答せず、保存した変更が再起動を待っていた場合は、会議室が最後に起動したときの設定に戻され、会議室はもう一度再起動します。そのときページには、Your last change was undone: the room did not start with it と表示されます。最後の変更は取り消されました、その変更では会議室が起動しませんでした、という意味です。変更が取り消されるのは、一度だけです。保存のたびに、それより前の5つのバージョンが、設定ファイルの横に保管されます。",
      },
      { type: "h2", text: "会議室を更新する" },
      {
        type: "steps",
        items: [
          "Options、Settings、Software の順に開きます。端末ごとにカードがあり、そのバージョン、GitHub 上の最新バージョン、そのあいだの変更が表示されます。",
          "端末のカードの Update、または Update all をタップします。Update all は、会議室のコンピューターを最後に更新します。その更新で、会議室が再起動するからです。",
          "カードで進み具合を追います。会議室のコンピューターは、動いているバージョンの横に新しいバージョンをビルドし、そのあと一度の操作で新しいバージョンに切り替えて、会議室を再起動します。",
          "テーブルの画面の Pi は、新しいバージョンをインストールして、自分で再起動します。デバイスオーナーとして設定したドアサインのパネルは、アプリの最新のリリースを、確認を求めずにインストールします。",
        ],
      },
      {
        type: "p",
        text: "バージョンは、GitHub 上の main ブランチのコミットです。会議室のコンピューターは、アカウントなしで GitHub に最新のものを問い合わせ、その答えを10分間保持します。GitHub が応答しないとき、Software には Can't check for updates right now と表示され、ほかのことはすべて使えます。更新は、ミーティング中と、保存した変更が再起動を待っているあいだは受け付けられません。先に Restart now を行い、それから更新してください。",
      },
      { type: "h2", text: "自動で元に戻るものと、Switch back to" },
      {
        type: "list",
        items: [
          "会議室のコンピューター：更新から3分以内に会議室が応答しなければ、前のバージョンに戻って再起動し、会議室が起動しなかったので更新を取り消したと知らせます。",
          "ビルドが失敗したり、停電で中断されたりしても、動いているバージョンには一切触れていません。",
          "テーブルの画面の Pi：再起動から5分以内に新しいバージョンで報告してこなければ、元のバージョンに切り替えて、もう一度再起動します。",
          "ドアサインのパネル：元には戻せません。Android は新しいバージョンしかインストールしないからです。",
        ],
      },
      {
        type: "p",
        text: "会議室のコンピューターは、最新の2つのバージョンを保持しています。そのカードにある Switch back to で、1つ前のバージョンに手動で戻せます。",
      },
      { type: "h2", text: "安全網のある Wi-Fi の変更" },
      {
        type: "p",
        text: "端末のカードの Change Wi-Fi は、その端末を別のネットワークに移します。端末は、いまのネットワークを覚えたまま新しいネットワークに接続し、90秒以内に、そこで自分の役目を果たせなければなりません。テーブルの画面とドアサインは、会議室のコンピューターに届くこと。会議室のコンピューターは、ゲートウェイとテーブルの画面に届くことです。そうでなければ、元のネットワークに戻り、理由を知らせます。WPA-Enterprise と WEP のネットワークは受け付けられません。ミーティング中の Wi-Fi の変更も、受け付けられません。",
      },
      { type: "h2", text: "それでもターミナルが必要なとき" },
      {
        type: "p",
        text: "最初のインストールは、コマンドで行います。忘れた PIN のリセットも、会議室のコンピューターで、キーボードから、または SSH でしか行えません。再起動は必要ありません。次に Settings を開いた人が、新しい PIN を決めます。",
      },
      {
        type: "code",
        text: "sudo rm /var/lib/croom/settings-pin.json",
      },
      {
        type: "warning",
        text: "テストについて正直に言うと、保存と取り消し、ソフトウェアの更新と切り戻し、安全網のある Wi-Fi の変更は、システム自身のツール、GitHub、Android の代わりの模擬のものを相手にテストしただけで、会議室の実際の端末ではまだテストしていません。暗号化なしの HTTP では、PIN もアップロードした鍵も、暗号化されずにオフィスのネットワークを通ります。会議室の HTTPS のアドレスを、会議室自身の認証局を信頼する画面で開いた場合は、暗号化されずに通ることはありません。HTTPS は、開発用のマシンとコンテナの中でテストしただけで、会議室の実際の端末ではまだテストしていません。",
      },
    ],
    faq: [
      {
        q: "更新で会議室が動かなくなったら、どうなりますか？",
        a: "会議室のコンピューターは、自動で元に戻ります。会議室が3分以内に応答しなければ、前のバージョンに戻って再起動します。そのカードの Switch back to で、手動で戻すこともできます。ドアサインのパネルのアプリの更新は、元に戻せません。",
      },
      {
        q: "ミーティング中に更新できますか？",
        a: "いいえ。ミーティング中は、再起動（Restart と Reboot のどちらも）、更新、Wi-Fi の変更、Google へのサインインは受け付けられず、Leave the meeting first（先にミーティングから退出してください）と表示されます。また更新は、新しいバージョンに切り替える前に、進行中のミーティングが終わるのを最大30分待ちます。",
      },
      {
        q: "同じページは、ノートパソコンからも使えますか？",
        a: "はい。オフィスのネットワークにあるノートパソコンのブラウザで、会議室のページのアドレスを開きます。たとえば http://10.0.0.21:8080 です。そこから Options、Settings の順に進みます。鍵を貼り付けるには、このほうが簡単です。ないのは、画面キーボードだけです。",
      },
      {
        q: "Settings は誰が開けますか？",
        a: "ネットワーク上にいて、PIN を知っている人なら誰でも開けます。会議室のページのほかの部分には、サインインがありません。PIN を5回間違えると、入力パッドが10分間ロックされます。",
      },
      {
        q: "会議室のコンピューターが PC でも、これは使えますか？",
        a: "同じページがあります。Settings からのソフトウェアの更新は、PC では検証できていません。また Network には、PC のネットワークが別の方法で設定されていると表示されることがあります。PC で更新のあとテレビに何も映らないままなら、インストーラーをもう一度実行してください。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-join-jitsi-meet-own-server",
    topic: "jitsi-meet",
    title: "会議室から、自分のサーバーの Jitsi Meet に参加する方法",
    metaTitle: "会議室から自分のサーバーの Jitsi Meet に参加する方法",
    description:
      "Croom の会議室を、自分でホストするサーバーの Jitsi Meet に参加させる方法。Settings でサーバーを指定し、Join now を押します。コンテナの中でテストしたもので、実際の会議室ではまだ試していません。",
    intro:
      "Jitsi Meet は、組織が自分のサーバーで動かせるフリーソフトウェアです。Croom の会議室は、Join now から、またはテーブルで入力したリンクから、そこでのミーティングに参加します。そのとき通話は、指定したサーバーで動きます。最初に正直に言っておくと、これは模擬のサーバーと、コンテナの中で自前でホストしたサーバーを相手にテストしたもので、実際の会議室ではまだ試していません。",
    body: [
      { type: "h2", text: "なぜ自分のサーバーなのか" },
      {
        type: "p",
        text: "参加するのが何であっても、Zoom の通話は Zoom のサーバーで、Google Meet の通話は Google のサーバーで動きます。Jitsi Meet は違います。サーバーを自分でホストでき、その場合、そこでの通話は自分のマシンで動きます。会議室は、Jitsi を埋め込むページのために Jitsi 自身が用意しているインターフェース、IFrame API を通して参加します。テーブルの操作ボタンは、どれもそのコマンドの1つです。操作のあとにテーブルに表示されるのは、Jitsi が返した答えです。",
      },
      {
        type: "warning",
        text: "現在の状況です。Jitsi Meet への参加は、Jitsi Meet サーバーの代わりの模擬のサーバーを相手にテストしています。また、開発用のマシンで、コンテナの中で自前でホストしたサーバーを相手に、ヘッドレスブラウザを使って試しました。カメラ、マイク、テレビのある実際の会議室では、まだ試していません。音声も映像も、確認したものは何もありません。",
      },
      { type: "h2", text: "始める前に" },
      {
        type: "list",
        items: [
          "会議室から https で届く、自分の Jitsi Meet サーバーと、その名前。たとえば meet.example.org です。",
          "会議室の Settings の PIN。",
          "サーバーがトークンを求める場合だけ：アプリケーションの ID と、サーバーに設定されているシークレット。",
        ],
      },
      { type: "h2", text: "Settings でサーバーを指定する" },
      {
        type: "steps",
        items: [
          "会議室のページで Options、Settings の順にタップし、PIN を入力して Meetings を開きます。",
          "Platforms の下にある Jitsi Meet をオンにします。",
          "Jitsi Meet servers の下の欄に、サーバーの名前を1行に1つずつ入力します。たとえば meet.example.org です。独自のポートを使うサーバーなら、meet.example.org:8443 のように入力します。入力するのは名前だけです。前に https を付けず、後ろにミーティングの名前も付けません。",
          "Save をタップします。ページに再起動を求める表示が出たら、会議室のソフトウェアを再起動します。",
        ],
      },
      {
        type: "p",
        text: "誰かがサーバーを指定するまで、この一覧は空です。リンクが Jitsi のミーティングとして扱われるのは、そのサーバーが一覧にあるときだけです。名前は完全に一致しなければなりません。sub.meet.example.org は別のサーバーです。一覧にないサーバーへのリンクが開かれることは、決してありません。そうしたリンクのある予約は、Join now なしで表示されます。そうしたリンクを入力した場合は、「Unsupported meeting link」（対応していないミーティングリンクです）と返されます。",
      },
      { type: "h2", text: "リンクを予約に入れる、またはテーブルで入力する" },
      {
        type: "p",
        text: "ミーティングのリンクは、サーバーの名前にミーティングの名前を続けたものです。",
      },
      {
        type: "code",
        text: "https://meet.example.org/WeeklyReview",
      },
      {
        type: "p",
        text: "Google カレンダーや Microsoft 365 の予約では、会議室は場所と説明からリンクを読み取り、Join now でそこに参加します。テーブルでは、待機画面の欄に、リンク全体を入力するか貼り付けます。Zoom のミーティング ID のような短い形はありません。会議室がリンクから読み取るのは、サーバーとミーティングの名前だけで、ほかの部分は読み取りません。会議室は、会議室自身として、自身の設定で参加するからです。ミーティングでの名前は、会議室の名前になります。ただし、Settings、Meetings で Name in meetings が設定されていれば、その名前になります。",
      },
      { type: "h2", text: "ミーティング中にテーブルからできること、できないこと" },
      {
        type: "list",
        items: [
          "Mute、Turn camera off、Raise hand：ほかのプラットフォームと同じです。",
          "Gallery view と Speaker view：Jitsi のタイル表示のオンとオフです。",
          "Participants：Jitsi 自身の一覧です。Muted、Video off、Hand raised が表示され、モデレーターには Host と表示されます。",
          "Chat：読むことも、メッセージを送ることもできます。",
          "会議室がモデレーターであるあいだ：Mute all と、参加者ごとの行にある Mute と Remove。",
          "Leave と、会議室自身の Magnify、TV、Touchpad、音量とカメラの操作。",
        ],
      },
      {
        type: "p",
        text: "Jitsi のインターフェースに方法がないので、次のものはありません。Reactions（リアクション）、Captions（字幕）、Hide self view（自分の映像を隠す）、Pin（固定）、テーブルからロビーの人を入室させること、録画、ミーティングのロック、全員に対するミーティングの終了です。会議室は、自分の画面を共有しません。Jitsi のミーティング中、テーブルにカメラのライブ映像は表示されません。そのあいだ、Frame people（全員を画面に収める）と Auto framing（自動フレーミング）には、もとにする映像がありません。会議室はこの映像を通話自身のページから取り出しますが、Jitsi はカメラを自分のフレームの中で開くからです。プリセットと、カメラを少しずつ動かすボタンは、いつもどおりカメラを動かします。サーバーの Jitsi Meet のバージョンにコマンドがない操作ボタンは、表示されません。",
      },
      { type: "h2", text: "パスワードとロビー" },
      {
        type: "list",
        items: [
          "パスワード。Jitsi のリンクには、パスワードが含まれていません。ミーティングにパスワードがある場合、参加は「Jitsi needs the meeting password」（Jitsi にはミーティングのパスワードが必要です）と表示されて終わります。テーブルのカードには、リンクが Passcode 欄と Join again とともに戻されます。",
          "ロビー。会議室は、自身の名前で、自分から参加をリクエストします。テーブルには最大5分間、「Waiting for the host to let the room in.」（ホストが会議室を入室させるのを待っています）と表示されます。モデレーターが拒否すると、参加は「The meeting's moderator did not let the room in」（ミーティングのモデレーターが会議室を入室させませんでした）と表示されて終わります。",
          "理由が何であれ、入れなかった場合。テーブルに、理由がわかりやすい言葉で表示され、テレビはスクリーンセーバーに戻ります。テレビの前で見ている人が誰もいないのに、会議室が参加をリクエストしたまま残されることはありません。",
        ],
      },
      { type: "h2", text: "トークンを求めるサーバー" },
      {
        type: "p",
        text: "Jitsi Meet サーバーは、JSON Web Token（JWT）を使って、そのサーバーの利用者だけがミーティングを開始したり参加したりできるように設定できます。その場合、会議室は鍵のファイルを持ちます。このファイルは、会議室のほかの鍵と同じように保管されます。ファイルには、対象となる1つのサーバーの名前と、アプリケーションの ID とそのシークレットが入っています。",
      },
      {
        type: "code",
        text: '{"domain": "meet.example.org", "app_id": "croom", "app_secret": "the secret the server was given"}',
      },
      {
        type: "steps",
        items: [
          "会議室のページで Options、Settings の順にタップし、PIN を入力して Meetings を開きます。",
          "Jitsi server key の下で、ノートパソコンからファイルを渡すなら Upload を、USB メモリからなら From USB stick をタップします。",
          "そのあとページに表示される内容を読みます。アプリケーションと、鍵の対象のサーバー、そして日付です。鍵そのものが再び表示されることはありません。",
        ],
      },
      {
        type: "p",
        text: "このファイルがあると、会議室は参加のたびにトークンに署名します。トークンはそのミーティング専用で、3時間有効で、ミーティングでの会議室の名前が入っています。鍵は、ファイルに名前のあるサーバーにだけ使われ、ほかのサーバーには決して使われません。一覧にあるほかのサーバーには、ゲストとして参加します。鍵のファイルは1つなので、保護されたサーバーも1つです。鍵がないと、こうしたサーバーは会議室を拒否し、テーブルには、Settings、Meetings でサーバーの鍵を追加するよう表示されます。",
      },
      { type: "h2", text: "会議室のページが読み込むもの" },
      {
        type: "p",
        text: "ミーティングは、会議室自身のページに表示されます。このページは、会議室自身のブラウザにだけ配信され、ほかの誰にも配信されません。ページのセキュリティポリシーが読み込みを許すのは、指定したサーバーからのスクリプトとフレームだけで、ほかのどこからも読み込めません。ページは、カメラ、マイク、スピーカーをそのサーバーにだけ渡し、画面は渡しません。",
      },
      {
        type: "p",
        text: "これが及ばない範囲もあります。フレームの中のミーティングのページはサーバーのもので、サーバー自身のルールに従います。そのページが何を読み込むか、通話の音声と映像がどこを通るかは、そのサーバーを運用する人が決めます。サーバーを指定することの意味は、そこにあります。",
      },
      { type: "h2", text: "なぜ meet.jit.si ではないのか" },
      {
        type: "p",
        text: "meet.jit.si は、Jitsi 自身の公開サービスです。会議室の一覧に入るのは、あなたが入力した場合だけで、これはあなたのサーバーではありません。meet.jit.si は、ミーティングに最初に入る人に、Google、GitHub、Facebook のいずれかのアカウントでのサインインを求めます。会議室の通話のように、ほかのページに埋め込まれた通話について、meet.jit.si 自身の画面には、埋め込みはデモ目的だけのもので、通話は数分後に切断される、と書かれています。meet.jit.si を相手には、何も試していません。会議室のために、これをあてにしないでください。",
      },
    ],
    faq: [
      {
        q: "Jitsi Meet に参加するのに、会議室にアカウントは必要ですか？",
        a: "いいえ。ただし、サーバーがトークンを求める場合は別です。会議室に必要なのは、Settings に入れたサーバーの名前で、会議室は自身の名前で参加します。トークンを求めるサーバーには、Settings で渡した鍵のファイルを使って、会議室がトークンに署名します。",
      },
      {
        q: "これは、実際の会議室で試されていますか？",
        a: "いいえ。変更のたびに、Jitsi Meet サーバーの代わりの模擬のサーバーを相手にテストしています。また、開発用のマシンで、コンテナの中で自前でホストしたサーバーを相手に、ヘッドレスブラウザと、模擬のカメラとマイクを使って試しました。実際の会議室では、まだ試していません。音声も映像も、確認したものは何もありません。",
      },
      {
        q: "Jitsi Meet の通話は、自分たちのマシンの中にとどまりますか？",
        a: "通話は、指定したサーバーで動きます。そのサーバーを自分でホストしていれば、通話は自分のマシンで動きます。サーバーのミーティングのページが何を読み込むか、音声と映像がどこを通るかは、そのサーバーを運用する人が決めます。Zoom の通話は Zoom のサーバーで、Google Meet の通話は Google のサーバーで動きます。",
      },
      {
        q: "テーブルに「Unsupported meeting link」（対応していないミーティングリンクです）と表示されます。なぜですか？",
        a: "リンクのサーバーが、会議室の一覧にありません。Settings、Meetings、Jitsi Meet servers の順に開き、サーバーの名前を、リンクに書かれているとおりに追加します。そのあと保存して、会議室のソフトウェアを再起動します。sub.meet.example.org のように前に何かが付いた名前は、別のサーバーです。",
      },
      {
        q: "テーブルから、ロビーの人を入室させたり、ミーティングを録画したりできますか？",
        a: "いいえ。Jitsi を埋め込むページのためのインターフェースには、その方法がないので、テーブルにはどちらもありません。誰かが参加をリクエストすると、Jitsi 自身の通知がテレビに表示され、テーブルの Touchpad でそれに応じます。",
      },
    ],
    updated: "2026-11-30",
  },
];
