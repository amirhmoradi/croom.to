import type { SiteCopy } from "@/lib/site-copy";

export const SITE_JA: SiteCopy = {
  ui: {
    langMenu: "言語を選ぶ",
    share: "共有",
    shareCopied: "リンクをコピーしました",
    shareLang: (name: string) => `このサイト（${name}）へのリンクをコピー`,
    breadcrumb: "パンくずリスト",
    /** On the small pages that send an address of the previous site to its new place. */
    moved: "このページは移動しました。",
  },
  nav: {
    guides: "ガイド",
    compare: "比較",
    hardware: "ハードウェア",
    why: "なぜ Croom？",
    privacy: "プライバシー",
    contact: "お問い合わせ",
    menu: "メニュー",
    close: "メニューを閉じる",
    github: "GitHub",
    githubLabel: "GitHub の Croom",
    /** The name in a few words, under the logo in the navigation bar. */
    nameShort: "自分で持てる会議室",
  },
  hero: {
    title: "Raspberry Pi で動く会議室",
    lead: "部屋に入って Join now（今すぐ参加）を押せば、通話がテレビに映ります。Croom は、Zoom と Google Meet の会議室のための、無料のオープンソースソフトウェアです。自分で所有するハードウェアで動きます。",
    pills: ["無料・オープンソース", "Croom のアカウント不要", "自分のネットワークで動く", "Zoom と Google Meet"],
    ctaSetup: "会議室をセットアップする",
    ctaCode: "GitHub でコードを見る",
    tableAlt: "Room 1 のテーブルの画面。6分後に始まるミーティングと Join now ボタンがあり、その横に今日の予約が並んでいます。",
    signAlt: "Room 1 のドアサイン。赤い In use（使用中）のチップと今日の予約が表示されています。",
    chipsLabel: "ドアサインが示す3つの状態",
    chips: { free: "空き", soon: "まもなく開始", busy: "使用中" },
  },
  /** The marks of every grid and table: what works, what is only tested against a stand-in, what is not there. */
  marks: {
    works: "動作します",
    partly: "一部のみ",
    standIn: "模擬環境のみ",
    notYet: "未対応",
    yes: "はい",
    no: "いいえ",
    legendTitle: "マークの意味",
    legend: {
      works: "実際の会議室で動いた実績があります。",
      partly: "動作しますが、制限があります。",
      standIn: "コンテナの中か、模擬の機器やサービスを相手にテストしたものです。実物ではまだ試していません。",
      notYet: "まだ作られていないか、対応していません。",
    },
  },
  landing: {
    startTitle: "会議室を1つ、3ステップで",
    startLead: "ダッシュボードも、テーブルの画面も、編集するファイルもいりません。",
    needsLabel: "必要なもの",
    /** Four things, each under its picture: the room computer, the TV, the camera, the phone. */
    needs: ["Raspberry Pi または PC", "テレビ", "マイク付きの USB カメラ", "自分のスマートフォンかノートパソコン"],
    /** Three steps: the command, the TV, the phone. */
    start: [
      { title: "コマンドを1つ実行する", body: "会議室のコンピューターで実行します。そのあと再起動します。" },
      { title: "テレビでアドレスを読む", body: "テレビに、会議室のページの場所が QR コード付きで表示されます。" },
      { title: "スマートフォンで開く", body: "そこで Get started に沿って進め、最初の通話に参加します。" },
    ],
    startCommandLabel: "インストールコマンド",
    startTvAlt: "新しい会議室のテレビ。Set up this room と書かれていて、会議室のページのアドレスが大きな文字で表示され、その横に QR コードがあります。",
    startPhoneAlt: "スマートフォンで開いた会議室のページ。Get started のリスト：Sign in to Google、Add Zoom keys、Choose a Settings PIN、Connect a calendar、Pair the TV。",
    firstCallTitle: "最初の通話には、次のどちらかが必要です",
    firstCall: ["会議室用の Google アカウント。Google Meet に参加するためです。", "Zoom Meeting SDK アプリの鍵。Zoom に参加するためです。"],
    startNote: "正直に言うと、プロジェクトはこのクイックスタートを、実機ではまだ試していません。変更のたびに、Debian 13 のコンテナの中で実行しています。",
    startMore: "すべての手順を1ページで",
    roomTitle: "会議室を構成するもの",
    room: {
      caption: "会議室のコンピューターは、テレビとカメラにケーブルでつながっています。ほかの画面はネットワーク経由でつながり、どれもなくてもかまいません。",
      wired: "ケーブル接続",
      network: "自分のネットワーク",
      optional: "オプション",
      talksTo: "通信する相手",
      computer: {
        title: "会議室のコンピューター",
        body: "テレビの裏に置く Raspberry Pi または PC です。誰かが Join now を押すと、通話に参加します。",
      },
      tv: {
        title: "テレビ",
        body: "ミーティングを映し、ミーティングのないときはスクリーンセーバーを映します。",
        alt: "ミーティングのないときのテレビ：会議室の名前、時刻、6分後に始まる次のミーティング。",
      },
      camera: { title: "カメラ、マイク、スピーカー", body: "USB カメラとスピーカーフォンなら、どれでも使えます。" },
      table: {
        title: "テーブルの画面",
        body: "Join now、ミーティング中の操作ボタン、そして PIN で守られたすべての設定。タブレットでも、ブラウザがあれば何でも使えます。",
        alt: "Zoom ミーティング中のテーブルの画面：Mute、Turn camera off、Raise hand、Reactions、カメラの操作、スピーカーの音量、赤い Leave ボタン。",
      },
      sign: {
        title: "ドアサイン",
        body: "空いていれば緑、予約の10分前からはアンバー（琥珀色）、使用中は赤。",
        alt: "会議室が使用中のときのドアサイン：端に沿った赤い帯、赤い In use（使用中）のチップ、今日の予約。",
      },
      dashboard: { title: "ダッシュボード", body: "すべての会議室をひと目で確認できます。自分で用意したコンピューターで動かします。" },
    },
    trustTitle: "会議室とミーティングのあいだに、何もはさまりません",
    trust: [
      { title: "Croom のサーバーはありません", body: "会議室が通信する相手は、Zoom、Google、そしてあなた自身のダッシュボードです。" },
      { title: "Croom のアカウントもライセンス料も不要", body: "部屋ごと、月ごと、利用者ごとの支払いはありません。" },
      { title: "コードはすべて公開", body: "Apache 2.0 ライセンスのもと、1つのリポジトリにまとまっています。" },
      { title: "鍵は会議室の中に", body: "端末の中に保存され、会議室専用のユーザーだけが読めます。" },
    ],
    featuresTitle: "できること",
    features: [
      { title: "Zoom に、正式な方法で", body: "Croom は、ブラウザを偽装するのではなく、Zoom 自身の Meeting SDK を通して参加します。" },
      { title: "Google Meet に、会議室自身として", body: "各会議室は専用の Google Workspace ユーザーとして参加するので、Meet に受け入れられます。" },
      { title: "ドアの前で予約", body: "会議室の画面にある Use now（今すぐ使う）、Book（予約）、Cancel（取り消し）、End now（今すぐ終了）の操作は、会議室のカレンダーに書き込まれます。" },
      { title: "テレビも会議室の一部", body: "Croom はネットワーク上のテレビを見つけ、ミーティングの前に電源を入れます。テーブルの画面は、リモコンとタッチパッドになります。" },
      { title: "全員が映るカメラ", body: "パン、チルト、ズーム、3つのプリセット、そして Frame people（全員を画面に収める）。向きを動かせるカメラが対象です。" },
      { title: "ターミナルなしで設定", body: "鍵、動作チェック、ログ、Wi-Fi、Google へのサインインは、PIN で守られたテーブルの画面にあります。" },
      { title: "失敗したら自分で元に戻る更新", body: "会議室はテーブルの画面から更新できます。更新後に正常な状態で立ち上がらなければ、自動で元に戻ります。" },
      { title: "ノートパソコンも歓迎", body: "Webex の通話や、会議室が参加できない Teams ミーティングには Laptop mode（ノートパソコンモード）を使います。会議室のカメラとテレビを、テーブルのノートパソコンに貸し出します。" },
    ],
    worksTitle: "いま動くもの、まだ動かないもの",
    works: {
      /** Four groups, in the order of WORKS (lib/works.ts), each with as many rows. A row with nothing to add has no note. */
      groups: [
        {
          title: "ミーティング",
          rows: [
            { name: "Zoom（自分のアカウント）" },
            { name: "Zoom（ほかのアカウントが主催）", note: "自前の Meeting SDK アプリが Zoom の審査に通っている必要があります。実際のミーティングでは、まだ検証できていません。" },
            { name: "Google Meet", note: "会議室は専用の Google アカウントでサインインします。試したのは Google Workspace のアカウントだけです。" },
            { name: "Jitsi Meet（自分で指定したサーバー）", note: "コンテナの中で自前でホストしたサーバーを相手に試しました。実際の会議室ではまだ試していません。" },
            { name: "Microsoft Teams", note: "Azure Communication Services を通して参加します。組織が用意し、費用を払います。模擬のライブラリを相手にテストしただけで、実際のミーティングでは試していません。" },
            { name: "Webex", note: "Laptop mode を使ってください。" },
          ],
        },
        {
          title: "カレンダー",
          rows: [
            { name: "Google カレンダー", note: "予約の表示、参加、予約ができます。Google Workspace が必要です。" },
            { name: "Microsoft 365", note: "予約の表示と参加ができます。会議室が会議室メールボックスへの書き込みを許可されていれば、会議室の画面から予約できます。" },
            { name: "カレンダーなし", note: "リンクかミーティング ID で参加します。" },
          ],
        },
        {
          title: "会議室のコンピューター",
          rows: [
            { name: "Raspberry Pi 5" },
            { name: "Raspberry Pi 4（4 GB）" },
            { name: "Debian 13 または Ubuntu 24.04 LTS の PC", note: "インストールはコンテナの中で検証しています。ノートパソコンへの切替は使えません。" },
          ],
        },
        {
          title: "テーブルからのテレビの操作",
          rows: [
            { name: "LG webOS" },
            { name: "Samsung Tizen" },
            { name: "Sony Bravia" },
            { name: "Roku TV" },
            { name: "Fire TV" },
            { name: "Google TV" },
          ],
        },
      ],
      tvNote: "HDMI の画面ならどれでもミーティングを映せます。テーブルから操作できるのは、この6種類です。",
      network: "会議室のページは、あなたのネットワーク上で、サインインなしで開かれています。PIN で守られているのは Settings（設定）だけです。ページは、暗号化なしの HTTP と HTTPS の両方で応答します。会議室ごとに独自の認証局があり、画面は、その認証局を信頼してはじめて保護されます。ドアサインのアプリは、まだ HTTPS を使っていません。また、HTTPS は実機ではまだ試していません。会議室は信頼できるネットワークに置いてください。",
      closing: "正直に言うと、Croom はまだ若いプロジェクトです。その大部分は、もとになったフォークで、Raspberry Pi を使って実際の会議室で作られ、運用されてきました。このプロジェクト自身は、まだ実機で検証していません。",
    },
    faqTitle: "よくある質問",
    faq: [
      { q: "Croom は本当に無料ですか？", a: "はい。ソフトウェアは無料で、Apache 2.0 ライセンスのオープンソースです。費用がかかるのはハードウェアです。Croom のアカウントも、サブスクリプションも、有料プランもありません。" },
      { q: "どのアカウントが必要ですか？", a: "Croom のアカウントは必要ありません。Google Meet に参加するには、会議室専用の Google アカウントが必要です。プロジェクトの会議室では Google Workspace のユーザーを使っていて、個人のアカウントは試していません。Zoom に参加するには、Zoom の開発者アカウントで作った Meeting SDK アプリの鍵が必要です。Jitsi Meet に参加するには、Settings（設定）に自分のサーバーの名前を入れておく必要があります。サーバーがトークンを求めないかぎり、アカウントは必要ありません。会議室の画面からの予約には、会議室が書き込めるカレンダーが必要です。Google Workspace か、Microsoft 365 の会議室メールボックス（模擬のサービスを相手にテストしただけ）です。" },
      { q: "会議室が音を聞いたり、録画したりすることはありますか？", a: "いいえ。カメラとマイクを使うのはミーティングだけで、ミーティング自身のページの中でしか使われません。Croom は何も録画せず、文字起こしもせず、どこにも送信しません。" },
      { q: "オフィスのネットワークに置いても安全ですか？", a: "会議室のページは、同じネットワークにいる人なら誰でも開けます。テーブルの画面やドアサインにサインインがいらないようにするためです。Settings（設定）は PIN で守られています。ページは、暗号化なしの HTTP と HTTPS の両方で応答します。HTTPS は、会議室自身の認証局が発行した証明書を使います。その認証局を信頼する画面は、ネットワークを盗聴する人から守られます。これは、実機ではまだ試していません。プリンターと同じように、会議室は信頼できるネットワークに置いてください。" },
    ],
    guidesTitle: "ガイド",
    guidesAll: "ガイド一覧",
    originTitle: "フランスで、公開の場で作られています",
    originBody: "Croom は、ミーティングを売る会社から会議室まで借り続けるのをやめるために始まりました。使う人たち自身が作っています。",
    originBy: "開発：",
    supportTitle: "より良くするために力を貸してください",
    supportBody: "私たちがまだ試していないテレビ、カメラ、パネルで Croom を動かしてみましたか？結果を教えてください。",
    supportIssue: "Issue を作成する",
    supportContributing: "コントリビューションガイドを読む",
    cta: "会議室をセットアップする",
    backHome: "ホームに戻る",
  },
  hardware: {
    title: "Croom の会議室に必要なハードウェア",
    lead: "Croom はソフトウェアです。部品は自分で購入しますが、その多くは手持ちの機器でかまいません。",
    needTitle: "必要なもの",
    /** Two lists of four, each line under its picture: one room, then what several rooms add. */
    one: {
      title: "会議室1つ",
      note: "最初の通話には、これで足ります。",
      items: [
        "Raspberry Pi 4（4 GB）か Pi 5、または PC",
        "テレビ、または HDMI の画面",
        "マイク付きの USB カメラ",
        "リモコン代わりの、自分のスマートフォンかノートパソコン",
      ],
    },
    fleet: {
      title: "複数の会議室",
      note: "会議室ごとに、必要なものを加えます。",
      items: [
        "テーブルの画面：タブレット、またはタッチディスプレイを付けた2台目の Raspberry Pi",
        "ドアサイン：ブラウザのある小さな画面なら何でも",
        "ダッシュボード：Docker が動く 64 ビットのコンピューターなら何でも",
        "会議室ごとの設定ファイル",
      ],
    },
    firstCall: "最初の通話には、このほかに、会議室専用の Google アカウントか、Zoom Meeting SDK アプリの鍵が必要です。",
    tableTitle: "基準となる会議室",
    tableLead: "Croom が作られ、運用されてきた会議室の構成と、それぞれの場所でほかに使えるものです。",
    colPart: "部品",
    colReference: "基準の会議室で使うもの",
    colOther: "ほかに使えるもの",
    /** Seven rows: room device, camera and sound, TV, table screen, door sign, dashboard, Laptop mode. */
    rows: [
      {
        part: "ルーム端末",
        reference: "Raspberry Pi 5、またはメモリ 4 GB の Raspberry Pi 4。デスクトップ付きの Raspberry Pi OS 64 ビット版（Bookworm または Trixie）で動かします。",
        other: "Debian 13 または Ubuntu 24.04 LTS を、デスクトップなしでインストールした PC（x86-64）。検証したのはコンテナの中だけで、実機の PC ではまだ確認していません。",
      },
      {
        part: "カメラ、マイク、スピーカー",
        reference: "Logitech MeetUp。Croom のカメラ操作は、この機種をもとに作られました。",
        other: "USB カメラとスピーカーフォンなら、どれでもミーティングに参加できます。パン、チルト、ズームと Frame people には、向きを動かせるカメラが必要です。",
      },
      {
        part: "テレビ",
        reference: "LG webOS または Samsung Tizen のスマートテレビ。テーブルから電源を入れ、入力を切り替え、音量を調整できます。",
        other: "Sony Bravia、Roku TV、Fire TV、Google TV：下の表を見てください。それ以外の HDMI の画面でもミーティングは映せますが、テーブルからの操作はできません。",
      },
      {
        part: "テーブルの画面",
        reference: "10.1 インチのタッチディスプレイを付けた、2台目の Raspberry Pi。",
        other: "ブラウザのあるタブレットやノートパソコンなら何でも。または、Debian 13 を入れたタッチ画面付きの PC。こちらは、コンテナの中でだけ検証しています。",
      },
      {
        part: "ドアサイン",
        reference: "Android 14 を搭載した SMT1019 PoE 壁掛けパネルで、Door Sign アプリを動かします。LED バーが状態の色で光ります。",
        other: "ブラウザのある小さな画面なら何でも。LED バーがあるのは壁掛けパネルだけです。",
      },
      {
        part: "ダッシュボード",
        reference: "メモリ 4 GB 以上の Raspberry Pi 4 または 5 を、専用に1台。",
        other: "Docker が動く 64 ビットのコンピューターなら何でも。または Kubernetes。その場合に使う Helm チャートは、実際のクラスターにインストールしたことが一度もありません。会議室が1つだけなら、ダッシュボードは必要ありません。",
      },
      {
        part: "Laptop mode",
        reference: "ATEN US234 USB 切替器と、Raspberry Pi に配線したリレー。PC では、ノートパソコンへの切替は使えません。",
        other: "会議室での通話がすべて Zoom、Google Meet、自分の Jitsi Meet サーバーのどれかなら、なくてもかまいません。",
      },
    ],
    tvTitle: "テーブルから操作できるテレビ",
    tvLead: "HDMI の画面ならどれでもミーティングを映せます。次の6種類は、ネットワーク経由で、テーブルから電源を入れて操作することもできます。",
    costTitle: "費用について",
    costParas: [
      "ソフトウェアは無料です。部屋ごと、月ごと、利用者ごとのライセンスはなく、有料プランもありません。",
      "費用がかかるのはハードウェアで、支払いは一度きりです。費用のページでは、すべての部品を価格とともに挙げ、合計をライセンス制の会議室システムと比べています。",
    ],
  },
  /** The table of TV brands (the hardware page and the TV guide). The brands' names are in lib/tv-brands.ts. */
  tvGrid: {
    caption: "テレビの種類ごとに、テーブルからできること",
    colTv: "テレビ",
    colOn: "電源オン",
    colInput: "入力切替",
    colVolume: "音量",
    colPointer: "テレビのポインター",
    colTested: "テスト",
    samsungInput: "Input は、テレビ自身の入力切替メニューを開きます。",
    tested: "この6種類のどれも、このプロジェクトでは実機のテレビで動かしたことがありません。それぞれの会議室が、最初に使うときに自分のテレビで確かめることになります。",
  },
  why: {
    title: "Croom がある理由",
    lead: "会議室は、自分で所有するハードウェアで、どんなミーティングにも使えるべきです。",
    sections: [
      {
        title: "会議室は、ひとつのプラットフォームのものではありません",
        paras: [
          "会議室システムの多くは、ミーティングのサービスを売る会社が販売しています。1部屋あたり数十万円規模の費用がかかり、そのうえ毎月ライセンス料がかかります。しかも、会議室をひとつのプラットフォームに縛りつけます。",
          "私たちは、それは逆だと考えます。会議室はあなたのものです。招待されたミーティングに参加できるべきです。",
        ],
      },
      {
        title: "Raspberry Pi で十分です",
        paras: [
          "ビデオ会議に参加するのは、重い処理ではありません。テレビの裏の Raspberry Pi でこなせます。マイク付きのカメラと、テーブルの上のブラウザを加えれば、会議室のできあがりです。",
        ],
      },
      {
        title: "公開されているから、読めて、直せます",
        paras: [
          "会議室にはカメラとマイクがあります。その裏で動くソフトウェアが何をしているのか、読めるべきです。Croom のコードは、Apache 2.0 ライセンスのもとですべて公開されています。",
          "会議室に合わないところがあれば、自分で変えることも、変えられる人に頼むこともできます。ベンダーを待つ必要はありません。",
        ],
      },
      {
        title: "正直に言うと、まだ若いプロジェクトです",
        paras: [
          "Croom は、Webex にはまだ参加できません。実際の Teams ミーティングに参加したこともありません。Teams への参加は、模擬のライブラリを相手にテストしただけです。会議室のページにはサインインがいりません。また、HTTPS が守るのは、会議室自身の認証局を信頼する画面だけです。そのため、会議室は信頼できるネットワークに置く必要があります。",
          "Croom の大部分は、Raspberry Pi を使って実際の会議室で作られ、運用されてきました。このプロジェクト自身は、まだ実機で検証していません。新しい部分は、コンテナの中か、模擬の機器やサービスを相手にしたテストしかしていません。クイックスタート、会議室のコンピューターとしての PC、テレビの操作、Microsoft 365 のカレンダー、Jitsi Meet です。どれがどちらにあたるかは、ホームページにマークで示しています。",
        ],
      },
      {
        title: "誰が作っているのか",
        paras: [
          "Croom は、Amir Moradi がフランスで、公開の場で作っています。変更はすべて公開されています。",
          "Croom は、ほかの人たちの仕事の上に成り立っています。その人たちへの謝辞は、リポジトリにあります。会議室をセットアップして、結果を教えてください。あなたも Croom を作るひとりになります。",
        ],
      },
    ],
  },
  privacy: {
    title: "プライバシーとセキュリティ",
    updated: "2026年11月30日更新",
    lead: "このウェブサイトは、あなたについて何も保存しません。Croom の会議室の裏に、クラウドはありません。ここでは、それぞれが何をするのかを説明します。",
    /** The first section is shown in a highlighted box. */
    sections: [
      {
        title: "このウェブサイト",
        items: [
          "クッキーを一切設定しません。",
          "アクセス解析も、広告も、トラッキングもありません。",
          "ほかのサイトからは何も読み込みません。フォント、画像、スクリプトは、すべて croom.to から届きます。",
          "ブラウザに保存するのは1つだけ、あなたが選んだ言語です。ほかには何も保存しません。",
        ],
      },
      {
        title: "お問い合わせフォーム",
        paras: [
          "お問い合わせフォームは、入力された内容と送信した時刻を、プロジェクトのメンテナーに送ります。それ以外は何も付け加えません。クッキーも、識別子も、ブラウザについての情報もありません。",
          "送信は contact.croom.to にある小さな中継サーバーを経由します。croom.to 以外でこのウェブサイトが接続を許されているアドレスはここだけで、接続するのは「メッセージを送信」を押したときだけです。",
        ],
      },
      {
        title: "会議室の通信先",
        paras: [
          "Croom のサーバーも、アカウントも、テレメトリー（利用状況の送信）もありません。会議室が私たちに何かを報告することはありません。通信する相手は次のとおりです。",
        ],
        items: [
          "Zoom：Zoom ミーティングに参加するため。",
          "Google：会議室のカレンダーと Google Meet のため。",
          "Jitsi Meet サーバー：サーバーを指定した場合だけ。会議室は、ミーティングのページをそのサーバーから読み込みます。ほかのサーバーからは読み込みません。",
          "Microsoft：会議室が Microsoft 365 のカレンダーを読み取る場合だけ。",
          "あなた自身のダッシュボード：運用している場合。",
          "GitHub：Croom の新しいバージョンを確認するため。",
          "ESPN の公開フィード：ドアサインでアメリカンフットボールのスコア表示をオンにした場合だけ。初期設定ではオフです。",
        ],
      },
      {
        title: "カメラとマイク",
        paras: [
          "カメラとマイクを使うのはミーティングだけで、ミーティング自身のページの中でしか使われません。Croom は何も録画せず、文字起こしもせず、どこにも送信しません。",
          "SMT1019 壁掛けパネルでは、Door Sign アプリを UniFi Protect 用のカメラとして動かすこともできます。初期設定ではオフで、あなたがオンにするまでオフのままです。",
        ],
      },
      {
        title: "ネットワークの中で",
        paras: [
          "会議室のページは、同じネットワークにいる人なら誰でも開けます。これは意図した設計です。テーブルの画面にもドアサインにも、サインインはいりません。",
          "これは同時に、ルーム端末のポート 8080 に届く人なら誰でも、ミーティングを操作でき、そのタイトル、リンク、参加者を読めるということでもあります。4〜8桁の PIN で守られているのは Settings（設定）だけです。",
          "端末の通信は、暗号化なしの HTTP と HTTPS です。HTTPS のために、会議室はそれぞれ、外部のサービスを使わずに独自の認証局を作ります。その認証局を信頼する画面は、会議室と暗号化して通信します。信頼していない画面には、ブラウザの警告が表示されます。ドアサインのアプリは、今も暗号化なしの HTTP を使います。また、HTTPS は実機ではまだ試していません。プリンターと同じように、会議室は信頼できるネットワークに置いてください。",
          "ダッシュボードの通信も、暗号化なしの HTTP です。自分で用意したリバースプロキシを使えば、その手前に TLS と組織のサインインを置けます。ただし、それでポート 8080 の会議室のページが守られるわけではありません。",
        ],
      },
      {
        title: "鍵",
        paras: [
          "カレンダーの鍵、Zoom の鍵、テレビのペアリングの鍵、そして会議室自身のダッシュボード用の鍵はルーム端末の中にとどまり、会議室専用のユーザーだけが読めます。私たちに送られることはありません。送る先がそもそもないからです。",
        ],
      },
      {
        title: "自分で確かめる方法",
        items: [
          "ソースコードは公開されています。会議室のソフトウェア、ドアサインのアプリ、ダッシュボード、そしてこのウェブサイトです。",
          "通信を観察できるネットワークに会議室を置き、どこに接続するかを見てください。",
          "このウェブサイトのセキュリティポリシーは、ブラウザが croom.to とお問い合わせ用の中継サーバー以外に接続することを禁じています。",
        ],
      },
    ],
    source: "ソースコード",
  },
  contact: {
    title: "お問い合わせ",
    lead: "質問、ハードウェアについてのメモ、アイデアはありますか？Croom のメンテナーにお送りください。",
    required: "必須",
    name: "お名前",
    namePlaceholder: "あなたのお名前",
    email: "メールアドレス",
    emailPlaceholder: "you@example.com",
    type: "ご用件",
    typePlaceholder: "1つ選んでください",
    /** The six values the relay accepts, in the order of the list. */
    types: {
      general: "一般的な質問",
      technical: "技術サポート",
      enterprise: "企業での導入のご相談",
      partnership: "パートナーシップ",
      contribution: "プロジェクトへの貢献",
      other: "その他",
    },
    organization: "組織名",
    organizationPlaceholder: "会社や団体の名前",
    subject: "件名",
    subjectPlaceholder: "ひとことで",
    message: "メッセージ",
    messagePlaceholder: "詳しくお聞かせください",
    check: (a: number, b: number) => `セキュリティチェック：${a} + ${b} はいくつですか？`,
    checkPlaceholder: "答え",
    checkHelp: "自動送信のスパムを防ぐためのものです。",
    submit: "メッセージを送信",
    sending: "送信中…",
    note: "このフォームは、入力された内容をプロジェクトのメンテナーに送ります。それ以外は何も送りません。",
    successTitle: "メッセージを送信しました",
    successBody: "お問い合わせありがとうございます。メールでお返事します。",
    errorTitle: "メッセージを送信できませんでした",
    errorCheck: "セキュリティチェックの答えが違います。新しい問題を表示しました。",
    errorGeneric: "途中で問題が起きました。しばらくしてからもう一度お試しいただくか、下記のほかの方法をご利用ください。",
    otherTitle: "そのほかの連絡方法",
    discussionsTitle: "GitHub Discussions",
    discussionsBody: "Croom についての質問、アイデア、雑談を、公開の場で。",
    issuesTitle: "問題を報告する",
    issuesBody: "不具合を見つけたとき、または私たちが試していないハードウェアを使ってみたときは、GitHub で Issue を作成してください。",
  },
  guidesUi: {
    title: "ガイド",
    lead: "会議室を順を追ってセットアップします。Raspberry Pi、カレンダー、Zoom、Google Meet、Jitsi Meet、ドアサイン、テレビ、ダッシュボード。",
    read: "ガイドを読む",
    faqTitle: "よくある質問",
    related: "あわせて読みたい",
    cta: "GitHub で Croom を入手する",
    ctaNote: "無料・オープンソース。Croom のアカウントは不要で、部屋ごとの料金もありません。",
    updated: (date: string) => `${date} 更新`,
    allGuides: "ガイド一覧",
  },
  compareUi: {
    title: "Croom とほかの会議室システムの比較",
    lead: "よく使われている会議室システムとの比較を、事実を確認したうえで、わかりやすい言葉でまとめました。1部屋にかかる費用、参加できるミーティング、そしてほかのシステムのほうが向いている場合まで。",
    read: "比較を読む",
    verdictTitle: "まとめ",
    tableTitle: "比較表",
    criterion: "項目",
    edgeCroom: "Croom が有利",
    edgeOther: (name: string) => `${name} が有利`,
    chooseOther: (name: string) => `${name} が向いている場合`,
    chooseCroom: "Croom が向いている場合",
    sourcesTitle: "出典",
    checked: (date: string) =>
      `${date}に各社の公開ページで確認した情報です。製品は変わることがあります。古い情報があれば GitHub でお知らせください。修正します。`,
    disclosure: "この比較は Croom を作っている人たちが書いています。事実に基づき公平であるよう努め、ほかの製品についての記述には、すべて出典へのリンクを付けています。",
    allComparisons: "すべての比較",
    related: "ほかの比較",
  },
  footer: {
    tagline: "Raspberry Pi で動く会議室。無料のオープンソースです。",
    /** One line that explains the name. */
    name: "Croom：自分で持てる会議室（conference room）",
    builtBy: "フランスで開発：",
    icons: "アイコン",
    typeface: "書体",
    /** A small link to the repository's ACKNOWLEDGEMENTS.md: the site itself names nobody else. */
    acknowledgements: "謝辞",
    source: "ソースコード",
    /** Followed by a link to Cachety. */
    licenseSite: "サイトのコードは AGPL-3.0、ベースは",
    licenseCroom: "Croom 本体は Apache-2.0",
  },
  notFound: {
    message: "このページは存在しません。",
    back: "Croom に戻る",
  },
};
