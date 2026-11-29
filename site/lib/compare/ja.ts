import type { Comparison } from "./types";

// Japanese comparison pages (ja): a faithful translation of lib/compare/en.ts.
// Plain text only: no links, no HTML, no markdown.
// Every claim about another product comes from that vendor's own public pages,
// listed in `sources` and read on the `checked` date. Nothing is added to the
// English text and nothing is softened. No price is quoted.

const CHECKED = "2026-11-28";
const UPDATED = "2026-11-29";

// The cells about Croom that the English pages repeat word for word.
const C = {
  what: "テレビの裏の Raspberry Pi または PC に自分でインストールする、オープンソースソフトウェア（Apache License 2.0）。",
  fee: "ライセンスなし、Croom のアカウントなし、料金なし。",
  hardware: "Raspberry Pi 4（4 GB）または Pi 5、あるいは PC。PC へのインストールは、コンテナの中でだけ検証しています。任意の USB カメラとスピーカーフォン、任意の HDMI 画面。",
  zoom: "Zoom の Meeting SDK を通して参加します。自分の Zoom アカウントのミーティングは動作します。ほかのアカウントが主催するミーティングには、Zoom の審査で承認された自前の Meeting SDK アプリが必要です。",
  meet: "会議室は、専用の Google Workspace ユーザーとしてサインインした状態で参加します。ミュート、カメラ、字幕、レイアウト、チャット、主催者の操作をテーブルから行えます。",
  laptop: "非対応。代わりに、Laptop mode が会議室のカメラ、スピーカーフォン、テレビをテーブルのノートパソコンに貸し出します。",
  calendar: "Google カレンダー。会議室の画面から予約できます。Microsoft 365 の会議室メールボックスは読み取り専用で、それも模擬のサービスを相手にテストしただけです。",
  management: "自分でホストするダッシュボード。会議室のページは、ローカルネットワーク上の誰にでも、暗号化なしの HTTP で開かれています。PIN で守られているのは Settings だけです。",
  support: "なし。ベンダーのサポートも、認定も、保証もない、若いコミュニティプロジェクトです。このプロジェクト自身は、まだ実機で検証していません。",
  servers: "Croom のサーバー、アカウント、テレメトリーはありません。会議室が通信する相手は、Zoom、Google、自分のダッシュボード、GitHub です。",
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
        croom: C.laptop,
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
      "会議室のカレンダーが Microsoft 365 か Exchange にある。Croom は Microsoft 365 の会議室メールボックスを読み取るだけで、実際のメールボックスではまだ試していません。",
      "認定ハードウェア、製品の後ろ盾となるベンダー、多数の会議室の一元管理を求めている。",
      "セキュリティポリシーが、サインインなしの暗号化なしの HTTP で提供される会議室の操作画面を認めていない。",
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
        croom: C.laptop,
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
      "セキュリティポリシーが、サインインなしの暗号化なしの HTTP で提供される会議室の操作画面を認めていない。",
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
        a: "一部は使えます。会議室は Zoom Meeting SDK アプリの鍵で Zoom に参加でき、Microsoft 365 の会議室カレンダーを読み取ることもできます。Google Meet への参加と、会議室の画面からの予約には Google が必要です。会議室ごとに、Google Workspace ユーザーとリソースカレンダーを用意します。",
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
      "Teams Rooms は、Basic または Pro ライセンスを付けた認定デバイスで動き、Teams、Zoom、Webex、Meet に参加できます。Croom は無料ですが、Teams には参加しません。",
    intro:
      "Microsoft Teams Rooms は、Teams ミーティングのための Microsoft の会議室システムです。Teams Rooms ライセンスを付けた、認定済みの Windows または Android デバイスで動かします。Croom は、Zoom と Google Meet に参加する、Raspberry Pi 用の無料のオープンソースソフトウェアです。手短に答えると、ミーティングが Teams で行われているなら、現時点で Croom は Teams Room の代わりにはなりません。",
    verdict:
      "Microsoft 365 を使う組織には、Teams Rooms が適した道具です。Teams ミーティングにネイティブに参加し、Exchange の会議室カレンダーを読み取り、Zoom、Webex、Google Meet のミーティングにゲストとして参加できます。Croom は Teams には参加せず、Microsoft 365 の会議室カレンダーは読み取るだけで、そこに予約することはできません。Croom が意味を持つのは、組織が Google Workspace を使い、Zoom か Meet でミーティングを行い、若いオープンソースプロジェクトを自分たちで保守する意思がある場合だけです。",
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
        croom: C.laptop,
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
      "組織が Microsoft Teams でミーティングを行っている。Croom は Teams ミーティングに参加しません。",
      "会議室のカレンダーが Exchange か Microsoft 365 にある。Croom は Microsoft 365 の会議室メールボックスを読み取るだけで、実際のメールボックスではまだ試していません。",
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
        a: "いいえ。Teams には対応していません。Teams の通話では、Laptop mode が会議室のカメラ、スピーカーフォン、テレビをテーブルのノートパソコンに貸し出し、その時間、会議室のカレンダーを押さえます。",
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
        a: "一部は使えます。会議室は Microsoft 365 の会議室メールボックスを読み取れます。予約を表示し、Zoom か Google Meet のリンクがある予約には参加します。そのカレンダーに予約することはできず、Teams のリンクしかない予約は、表示されますが参加はできません。これは模擬のサービスを相手にテストしただけで、実際のテナントではまだ試していません。",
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
      "Cisco のデバイスは、広い会議室、複数のプラットフォームが混在する環境、そして一元管理、暗号化された管理、保証を必要とする IT チームのための選択肢です。Croom は、Google Workspace を使い、Zoom か Google Meet でミーティングを行う小さな会議室を、部品代と自分の時間だけでまかないます。Croom は Webex にも Teams にも参加せず、ベンダーのサポートがなく、若いプロジェクトです。",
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
        croom: "非対応。",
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
        croom: "どこにも登録しません。Croom のサーバー、アカウント、テレメトリーはありません。会議室が通信する相手は、Zoom、Google、自分のダッシュボード、GitHub です。",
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
      "Webex か Microsoft Teams でミーティングを行っている。Croom はどちらにも参加しません。",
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
        a: "いいえ。Cisco のデータシートには、HTTPS と SSH 経由の管理と、暗号化されたメディアが記載されています。Croom の会議室のページは、ローカルネットワーク上で暗号化なしの HTTP のまま開かれていて、PIN で守られているのは Settings だけです。そのため、端末に届く人なら誰でもミーティングを操作できます。Croom の会議室は、信頼できるネットワークに置いてください。",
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
      "Microsoft Teams を含め、自分が使うプラットフォーム自身の会議室用ソフトウェアが動く、保証付きの完成品がほしいなら、Neat のデバイスのほうが簡単な道です。Croom はライセンス料がなく、すべての部品を自分で選べますが、組み立てと保守は自分で行い、参加できるのは Zoom と Google Meet だけです。Croom はベンダーのサポートがない若いプロジェクトなので、会議室の存在を忘れていたいチームではなく、自分で手を入れたいチームに向いています。",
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
        croom: "Zoom と Google Meet。",
        other: "Google Meet、Microsoft Teams、Zoom の認定を受けています。加えて、単一のビデオプラットフォームなしで使うための Neat Open があります。",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams のミーティング",
        croom: C.laptop,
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
        croom: C.servers,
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
        a: "いいえ。Croom は Teams に対応していません。そうした通話では、Laptop mode が会議室のカメラ、スピーカーフォン、テレビをテーブルのノートパソコンに貸し出します。",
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
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-logitech-rally-bar",
    competitor: "logitech-rally-bar",
    competitorName: "Logitech Rally Bar",
    competitorUrl: "https://www.logitech.com/en-us/business/shop/p/rally-bar-2",
    title: "Croom vs Logitech Rally Bar: should you buy a video bar or build the room on a Raspberry Pi?",
    metaTitle: "Croom vs Logitech Rally Bar: Video Bar or Raspberry Pi?",
    description:
      "Logitech Rally Bar video bars are certified for Microsoft Teams, Zoom and Google Meet. Croom is free software for a Raspberry Pi that joins Zoom and Meet.",
    intro:
      "Logitech's Rally Bar family is a range of all-in-one video bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms. Logitech calls CollabOS the unifying operating system for its devices. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Rally Bar is the simpler route if you want one finished device, with the camera, microphones and speakers built in, that is certified for Microsoft Teams, Zoom and Google Meet and comes with a two-year warranty and cloud management. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, so it fits teams that want to tinker, not teams that want to forget the room exists.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars with a camera, microphones and speakers. Logitech calls CollabOS the unifying operating system for its devices.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Logitech says a platform license is required when Rally Bar Huddle is set up with Microsoft Teams Rooms, Zoom Rooms or Google Meet, and none in BYOD mode.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone. Built on the Logitech MeetUp.",
        other: "Logitech's own bars: Rally Bar Huddle for huddle and small rooms, Rally Bar and Rally Bar 2 for medium to large rooms.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "The Rally Bar 2 page says it is certified for use with Microsoft Teams, Zoom and Google Meet.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The Rally Bar 2 page lists Microsoft Teams Rooms among its platforms. The bar is set up as a PC-based or an Android-based room system.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "A BYOD mode on Rally Bar 2. Rally Bar Huddle connects to a room PC or a laptop as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "Tap IP, a touch controller, and Tap Scheduler, a scheduling panel with colored LED lights that show availability at a distance.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Logitech Sync, a cloud platform. Monitoring, settings and updates are in the plan included with the purchase; remote access to the device's screen and email alerts need a paid service plan.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A standard two-year warranty and help desk support in business hours. The Select service plan, paid per room and per year, adds 24/7 support and next-business-day replacement where possible.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Devices are managed from Logitech Sync, a cloud platform. Logitech says a Rally Bar Huddle set up with Teams Rooms, Zoom Rooms or Google Meet also needs that platform's license.",
      },
    ],
    chooseOther: [
      "You want one finished device with the camera, microphones and speakers built in, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams and wants a Teams Rooms device.",
      "You want your platform's own certified room software, on hardware with a two-year warranty.",
      "You want cloud management, and a paid service plan with support around the clock.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "You already own a USB camera and speakerphone, such as a Logitech MeetUp, and want to put a Raspberry Pi behind it.",
      "You want no room license from any platform and no vendor account for the room system.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want open-source software you can read and change.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does a Logitech Rally Bar need a license?",
        a: "Logitech's Rally Bar Huddle page says a platform license is required when the bar is configured with a third-party video conferencing service, such as Microsoft Teams Rooms, Zoom Rooms or Google Meet, and that no additional license is required in BYOD mode. The basic plan of Logitech Sync is included in the purchase.",
      },
      {
        q: "Can Croom use a Logitech camera?",
        a: "Yes, over USB. Croom is built on the Logitech MeetUp, and any USB camera and speakerphone joins meetings. Croom does not run on a Rally Bar: it runs on a Raspberry Pi or a PC beside the camera. A Rally Bar used as a USB camera has not been tried with Croom.",
      },
      {
        q: "What is CollabOS?",
        a: "Logitech calls CollabOS the unifying operating system for its devices. Its page says CollabOS unifies video, audio, touch panels and sensors, and names its framing and noise suppression RightSight 2 and RightSound 2. Croom has no equal to that: the camera is framed with presets from the table screen, and its auto framing is tested against stand-ins only.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a Rally Bar running Teams Rooms?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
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
    updated: "2026-11-29",
  },

  // ─────────────────────────── Poly Studio X (HP) ───────────────────────────
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-poly-studio-x",
    competitor: "poly-studio-x",
    competitorName: "Poly Studio X",
    competitorUrl: "https://www.hp.com/us-en/poly/video-conferencing/all-in-one.html",
    title: "Croom vs Poly Studio X: is a Raspberry Pi room a fair alternative to HP's video bars?",
    metaTitle: "Croom vs Poly Studio X: Open-Source Room Compared",
    description:
      "HP Poly Studio X video bars have Teams, Zoom and Google Meet apps built in, with that provider's license. Croom is free and joins Zoom and Meet.",
    intro:
      "Poly Studio X is HP's family of all-in-one video bars: the Studio X32 for small rooms, the X52 for medium rooms and the X72 for large rooms, each with a camera, microphones, speakers and video apps built in. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A Poly Studio X bar is the better choice if you want a finished device certified for Microsoft Teams, Zoom and Google Meet, with cloud management and a vendor's support plans behind it. Croom has no license fee and runs on parts you choose, but you install and maintain it, and it joins Zoom and Google Meet only. Croom is a young project with no vendor support, and Zoom meetings hosted by other accounts need your own Meeting SDK app approved by Zoom first.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars from HP, under the Poly name, with a camera, microphones, speakers and video apps built in.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. HP's guide says a provider mode such as Teams Rooms, Zoom Rooms or Google Meet needs an account and a license per the provider's requirements.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "HP's own bars: Studio X32 for huddle or small rooms, X52 for mid-sized rooms and X72 for large rooms, with a TC8 or TC10 touch controller.",
      },
      {
        criterion: "Meeting platforms",
        croom: "Zoom and Google Meet.",
        other: "Each bar's page lists it as certified for Microsoft Teams, Zoom and Google Meet. HP's guide also names Dialpad, GoToRoom, RingCentral Rooms and Tencent, not all on every system.",
        edge: "other",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "Microsoft Teams Rooms is one of the provider modes in HP's guide.",
        edge: "other",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "Poly Video Mode, the default, offers standards-based video conferencing over SIP and H.323.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Poly Device Mode: a laptop connected over USB uses the bar as its external camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The TC10 touch controller. Paired with a video system it controls the room; on its own outside a room it runs Zoom Rooms Scheduler or a Microsoft Teams panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "HP Poly Lens, a cloud service: inventory, monitoring, troubleshooting and software updates for HP Poly devices from one place, with single sign-on.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "HP sells HP Poly+ support, with 24x7 technical support and advance hardware replacement. The pages we read state no warranty length.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Systems register with HP Poly Lens in the cloud. For Google Meet, HP's guide has the system registered in the Google Workspace admin portal.",
      },
    ],
    chooseOther: [
      "You want a finished video bar sized for the room, rather than a kit of parts.",
      "Your organization meets on Microsoft Teams, or the room must place SIP or H.323 calls.",
      "You want your platform's own certified room software, with its admin tools.",
      "You want cloud management of every device, and a vendor's support plan with hardware replacement.",
      "Nobody on the team has time to assemble, install and maintain a room system.",
    ],
    chooseCroom: [
      "You have a small room, and a Raspberry Pi with a USB camera and speakerphone is enough.",
      "Your organization runs on Google Workspace and meets on Google Meet or on your own Zoom account.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Poly Studio X need a license?",
        a: "HP's Poly Partner Mode guide says that to use the system in a third-party provider mode, such as Teams Rooms, Zoom Rooms or Google Meet, you must have an account and license per the provider's requirements. For Google Meet it says you need a Google Workspace account with Google Meet licenses. By default the system is set to Poly Video Mode.",
      },
      {
        q: "Can a Poly Studio X join Zoom, Teams and Google Meet?",
        a: "Each Studio X page lists the bar as certified for Microsoft Teams, Zoom and Google Meet, and the Studio X32 page says the cloud video apps are built in, with no PC or separate gateway required. HP's guide describes choosing one provider at setup and changing it later in the system's web interface, after which the system restarts.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom place SIP or H.323 calls?",
        a: "No. Croom joins Zoom and Google Meet meetings only. For any other call, Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table, in rooms fitted with its USB switch.",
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
    updated: "2026-11-29",
  },

  // ─────────────────────────── Yealink MeetingBar ───────────────────────────
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-yealink-meetingbar",
    competitor: "yealink-meetingbar",
    competitorName: "Yealink MeetingBar",
    competitorUrl: "https://www.yealink.com/en/product-detail/microsoft-teams-rooms-meetingbar-a40",
    title: "Croom vs Yealink MeetingBar: a certified Teams or Zoom bar, or an open-source room you build?",
    metaTitle: "Croom vs Yealink MeetingBar: A Fair Comparison",
    description:
      "Yealink MeetingBar video bars are certified for Microsoft Teams and Zoom and run on Android. Croom is free software for a Raspberry Pi: Zoom and Google Meet.",
    intro:
      "Yealink's MeetingBar is a family of all-in-one video bars based on Android: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, sold as Microsoft Teams Rooms on Android devices, and the A40 also as a Zoom Rooms appliance. Croom is free open-source software that builds a room from a Raspberry Pi and a USB camera and speakerphone you choose.",
    verdict:
      "A MeetingBar is the better choice if your organization meets on Microsoft Teams, or wants a finished, certified Zoom Rooms device with a two-year hardware warranty. Croom fits a small team on Google Workspace that meets on Google Meet or on its own Zoom account: the MeetingBar pages we read name Microsoft Teams and Zoom as platforms, and do not mention Google Meet. Croom is a young project with no vendor support, and you install and maintain it yourself.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) that you install on a Raspberry Pi or a PC behind the TV.",
        other: "Hardware: all-in-one video bars based on Android 13, sold as Microsoft Teams Rooms on Android devices or as Zoom Rooms appliances.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A hardware purchase. Yealink's how-to page says both Zoom Rooms and Microsoft Teams Rooms require licenses for the respective platforms.",
      },
      {
        criterion: "Hardware",
        croom: "A Raspberry Pi 4 (4 GB) or Pi 5, or a PC, whose install is verified in containers only. Any USB camera and speakerphone, any HDMI screen.",
        other: "Yealink's own bars: the MeetingBar A40 for small rooms and the A50 for medium to large rooms, with the CTP25 touch console.",
      },
      {
        criterion: "Microsoft Teams meetings",
        croom: "Not supported. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table instead.",
        other: "The A40 and A50 are sold as Microsoft Teams Rooms on Android devices. Yealink says the A40 and its CTP25 console are certified for Microsoft Teams.",
        edge: "other",
      },
      {
        criterion: "Zoom meetings",
        croom: "Joined through Zoom's Meeting SDK. Meetings on your own Zoom account work. Meetings hosted by another account need your own Meeting SDK app approved by Zoom's review.",
        other: "The MeetingBar A40 is also sold as a Zoom Rooms appliance, and Yealink says it is certified for Zoom.",
        edge: "other",
      },
      {
        criterion: "Google Meet meetings",
        croom: "The room joins signed in as its own Google Workspace user, with mute, camera, captions, layout, chat and host actions from the table.",
        other: "The MeetingBar pages we read do not mention Google Meet. For another conferencing app, Yealink's answer is BYOD mode: a laptop runs the call with the bar as its camera and audio.",
      },
      {
        criterion: "SIP and H.323 calls",
        croom: "Not supported.",
        other: "General Mode makes and receives SIP and H.323 calls. Yealink lists it for the MeetingBar A10, A30 and A40 and the MeetingBoard series.",
        edge: "other",
      },
      {
        criterion: "Using your own laptop",
        croom: "Laptop mode, through a USB switch and a relay on the room device. It blocks the room's calendar for that time.",
        other: "Wired BYOD mode: a laptop on a USB-C cable uses the bar as its camera, microphone and speaker.",
      },
      {
        criterion: "Table controller and door display",
        croom: "A table screen and a door sign served by the room device, on a second Pi, a tablet or a wall panel.",
        other: "The CTP25 touch console, on the desk or the wall. Yealink's product list also has the RoomPanel E2, a meeting room scheduling panel.",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "Yealink Management Cloud Service, or the platform's own console, such as the Teams admin center: firmware updates in bulk, alarms by email and scheduled tasks.",
        edge: "other",
      },
      {
        criterion: "Warranty and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A two-year hardware warranty by default, per Yealink's PrimeCare page for its Teams and Zoom room systems. PrimeCare, resold by certified partners in some regions, adds priority support and next-business-day replacement.",
        edge: "other",
      },
      {
        criterion: "Accounts and servers",
        croom: "No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "Yealink Management Cloud Service runs on Microsoft Azure. A bar set up for Teams Rooms or Zoom Rooms is signed in or activated with that platform.",
      },
    ],
    chooseOther: [
      "Your organization meets on Microsoft Teams. Croom does not join Teams meetings.",
      "You want a certified Zoom Rooms appliance, not a room that joins Zoom through an SDK app you file yourself.",
      "You want a finished device with a two-year hardware warranty rather than a kit of parts.",
      "The room must place SIP or H.323 calls.",
      "Your security policy does not allow room controls served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "Your organization runs on Google Workspace and meets on Google Meet, which the MeetingBar pages we read do not mention.",
      "You want no room license from any platform and no vendor account for the room system.",
      "You want to use a Raspberry Pi and a USB camera and speakerphone you already own or can choose freely.",
      "You want open-source software you can read and change, and you are ready to maintain it yourself.",
    ],
    faq: [
      {
        q: "Does a Yealink MeetingBar need a license?",
        a: "Yealink's how-to page for connecting its devices says both Zoom Rooms and Microsoft Teams Rooms require specific licenses for the respective platforms: a Zoom Rooms license, or a Microsoft Teams Rooms license from the Microsoft 365 admin center.",
      },
      {
        q: "Can a MeetingBar join Google Meet?",
        a: "The MeetingBar A40 and A50 pages we read name Microsoft Teams and Zoom, and do not mention Google Meet. For a third-party conferencing app, Yealink's A50 page answers with BYOD mode: connect a laptop to the bar, open the app, and select the bar as the audio and video device.",
      },
      {
        q: "Is Croom certified for Zoom or Google Meet?",
        a: "No. Croom is an independent open-source project. It joins Zoom through Zoom's Meeting SDK and Google Meet as a signed-in Google Workspace user, without any certification from either company.",
      },
      {
        q: "Can Croom join Microsoft Teams meetings like a MeetingBar?",
        a: "No. Croom does not support Teams. Laptop mode lends the room's camera, speakerphone and TV to a laptop at the table for those calls.",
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
    updated: "2026-11-29",
  },

  // ───────────────────────────── Joan ─────────────────────────────
  // Joan books rooms and shows them at the door; it does not run the meeting. The page compares it with Croom's door sign and booking.
  // TRANSLATE: English placeholder
  {
    slug: "croom-vs-joan",
    competitor: "joan",
    competitorName: "Joan",
    competitorUrl: "https://getjoan.com/",
    title: "Croom vs Joan: a room booking display, or a room system with a door sign?",
    metaTitle: "Croom vs Joan: Room Booking Display or Room System?",
    description:
      "Joan is a room booking platform with ePaper door displays and a subscription per device. Croom is a free room system whose door sign books Google Calendar.",
    intro:
      "Joan is a workplace platform for booking rooms, desks, parking and assets, with its own ePaper displays for meeting room doors. Its pages describe booking and displays, not a camera or a way to join a video call. Croom is free open-source software that runs the meeting on the room's TV and also serves a door sign. So this page compares one part of Croom, its door sign and booking, with what Joan is made for.",
    verdict:
      "For booking alone, Joan does much more than Croom. It syncs with Google Workspace, Microsoft 365 and Exchange, releases rooms nobody checked in to, shows usage analytics, and its ePaper displays run on a battery with no cable. Croom's door sign is one page served by the room computer. It books a Google calendar only, on a screen you supply and power, and it is open on the local network over plain HTTP. Croom makes sense when you want the room's video system and its door sign from one free project you host yourself, and you accept a young project with no vendor support.",
    table: [
      {
        criterion: "What it is",
        croom: "Open-source software (Apache License 2.0) for the room computer behind the TV. It joins the meeting and serves a table screen and a door sign.",
        other: "A cloud platform for booking rooms, desks, parking and assets, with visitor management and digital signage, and Joan's own ePaper door displays.",
      },
      {
        criterion: "License and fee",
        croom: "No license, no Croom account, no fee.",
        other: "A subscription. One plan covers users and device licenses, and every screen connected to Joan needs a device license. The hardware is bought separately. Joan offers a 30-day free trial.",
        edge: "croom",
      },
      {
        criterion: "Door display hardware",
        croom: "Any small screen with a browser, on power and the network. On an SMT1019 wall panel, an app also lights the panel's edge in the status color.",
        other: "Joan's ePaper displays. The Joan 6 Pro is wireless, with a battery Joan says lasts up to 6 months on a charge, and has an optional PoE mount. Joan also runs on tablets and LCD displays.",
        edge: "other",
      },
      {
        criterion: "Video meetings",
        croom: "The room joins Zoom and Google Meet on its TV, with the controls on the table screen.",
        other: "Not what Joan is for. The pages we read describe no camera, no microphone and no way to join a call from a Joan device.",
        edge: "croom",
      },
      {
        criterion: "Calendar",
        croom: "Google Calendar, with booking from the room's screens. A Microsoft 365 room mailbox is read only, and that is tested against a stand-in only.",
        other: "Google Workspace, Microsoft 365, Exchange and iCal.",
        edge: "other",
      },
      {
        criterion: "Booking at the door",
        croom: "Use now and Book on the door sign, for 15 minutes to 4 hours, today or on one of the next six days. It needs Google Calendar.",
        other: "Walk-up booking on the display for 15, 30, 45 or 60 minutes, with no app and no login.",
      },
      {
        criterion: "Check-in and release of unused rooms",
        croom: "Releasing a booking nobody came to exists, with a camera that counts the people in the room. It is off by default and tested against stand-ins only.",
        other: "Check-in at the door, and rooms released automatically when nobody checks in within the window you set.",
        edge: "other",
      },
      {
        criterion: "Other ways to book",
        croom: "Google Calendar itself, and the room's table screen.",
        other: "A mobile app, the MyJoan web portal, Outlook or Google Calendar, and a bot for Microsoft Teams and Slack.",
        edge: "other",
      },
      {
        criterion: "Usage analytics",
        croom: "No booking analytics. The dashboard you host shows each room's status and its meetings, and how many people the camera counted where that is switched on.",
        other: "Utilization rates, peak demand and no-show trends by room, floor or building.",
        edge: "other",
      },
      {
        criterion: "Management and access",
        croom: "A dashboard you host yourself. The room's pages are open to anyone on the local network over plain HTTP; only Settings is behind a PIN.",
        other: "The MyJoan web portal, with single sign-on through Google or Microsoft 365 and role-based access. Devices and servers talk over TLS 1.3.",
        edge: "other",
      },
      {
        criterion: "Where the data is",
        croom: "On the room computer. No Croom servers, account or telemetry. The room talks to Zoom, Google, your own dashboard and GitHub.",
        other: "In Joan's cloud, hosted in EU data centers on Google Cloud. Joan stores room calendar events for the next three months, with organizers' and attendees' names and email addresses.",
      },
      {
        criterion: "Certification and support",
        croom: "None. A young community project with no vendor support, no certification and no warranty. The project has not yet verified it on real hardware itself.",
        other: "A commercial product from Visionect, which holds ISO/IEC 27001:2022 certification. The Joan 6 Pro page lists a one-year limited warranty.",
        edge: "other",
      },
    ],
    chooseOther: [
      "You only need room booking and door displays. The rooms already have a video system, or need none.",
      "Your room calendars are in Microsoft 365 or Exchange. Croom only reads a Microsoft 365 room mailbox, and has not yet been tried against a real one.",
      "You want displays that run for months on a battery, with no cable to the door.",
      "You want check-in, automatic release of unused rooms and usage analytics across many rooms.",
      "You also want desk booking, visitor management or digital signage from the same product.",
      "Your security policy does not allow pages served over plain HTTP with no sign-in.",
    ],
    chooseCroom: [
      "You want the room's video system and its door sign from one project, with no subscription for either.",
      "Your rooms are booked in Google Calendar, and booking at the door and on the table is all you need.",
      "You want bookings to stay between the room computer and Google, with no other cloud service in between.",
      "You have a tablet or a wall panel to put by the door, with power and the network.",
      "Your rooms are on a network you trust, and you accept a young project with no vendor support.",
    ],
    faq: [
      {
        q: "Does Joan join video meetings?",
        a: "Joan's pages describe a platform for booking rooms, desks, parking and assets, with visitor management and digital signage. The pages we read describe no camera, microphone or way to join a call from a Joan device. Its Zoom integration is described as showing a Zoom Room's calendar events on Joan devices.",
      },
      {
        q: "Does a Joan display need a subscription?",
        a: "Yes, according to Joan's pages. The Joan 6 Pro page says the device needs a subscription, with one Joan device license for each screen or panel. The pricing page says the display itself is bought separately, and that people who book rooms through Outlook or Google Calendar are not billed as users.",
      },
      {
        q: "Can Croom's door sign be used without the rest of Croom?",
        a: "No. The door sign is a page served by the room computer, at its address ending in /sign, and it shows that one room. There is no hosted version and no central booking service: each room serves its own sign.",
      },
      {
        q: "Can Croom book a room in a Microsoft 365 calendar?",
        a: "No. A room can read a Microsoft 365 room mailbox and show its bookings, and the door sign then says Book this room in Outlook where the buttons would be. Reading a Microsoft 365 calendar is tested against a stand-in only, not yet against a real tenant.",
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
    updated: "2026-11-29",
  },
];
