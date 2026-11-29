import type { Guide } from "./types";

// Japanese guides (ja): a faithful translation of lib/guides/en.ts.
// Plain text only: no links, no HTML, no markdown.
// The product's screens are in English: the names of its buttons and screens stay as written there.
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
        text: "会議室のページは、意図した設計として、ローカルネットワーク上で暗号化なしの HTTP のまま開かれています。ポート 8080 に届く人なら誰でも、ミーティングを操作でき、そのタイトルを読めます。PIN で守られているのは Settings だけです。会議室は信頼できるネットワークに置いてください。",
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
        a: "まだできません。会議室が参加できるのは Zoom と Google Meet です。それ以外の通話では、専用の USB 切替器を取り付けた会議室なら、Laptop mode で会議室のカメラとテレビをテーブルのノートパソコンに貸し出せます。",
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
        a: "このガイドの手順には必要です。各会議室は、Google Workspace 管理コンソールの会議室リソースだからです。代わりに、会議室は Microsoft 365 の会議室メールボックスを読み取ることもできます。その場合、予約の表示と参加はできますが、会議室の画面からの予約はできません。また、この方法は模擬のサービスを相手にテストしただけです。手順は、リポジトリの docs/reference.md にあります。",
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
        text: "予約するには、会議室が Google カレンダーにつながっていて、会議室が予定を変更できるようにカレンダーが共有されている必要があります。Microsoft 365 のカレンダーを読み取る会議室では、予約は表示されますが、ボタンがあるはずの場所には Book this room in Outlook と表示されます。サインでは、ログインも PIN も必要ありません。",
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
      "Croom の会議室は Teams や Webex に参加しません。Laptop mode は、会議室のカメラ、スピーカーフォン、テレビをテーブルのノートパソコンに貸し出し、そのあいだ会議室を予約します。",
    intro:
      "Croom の会議室は、Zoom と Google Meet に参加します。Microsoft Teams と Webex には参加しません。そうした通話では、Laptop mode（ノートパソコンモード）が、会議室のカメラ、マイク、スピーカーをテーブルのノートパソコンに渡し、ノートパソコンの画面をテレビに映します。会議室の機器のケーブルを、誰かが抜く必要はありません。",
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
        a: "いいえ。Teams と Webex への参加には対応していません。Teams や Webex の予約もドアサインとテーブルには表示されるので、会議室が使われることは全員にわかりますが、Join ボタンはありません。",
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
  // TRANSLATE: English placeholder
  {
    slug: "mini-pc-conference-room-system-debian-ubuntu",
    topic: "pc-room",
    title: "How to use a mini PC as the conference room computer, with Debian or Ubuntu",
    metaTitle: "A Mini PC as the Conference Room Computer: Debian, Ubuntu",
    description:
      "Put a mini PC behind the room's TV in place of a Raspberry Pi: Debian 13 or Ubuntu 24.04 LTS with no desktop, one installer, and what is not yet verified.",
    intro:
      "The room computer behind the TV can be an ordinary PC, such as a mini PC or a NUC, in place of the Raspberry Pi. The room software is the same on both. To be honest from the start: a PC has not been tried in a room yet. The PC install is verified in containers only, so treat the first PC room as a trial.",
    body: [
      { type: "h2", text: "What you need" },
      {
        type: "list",
        items: [
          "A PC with a 64-bit Intel or AMD processor (x86-64), such as a mini PC or a NUC, and an HDMI cable to the room's TV.",
          "Debian 13 (trixie) or Ubuntu 24.04 LTS (noble), installed without a desktop environment. Any other system, and any other release of these two, is refused. macOS and Windows are not supported.",
          "A USB camera and speakerphone. Croom is built on the Logitech MeetUp; any USB camera and speakerphone joins meetings.",
          "Your phone or laptop on the same network and, for the first call, a Google account for the room or the keys of a Zoom Meeting SDK app.",
        ],
      },
      { type: "h2", text: "Install the system without a desktop" },
      {
        type: "steps",
        items: [
          "For Debian 13: in Debian's installer, untick the desktop at Software selection, and keep SSH server and standard system utilities.",
          "For Ubuntu 24.04 LTS: install Ubuntu Server, not the desktop edition.",
          "Make one user account during the install. The room runs as that account.",
          "Plug in the TV over HDMI and the camera and speakerphone over USB, and connect the PC to the network.",
        ],
      },
      {
        type: "p",
        text: "Why without a desktop: the installer adds the one the TV's browser opens on. A PC that already starts a desktop of its own, such as GNOME's or KDE's, is refused with the words This PC already starts a desktop of its own, and nothing on it is changed.",
      },
      { type: "h2", text: "Install Croom" },
      {
        type: "p",
        text: "For one room, there is no file to edit. Sign in as the account you made, at the keyboard or over SSH, get the repository and run the installer. Without a name, the room is named after the machine:",
      },
      {
        type: "code",
        text: "sudo apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install.sh --name \"Board room\"\nsudo reboot",
      },
      {
        type: "p",
        text: "Debian installs no sudo when root is given a password. On such a PC, become root and run the installer with the name of the room's user instead:",
      },
      {
        type: "code",
        text: "apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nbash installer/install.sh --user <name>\nreboot",
      },
      {
        type: "p",
        text: "After the restart, the TV shows Set up this room and the address of the room page, with a QR code beside it. A PC installed without a desktop answers for no .local name, so the TV shows the address in numbers alone. Open it on your phone or laptop: everything else is under Options, then Settings, as on a Raspberry Pi. For several rooms, give each PC a prepared config, as the Raspberry Pi guide describes.",
      },
      { type: "h2", text: "What the installer does on a PC" },
      {
        type: "steps",
        items: [
          "It checks the PC, and changes nothing on one it cannot set up. The system must be Debian 13 or Ubuntu 24.04 LTS, started by systemd, with no desktop of its own, and every package the room needs must be installable. Each refusal ends with Nothing was changed.",
          "It fetches the room's software: the system packages, the room software as a release, the meeting browser, and the room's config and keys. If this step stops, nothing was enabled and the PC starts as it did before. Run the installer again.",
          "Only then it sets the PC up to start the room. The room's user is signed in at boot, straight into a bare desktop with no panel and no icons, the TV is set to 1920 by 1080 at 60 Hz, and the room's two services are enabled.",
        ],
      },
      {
        type: "p",
        text: "Running the installer again is safe at any point, and it is also how a PC is updated by hand.",
      },
      { type: "h2", text: "What differs from a Raspberry Pi" },
      {
        type: "list",
        items: [
          "No laptop switch. A PC has no GPIO header for the relay, so Settings, then Laptop switch says why, with no fields and no Test the switch.",
          "No VNC and no Start Croom icon. Sign the room in to Google from the table, under Settings, then Meetings, then Sign in to Google.",
          "Keys by upload only. A bare desktop mounts no USB stick by itself, so From USB stick finds none: use Upload from a laptop.",
          "Settings, then Network may have nothing to show. A PC installed without a desktop sets its network up without NetworkManager, and the installer leaves that alone. With NetworkManager installed and managing the interface, the page works as on a Pi.",
          "After a software update from Settings, if the TV stays blank, run the installer again. Only the installer adds the system libraries a newer meeting browser may come to need.",
          "The screens still say TV Pi, Room Pi mouse and Touch Pi. Those are names on the page, not checks of the hardware.",
        ],
      },
      {
        type: "p",
        text: "If the room's service ever stops, start it over SSH:",
      },
      {
        type: "code",
        text: "sudo systemctl start croom",
      },
      { type: "h2", text: "The table screen on a PC" },
      {
        type: "p",
        text: "A second PC can be the table screen, on Debian 13 only. Ubuntu is refused there, because its Chromium is a snap. Clone the repository on it and run this with the room computer's address, then restart it once:",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "The room page then opens full screen at every start. It runs at 1.5 times scale, chosen for a 1920 by 1200 touch panel, and there is no setting for that yet: on a touch screen of another size the page may not fit.",
      },
      { type: "h2", text: "What is verified, and what is not" },
      {
        type: "p",
        text: "Everything here was run in disposable Debian 13 and Ubuntu 24.04 containers, at every change: the refusals, the packages, the install as a release, the services' unit files, the room page, the door sign and the TV page answering on port 8080, and the TV's browser opening on a desktop with no screen. Nothing was run on real PC hardware.",
      },
      {
        type: "warning",
        text: "Not verified, because a container cannot show it: the sign-in at boot, the picture on a real TV, a real camera, microphone and speaker, sound over HDMI, the virtual mouse, a real Zoom or Google Meet call, Sign in to Google, a software update from Settings, and what the PC does after a power cut. The installer changes no power setting: set the PC's firmware to start when power returns.",
      },
    ],
    faq: [
      {
        q: "Can I use a PC that already has a desktop, such as Ubuntu Desktop?",
        a: "No. The installer refuses a PC that already starts a desktop of its own, and changes nothing on it. Install Debian 13 without a desktop, or Ubuntu Server 24.04 LTS.",
      },
      {
        q: "Does it work on Windows, macOS or another Linux?",
        a: "No. On a PC, Croom is installed on Debian 13 or Ubuntu 24.04 LTS, 64-bit. Any other system, and any other release of these two, is refused. macOS and Windows are not supported.",
      },
      {
        q: "Is a PC a better room computer than a Raspberry Pi?",
        a: "Nobody knows yet. The room software has run in real rooms on a Raspberry Pi. On a PC nothing has been tried on real hardware, and a PC has no laptop switch. Choose a PC if you have one to spare and are willing to say how it went.",
      },
      {
        q: "How is a PC room updated?",
        a: "From the table screen, under Options, then Settings, then Software, as on a Raspberry Pi, or by running the installer again on the PC. An update from Settings has not been verified on a PC yet.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "microsoft-365-room-calendar-meeting-room-display",
    topic: "microsoft-365-calendar",
    title: "How to show a Microsoft 365 room calendar on a meeting room's screens",
    metaTitle: "Show a Microsoft 365 Room Calendar on Meeting Room Screens",
    description:
      "Let a Croom room read a Microsoft 365 room mailbox: an app registration, read access to the room mailboxes only, four values in Settings, and the check.",
    intro:
      "A Croom room can read the bookings of a Microsoft 365 room mailbox in place of a Google calendar. They show on the table screen, the door sign and the TV, and Join now joins those with a Zoom or Google Meet link. To be honest from the start: this is verified against a stand-in for Microsoft Graph only, never against a real tenant.",
    body: [
      { type: "h2", text: "What a Microsoft 365 room does, and does not" },
      {
        type: "list",
        items: [
          "It shows the room mailbox's bookings for the week, with every occurrence of a recurring meeting, and checks the calendar every 15 seconds.",
          "Join now joins a booking that has a Zoom or Google Meet link. A Zoom or Meet link typed into the invitation wins over the Teams meeting Outlook attaches.",
          "A booking that has only a Teams or Webex link is shown as a booking and is not offered to join. The room joins Zoom and Google Meet.",
        ],
      },
      // Booking: the one block of this guide's body that says what a Microsoft 365 room cannot book. Change it when the reference does.
      {
        type: "p",
        text: "The room reads this calendar and does not book in it. Use now, Book room and End now need Google Calendar, so a Microsoft 365 room has none of them. Its screens say Book this room in Outlook: booking here needs Google Calendar. People book the room in Outlook.",
      },
      {
        type: "p",
        text: "While Microsoft cannot be reached, the room keeps the last bookings it read and says Calendar offline since, with the time. It keeps them in memory only, so a room that restarts while Microsoft is out of reach has no bookings to show until it answers.",
      },
      { type: "h2", text: "Register the application" },
      {
        type: "p",
        text: "This is done once, in the Microsoft Entra admin center. Microsoft's own page, Register an application, has the portal's current labels.",
      },
      {
        type: "steps",
        items: [
          "Open Identity, then Applications, then App registrations, then New registration. Name it, for example Croom rooms, choose Accounts in this organizational directory only, leave the redirect URI empty, and press Register.",
          "On the app's Overview, copy the Application (client) ID and the Directory (tenant) ID.",
          "Open Certificates & secrets, then New client secret. Copy the secret's Value at once: it is shown only then. The Secret ID beside it is not the secret.",
        ],
      },
      {
        type: "warning",
        text: "Do not add the Microsoft Graph application permission Calendars.Read under API permissions. Granted there, it lets the application read every mailbox's calendar in the organization. The permission is given for the room mailboxes only, in the next step.",
      },
      { type: "h2", text: "Let it read the room mailboxes, and no others" },
      {
        type: "p",
        text: "Microsoft's way to give an application a permission on some mailboxes only is RBAC for Applications in Exchange Online. It takes a member of the Organization Management role group. In Exchange Online PowerShell, after Connect-ExchangeOnline:",
      },
      {
        type: "code",
        text: "New-ServicePrincipal -AppId <Application ID> -ObjectId <Object ID of the enterprise application> -DisplayName \"Croom rooms\"\nSet-Mailbox -Identity room1@example.com -CustomAttribute1 \"CroomRoom\"\nNew-ManagementScope -Name \"Croom rooms\" -RecipientRestrictionFilter \"CustomAttribute1 -eq 'CroomRoom'\"\nNew-ManagementRoleAssignment -App <Application ID> -Role \"Application Calendars.Read\" -CustomResourceScope \"Croom rooms\"\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource room1@example.com\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource someone.else@example.com",
      },
      {
        type: "list",
        items: [
          "The first line makes the application known to Exchange. Both IDs are from Entra's Enterprise applications page, not from App registrations, whose Object ID is a different one.",
          "The next two mark the room mailboxes Croom reads and make a scope of them. Run the Set-Mailbox line once for each room.",
          "The fourth gives read-only access to the calendars of those mailboxes.",
          "The last two prove it: InScope is True for a room, and False for anybody else's mailbox.",
        ],
      },
      {
        type: "tip",
        text: "Microsoft says a change to an application's permissions can take from 30 minutes to 2 hours to apply. If the room's check fails right after this step, wait and try again.",
      },
      { type: "h2", text: "Keep the invitation in the room's calendar" },
      {
        type: "p",
        text: "A room mailbox, as Exchange makes it, deletes the text of each invitation and replaces its subject with the organizer's name. The room then shows the organizer's name for every meeting and finds no Zoom or Meet link to join. To keep both, for each room:",
      },
      {
        type: "code",
        text: "Set-CalendarProcessing -Identity room1@example.com -DeleteComments $false -DeleteSubject $false -AddOrganizerToSubject $false",
      },
      { type: "h2", text: "Put the values on the room" },
      {
        type: "steps",
        items: [
          "On the table screen, or in a laptop's browser at the room page's address, which is easier for pasting, tap Options, then Settings, enter the PIN and open Calendar.",
          "Under Calendar, choose Microsoft 365. The page then shows the Microsoft 365 settings in place of Google's.",
          "Enter the Directory (tenant) ID, the Application (client) ID and the Room mailbox, such as room1@example.com.",
          "For Client secret, tap Type the secret and paste the secret's Value. It is never shown again: the page says only when it was saved.",
          "Tap Save, then Restart now.",
        ],
      },
      { type: "h2", text: "Check it" },
      {
        type: "p",
        text: "Open Settings, then Check, and tap Calendar. It signs in, names the room mailbox and lists the next seven days' bookings with the link each has. For a Teams meeting it says Teams link (the room does not join Teams). When the calendar is not read, it says why: the tenant, the client ID or the secret refused, with Microsoft's code, or the room mailbox not found or not open to this application, which is the Exchange step. The same check runs from a terminal on the room computer:",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "Then read the first days' bookings on the room's screens against Outlook. Nobody has yet run a room against Microsoft 365, so this first comparison matters.",
      },
      {
        type: "warning",
        text: "A client secret expires on the date chosen when it was made, and the calendar stops being read that day. Make a new one and save it in Settings before then. National clouds, such as US Government and China, are not supported.",
      },
    ],
    faq: [
      // Booking: the one answer about booking in a Microsoft 365 calendar. Change it with the block above.
      {
        q: "Can people book the room at the door sign or the table?",
        a: "Not with a Microsoft 365 calendar. The room reads it and does not book in it, and its screens say Book this room in Outlook. Booking from the room's screens needs Google Calendar.",
      },
      {
        q: "Will the room join a Teams meeting from the calendar?",
        a: "No. A booking that has only a Teams link is shown as a booking, with no Join button. If a Zoom or Google Meet link is typed into the invitation, the room joins that one.",
      },
      {
        q: "What can the application read?",
        a: "Only the calendars of the room mailboxes you put in its scope, and it never writes. The role is Application Calendars.Read because the room needs each invitation's text to find its Zoom or Meet link and passcode.",
      },
      {
        q: "Where is the client secret kept?",
        a: "On the room computer, in /etc/croom/microsoft-credentials.json, readable by the room's user only. It is never written to the config file, never logged, and never shown again.",
      },
      {
        q: "How are private meetings shown?",
        a: "A room mailbox clears the private mark of an invitation unless RemovePrivateProperty is set to false with Set-CalendarProcessing. A booking that still carries the mark is shown as Private meeting on the room's screens.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "small-meeting-room-huddle-room-setup",
    topic: "quick-start",
    title: "How to set up a small meeting room or huddle room for video calls",
    metaTitle: "Small Meeting Room or Huddle Room Setup for Video Calls",
    description:
      "Set up one small meeting room with a Raspberry Pi, a TV and a USB camera: one command, no dashboard, no config file, then a first Zoom or Meet call.",
    intro:
      "A small meeting room or huddle room needs little: a TV, a camera with a microphone, and something that joins the call. With Croom, that is a Raspberry Pi behind the TV, with your phone as the remote. This is the quick start for one room: no dashboard, no table screen, no door sign, no calendar and no file to edit.",
    body: [
      { type: "h2", text: "What a small room needs" },
      {
        type: "list",
        items: [
          "A room computer: a Raspberry Pi 4 (4 GB) or Pi 5 with Raspberry Pi OS, 64-bit, with the desktop. A PC with Debian 13 or Ubuntu 24.04 LTS can take its place; that install is verified in containers only.",
          "A TV on its HDMI port.",
          "A USB camera with a microphone, and a speaker: the camera's own, or the TV's.",
          "Your network. The room computer and your phone or laptop must be on the same one.",
          "For the first call, one of two: a Google account for the room, to join Google Meet, or the keys of a Zoom Meeting SDK app, to join Zoom.",
        ],
      },
      {
        type: "p",
        text: "Without either, the room starts and shows its pages, but it joins no call. Google Meet refuses a guest that arrives through an automated browser, and Zoom blocks one in its web client. Croom does not disguise its browser to get around that. The project's rooms use a Google Workspace user; a personal Google account has not been tried.",
      },
      { type: "h2", text: "Install: one command" },
      {
        type: "p",
        text: "On the room computer, signed in as its usual user, with a keyboard or over SSH:",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "That is the whole install. It takes several minutes: it downloads the room software and a browser. The installer writes the room's config itself: one room, no dashboard, no calendar, no TV control. Without a name, the room is named after the machine. To name it, give the first line this ending instead:",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Huddle room\"",
      },
      {
        type: "tip",
        text: "To read the script before you run it as root, clone the repository and run installer/install.sh from there with the same --name option, then restart.",
      },
      { type: "h2", text: "What you see" },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "After the restart, the TV shows Set up this room and an address in large type, such as http://192.168.1.20:8080, with the same address as a QR code beside it.",
          "Open the address on your phone or laptop, or point your phone's camera at the code. This is the room page.",
          "On a new room, the room page shows Get started: Sign in to Google, Add Zoom keys, Choose a Settings PIN, Connect a calendar and Pair the TV. Each row says where it stands now, and a tap opens the screen that does it.",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "If the TV shows nothing new a few minutes after the restart, look at the room software on the room computer:",
      },
      {
        type: "code",
        text: "sudo systemctl status croom\nsudo journalctl -u croom -n 50",
      },
      { type: "h2", text: "The first call" },
      {
        type: "steps",
        items: [
          "With Google Meet: tap Sign in to Google. The first time, you choose a PIN of 4 to 8 digits. Google's sign-in page opens on the TV, your phone becomes a touchpad for it, and Type on the TV brings up a keyboard. Sign in as the room's Google account, then tap Done.",
          "With Zoom: tap Add Zoom keys, then Type the keys. Enter the SDK key and the SDK secret, tap Save the keys, then Restart now.",
          "Under Join with a link, paste a link or type a Zoom meeting ID or a Meet code, and tap Join.",
          "During the call, your phone shows the meeting's controls: mute, camera and Leave.",
        ],
      },
      {
        type: "p",
        text: "A Meet call hosted by someone else may ask its host to let the room in. Zoom meetings on your own account work with the two keys alone; meetings hosted by another account also need Zoom's review of your app. After the room's first call, the TV goes back to its screensaver and Get started leaves the room page, for good.",
      },
      { type: "h2", text: "What to add next" },
      {
        type: "list",
        items: [
          "A calendar, so that the room shows its bookings and Join now: Options, then Settings, then Calendar.",
          "TV control, for power, input, volume and a remote: Options, then TV, then Find TVs.",
          "A table screen: any tablet's browser at the same address.",
          "A door sign: any small screen with a browser at the same address ending in /sign.",
          "The dashboard, to watch several rooms: it is installed on another machine.",
        ],
      },
      { type: "h2", text: "Good to know" },
      {
        type: "warning",
        text: "The room's pages are open on your network, over plain HTTP. Anyone who can reach the room computer on port 8080 can join and leave a meeting from it. Settings is the one part behind the PIN. Put the room on a network you trust.",
      },
      {
        type: "warning",
        text: "To be honest, the project has not yet tried the quick start on real hardware. It is run in a Debian 13 container at every change, up to the address on the TV and Get started on the room page. The room software it installs has run in real rooms on a Raspberry Pi.",
      },
    ],
    faq: [
      {
        q: "Do I need a dashboard, a table screen or a calendar first?",
        a: "No. Each of those is a next step, not something you need before the first call. Everything Get started listed stays under Options, then Settings.",
      },
      {
        q: "Can the room join Microsoft Teams or Webex?",
        a: "No. The room joins Zoom and Google Meet. For another call, join from your own laptop with its camera and microphone.",
      },
      {
        q: "I forgot the Settings PIN. What now?",
        a: "It is reset on the room computer, at its keyboard or over SSH: delete the file /var/lib/croom/settings-pin.json with sudo. The next person to open Settings chooses a new PIN.",
      },
      {
        q: "How do I update the room later?",
        a: "Open Options, then Settings, then Software, or run the installer again. Running it again updates the software and keeps your settings.",
      },
    ],
    updated: "2026-11-29",
  },
  // TRANSLATE: English placeholder
  {
    slug: "meeting-room-settings-updates-rollback-no-terminal",
    topic: "settings-updates",
    title: "How to change a room's settings, update it and roll it back from the table screen",
    metaTitle: "Room Settings, Updates and Rollback from the Table Screen",
    description:
      "Look after a Croom room with no terminal: Settings behind a PIN, saving with an undo, updates that go back by themselves, and Wi-Fi with a safety net.",
    intro:
      "After the install, a Croom room is looked after from its table screen. Options, then Settings holds every room setting that used to take SSH: the config, the keys, the Google sign-in, the checks, the log, restarts, software updates and Wi-Fi. The same pages work in a laptop's browser at the room page's address.",
    body: [
      { type: "h2", text: "The PIN" },
      {
        type: "steps",
        items: [
          "On the table screen, tap Options, then Settings. The first time, it asks you to choose a PIN of 4 to 8 digits and to enter it again.",
          "After that it asks for the PIN, and stays unlocked for 5 minutes after the last thing done in it. The top bar counts down, for example Locks in 4 min.",
          "Tap Lock to end it at once. Leaving Settings for the idle screen or a meeting, or reloading the page, ends it too.",
        ],
      },
      {
        type: "p",
        text: "Five wrong PINs lock the pad for 10 minutes. Security changes the PIN: the current one, then the new one twice. The everyday controls stay outside the PIN: Camera framing, Mic level, the Screensaver, the Door sign's look, the TV remote and Key click.",
      },
      { type: "h2", text: "The pages" },
      {
        type: "list",
        items: [
          "Room: the room's name, location and company, and the time zone.",
          "Calendar: Google Calendar, Microsoft 365 or none, with the chosen one's settings and its key.",
          "Meetings: the platforms, the Zoom SDK keys, and Sign in to Google.",
          "Devices: the speaker, the microphone and the camera, and the camera preset names.",
          "Laptop switch, and AI & dashboard: Laptop mode, auto framing, and the dashboard's address and enrollment token.",
          "Network: a card per device, with Change Wi-Fi.",
          "Check: one button each for Calendar, TV, Laptop switch, Google sign-in, Zoom keys and Dashboard.",
          "Logs: the room software's log, newest first, as All or Warnings and errors.",
          "Software: a card per device, with its version, the newest on GitHub, Update and Reboot.",
        ],
      },
      {
        type: "tip",
        text: "The screens call the room computer the TV Pi and a table screen the Touch Pi, whatever the computers are.",
      },
      { type: "h2", text: "Saving, restarting and the undo" },
      {
        type: "p",
        text: "Every field is checked before anything is written. A refused value says why beside it, and nothing is saved. A setting the room applies at once, such as the booking hours, says Saved. Any other says Saved: applies after a restart, and the page shows Restart now.",
      },
      {
        type: "p",
        text: "After Restart now, the room is watched for 2 minutes. If it does not answer and a saved change was waiting for the restart, the config the room last started with is put back and the room restarts again. The page then says Your last change was undone: the room did not start with it. A change is undone once only. The five versions before each save are kept beside the config file.",
      },
      { type: "h2", text: "Update the room" },
      {
        type: "steps",
        items: [
          "Open Options, then Settings, then Software. Each device has a card with its version, the newest on GitHub and the changes between.",
          "Tap Update on a device's card, or Update all. Update all updates the room computer last, because its update restarts the room.",
          "Follow the progress on the card. The room computer builds the new version beside the running one, then moves to it in one step and restarts the room.",
          "The table screen's Pi installs the new version and restarts by itself. A door sign panel set up as its device owner installs the newest release of its app without asking.",
        ],
      },
      {
        type: "p",
        text: "Versions are commits of the main branch on GitHub. The room computer asks GitHub for the newest one, without an account, and keeps the answer 10 minutes. When GitHub does not answer, Software says Can't check for updates right now, and everything else works. An update is refused during a meeting, and while a saved change waits for a restart: Restart now first, then update.",
      },
      { type: "h2", text: "What goes back by itself, and Switch back to" },
      {
        type: "list",
        items: [
          "The room computer: if the room does not answer within 3 minutes of an update, it goes back to the version before, restarts, and says the update was undone because the room did not start with it.",
          "A build that fails, or is cut off by the power, never touched the running version.",
          "The table screen's Pi: if it has not checked in with the new version within 5 minutes of its restart, it switches back and restarts again.",
          "The door sign panel: there is no going back, because Android installs only a newer version.",
        ],
      },
      {
        type: "p",
        text: "The room computer keeps the two newest versions. Switch back to, on its card, goes to the one before by hand.",
      },
      { type: "h2", text: "Wi-Fi with a safety net" },
      {
        type: "p",
        text: "Change Wi-Fi on a device's card moves that device to another network. The device keeps the network it is on, joins the new one, and within 90 seconds must do its job there: a table screen or a door sign must reach the room computer, and the room computer its gateway and its table screen. Otherwise it goes back to the old network and says why. WPA-Enterprise and WEP networks are refused, and so is a Wi-Fi change during a meeting.",
      },
      { type: "h2", text: "When a terminal is still needed" },
      {
        type: "p",
        text: "The first install is a command, and a forgotten PIN is reset only at the room computer, at its keyboard or over SSH. No restart is needed: the next person to open Settings chooses a new PIN.",
      },
      {
        type: "code",
        text: "sudo rm /var/lib/croom/settings-pin.json",
      },
      {
        type: "warning",
        text: "To be honest about testing: saving and the undo, software updates and rollback, and Wi-Fi with its safety net are tested against stand-ins for the system's own tools, GitHub and Android, not yet on a room's own devices. The Settings pages are plain HTTP on the office network, so the PIN and an uploaded key cross it unencrypted.",
      },
    ],
    faq: [
      {
        q: "What if an update breaks the room?",
        a: "The room computer goes back by itself: if the room does not answer within 3 minutes, it returns to the version before and restarts. You can also go back by hand with Switch back to on its card. A door sign panel's app update cannot be undone.",
      },
      {
        q: "Can I update during a meeting?",
        a: "No. Restart, reboot, update, Wi-Fi changes and the Google sign-in are refused during a meeting, with the words Leave the meeting first. Before it moves to a new version, an update also waits for a meeting in progress to end, up to 30 minutes.",
      },
      {
        q: "Do the same pages work from a laptop?",
        a: "Yes. Open the room page's address, for example http://10.0.0.21:8080, in a laptop's browser on the office network, then Options, then Settings. It is easier for pasting keys. Only the on-screen keyboard is missing.",
      },
      {
        q: "Who can open Settings?",
        a: "Anyone on the network who knows the PIN. The rest of the room page takes no sign-in. Five wrong PINs lock the pad for 10 minutes.",
      },
      {
        q: "Does this work when the room computer is a PC?",
        a: "The same pages are there. A software update from Settings has not been verified on a PC, and Network may say the PC's network is set up another way. If the TV stays blank after an update on a PC, run the installer again.",
      },
    ],
    updated: "2026-11-29",
  },
];
