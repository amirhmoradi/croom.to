import type { Comparison } from "./types";

// Japanese comparison pages (ja): a faithful translation of lib/compare/en.ts.
// Plain text only: no links, no HTML, no markdown.
// Every claim about another product comes from that vendor's own public pages,
// listed in `sources` and read on the `checked` date. Nothing is added to the
// English text and nothing is softened. No price is quoted.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-30";

// The cells about Croom that the English pages repeat word for word.
const C = {
  what: "テレビの裏の Raspberry Pi または PC に自分でインストールする、オープンソースソフトウェア（Apache License 2.0）。",
  fee: "ライセンスなし、Croom のアカウントなし、料金なし。",
  hardware: "Raspberry Pi 4（4 GB）または Pi 5、あるいは PC。PC へのインストールは、コンテナの中でだけ検証しています。任意の USB カメラとスピーカーフォン、任意の HDMI 画面。",
  zoom: "Zoom の Meeting SDK を通して参加します。自分の Zoom アカウントのミーティングは動作します。ほかのアカウントが主催するミーティングには、Zoom の審査で承認された自前の Meeting SDK アプリが必要です。",
  meet: "会議室は、専用の Google Workspace ユーザーとしてサインインした状態で参加します。ミュート、カメラ、字幕、レイアウト、チャット、主催者の操作をテーブルから行えます。",
  laptop: "非対応。代わりに、Laptop mode が会議室のカメラ、スピーカーフォン、テレビをテーブルのノートパソコンに貸し出します。",
  teams: "Azure Communication Services を通して、外部の参加者として参加します。Azure Communication Services は組織が自分で用意し、費用も払います。ミーティングの主催組織がゲストを受け入れる場合に限ります。模擬のライブラリを相手にテストしただけで、実際の Teams ミーティングでは一度も試していません。それ以外の通話では、Laptop mode が会議室のカメラ、スピーカーフォン、テレビをテーブルのノートパソコンに貸し出します。",
  teamsWebex: "Webex：非対応。Teams：Azure Communication Services を通して、外部の参加者として参加します。Azure Communication Services は組織が自分で用意し、費用も払います。ミーティングの主催組織がゲストを受け入れる場合に限ります。模擬のライブラリを相手にテストしただけで、実際の Teams ミーティングでは一度も試していません。それ以外の通話では、Laptop mode が会議室のカメラ、スピーカーフォン、テレビをテーブルのノートパソコンに貸し出します。",
  calendar: "Google カレンダー、または Microsoft 365 の会議室メールボックス。会議室の画面から予約できます。Microsoft 365 のほうは、模擬のサービスを相手にテストしただけです。",
  management: "自分でホストするダッシュボード。会議室のページは、ローカルネットワーク上の誰にでも、サインインなしで開かれています。PIN で守られているのは Settings だけです。ページは、暗号化なしの HTTP と、会議室自身の認証局を使う HTTPS で応答します。この認証局は、画面ごとに信頼させる必要があります。",
  support: "なし。ベンダーのサポートも、認定も、保証もない、若いコミュニティプロジェクトです。このプロジェクト自身は、まだ実機で検証していません。",
  servers: "Croom のサーバー、アカウント、テレメトリーはありません。会議室が通信する相手は、Zoom、Google、自分のダッシュボード、GitHub です。Jitsi Meet サーバーを指定した場合は、そのサーバーとも通信します（Jitsi Meet への参加は、模擬のサーバーと、コンテナの中で自前でホストしたサーバーを相手にテストしたもので、実際の会議室ではまだ試していません）。",
  serversShort: "Croom のサーバー、アカウント、テレメトリーはありません。会議室が通信する相手は、Zoom、Google、自分のダッシュボード、GitHub です。Jitsi Meet サーバーを指定した場合は、そのサーバーとも通信します。",
};

export const COMPARISONS_JA: Comparison[] = [
  // ───────────────────────────── Zoom Rooms ─────────────────────────────
  {
    slug: "croom-vs-zoom-rooms",
    competitor: "zoom-rooms",
    competitorName: "Zoom Rooms",
    competitorUrl: "https://www.zoom.com/en/products/zoom-rooms/",
    title: "Croom と Zoom Rooms の比較：Zoom Rooms のライセンスを契約するか、Raspberry Pi で会議室を作るか",
    metaTitle: "Croom と Zoom Rooms の比較：オープンソースの代替",
    description:
      "Zoom Rooms は部屋ごとのライセンス制で、Zoom、Teams、Meet、Webex に参加できます。Croom は無料で、Raspberry Pi で動き、Zoom と Meet に参加します。公平な比較です。",
    intro:
      "Zoom Rooms は、Zoom 自身による会議室用ソフトウェアです。部屋ごとにライセンスが必要で、Zoom Rooms アプライアンス（専用機器）、または Windows か Mac のコンピューターで動かします。Croom は、Raspberry Pi を Zoom と Google Meet 用の会議室システムに変える、無料のオープンソースソフトウェアです。どちらも同じニーズに応えますが、規模は大きく異なります。",
    verdict:
      "組織が Zoom を中心に動いていて、Teams、Google Meet、Webex のミーティングにも参加できる、認定ハードウェア付きの商用製品を求めるなら、Zoom Rooms のほうが安全な選択です。Croom が向いているのは、Google Workspace を使う小さなチームで、Raspberry Pi にソフトウェアをインストールすることに抵抗がなく、部屋ごとのライセンスを望まない場合です。Croom はベンダーのサポートがない若いプロジェクトで、ほかのアカウントが主催する Zoom ミーティングには、まず自前の Meeting SDK アプリが Zoom に承認される必要があります。",
    table: [
      {
        criterion: "どんなものか",
        croom: C.what,
        other: "Zoom の会議室用ソフトウェア。Zoom Rooms アプライアンス、または Windows か Mac のコンピューターで動かし、コントローラーを使います。",
      },
      {
        criterion: "ライセンスと料金",
        croom: C.fee,
        other: "部屋ごとに Zoom Rooms ライセンスが必要で、月払いまたは年払いです。Zoom は30日間のトライアルを提供しています。",
        edge: "croom",
      },
      {
        criterion: "ハードウェア",
        croom: C.hardware,
        other: "Zoom Rooms アプライアンス、iPad、または macOS か Windows のコンピューター。Zoom は、主要ベンダーとテストした認定ハードウェアを掲載しています。",
      },
      {
        criterion: "Zoom ミーティング",
        croom: C.zoom,
        other: "Zoom 自身の会議室用ソフトウェアです。セットアップガイドには、前提条件として Zoom Rooms ライセンス、対応デバイス、管理者ロールが挙げられています。",
        edge: "other",
      },
      {
        criterion: "Google Meet のミーティング",
        croom: C.meet,
        other: "Zoom の相互運用の設定を通して参加します。Zoom の記事によると、これはカメラ、マイク、スピーカーがそれぞれ1つの構成で、1台目のディスプレイでのみ動作します。",
      },
      {
        criterion: "Microsoft Teams と Webex のミーティング",
        croom: C.teamsWebex,
        other: "Zoom Rooms のプランには、Teams と Webex のミーティングへの参加が記載されています。機能の記事には、両方について SIP と電話が、Teams についてはウェブクライアントも挙げられています。",
        edge: "other",
      },
      {
        criterion: "カレンダー",
        croom: C.calendar,
        other: "Microsoft 365、Exchange、Google カレンダー、Zoom Calendar。",
        edge: "other",
      },
      {
        criterion: "ドアサインと予約",
        croom: "ドアサインのページがあり、サイン上で Use now と Book が使えます。テーブルの画面からも予約できます。",
        other: "スケジュール表示用のディスプレイ（Rooms プランには台数無制限と記載）に加えて、ワークスペース予約とキオスクモード。",
      },
      {
        criterion: "管理とアクセス",
        croom: C.management,
        other: "Zoom のウェブポータルでの、会議室の一元管理。Zoom Rooms を含むロールを持つ管理者が対象で、リモート監視、更新、分析があります。",
        edge: "other",
      },
      {
        criterion: "認定とサポート",
        croom: C.support,
        other: "認定ハードウェアプログラムのある、Zoom の商用製品。",
        edge: "other",
      },
      {
        criterion: "アカウントとサーバー",
        croom: C.servers,
        other: "会議室は、自分の Zoom アカウントのもとで、Zoom のウェブポータルから追加し、管理します。",
      },
    ],
    chooseOther: [
      "ミーティングの多くを、ほかの組織が Zoom、Teams、Webex で主催していて、会議室がカレンダーの招待からそれらに参加する必要がある。",
      "会議室のカレンダーが Microsoft 365 か Exchange にある。Croom は Microsoft 365 の会議室メールボックスを読み取り、そこに予約もしますが、実際のメールボックスではまだ試していません。",
      "認定ハードウェア、製品の後ろ盾となるベンダー、多数の会議室の一元管理を求めている。",
      "セキュリティポリシーが、サインインなしで提供される会議室の操作画面を認めていないか、組織が管理する認証局の証明書を求めている。",
      "チームの誰も、Raspberry Pi にソフトウェアをインストールして保守したいと思っていない。",
    ],
    chooseCroom: [
      "Google Workspace を使っていて、ミーティングは Google Meet か自分の Zoom アカウントで行っている。",
      "会議室システムに、部屋ごとのライセンスもベンダーのアカウントも持ちたくない。",
      "会議室を動かすソフトウェアを読み、変更したい。ライセンスは Apache License 2.0 です。",
      "テーブルの画面、ドアサイン、テレビのスクリーンセーバーを、自分で選んだハードウェアの上で、1つの小さなシステムでまかないたい。",
      "会議室が信頼できるネットワークにあり、チームにこうしたセットアップを楽しめる人がいる。",
    ],
    faq: [
      {
        q: "Croom の会議室は Zoom Room ですか？",
        a: "いいえ。Croom は Zoom の Meeting SDK を通して Zoom ミーティングに参加します。Zoom Rooms のソフトウェアではなく、Zoom Rooms ライセンスも使わず、Zoom の認定も受けていません。",
      },
      {
        q: "Croom は、ほかの会社が主催する Zoom ミーティングに参加できますか？",
        a: "そのままではできません。自分の Zoom アカウントのミーティングは動作します。ほかのアカウントが主催するミーティングには、Zoom の審査で承認された組織自身の Meeting SDK アプリ（非掲載のままでかまいません）、会議室ごとの無料の Zoom ユーザー、Server-to-Server アプリが必要です。この方法は、外部が主催する実際のミーティングではまだ検証できていません。",
      },
      {
        q: "Zoom Rooms は、部屋ごとにライセンスが必要ですか？",
        a: "Zoom のセットアップガイドによると、完全な Zoom Room を導入するには、アカウントに Zoom Rooms ライセンスか30日間の無料トライアルが含まれている必要があります。製品ページでは、プランは部屋単位の請求で、月払いまたは年払いと示されています。",
      },
      {
        q: "Zoom Rooms は Raspberry Pi で動きますか？",
        a: "Zoom の要件ページは、会議室のコンピューターとして Windows 11、macOS 12 以降、または Android ベースのアプライアンスを推奨しています。私たちが読んだページに、Raspberry Pi についての記載はありません。Croom は Raspberry Pi のために作られています。",
      },
    ],
    sources: [
      { label: "Zoom Rooms の製品ページとプラン", url: "https://www.zoom.com/en/products/zoom-rooms/" },
      {
        label: "Zoom サポート：Zoom Rooms を使い始める",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0063391",
      },
      {
        label: "Zoom サポート：Zoom Rooms のシステム要件",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0060469",
      },
      {
        label: "Zoom サポート：Zoom Rooms の機能",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0068203",
      },
      {
        label: "Zoom サポート：Zoom Room からサードパーティのミーティングに参加する",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0066562",
      },
      {
        label: "Zoom サポート：Zoom Rooms と Google Meet の相互運用",
        url: "https://support.zoom.com/hc/en/article?id=zm_kb&sysparm_article=KB0058311",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Google Meet hardware ───────────────────────────
  {
    slug: "croom-vs-google-meet-hardware",
    competitor: "google-meet-hardware",
    competitorName: "Google Meet hardware",
    competitorUrl: "https://workspace.google.com/products/meet-hardware/",
    title: "Croom と Google Meet hardware の比較：会議室のテレビに Google Meet を映すのに、Meet hardware ライセンスは必要か",
    metaTitle: "Croom と Google Meet hardware の公平な比較",
    description:
      "Google Meet hardware には、パートナー製のデバイスと、デバイスごとの年間ライセンスが必要です。Croom は Raspberry Pi で動き、料金はかかりません。どちらも Google Workspace が必要です。",
    intro:
      "Google Meet hardware は、Google の会議室システムです。Asus、Logitech、Neat、HP Poly などのパートナーのデバイスを使い、それぞれに Meet hardware ライセンスが付きます。Croom は、Raspberry Pi から Google Meet と Zoom をテレビに映す、無料のオープンソースソフトウェアです。どちらも、Google Workspace を使う組織のためのものです。",
    verdict:
      "Google Meet hardware は、会議室で Meet を使うための Google 自身の方法です。Google 管理コンソールから管理し、Zoom、Webex、Teams のミーティングにも参加できます。Croom は、デバイスのライセンスもパートナーのハードウェアもなしで済みますが、自分でインストールして保守する若いプロジェクトで、ベンダーのサポートはありません。会議室が数部屋を超える場合や、面倒を見る人がいない場合は、Meet hardware のほうが合っています。",
    table: [
      {
        criterion: "どんなものか",
        croom: C.what,
        other: "Google のハードウェアパートナーによる、Google Meet を動かす会議室用デバイス。それぞれに Google のライセンスが付きます。",
      },
      {
        criterion: "ライセンスと料金",
        croom: C.fee,
        other: "デバイスごとに Meet hardware ライセンスが必要です。1年単位で販売され、Google Workspace のサブスクリプションとは別に必要です。",
        edge: "croom",
      },
      {
        criterion: "ハードウェア",
        croom: C.hardware,
        other: "Google が名前を挙げているパートナー（Asus、Logitech、Neat、HP Poly）の、Google Meet 対応デバイス。",
      },
      {
        criterion: "Google Workspace",
        croom: "Google Meet と予約に必要です。会議室ごとの Google Workspace ユーザーと、リソースカレンダーです。",
        other: "必須。ライセンスの割り当てとデバイスの管理は、Google 管理コンソールで行います。",
      },
      {
        criterion: "会議室が Google Meet に参加する方法",
        croom: "一度だけサインインしたあと、端末に保存されたブラウザプロファイルから、会議室専用の Google Workspace ユーザーとしてサインインした状態で参加します。",
        other: "登録済みの Meet hardware デバイスとして参加します。管理コンソールで、デバイスにカレンダーを割り当てます。",
      },
      {
        criterion: "Zoom ミーティング",
        croom: C.zoom,
        other: "組み込みの相互運用機能。初期設定でオンで、追加料金はかかりません。これらの通話では、字幕、チャットの送信、デュアルスクリーンには対応していません。",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams と Webex のミーティング",
        croom: C.teamsWebex,
        other: "Webex と Teams 向けの組み込みの相互運用機能。初期設定でオンです。Teams の通話では、HDMI 経由でのプレゼンテーションは非対応と記載されています。",
        edge: "other",
      },
      {
        criterion: "カレンダーと予約",
        croom: "Google カレンダー。会議室は自身の画面からミーティングを予約、取り消し、終了でき、Google につながらないときのために写しを端末に保持します。",
        other: "Google カレンダー。各デバイスにカレンダーが割り当てられ、利用者はカレンダーを通してミーティングを予定し、参加します。",
      },
      {
        criterion: "管理とアクセス",
        croom: C.management,
        other: "デバイスの登録、ライセンスの割り当て、管理は、Google 管理コンソールから行います。",
        edge: "other",
      },
      {
        criterion: "認定とサポート",
        croom: C.support,
        other: "Google Workspace の商用製品。Google が名前を挙げているハードウェアパートナーのデバイスで動きます。",
        edge: "other",
      },
    ],
    chooseOther: [
      "Google 自身の会議室製品を、Google 管理コンソールで登録し、管理したい。",
      "会議室が Teams や Webex のミーティング、またはほかの組織が主催する Zoom ミーティングに参加する必要がある。",
      "会議室が多く、すべてを1つのコンソールで扱いたい。",
      "セキュリティポリシーが、サインインなしで提供される会議室の操作画面を認めていないか、組織が管理する認証局の証明書を求めている。",
      "自分で組み立てて保守するより、完成したデバイスを購入したい。",
    ],
    chooseCroom: [
      "会議室が数部屋で、デバイスごとの年間ライセンスは持ちたくない。",
      "すでに持っている、または自由に選べる Raspberry Pi と USB カメラ、スピーカーフォンを使いたい。",
      "会議室がテーブルの画面とドアサインからミーティングを予約、取り消し、終了でき、カレンダーの写しを端末に持っていてほしい。",
      "自分の Zoom アカウントでもミーティングを行っていて、同じ会議室から両方に参加したい。",
      "ベンダーのアカウントがいらないオープンソースソフトウェアを求めていて、自分で面倒を見る用意がある。",
    ],
    faq: [
      {
        q: "Google Meet hardware にライセンスは必要ですか？",
        a: "はい。Google のヘルプによると、デバイスごとに Meet hardware ライセンスを購入して割り当てる必要があり、ライセンスは1年単位で販売され、Google Workspace のサブスクリプションとは別に必要です。",
      },
      {
        q: "Meet hardware は Zoom や Teams のミーティングに参加できますか？",
        a: "Google のヘルプによると、Meet hardware のデバイスは追加料金なしで Webex、Zoom、Microsoft Teams の通話に参加でき、この機能は初期設定でオンです。ヘルプには、字幕やチャットメッセージの送信など、それらの通話で対応していない機能が挙げられています。",
      },
      {
        q: "Croom は Google Workspace なしで使えますか？",
        a: "一部は使えます。会議室は Zoom Meeting SDK アプリの鍵で Zoom に参加でき、Microsoft 365 の会議室カレンダーを読み取り、そこに予約することもできます（これは模擬のサービスを相手にテストしただけです）。自分で指定したサーバーの Jitsi Meet にも参加し、これに Google アカウントは必要ありません（Jitsi Meet への参加は、模擬のサーバーと、コンテナの中で自前でホストしたサーバーを相手にテストしたもので、実際の会議室ではまだ試していません）。Google Meet への参加には Google が必要です。会議室ごとに、Google Workspace ユーザーを用意します。",
      },
      {
        q: "Croom は Google Meet の公式デバイスですか？",
        a: "いいえ。Croom は独立したオープンソースプロジェクトです。Meet hardware ではなく、Google の認定も受けておらず、ベンダーのサポートも保証もありません。",
      },
    ],
    sources: [
      { label: "Google Workspace：Google Meet hardware", url: "https://workspace.google.com/products/meet-hardware/" },
      {
        label: "Google Workspace ヘルプ：Meet hardware の紹介",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/introduction-to-meet-hardware",
      },
      {
        label: "Google Workspace ヘルプ：Meet hardware ライセンスを購入する",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/buy-meet-hardware-licenses",
      },
      {
        label: "Google Workspace ヘルプ：Meet の相互運用に関するよくある質問",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/meet-interoperability-faq",
      },
      {
        label: "Google Workspace ヘルプ：Meet hardware からサードパーティのビデオ会議サービスへの参加を許可する",
        url: "https://knowledge.workspace.google.com/admin/meet-hardware/allow-meet-hardware-to-join-third-party-video-conferencing-services",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Microsoft Teams Rooms ───────────────────────────
  {
    slug: "croom-vs-teams-rooms",
    competitor: "teams-rooms",
    competitorName: "Microsoft Teams Rooms",
    competitorUrl: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
    title: "Croom と Microsoft Teams Rooms の比較：オープンソースの会議室システムは Teams Room の代わりになるか",
    metaTitle: "Croom と Microsoft Teams Rooms の率直な比較",
    description:
      "Teams Rooms は、Basic または Pro ライセンスを付けた認定デバイスで動き、Teams、Zoom、Webex、Meet に参加できます。Croom は無料で、Teams への参加は模擬のライブラリでテストしただけです。",
    intro:
      "Microsoft Teams Rooms は、Teams ミーティングのための Microsoft の会議室システムです。Teams Rooms ライセンスを付けた、認定済みの Windows または Android デバイスで動かします。Croom は、Zoom と Google Meet に参加する、Raspberry Pi 用の無料のオープンソースソフトウェアです。手短に答えると、ミーティングが Teams で行われているなら、現時点で Croom は Teams Room の代わりにはなりません。",
    verdict:
      "Microsoft 365 を使う組織には、Teams Rooms が適した道具です。Teams ミーティングにネイティブに参加し、Exchange の会議室カレンダーを読み取り、Zoom、Webex、Google Meet のミーティングにゲストとして参加できます。Croom は Teams には Azure Communication Services を通した外部の参加者としてだけ参加し、実際のミーティングではまだ試していません。Microsoft 365 のカレンダー（会議室メールボックスの読み取りと、そこへの予約）は、実際のテナントではまだ試していません。Croom が意味を持つのは、組織が Google Workspace を使い、Zoom か Meet でミーティングを行い、若いオープンソースプロジェクトを自分たちで保守する意思がある場合だけです。",
    table: [
      {
        criterion: "どんなものか",
        croom: C.what,
        other: "Teams 用の Microsoft の会議室ソフトウェア。タッチコンソール付きの Windows コンピュートモジュール、Android デバイス、または Surface Hub で動きます。",
      },
      {
        criterion: "ライセンスと料金",
        croom: C.fee,
        other: "共有のミーティングデバイスには、すべて Teams Rooms ライセンスが必要です。Basic は、認定システムがあれば追加料金なしで、25部屋まで使えます。Pro は部屋ごとの有料ライセンスで、年払いです。",
      },
      {
        criterion: "ハードウェア",
        croom: C.hardware,
        other: "Microsoft のデバイスパートナーによる、認定済みの Teams Rooms システムと周辺機器。一覧は Microsoft が公開しています。",
      },
      {
        criterion: "Microsoft Teams のミーティング",
        croom: C.teams,
        other: "ネイティブ対応：ワンタッチ参加、近接参加、ミーティング ID での参加。",
        edge: "other",
      },
      {
        criterion: "Zoom ミーティング",
        croom: C.zoom,
        other: "Basic または Pro で Direct Guest Join（直接ゲスト参加）。最大 720p、ディスプレイ1台です。または、Pro と有料の SIP ダイヤルプランで SIP 参加。",
      },
      {
        criterion: "Google Meet のミーティング",
        croom: C.meet,
        other: "カレンダーから、またはミーティング ID での Direct Guest Join。または、Pro と有料の SIP ダイヤルプランで SIP 参加。",
      },
      {
        criterion: "Webex のミーティング",
        croom: "非対応。",
        other: "カレンダーからの Direct Guest Join。または、Pro と有料の SIP ダイヤルプランで SIP 参加。",
        edge: "other",
      },
      {
        criterion: "カレンダー",
        croom: C.calendar,
        other: "会議室のリソースアカウントに付いた、Exchange Online の会議室メールボックス。Exchange Server の場合は、ハイブリッド構成が必要です。",
      },
      {
        criterion: "管理とセキュリティ",
        croom: C.management,
        other: "Teams 管理センターと Pro 管理ポータル。セキュアブートと Assigned Access（割り当てられたアクセス）は、どちらのライセンスにもあります。リモート構成、分析、条件付きアクセスは Pro で使えます。",
        edge: "other",
      },
      {
        criterion: "認定とサポート",
        croom: C.support,
        other: "Microsoft の Teams デバイス認定プログラムは、セキュリティ、音声と映像の品質を含む、ハードウェアの設計と性能を対象としています。",
        edge: "other",
      },
      {
        criterion: "アカウントとサーバー",
        croom: C.servers,
        other: "デバイスは、リソースアカウントで Microsoft 365 にサインインし、Microsoft のサービスへのネットワークアクセスが必要です。",
      },
    ],
    chooseOther: [
      "組織が Microsoft Teams でミーティングを行っている。Croom は、自分で用意するサービスを通した外部の参加者としてだけ Teams ミーティングに参加し、実際のミーティングでは一度も試していません。",
      "会議室のカレンダーが Exchange か Microsoft 365 にある。Croom は Microsoft 365 の会議室メールボックスを読み取り、そこに予約もしますが、実際のメールボックスではまだ試していません。",
      "認定ハードウェアと一元管理を求めていて、Pro ライセンスの条件付きアクセスとデバイス分析も使いたい。",
      "会議室が25部屋までで、必要なことは Basic ライセンスで足り、追加のライセンス料がかからない。",
      "会議室が Webex のミーティング、またはほかの組織が主催する Zoom ミーティングにも参加する必要がある。",
    ],
    chooseCroom: [
      "組織が Google Workspace を使い、Google Meet か自分の Zoom アカウントでミーティングを行っている。",
      "Teams の招待はまれで、そのときは Laptop mode でノートパソコンを会議室につなぐやり方で差し支えない。",
      "自分で選んだ Raspberry Pi と USB カメラ、スピーカーフォンを、会議室のライセンスなしで使いたい。",
      "読んで変更できるオープンソースソフトウェアを求めていて、自分で保守する用意がある。",
    ],
    faq: [
      {
        q: "Croom は Microsoft Teams のミーティングに参加できますか？",
        a: "組織が自分で用意し、費用を払う Azure Communication Services を通してだけ参加できます。会議室は外部の参加者として、ミーティングの主催組織がゲストを受け入れる場合に参加します。これは模擬のライブラリを相手にテストしただけで、実際の Teams ミーティングでは一度も試していません。それ以外の場合は、Laptop mode が会議室のカメラ、スピーカーフォン、テレビをテーブルのノートパソコンに貸し出し、その時間、会議室のカレンダーを押さえます。",
      },
      {
        q: "Teams Rooms Basic は無料ですか？",
        a: "Microsoft によると、Teams Rooms Basic は、認定済みの Teams Rooms システムを購入した組織に、基本的なミーティング機能を追加料金なしで提供し、Basic ライセンスは25個まで割り当てられます。それを超える場合や、Pro の機能には、Teams Rooms Pro ライセンスが必要です。",
      },
      {
        q: "Teams Room は Zoom や Google Meet のミーティングに参加できますか？",
        a: "Microsoft のドキュメントによれば、できます。Direct Guest Join は Webex、Zoom、Google Meet に対応していて、720p の映像、ディスプレイ1台、HDMI 経由のコンテンツ共有なし、といった制限があります。Pro ライセンスと有料の SIP ダイヤルプランがあれば、SIP 経由の方法も使えます。",
      },
      {
        q: "Croom は Microsoft 365 のカレンダーで使えますか？",
        a: "一部は使えます。会議室は Microsoft 365 の会議室メールボックスを読み取れます。予約を表示し、Zoom か Google Meet のリンクがある予約には参加します。メールボックスへの書き込みを許可されていれば、会議室の画面からそのカレンダーに予約できます。Teams のリンクしかない予約は、会議室が Teams に参加する場合は参加し、そうでなければ表示されるだけで参加しません。これは模擬のサービスを相手にテストしただけで、実際のテナントではまだ試していません。",
      },
    ],
    sources: [
      {
        label: "Microsoft Teams Rooms の製品ページ",
        url: "https://www.microsoft.com/en-us/microsoft-teams/microsoft-teams-rooms",
      },
      {
        label: "Microsoft Learn：Microsoft Teams Rooms のライセンス",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-licensing",
      },
      {
        label: "Microsoft Learn：Teams Rooms でのサードパーティのミーティング",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/third-party-join",
      },
      {
        label: "Microsoft Learn：Teams Rooms の認定システムと周辺機器",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/certified-hardware",
      },
      {
        label: "Microsoft Learn：Teams Rooms のリソースアカウントを作成して構成する",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/create-resource-account",
      },
      {
        label: "Microsoft Learn：Teams Rooms のための環境を準備する",
        url: "https://learn.microsoft.com/en-us/microsoftteams/rooms/rooms-prep",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ─────────────────────────── Cisco Room Kit ───────────────────────────
  {
    slug: "croom-vs-cisco-room-kit",
    competitor: "cisco-room-kit",
    competitorName: "Cisco Room Kit",
    competitorUrl: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
    title: "Croom と Cisco Room Kit の比較：Raspberry Pi の会議室は、Cisco のコラボレーションデバイスの現実的な代わりになるか",
    metaTitle: "Croom と Cisco Room Kit の比較：オープンソースの会議室",
    description:
      "Cisco Room Kit のデバイスは RoomOS で動き、Webex、Teams、Zoom、Google Meet に参加できます。Croom は Raspberry Pi 用の無料ソフトウェアで、Zoom と Meet に参加します。",
    intro:
      "Cisco Room Kit のデバイスは、会議室専用に作られたシステムです。コーデック、カメラ、タッチコントローラーで構成され、Cisco の RoomOS で動き、Control Hub から管理します。Croom は、Raspberry Pi と USB カメラで、よりシンプルな会議室を作る無料のオープンソースソフトウェアです。この2つは、まったく違う会議室を対象としています。",
    verdict:
      "Cisco のデバイスは、広い会議室、複数のプラットフォームが混在する環境、そして一元管理、暗号化された管理、保証を必要とする IT チームのための選択肢です。Croom は、Google Workspace を使い、Zoom か Google Meet でミーティングを行う小さな会議室を、部品代と自分の時間だけでまかないます。Croom は Webex には参加せず、Teams には自分で用意するサービスを通してだけ参加し、実際のミーティングではまだ試しておらず、ベンダーのサポートがなく、若いプロジェクトです。",
    table: [
      {
        criterion: "どんなものか",
        croom: C.what,
        other: "ハードウェアとソフトウェアが一体になった製品。コーデック、カメラ、Room Navigator タッチコントローラーを含むキットで、Cisco RoomOS で動きます。",
      },
      {
        criterion: "ライセンスと料金",
        croom: C.fee,
        other: "ハードウェアの購入。Cisco のデータシートには、別途注文と記載されているソフトウェアオプションがあります。Zoom のサインインモードには、Zoom Rooms のサブスクリプションが必要です。",
      },
      {
        criterion: "ハードウェア",
        croom: "Raspberry Pi 4（4 GB）または Pi 5、あるいは PC。PC へのインストールは、コンテナの中でだけ検証しています。任意の USB カメラとスピーカーフォン。Logitech MeetUp をもとに作られています。",
        other: "Cisco 自身のコーデック、カメラ、コントローラー。Room Kit EQ のデータシートには、広い会議室向けの、複数レンズのカメラとコンピューティングユニットが説明されています。",
      },
      {
        criterion: "Webex のミーティング",
        croom: C.laptop,
        other: "ネイティブ対応。データシートには、Webex での通話とミーティングのエンドツーエンド暗号化が記載されています。",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams のミーティング",
        croom: C.teams,
        other: "Control Hub で有効にすると、WebRTC または Cisco のビデオ連携（CVI）で参加できます。一部のモデルは、Microsoft Teams Rooms そのものを動かせます。",
        edge: "other",
      },
      {
        criterion: "Zoom ミーティング",
        croom: C.zoom,
        other: "Cisco のヘルプによると、方法は4つあります。SIP、Zoom の Conference Room Connector、ゲストモード、または Zoom Rooms のサブスクリプションを使うサインインモードで、対応モデルで使えます。",
        edge: "other",
      },
      {
        criterion: "Google Meet のミーティング",
        croom: C.meet,
        other: "Control Hub で有効にすると、WebRTC で参加できます。ワンボタンでの参加には、Google または Microsoft 365 と連携する Cisco の Hybrid Calendar が必要です。",
      },
      {
        criterion: "カレンダー",
        croom: C.calendar,
        other: "Cisco の Hybrid Calendar を通して、Google カレンダー、Microsoft Exchange、または Office 365。",
        edge: "other",
      },
      {
        criterion: "登録先",
        croom: "どこにも登録しません。Croom のサーバー、アカウント、テレメトリーはありません。会議室が通信する相手は、Zoom、Google、自分のダッシュボード、GitHub です。Jitsi Meet サーバーを指定した場合は、そのサーバーとも通信します（Jitsi Meet への参加は、模擬のサーバーと、コンテナの中で自前でホストしたサーバーを相手にテストしたもので、実際の会議室ではまだ試していません）。",
        other: "Webex クラウド、またはオンプレミスの Cisco Unified Communications Manager。",
      },
      {
        criterion: "管理とセキュリティ",
        croom: C.management,
        other: "プロビジョニング、監視、分析のための Control Hub。データシートによると、管理は HTTPS と SSH 経由で、メディアは暗号化されます。",
        edge: "other",
      },
      {
        criterion: "保証とサポート",
        croom: C.support,
        other: "私たちがデータシートを読んだキットには1年間の限定保証があり、Cisco サポートもあります。",
        edge: "other",
      },
    ],
    chooseOther: [
      "Webex か Microsoft Teams でミーティングを行っている。Croom は Webex には参加せず、Teams への参加は実際のミーティングでは一度も試していません。",
      "広い会議室に機器を入れるところで、カメラ、音響、コントローラーが1つのシステムとして設計されたものを求めている。",
      "IT 部門が、暗号化された管理と、すべての会議室の一元管理を求めている。",
      "会議室の後ろ盾として、保証とベンダーのサポート組織が必要である。",
      "デバイスをクラウドではなくオンプレミスに登録する選択肢がほしい。",
    ],
    chooseCroom: [
      "会議室も予算も小さく、Raspberry Pi と USB カメラ、スピーカーフォンで足りる。",
      "組織が Google Workspace を使い、Google Meet か自分の Zoom アカウントでミーティングを行っている。",
      "ライセンス料もベンダーのアカウントもいらない、オープンソースソフトウェアを求めている。",
      "会議室が信頼できるネットワークにあり、チームにシステムをインストールして保守できる人がいる。",
    ],
    faq: [
      {
        q: "Croom は Webex のミーティングに参加できますか？",
        a: "いいえ。Webex には対応していません。Laptop mode が会議室のカメラ、スピーカーフォン、テレビをテーブルのノートパソコンに貸し出すので、自分のコンピューターから Webex の通話を行えます。",
      },
      {
        q: "Cisco Room Kit のデバイスには Webex クラウドが必要ですか？",
        a: "必ずしも必要ではありません。Cisco の Room Kit EQ のデータシートによると、このデバイスはオンプレミスにも Webex クラウドにも登録でき、Cisco Unified Communications Manager へのネイティブ登録が記載されています。",
      },
      {
        q: "Cisco の会議室用デバイスは Zoom や Google Meet のミーティングに参加できますか？",
        a: "Cisco のヘルプページによれば、できます。Google Meet には、Control Hub で有効にすると WebRTC で参加できます。Zoom には、SIP、Zoom の Conference Room Connector、または対応モデルでのゲストモードかサインインモードで参加できます。",
      },
      {
        q: "Croom の会議室は Cisco のデバイスと同じくらい安全ですか？",
        a: "いいえ。Cisco のデータシートには、HTTPS と SSH 経由の管理と、暗号化されたメディアが記載されています。Croom の会議室のページは、ローカルネットワーク上でサインインなしで開かれていて、PIN で守られているのは Settings だけです。そのため、端末に届く人なら誰でもミーティングを操作できます。Croom は、同じページを HTTPS でも提供します。証明書は会議室自身の認証局が発行したもので、この認証局は画面ごとに信頼させる必要があります。また、これは実機ではまだ試していません。Croom の会議室は、信頼できるネットワークに置いてください。",
      },
    ],
    sources: [
      {
        label: "Cisco：コラボレーションエンドポイント",
        url: "https://www.cisco.com/c/en/us/products/collaboration-endpoints/index.html",
      },
      {
        label: "Cisco Room Kit EQ データシート",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/spark-room-kit-series/room-kit-eq-ds.html",
      },
      {
        label: "Cisco Room Kit Pro G2 データシート",
        url: "https://www.cisco.com/c/en/us/products/collateral/collaboration-endpoints/webex-room-series/room-kit-pro-g2-ds.html",
      },
      {
        label: "Webex ヘルプ：Board、Desk、Room シリーズから Microsoft Teams のミーティングに参加するために WebRTC と CVI を有効にする",
        url: "https://help.webex.com/en-us/article/nsx4cpe/Enable-WebRTC-to-Join-a-Microsoft-Teams-Meeting-from-Webex-Boards,-Room-Devices,-and-Desk-Pros",
      },
      {
        label: "Webex ヘルプ：Board、Desk、Room シリーズで Google Meet のミーティングに参加するために WebRTC を有効にする",
        url: "https://help.webex.com/en-us/article/egg1su/Enable-WebRTC-to-Join-Google-Meet-Meetings-on-Board-Desk-and-Room-Series",
      },
      {
        label: "Webex ヘルプ：Board、Desk、Room シリーズで Zoom ミーティングを有効にする",
        url: "https://help.webex.com/en-us/article/zai3j4/Enable-Zoom-Meetings-on-Board,-Desk,-and-Room-Series",
      },
      {
        label: "Webex ヘルプ：Cisco デバイスでの Zoom Rooms の紹介",
        url: "https://help.webex.com/en-us/article/f6f0vb",
      },
      {
        label: "Webex ヘルプ：Microsoft Teams Rooms を搭載した Cisco ビデオコラボレーションデバイス",
        url: "https://help.webex.com/article/n6o6xep/Cisco-video-collaboration-devices-with-Microsoft-Teams-Rooms",
      },
      {
        label: "Webex ヘルプ：ワークスペースに共有デバイスとサービスを追加する",
        url: "https://help.webex.com/article/1mqb9cb/Add-Shared-Devices-and-Services-to-a-Workspace",
      },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ───────────────────────────── Neat ─────────────────────────────
  {
    slug: "croom-vs-neat",
    competitor: "neat",
    competitorName: "Neat",
    competitorUrl: "https://neat.no/",
    title: "Croom と Neat の比較：Neat Bar を買うか、会議室を自分で作るか",
    metaTitle: "Croom と Neat Bar の比較：デバイスを買うか、自分で作るか",
    description:
      "Neat のデバイスは、各プラットフォームのライセンスを付けて Zoom Rooms、Teams Rooms、Google Meet を動かします。Croom は Raspberry Pi 用の無料ソフトウェアです。率直な比較です。",
    intro:
      "Neat は、Neat Bar など、Zoom、Microsoft Teams、Google Meet の認定を受けた会議室用デバイスを作っています。Croom は、Raspberry Pi と自分で選んだ USB カメラで会議室を作る、無料のオープンソースソフトウェアです。一方は完成したデバイスで、もう一方は自分で運用するプロジェクトです。",
    verdict:
      "Microsoft Teams を含め、自分が使うプラットフォーム自身の会議室用ソフトウェアが動く、保証付きの完成品がほしいなら、Neat のデバイスのほうが簡単な道です。Croom はライセンス料がなく、すべての部品を自分で選べますが、組み立てと保守は自分で行い、参加するのは Zoom、Google Meet、自分で指定したサーバーの Jitsi Meet（Jitsi Meet への参加は、模擬のサーバーと、コンテナの中で自前でホストしたサーバーを相手にテストしたもので、実際の会議室ではまだ試していません）、そして自分で用意するサービスを通した Teams（模擬のライブラリを相手にテストしただけ）だけです。Croom はベンダーのサポートがない若いプロジェクトなので、会議室の存在を忘れていたいチームではなく、自分で手を入れたいチームに向いています。",
    table: [
      {
        criterion: "どんなものか",
        croom: C.what,
        other: "ハードウェア。ミーティングプラットフォームの会議室用ソフトウェアを動かす、ビデオバー、ボード、タッチコントローラーです。",
      },
      {
        criterion: "ライセンスと料金",
        croom: C.fee,
        other: "ハードウェアの購入に加えて、プラットフォームのライセンスが必要です。Zoom Rooms ライセンス、Teams Rooms Basic か Pro、または Google Meet hardware ライセンスです。Neat Open に有料のサブスクリプションは必要ありません。",
      },
      {
        criterion: "ハードウェア",
        croom: "自分で選ぶ部品：Raspberry Pi 4（4 GB）または Pi 5、あるいは PC。PC へのインストールは、コンテナの中でだけ検証しています。任意の USB カメラとスピーカーフォン、任意の HDMI 画面。",
        other: "Neat 自身のデバイス。Neat Bar は、小規模から中規模のスペース向けの会議室用デバイスと説明されています。",
      },
      {
        criterion: "ミーティングプラットフォーム",
        croom: "Zoom、Google Meet、そして自分で指定したサーバーの Jitsi Meet（Jitsi Meet への参加は、模擬のサーバーと、コンテナの中で自前でホストしたサーバーを相手にテストしたもので、実際の会議室ではまだ試していません）。さらに、自分で用意する Azure Communication Services を通じて Microsoft Teams にも参加します（模擬を相手にテストしただけです）。",
        other: "Google Meet、Microsoft Teams、Zoom の認定を受けています。加えて、単一のビデオプラットフォームなしで使うための Neat Open があります。",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams のミーティング",
        croom: C.teams,
        other: "Neat Bar のページには、ネイティブのプラットフォームとして Android 版の Microsoft Teams Rooms が記載されています。",
        edge: "other",
      },
      {
        criterion: "自分のノートパソコンを使う",
        croom: "Laptop mode。ルーム端末に付けた USB 切替器とリレーを使います。その時間、会議室のカレンダーを押さえます。",
        other: "USB 経由の BYOD モードと、Neat Open。Neat Open では、デバイスのカメラと音声を使って、ノートパソコンからミーティングを行えます。",
      },
      {
        criterion: "テーブルのコントローラーとドアの表示",
        croom: "ルーム端末が配信するテーブルの画面とドアサイン。2台目の Pi、タブレット、または壁掛けパネルで表示します。",
        other: "Neat Pad。専用のタッチコントローラーで、会議室の空き状況の表示にもなります。",
      },
      {
        criterion: "管理とアクセス",
        croom: C.management,
        other: "クラウド管理サービスの Neat Pulse。無料の Starter プランには自動更新、リモート操作、監査ログがあり、有料プランにはシングルサインオンと API アクセスがあります。",
        edge: "other",
      },
      {
        criterion: "保証とサポート",
        croom: C.support,
        other: "Neat Bar のページには、購入時に1年間の保証が付くと記載されています。Neat Pulse の有料プランでは優先サポートが加わり、Pro では延長保証とハードウェアの先出し交換も加わります。",
        edge: "other",
      },
      {
        criterion: "アカウントとサーバー",
        croom: C.serversShort,
        other: "Neat Open は Neat Pulse を通して設定します。Zoom、Teams、Google Meet 用のデバイスは、それぞれのプラットフォームのライセンスと管理ツールを使います。",
      },
    ],
    chooseOther: [
      "部品のキットではなく、保証付きの完成したデバイスがほしい。",
      "組織が Microsoft Teams でミーティングを行っていて、Teams Rooms のデバイスを求めている。",
      "自分が使うプラットフォーム自身の認定済み会議室用ソフトウェアと、その管理ツールを使いたい。",
      "監査ログのあるクラウド管理と、有料プランでのシングルサインオンを求めている。",
      "チームの誰にも、会議室システムを組み立て、インストールし、保守する時間がない。",
    ],
    chooseCroom: [
      "自分の部品を選び、再利用したい。Raspberry Pi、USB カメラとスピーカーフォン、すでに壁に掛かっているテレビ。",
      "どのプラットフォームの会議室ライセンスも、会議室システム用のベンダーのアカウントも持ちたくない。",
      "組織が Google Workspace を使い、Google Meet か自分の Zoom アカウントでミーティングを行っている。",
      "読んで変更できるオープンソースソフトウェアを求めている。",
      "会議室が信頼できるネットワークにあり、ベンダーのサポートがない若いプロジェクトであることを受け入れられる。",
    ],
    faq: [
      {
        q: "Neat Bar にサブスクリプションは必要ですか？",
        a: "Neat のページによると、同社のデバイスにはミーティングプラットフォームのライセンスが必要で、Zoom または Microsoft から別途購入するか、Google Meet の場合は Google Meet hardware ライセンスが必要です。Neat Pulse Starter は無料で、Neat によると、Neat Open に有料のサブスクリプションは必要ありません。",
      },
      {
        q: "Croom は Zoom や Google Meet の認定を受けていますか？",
        a: "いいえ。Croom は独立したオープンソースプロジェクトです。Zoom には Zoom の Meeting SDK を通して、Google Meet にはサインインした Google Workspace ユーザーとして参加しますが、どちらの会社の認定も受けていません。",
      },
      {
        q: "Croom はどのようにインストールしますか？",
        a: "会議室のコンピューターのターミナルから行います。コマンドを1つ実行し、再起動するだけです。そのあとテレビに会議室のページのアドレスが表示され、残りはスマートフォンかテーブルの画面から行い、PIN で守られています。ターミナルになじみがないなら、完成したデバイスのほうがよい道です。",
      },
      {
        q: "Teams Rooms を動かす Neat のデバイスのように、Croom は Microsoft Teams のミーティングに参加できますか？",
        a: "組織が自分で用意し、費用を払う Azure Communication Services を通してだけ参加できます。会議室は外部の参加者として、ミーティングの主催組織がゲストを受け入れる場合に参加します。これは模擬のライブラリを相手にテストしただけで、実際の Teams ミーティングでは一度も試していません。それ以外の場合は、Laptop mode が会議室のカメラ、スピーカーフォン、テレビをテーブルのノートパソコンに貸し出します。",
      },
    ],
    sources: [
      { label: "Neat：ホームページとデバイスのラインナップ", url: "https://neat.no/" },
      { label: "Neat Bar の製品ページ", url: "https://neat.no/bar/" },
      { label: "Neat Pulse のプラン", url: "https://neat.no/pulse/" },
      {
        label: "Neat：専用プラットフォーム向けライセンスガイド",
        url: "https://neat.no/resources/platform-licensing/",
      },
      { label: "Google Meet 向けの Neat", url: "https://neat.no/google-meet/" },
      { label: "Neat サポート：Neat Open の概要", url: "https://support.neat.no/article/neat-open-overview/" },
    ],
    checked: CHECKED,
    updated: UPDATED,
  },

  // ───────────────────────── Logitech Rally Bar ─────────────────────────
  // The four comparisons from here on were read on 2026-11-29: their dates are written out, not CHECKED.
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom と Logitech Rally Bar の比較：ビデオバーを買うか、Raspberry Pi で会議室を作るか",
    metaTitle: "Croom と Logitech Rally Bar の比較：ビデオバーか Raspberry Pi か",
    description:
      "Logitech Rally Bar のビデオバーは、Microsoft Teams、Zoom、Google Meet の認定を受けています。Croom は Raspberry Pi 用の無料ソフトウェアで、Zoom と Meet に参加します。",
    intro:
      "Logitech の Rally Bar ファミリーは、オールインワンのビデオバーのシリーズです。Rally Bar Huddle はハドルルームと小さな会議室向け、Rally Bar と Rally Bar 2 は中規模から大規模の会議室向けです。Logitech は CollabOS を、同社のデバイスを統合するオペレーティングシステムと呼んでいます。Croom は、Raspberry Pi と自分で選んだ USB カメラ、スピーカーフォンで会議室を作る、無料のオープンソースソフトウェアです。",
    verdict:
      "カメラ、マイク、スピーカーを内蔵し、Microsoft Teams、Zoom、Google Meet の認定を受け、2年間の保証とクラウド管理が付いた完成品が1台ほしいなら、Rally Bar のほうが簡単な道です。Croom はライセンス料がなく、自分で選んだ部品で動きますが、インストールと保守は自分で行い、参加するのは Zoom、Google Meet、自分で指定したサーバーの Jitsi Meet（Jitsi Meet への参加は、模擬のサーバーと、コンテナの中で自前でホストしたサーバーを相手にテストしたもので、実際の会議室ではまだ試していません）、そして自分で用意するサービスを通した Teams（模擬のライブラリを相手にテストしただけ）だけです。Croom はベンダーのサポートがない若いプロジェクトなので、会議室の存在を忘れていたいチームではなく、自分で手を入れたいチームに向いています。",
    table: [
      {
        criterion: "どんなものか",
        croom: C.what,
        other: "ハードウェア。カメラ、マイク、スピーカーを備えた、オールインワンのビデオバーです。Logitech は CollabOS を、同社のデバイスを統合するオペレーティングシステムと呼んでいます。",
      },
      {
        criterion: "ライセンスと料金",
        croom: C.fee,
        other: "ハードウェアの購入。Logitech によると、Rally Bar Huddle を Microsoft Teams Rooms、Zoom Rooms、または Google Meet で構成する場合はプラットフォームのライセンスが必要で、BYOD モードでは必要ありません。",
      },
      {
        criterion: "ハードウェア",
        croom: "Raspberry Pi 4（4 GB）または Pi 5、あるいは PC。PC へのインストールは、コンテナの中でだけ検証しています。任意の USB カメラとスピーカーフォン。Logitech MeetUp をもとに作られています。",
        other: "Logitech 自身のバー。Rally Bar Huddle はハドルルームと小さな会議室向け、Rally Bar と Rally Bar 2 は中規模から大規模の会議室向けです。",
      },
      {
        criterion: "ミーティングプラットフォーム",
        croom: "Zoom、Google Meet、そして自分で指定したサーバーの Jitsi Meet（Jitsi Meet への参加は、模擬のサーバーと、コンテナの中で自前でホストしたサーバーを相手にテストしたもので、実際の会議室ではまだ試していません）。さらに、自分で用意する Azure Communication Services を通じて Microsoft Teams にも参加します（模擬を相手にテストしただけです）。",
        other: "Rally Bar 2 のページには、Microsoft Teams、Zoom、Google Meet での使用について認定を受けていると記載されています。",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams のミーティング",
        croom: C.teams,
        other: "Rally Bar 2 のページには、対応するプラットフォームの1つとして Microsoft Teams Rooms が挙げられています。バーは、PC ベースまたは Android ベースの会議室システムとして構成します。",
        edge: "other",
      },
      {
        criterion: "自分のノートパソコンを使う",
        croom: "Laptop mode。ルーム端末に付けた USB 切替器とリレーを使います。その時間、会議室のカレンダーを押さえます。",
        other: "Rally Bar 2 には BYOD モードがあります。Rally Bar Huddle は、会議室の PC またはノートパソコンに、そのカメラ、マイク、スピーカーとして接続します。",
      },
      {
        criterion: "テーブルのコントローラーとドアの表示",
        croom: "ルーム端末が配信するテーブルの画面とドアサイン。2台目の Pi、タブレット、または壁掛けパネルで表示します。",
        other: "タッチコントローラーの Tap IP と、スケジュール表示パネルの Tap Scheduler。Tap Scheduler には色付きの LED ライトがあり、離れたところからも空き状況がわかります。",
      },
      {
        criterion: "管理とアクセス",
        croom: C.management,
        other: "クラウドプラットフォームの Logitech Sync。監視、設定、更新は、購入に含まれるプランにあります。デバイスの画面へのリモートアクセスと、メールでのアラートには、有料のサービスプランが必要です。",
        edge: "other",
      },
      {
        criterion: "保証とサポート",
        croom: C.support,
        other: "標準で2年間の保証と、営業時間内のヘルプデスクサポート。部屋ごとに年単位で支払う Select サービスプランでは、週7日24時間のサポートと、可能な場合の翌営業日交換が加わります。",
        edge: "other",
      },
      {
        criterion: "アカウントとサーバー",
        croom: C.serversShort,
        other: "デバイスは、クラウドプラットフォームの Logitech Sync から管理します。Logitech によると、Teams Rooms、Zoom Rooms、または Google Meet で構成した Rally Bar Huddle には、そのプラットフォームのライセンスも必要です。",
      },
    ],
    chooseOther: [
      "部品のキットではなく、カメラ、マイク、スピーカーを内蔵した完成したデバイスが1台ほしい。",
      "組織が Microsoft Teams でミーティングを行っていて、Teams Rooms のデバイスを求めている。",
      "自分が使うプラットフォーム自身の認定済み会議室用ソフトウェアを、2年間の保証が付いたハードウェアで使いたい。",
      "クラウド管理と、24時間いつでもサポートを受けられる有料のサービスプランを求めている。",
      "セキュリティポリシーが、サインインなしで提供される会議室の操作画面を認めていないか、組織が管理する認証局の証明書を求めている。",
    ],
    chooseCroom: [
      "Logitech MeetUp のような USB カメラとスピーカーフォンをすでに持っていて、その裏に Raspberry Pi を置きたい。",
      "どのプラットフォームの会議室ライセンスも、会議室システム用のベンダーのアカウントも持ちたくない。",
      "組織が Google Workspace を使い、Google Meet か自分の Zoom アカウントでミーティングを行っている。",
      "読んで変更できるオープンソースソフトウェアを求めている。",
      "会議室が信頼できるネットワークにあり、ベンダーのサポートがない若いプロジェクトであることを受け入れられる。",
    ],
    faq: [
      {
        q: "Logitech Rally Bar にライセンスは必要ですか？",
        a: "Logitech の Rally Bar Huddle のページによると、バーを Microsoft Teams Rooms、Zoom Rooms、Google Meet などのサードパーティのビデオ会議サービスで構成する場合は、プラットフォームのライセンスが必要です。BYOD モードでは、追加のライセンスは必要ないとあります。Logitech Sync の基本プランは、購入に含まれています。",
      },
      {
        q: "Croom で Logitech のカメラは使えますか？",
        a: "はい、USB 経由で使えます。Croom は Logitech MeetUp をもとに作られていて、USB カメラとスピーカーフォンならどれでもミーティングに参加できます。Croom は Rally Bar の上では動きません。カメラの横に置いた Raspberry Pi か PC で動きます。Rally Bar を USB カメラとして使うことは、Croom ではまだ試していません。",
      },
      {
        q: "CollabOS とは何ですか？",
        a: "Logitech は CollabOS を、同社のデバイスを統合するオペレーティングシステムと呼んでいます。そのページによると、CollabOS は映像、音声、タッチパネル、センサーを統合するもので、フレーミングとノイズ抑制の機能には RightSight 2 と RightSound 2 という名前が付いています。Croom に、これに並ぶものはありません。カメラのフレーミングは、テーブルの画面からプリセットで行います。自動フレーミングは、模擬の環境でテストしただけです。",
      },
      {
        q: "Teams Rooms を動かす Rally Bar のように、Croom は Microsoft Teams のミーティングに参加できますか？",
        a: "組織が自分で用意し、費用を払う Azure Communication Services を通してだけ参加できます。会議室は外部の参加者として、ミーティングの主催組織がゲストを受け入れる場合に参加します。これは模擬のライブラリを相手にテストしただけで、実際の Teams ミーティングでは一度も試していません。それ以外の場合は、Laptop mode が会議室のカメラ、スピーカーフォン、テレビをテーブルのノートパソコンに貸し出します。",
      },
    ],
    sources: [
      { label: "Logitech Rally Bar 2 product page", url: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2" },
      { label: "Logitech Rally Bar product page", url: "https://www.logitech.com/en-us/business/shop/p/rallybar" },
      { label: "Logitech Rally Bar Huddle product page", url: "https://www.logitech.com/en-us/business/shop/p/rallybarhuddle" },
      { label: "Logitech CollabOS", url: "https://www.logitech.com/en-us/business/video-collaboration/collabos" },
      { label: "Logitech Sync and its service plans", url: "https://www.logitech.com/en-us/business/video-collaboration/logitech-sync" },
      {
        label: "Logitech Select service plan",
        url: "https://www.logitech.com/en-us/products/video-conferencing/room-solutions/select-comprehensive-service-plan.html",
      },
      { label: "Logitech Tap Scheduler product page", url: "https://www.logitech.com/en-us/business/shop/p/tap-scheduler" },
      { label: "Logitech extended warranty", url: "https://www.logitech.com/en-us/business/video-collaboration/extended-warranty" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-30",
  },

  // ─────────────────────────── Poly Studio X (HP) ───────────────────────────
  {
    slug: "croom-vs-poly-studio-x",
    competitor: "poly-studio-x",
    competitorName: "Poly Studio X",
    competitorUrl: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html",
    title: "Croom と Poly Studio X の比較：Raspberry Pi の会議室は、HP のビデオバーの妥当な代わりになるか",
    metaTitle: "Croom と Poly Studio X の比較：オープンソースの会議室",
    description:
      "HP Poly Studio X のビデオバーは、Teams、Zoom、Google Meet のアプリを内蔵していて、各プロバイダーのライセンスを付けて使います。Croom は無料で、Zoom と Meet に参加します。",
    intro:
      "Poly Studio X は、HP のオールインワンのビデオバーのシリーズです。Studio X32 は小さな会議室向け、X52 は中規模の会議室向け、X72 は大きな会議室向けで、どれもカメラ、マイク、スピーカー、ビデオアプリを内蔵しています。Croom は、Raspberry Pi と自分で選んだ USB カメラ、スピーカーフォンで会議室を作る、無料のオープンソースソフトウェアです。",
    verdict:
      "Microsoft Teams、Zoom、Google Meet の認定を受け、クラウド管理とベンダーのサポートプランが後ろ盾にある完成したデバイスがほしいなら、Poly Studio X のバーのほうがよい選択です。Croom はライセンス料がなく、自分で選んだ部品で動きますが、インストールと保守は自分で行い、参加するのは Zoom、Google Meet、自分で指定したサーバーの Jitsi Meet（Jitsi Meet への参加は、模擬のサーバーと、コンテナの中で自前でホストしたサーバーを相手にテストしたもので、実際の会議室ではまだ試していません）、そして自分で用意するサービスを通した Teams（模擬のライブラリを相手にテストしただけ）だけです。Croom はベンダーのサポートがない若いプロジェクトで、ほかのアカウントが主催する Zoom ミーティングには、まず自前の Meeting SDK アプリが Zoom に承認される必要があります。",
    table: [
      {
        criterion: "どんなものか",
        croom: C.what,
        other: "ハードウェア。HP が Poly の名前で出している、オールインワンのビデオバーです。カメラ、マイク、スピーカー、ビデオアプリを内蔵しています。",
      },
      {
        criterion: "ライセンスと料金",
        croom: C.fee,
        other: "ハードウェアの購入。HP のガイドによると、Teams Rooms、Zoom Rooms、Google Meet などのプロバイダーモードには、そのプロバイダーの要件に沿ったアカウントとライセンスが必要です。",
      },
      {
        criterion: "ハードウェア",
        croom: C.hardware,
        other: "HP 自身のバー。Studio X32 はハドルルームや小さな会議室向け、X52 は中規模の会議室向け、X72 は大きな会議室向けで、TC8 または TC10 タッチコントローラーを使います。",
      },
      {
        criterion: "ミーティングプラットフォーム",
        croom: "Zoom、Google Meet、そして自分で指定したサーバーの Jitsi Meet（Jitsi Meet への参加は、模擬のサーバーと、コンテナの中で自前でホストしたサーバーを相手にテストしたもので、実際の会議室ではまだ試していません）。さらに、自分で用意する Azure Communication Services を通じて Microsoft Teams にも参加します（模擬を相手にテストしただけです）。",
        other: "各バーのページには、Microsoft Teams、Zoom、Google Meet の認定を受けていると記載されています。HP のガイドには、Dialpad、GoToRoom、RingCentral Rooms、Tencent の名前も挙がっていますが、すべてのシステムで使えるわけではありません。",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams のミーティング",
        croom: C.teams,
        other: "Microsoft Teams Rooms は、HP のガイドにあるプロバイダーモードの1つです。",
        edge: "other",
      },
      {
        criterion: "SIP と H.323 の通話",
        croom: "非対応。",
        other: "初期設定の Poly Video Mode は、SIP と H.323 による、標準規格に基づくビデオ会議を提供します。",
        edge: "other",
      },
      {
        criterion: "自分のノートパソコンを使う",
        croom: "Laptop mode。ルーム端末に付けた USB 切替器とリレーを使います。その時間、会議室のカレンダーを押さえます。",
        other: "Poly Device Mode。USB でつないだノートパソコンが、バーを外付けのカメラ、マイク、スピーカーとして使います。",
      },
      {
        criterion: "テーブルのコントローラーとドアの表示",
        croom: "ルーム端末が配信するテーブルの画面とドアサイン。2台目の Pi、タブレット、または壁掛けパネルで表示します。",
        other: "TC10 タッチコントローラー。ビデオシステムとペアリングすると、会議室を操作します。会議室の外で単体で使うと、Zoom Rooms Scheduler または Microsoft Teams のパネルを動かします。",
      },
      {
        criterion: "管理とアクセス",
        croom: C.management,
        other: "クラウドサービスの HP Poly Lens。HP Poly デバイスの一覧管理、監視、トラブルシューティング、ソフトウェア更新を1か所で行え、シングルサインオンがあります。",
        edge: "other",
      },
      {
        criterion: "保証とサポート",
        croom: C.support,
        other: "HP は HP Poly+ サポートを販売していて、週7日24時間の技術サポートとハードウェアの先出し交換があります。私たちが読んだページに、保証期間の記載はありません。",
        edge: "other",
      },
      {
        criterion: "アカウントとサーバー",
        croom: C.serversShort,
        other: "システムは、クラウドの HP Poly Lens に登録します。Google Meet については、HP のガイドでは、システムを Google Workspace の管理ポータルに登録します。",
      },
    ],
    chooseOther: [
      "部品のキットではなく、会議室の大きさに合った完成したビデオバーがほしい。",
      "組織が Microsoft Teams でミーティングを行っている。または、会議室から SIP か H.323 の通話をかける必要がある。",
      "自分が使うプラットフォーム自身の認定済み会議室用ソフトウェアと、その管理ツールを使いたい。",
      "すべてのデバイスのクラウド管理と、ハードウェアの交換が付いたベンダーのサポートプランを求めている。",
      "チームの誰にも、会議室システムを組み立て、インストールし、保守する時間がない。",
    ],
    chooseCroom: [
      "会議室が小さく、Raspberry Pi と USB カメラ、スピーカーフォンで足りる。",
      "組織が Google Workspace を使い、Google Meet か自分の Zoom アカウントでミーティングを行っている。",
      "どのプラットフォームの会議室ライセンスも、会議室システム用のベンダーのアカウントも持ちたくない。",
      "読んで変更できるオープンソースソフトウェアを求めていて、自分で保守する用意がある。",
    ],
    faq: [
      {
        q: "Poly Studio X にライセンスは必要ですか？",
        a: "HP の Poly Partner Mode のガイドによると、システムを Teams Rooms、Zoom Rooms、Google Meet などのサードパーティのプロバイダーモードで使うには、そのプロバイダーの要件に沿ったアカウントとライセンスが必要です。Google Meet については、Google Meet のライセンスがある Google Workspace アカウントが必要だと書かれています。初期設定では、システムは Poly Video Mode になっています。",
      },
      {
        q: "Poly Studio X は Zoom、Teams、Google Meet に参加できますか？",
        a: "Studio X の各ページには、バーが Microsoft Teams、Zoom、Google Meet の認定を受けていると記載されています。Studio X32 のページには、クラウドのビデオアプリが内蔵されていて、PC も別のゲートウェイも必要ないとあります。HP のガイドは、セットアップのときにプロバイダーを1つ選び、あとからシステムのウェブインターフェースで変更する手順を説明しています。変更すると、システムは再起動します。",
      },
      {
        q: "Croom は Zoom や Google Meet の認定を受けていますか？",
        a: "いいえ。Croom は独立したオープンソースプロジェクトです。Zoom には Zoom の Meeting SDK を通して、Google Meet にはサインインした Google Workspace ユーザーとして参加しますが、どちらの会社の認定も受けていません。",
      },
      {
        q: "Croom は SIP や H.323 の通話をかけられますか？",
        a: "いいえ。Croom が参加するのは、Zoom と Google Meet のミーティング、そして自分で指定したサーバーの Jitsi Meet だけです（Jitsi Meet への参加は、模擬のサーバーと、コンテナの中で自前でホストしたサーバーを相手にテストしたもので、実際の会議室ではまだ試していません）。さらに、自分で用意する Azure Communication Services を通じた Microsoft Teams にも参加します（模擬を相手にテストしただけです）。それ以外の通話では、専用の USB 切替器を取り付けた会議室なら、Laptop mode が会議室のカメラ、スピーカーフォン、テレビをテーブルのノートパソコンに貸し出します。",
      },
    ],
    sources: [
      { label: "HP Poly: all-in-one video bars", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html" },
      { label: "HP Poly Studio X32", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x32.html" },
      { label: "Poly Studio X52", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x52.html" },
      { label: "HP Poly Studio X72", url: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one/studio-x72.html" },
      { label: "HP Poly Lens", url: "https://www.hp.com/us-en/poly/software-and-services/software/poly-lens.html" },
      { label: "HP Poly: software and services", url: "https://www.hp.com/us-en/poly/software-and-services.html" },
      {
        label: "HP: Poly Partner Mode Administrator Guide 4.7.0 (PDF)",
        url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_12912761_en-US-1.pdf",
      },
      {
        label: "HP: Poly Video Mode Administrator Guide 4.7.0 (PDF)",
        url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_12832044_en-US-1.pdf",
      },
      { label: "HP: Poly TC10 Admin Guide 6.5.0 (PDF)", url: "https://kaas.hpcloud.hp.com/pdf-public/pdf_8515095_en-US-1.pdf" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-30",
  },

  // ─────────────────────────── Yealink MeetingBar ───────────────────────────
  {
    slug: "croom-vs-yealink-meetingbar",
    competitor: "yealink-meetingbar",
    competitorName: "Yealink MeetingBar",
    competitorUrl: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
    title: "Croom と Yealink MeetingBar の比較：Teams や Zoom の認定バーか、自分で作るオープンソースの会議室か",
    metaTitle: "Croom と Yealink MeetingBar の公平な比較",
    description:
      "Yealink MeetingBar のビデオバーは、Microsoft Teams と Zoom の認定を受け、Android で動きます。Croom は Raspberry Pi 用の無料ソフトウェアで、Zoom と Google Meet に参加します。",
    intro:
      "Yealink の MeetingBar は、Android をベースにしたオールインワンのビデオバーのシリーズです。MeetingBar A40 は小さな会議室向け、A50 は中規模から大規模の会議室向けで、どちらも Microsoft Teams Rooms on Android のデバイスとして販売されています。A40 は、Zoom Rooms アプライアンスとしても販売されています。Croom は、Raspberry Pi と自分で選んだ USB カメラ、スピーカーフォンで会議室を作る、無料のオープンソースソフトウェアです。",
    verdict:
      "組織が Microsoft Teams でミーティングを行っている場合や、2年間のハードウェア保証が付いた、認定済みの完成した Zoom Rooms デバイスを求める場合は、MeetingBar のほうがよい選択です。Croom が向いているのは、Google Workspace を使い、Google Meet か自分の Zoom アカウントでミーティングを行う小さなチームです。私たちが読んだ MeetingBar のページは、プラットフォームとして Microsoft Teams と Zoom を挙げていて、Google Meet には触れていません。Croom はベンダーのサポートがない若いプロジェクトで、インストールと保守は自分で行います。",
    table: [
      {
        criterion: "どんなものか",
        croom: C.what,
        other: "ハードウェア。Android 13 をベースにしたオールインワンのビデオバーで、Microsoft Teams Rooms on Android のデバイス、または Zoom Rooms アプライアンスとして販売されています。",
      },
      {
        criterion: "ライセンスと料金",
        croom: C.fee,
        other: "ハードウェアの購入。Yealink の手順ページによると、Zoom Rooms にも Microsoft Teams Rooms にも、それぞれのプラットフォームのライセンスが必要です。",
      },
      {
        criterion: "ハードウェア",
        croom: C.hardware,
        other: "Yealink 自身のバー。MeetingBar A40 は小さな会議室向け、A50 は中規模から大規模の会議室向けで、CTP25 タッチコンソールを使います。",
      },
      {
        criterion: "Microsoft Teams のミーティング",
        croom: C.teams,
        other: "A40 と A50 は、Microsoft Teams Rooms on Android のデバイスとして販売されています。Yealink によると、A40 とその CTP25 コンソールは Microsoft Teams の認定を受けています。",
        edge: "other",
      },
      {
        criterion: "Zoom ミーティング",
        croom: C.zoom,
        other: "MeetingBar A40 は Zoom Rooms アプライアンスとしても販売されていて、Yealink によると Zoom の認定を受けています。",
        edge: "other",
      },
      {
        criterion: "Google Meet のミーティング",
        croom: C.meet,
        other: "私たちが読んだ MeetingBar のページは、Google Meet に触れていません。ほかの会議アプリについての Yealink の答えは、BYOD モードです。ノートパソコンで通話を行い、バーをそのカメラと音声機器として使います。",
      },
      {
        criterion: "SIP と H.323 の通話",
        croom: "非対応。",
        other: "General Mode では、SIP と H.323 の通話の発信と着信ができます。Yealink は、これを MeetingBar A10、A30、A40 と MeetingBoard シリーズについて挙げています。",
        edge: "other",
      },
      {
        criterion: "自分のノートパソコンを使う",
        croom: "Laptop mode。ルーム端末に付けた USB 切替器とリレーを使います。その時間、会議室のカレンダーを押さえます。",
        other: "有線の BYOD モード。USB-C ケーブルでつないだノートパソコンが、バーをカメラ、マイク、スピーカーとして使います。",
      },
      {
        criterion: "テーブルのコントローラーとドアの表示",
        croom: "ルーム端末が配信するテーブルの画面とドアサイン。2台目の Pi、タブレット、または壁掛けパネルで表示します。",
        other: "CTP25 タッチコンソール。机の上にも壁にも設置できます。Yealink の製品一覧には、会議室のスケジュール表示パネルの RoomPanel E2 もあります。",
      },
      {
        criterion: "管理とアクセス",
        croom: C.management,
        other: "Yealink Management Cloud Service、または Teams 管理センターのような、プラットフォーム自身のコンソール。ファームウェアの一括更新、メールでのアラーム、スケジュールされたタスクがあります。",
        edge: "other",
      },
      {
        criterion: "保証とサポート",
        croom: C.support,
        other: "Teams と Zoom の会議室システムについての Yealink の PrimeCare のページによると、標準で2年間のハードウェア保証が付きます。PrimeCare は、一部の地域で認定パートナーが再販していて、優先サポートと翌営業日交換が加わります。",
        edge: "other",
      },
      {
        criterion: "アカウントとサーバー",
        croom: C.servers,
        other: "Yealink Management Cloud Service は Microsoft Azure 上で動きます。Teams Rooms または Zoom Rooms 用に構成したバーは、そのプラットフォームにサインインするか、そのプラットフォームでアクティベートします。",
      },
    ],
    chooseOther: [
      "組織が Microsoft Teams でミーティングを行っている。Croom は、自分で用意するサービスを通した外部の参加者としてだけ Teams ミーティングに参加し、実際のミーティングでは一度も試していません。",
      "自分で申請する SDK アプリを通して Zoom に参加する会議室ではなく、認定済みの Zoom Rooms アプライアンスがほしい。",
      "部品のキットではなく、2年間のハードウェア保証が付いた完成したデバイスがほしい。",
      "会議室から SIP か H.323 の通話をかける必要がある。",
      "セキュリティポリシーが、サインインなしで提供される会議室の操作画面を認めていないか、組織が管理する認証局の証明書を求めている。",
    ],
    chooseCroom: [
      "組織が Google Workspace を使い、Google Meet でミーティングを行っている。私たちが読んだ MeetingBar のページは、Google Meet に触れていません。",
      "どのプラットフォームの会議室ライセンスも、会議室システム用のベンダーのアカウントも持ちたくない。",
      "すでに持っている、または自由に選べる Raspberry Pi と USB カメラ、スピーカーフォンを使いたい。",
      "読んで変更できるオープンソースソフトウェアを求めていて、自分で保守する用意がある。",
    ],
    faq: [
      {
        q: "Yealink MeetingBar にライセンスは必要ですか？",
        a: "デバイスの接続についての Yealink の手順ページによると、Zoom Rooms にも Microsoft Teams Rooms にも、それぞれのプラットフォーム専用のライセンスが必要です。Zoom Rooms ライセンス、または Microsoft 365 管理センターで取得する Microsoft Teams Rooms ライセンスです。",
      },
      {
        q: "MeetingBar は Google Meet に参加できますか？",
        a: "私たちが読んだ MeetingBar A40 と A50 のページは、Microsoft Teams と Zoom を挙げていて、Google Meet には触れていません。サードパーティの会議アプリについて、Yealink の A50 のページは BYOD モードを答えとしています。ノートパソコンをバーにつなぎ、アプリを開き、音声とビデオのデバイスとしてバーを選びます。",
      },
      {
        q: "Croom は Zoom や Google Meet の認定を受けていますか？",
        a: "いいえ。Croom は独立したオープンソースプロジェクトです。Zoom には Zoom の Meeting SDK を通して、Google Meet にはサインインした Google Workspace ユーザーとして参加しますが、どちらの会社の認定も受けていません。",
      },
      {
        q: "MeetingBar のように、Croom は Microsoft Teams のミーティングに参加できますか？",
        a: "組織が自分で用意し、費用を払う Azure Communication Services を通してだけ参加できます。会議室は外部の参加者として、ミーティングの主催組織がゲストを受け入れる場合に参加します。これは模擬のライブラリを相手にテストしただけで、実際の Teams ミーティングでは一度も試していません。それ以外の場合は、Laptop mode が会議室のカメラ、スピーカーフォン、テレビをテーブルのノートパソコンに貸し出します。",
      },
    ],
    sources: [
      {
        label: "Yealink MeetingBar A40, Microsoft Teams Rooms on Android",
        url: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
      },
      { label: "Yealink MeetingBar A40, Zoom Rooms appliance", url: "https://www.yealink.com/en/product-detail/zoom-rooms-meetingbar-a40" },
      {
        label: "Yealink MeetingBar A50, Microsoft Teams Rooms on Android",
        url: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a50",
      },
      { label: "Yealink General Mode", url: "https://www.yealink.com/en/onepage/generalmode" },
      { label: "Yealink Management Cloud Service", url: "https://www.yealink.com/en/product-detail/management-cloud-service" },
      { label: "Yealink Partner PrimeCare Service", url: "https://www.yealink.com/en/onepage/prime-care-service" },
      {
        label: "Yealink: How to connect to Zoom Rooms and Microsoft Teams Rooms",
        url: "https://www.yealink.com/en/onepage/how-to-connect-conference",
      },
      {
        label: "Yealink Support: Wired BYOD mode",
        url: "https://support.yealink.com/docs/a50/wired-byod-mode/9287cc9fb5fa402c85fcc9f489d13cea",
      },
      {
        label: "Yealink: Space IoT devices",
        url: "https://www.yealink.com/en/product-list/microsoft-zoom-device?filter=space-iot-devices",
      },
    ],
    checked: "2026-11-29",
    updated: "2026-11-30",
  },

  // ───────────────────────────── Joan ─────────────────────────────
  // Joan books rooms and shows them at the door; it does not run the meeting. The page compares it with Croom's door sign and booking.
  {
    slug: "croom-vs-joan",
    competitor: "joan",
    competitorName: "Joan",
    competitorUrl: "https://getjoan.com/",
    title: "Croom と Joan の比較：会議室の予約ディスプレイか、ドアサイン付きの会議室システムか",
    metaTitle: "Croom と Joan の比較：予約ディスプレイか会議室システムか",
    description:
      "Joan は会議室予約のプラットフォームで、ePaper のドア用ディスプレイがあり、デバイスごとにサブスクリプションが必要です。Croom は無料の会議室システムで、ドアサインから Google カレンダーに予約できます。",
    intro:
      "Joan は、会議室、デスク、駐車場、備品を予約するためのワークプレイス向けプラットフォームで、会議室のドア用に自社の ePaper ディスプレイがあります。Joan のページが説明しているのは予約とディスプレイで、カメラや、ビデオ通話に参加する方法ではありません。Croom は、会議室のテレビでミーティングを行い、ドアサインも配信する、無料のオープンソースソフトウェアです。そのためこのページでは、Croom の一部分であるドアサインと予約を、Joan が本来の目的としているものと比べます。",
    verdict:
      "予約だけなら、Joan は Croom よりずっと多くのことができます。Google Workspace、Microsoft 365、Exchange と同期し、誰もチェックインしなかった会議室を解放し、利用状況の分析を表示します。ePaper ディスプレイは、ケーブルなしでバッテリーで動きます。Croom のドアサインは、会議室のコンピューターが配信する1枚のページです。予約できるのは Google カレンダーか、実際のテナントではまだ試していない Microsoft 365 の会議室メールボックスで、画面は自分で用意して電源をつなぎ、ページはローカルネットワーク上でサインインなしで開かれています。Croom が意味を持つのは、会議室のビデオシステムとドアサインを、自分でホストする1つの無料のプロジェクトでまかないたくて、ベンダーのサポートがない若いプロジェクトであることを受け入れられる場合です。",
    table: [
      {
        criterion: "どんなものか",
        croom: "テレビの裏の会議室のコンピューターで動かす、オープンソースソフトウェア（Apache License 2.0）。ミーティングに参加し、テーブルの画面とドアサインを配信します。",
        other: "会議室、デスク、駐車場、備品を予約するクラウドプラットフォーム。来訪者管理とデジタルサイネージがあり、Joan 自身の ePaper のドア用ディスプレイもあります。",
      },
      {
        criterion: "ライセンスと料金",
        croom: C.fee,
        other: "サブスクリプション。1つのプランにユーザーとデバイスライセンスが含まれ、Joan につなぐ画面には、1台ごとにデバイスライセンスが必要です。ハードウェアは別に購入します。Joan は30日間の無料トライアルを提供しています。",
        edge: "croom",
      },
      {
        criterion: "ドア用ディスプレイのハードウェア",
        croom: "ブラウザのある小さな画面なら、どれでも使えます。電源とネットワークが必要です。SMT1019 壁掛けパネルでは、アプリがパネルの縁も状態の色で光らせます。",
        other: "Joan の ePaper ディスプレイ。Joan 6 Pro はワイヤレスで、Joan によると1回の充電で最大6か月もつバッテリーがあり、オプションで PoE マウントもあります。Joan は、タブレットや LCD ディスプレイでも動きます。",
        edge: "other",
      },
      {
        criterion: "ビデオミーティング",
        croom: "会議室は、テレビで Zoom と Google Meet に参加します。操作はテーブルの画面で行います。自分で指定したサーバーの Jitsi Meet にも参加します（Jitsi Meet への参加は、模擬のサーバーと、コンテナの中で自前でホストしたサーバーを相手にテストしたもので、実際の会議室ではまだ試していません）。",
        other: "Joan の目的ではありません。私たちが読んだページには、カメラも、マイクも、Joan のデバイスから通話に参加する方法も説明されていません。",
        edge: "croom",
      },
      {
        criterion: "カレンダー",
        croom: C.calendar,
        other: "Google Workspace、Microsoft 365、Exchange、iCal。",
        edge: "other",
      },
      {
        criterion: "ドアの前での予約",
        croom: "ドアサインの Use now と Book。15分から4時間まで、今日または翌日からの6日間のどれかを予約できます。会議室が書き込めるカレンダーが必要です。Google カレンダーか、Microsoft 365 の会議室メールボックス（模擬のサービスを相手にテストしただけ）です。",
        other: "ディスプレイ上で、その場で15分、30分、45分、60分の予約ができます。アプリもログインも必要ありません。",
      },
      {
        criterion: "チェックインと、使われない会議室の解放",
        croom: "誰も来なかった予約を解放する機能はあります。カメラが会議室にいる人数を数えます。初期設定ではオフで、模擬の環境でテストしただけです。",
        other: "ドアの前でのチェックイン。設定した時間内に誰もチェックインしなければ、会議室は自動で解放されます。",
        edge: "other",
      },
      {
        criterion: "そのほかの予約方法",
        croom: "Google カレンダーそのものと、会議室のテーブルの画面。",
        other: "モバイルアプリ、MyJoan ウェブポータル、Outlook または Google カレンダー、Microsoft Teams と Slack 用のボット。",
        edge: "other",
      },
      {
        criterion: "利用状況の分析",
        croom: "予約の分析はありません。自分でホストするダッシュボードには、各会議室の状態とそのミーティングが表示されます。人数を数える機能をオンにした会議室では、カメラが数えた人数も表示されます。",
        other: "会議室、フロア、建物ごとの稼働率、需要のピーク、予約したのに誰も来なかったケースの傾向。",
        edge: "other",
      },
      {
        criterion: "管理とアクセス",
        croom: C.management,
        other: "MyJoan ウェブポータル。Google または Microsoft 365 によるシングルサインオンと、ロールに基づくアクセス制御があります。デバイスとサーバーは TLS 1.3 で通信します。",
        edge: "other",
      },
      {
        criterion: "データのある場所",
        croom: "会議室のコンピューターの中。Croom のサーバー、アカウント、テレメトリーはありません。会議室が通信する相手は、Zoom、Google、自分のダッシュボード、GitHub です。Jitsi Meet サーバーを指定した場合は、そのサーバーとも通信します。",
        other: "Joan のクラウドの中。EU のデータセンターにあり、Google Cloud でホストされています。Joan は、今後3か月分の会議室のカレンダーの予定を、主催者と出席者の名前とメールアドレスとともに保存します。",
      },
      {
        criterion: "認定とサポート",
        croom: C.support,
        other: "Visionect の商用製品。Visionect は ISO/IEC 27001:2022 の認証を取得しています。Joan 6 Pro のページには、1年間の限定保証が記載されています。",
        edge: "other",
      },
    ],
    chooseOther: [
      "必要なのは、会議室の予約とドア用ディスプレイだけである。会議室にはすでにビデオシステムがあるか、そもそも必要ない。",
      "会議室のカレンダーが Microsoft 365 か Exchange にある。Croom は Microsoft 365 の会議室メールボックスを読み取り、そこに予約もしますが、実際のメールボックスではまだ試していません。",
      "ドアまでケーブルを引かずに、バッテリーで何か月も動くディスプレイがほしい。",
      "チェックイン、使われない会議室の自動解放、多数の会議室にまたがる利用状況の分析を求めている。",
      "同じ製品で、デスクの予約、来訪者管理、デジタルサイネージも使いたい。",
      "セキュリティポリシーが、サインインなしで提供されるページを認めていないか、組織が管理する認証局の証明書を求めている。",
    ],
    chooseCroom: [
      "会議室のビデオシステムとドアサインを1つのプロジェクトでまかない、どちらにもサブスクリプションを持ちたくない。",
      "会議室の予約は Google カレンダーで行っていて、ドアの前とテーブルで予約できれば十分である。",
      "予約を、会議室のコンピューターと Google のあいだだけにとどめ、ほかのクラウドサービスを間に入れたくない。",
      "ドアの横に置けるタブレットか壁掛けパネルがあり、そこに電源とネットワークがある。",
      "会議室が信頼できるネットワークにあり、ベンダーのサポートがない若いプロジェクトであることを受け入れられる。",
    ],
    faq: [
      {
        q: "Joan はビデオミーティングに参加しますか？",
        a: "Joan のページが説明しているのは、会議室、デスク、駐車場、備品を予約するプラットフォームで、来訪者管理とデジタルサイネージがあります。私たちが読んだページには、カメラも、マイクも、Joan のデバイスから通話に参加する方法も説明されていません。Zoom との連携は、Zoom Room のカレンダーの予定を Joan のデバイスに表示するものと説明されています。",
      },
      {
        q: "Joan のディスプレイにサブスクリプションは必要ですか？",
        a: "Joan のページによれば、必要です。Joan 6 Pro のページには、このデバイスにはサブスクリプションが必要で、画面またはパネル1台ごとに Joan のデバイスライセンスが1つ必要だとあります。料金ページには、ディスプレイ本体は別に購入すること、Outlook や Google カレンダーから会議室を予約する人はユーザーとして請求されないことが書かれています。",
      },
      {
        q: "Croom のドアサインは、Croom のほかの部分なしで使えますか？",
        a: "いいえ。ドアサインは、会議室のコンピューターが配信するページで、そのアドレスの末尾に /sign を付けたところにあり、その1部屋を表示します。ホスティング版も、中央の予約サービスもありません。会議室がそれぞれ、自分のサインを配信します。",
      },
      {
        q: "Croom は Microsoft 365 のカレンダーで会議室を予約できますか？",
        a: "はい、会議室が会議室メールボックスへの書き込みを許可されていれば、できます。読み取りのアクセスだけの場合、ドアサインには、ボタンがあるはずの場所に Book this room in Outlook と表示されます。Microsoft 365 のカレンダーの読み取りと、そこへの予約は、模擬のサービスを相手にテストしただけで、実際のテナントではまだ試していません。",
      },
    ],
    sources: [
      { label: "Joan: home page", url: "https://getjoan.com/" },
      { label: "Joan: room booking solution", url: "https://getjoan.com/room-booking-solution/" },
      { label: "Joan pricing", url: "https://getjoan.com/pricing/" },
      { label: "Joan 6 Pro product page", url: "https://getjoan.com/shop/joan-6-pro/" },
      { label: "Joan on any device brand", url: "https://getjoan.com/any-display-brand/" },
      { label: "Joan security center", url: "https://getjoan.com/security/" },
    ],
    checked: "2026-11-29",
    updated: "2026-11-30",
  },
];
