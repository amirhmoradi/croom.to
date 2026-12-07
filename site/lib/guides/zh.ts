import type { Guide } from "./types";

// Simplified Chinese guides (zh), translated from lib/guides/en.ts.
// Plain text only: no links, no HTML, no markdown.
// The room's screens follow the room's language, English by default. The guides keep the English names of the room's buttons and
// screens, as a room shows them until its language is changed, with the word the Chinese screens show beside them
// (src/croom/control/static/i18n-zh.js): keep the two the same. Names in Google's, Zoom's and the TV makers' own consoles stay as
// they were.
// 10.0.0.21 stands for the room device's address and 10.0.0.50 for the dashboard's, as in the manuals.

export const GUIDES_ZH: Guide[] = [
  {
    slug: "raspberry-pi-conference-room-system",
    topic: "pi-room",
    title: "如何把 Raspberry Pi 变成会议室系统",
    metaTitle: "把 Raspberry Pi 变成会议室系统",
    description:
      "把电视后面的一台 Raspberry Pi 变成会议室系统：一条安装命令、电视上显示的地址、第一场会议，然后是桌上屏幕和门口的屏幕。",
    intro:
      "Croom 能把会议室电视后面的 Raspberry Pi 变成支持 Zoom 和 Google Meet 的会议室系统。请从快速上手开始：一间会议室，一条命令。如果有多间会议室，每间会议室各用一份事先准备好的配置文件，见下文。",
    body: [
      { type: "h2", text: "需要准备什么" },
      {
        type: "list",
        items: [
          "一台 Raspberry Pi 4（4 GB）或 Pi 5、官方电源，以及一张 32 GB 的 microSD 卡。也可以用一台 PC 代替它，装上 Debian 13 或 Ubuntu 24.04 LTS，安装时不带桌面：这种安装仅在容器中验证过，尚未在真实的 PC 硬件上验证。",
          "一根连接会议室电视的 HDMI 线，以及一个 USB 摄像头和全向麦克风扬声器。Croom 是基于 Logitech MeetUp 开发的；任何 USB 摄像头和全向麦克风扬声器都能入会。",
          "您的手机或笔记本电脑，与会议室主机在同一个网络上。",
          "第一场会议需要以下两者之一：会议室用的一个 Google 账号，用于加入 Google Meet；或者一个 Zoom Meeting SDK 应用的密钥，用于加入 Zoom。",
        ],
      },
      { type: "h2", text: "烧录 Raspberry Pi OS" },
      {
        type: "steps",
        items: [
          "在电脑上打开 Raspberry Pi Imager。选择您的 Pi 型号，再选带桌面的 Raspberry Pi OS (64-bit)，然后选您的 microSD 卡。",
          "Imager 询问是否自定义设置时，设置主机名（例如 croom-room-1）、用户名 pi 和一个您记得住的密码、您的 Wi-Fi 网络和时区，并打开 SSH。然后写入存储卡。",
          "把卡插入 Pi。用 HDMI 接上电视，用 USB 接上摄像头和全向麦克风扬声器，最后接电源。等电视上出现桌面。",
          "依次打开 Preferences（首选项）、Raspberry Pi Configuration、System，把 Auto Login（自动登录）设为开启，这样断电后会议室能自己恢复。",
        ],
      },
      { type: "h2", text: "快速上手：一间会议室" },
      {
        type: "p",
        text: "以平时使用的用户身份，在会议室主机上打开终端，或者通过 SSH 连接。没有文件要编辑：",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "这需要几分钟：它会下载会议室软件和一个浏览器。如果不指定名称，会议室就以这台机器的名称命名。要给它起名，请把第一行的结尾换成这样：",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Board room\"",
      },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "重启之后，电视上显示 Set up this room（设置这间会议室），并用大字显示会议室页面的地址，旁边是同一个地址的二维码。",
          "在手机或笔记本电脑上打开这个地址，或者用手机摄像头对准二维码。如果是新会议室，会议室页面上会显示 Get started（开始使用）。",
          "要用 Google Meet，点 Sign in to Google（登录 Google）。第一次操作时，您要设一个 4 到 8 位数字的 PIN 码。Google 的登录页面会在电视上打开，您的手机变成它的触控板，点 Type on the TV（在电视上输入）会调出键盘。用会议室的 Google 账号登录，然后点 Done（完成）。",
          "要用 Zoom，点 Add Zoom keys（添加 Zoom 密钥），再点 Type the keys（输入密钥）。输入 SDK key 和 SDK secret，点 Save the keys（保存密钥），再点 Restart now（立即重启）。",
          "在 Join with a link（通过链接加入）下面，粘贴链接，或者输入 Zoom 会议 ID 或 Meet 会议代码，然后点 Join。电视上显示会议，您的手机上显示会议控制。",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "会议室开过第一场会议后，电视回到屏保，Get started 也从会议室页面上消失。日历、电视控制、桌上屏幕、门牌和管理面板，都可以以后再加：全部都在 Options（选项）下的 Settings（设置）中。",
      },
      {
        type: "warning",
        text: "实话实说，本项目还没有在真实硬件上试过这套快速上手流程。每次改动时，它都会在 Debian 13 容器里运行一遍，一直运行到电视上显示地址、会议室页面上出现 Get started 为止。",
      },
      { type: "h2", text: "多间会议室：事先准备好的配置" },
      {
        type: "p",
        text: "如果要部署一批会议室，请先搭好 Croom 管理面板：每间会议室的配置文件都需要填它的地址和一个令牌。在路由器上给每台 Pi 设一个固定地址（DHCP 保留），这样其他屏幕总能找到它。然后以桌面用户的身份，在 Pi 的终端里获取软件并创建会议室的配置文件：",
      },
      {
        type: "code",
        text: "sudo apt update && sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\ncp deploy/rooms/room-1.yaml ~/room.yaml\nnano ~/room.yaml",
      },
      {
        type: "p",
        text: "在文件中设置会议室的名称，并替换三处 REPLACE 值：管理面板的地址（端口 3001）、管理面板 Provisioning 页面上的注册令牌，以及会议室的 Google Calendar 地址。如果日历地址保持原样，会议室只能通过手动输入的链接入会，直到您在 Settings 中补上它。然后安装并启动会议室：",
      },
      {
        type: "code",
        text: "sudo bash installer/install.sh --config ~/room.yaml\nsudo systemctl start croom",
      },
      {
        type: "p",
        text: "安装程序需要 10 到 20 分钟。请在桌面用户的账号下用 sudo 运行它，因为服务是以该用户的身份运行的。服务启动后，会议室的屏保会铺满电视，显示会议室名称、状态和时间。",
      },
      {
        type: "p",
        text: "然后在办公室网络上的笔记本电脑或手机上，打开 http://croom-room-1.local:8080，或者 Pi 的 IP 地址加上 :8080。点 Options（选项），再点 Settings（设置）：第一次打开时，它会让您设一个 4 到 8 位数字的 PIN 码，这个 PIN 码能打开会议室的每一项设置。实话实说，第一次入会可能会被拒之门外。在设备上放好 Zoom 密钥之前，Zoom 会把会议室当作自动化访客拒绝；Google Meet 则需要会议室先以自己的 Google Workspace 用户身份登录一次。这两件事各有一篇指南，Google Calendar 也有。",
      },
      { type: "h2", text: "把桌上屏幕和门牌指向主机" },
      {
        type: "p",
        text: "这两块屏幕都不用线连到 Pi：各自只需要浏览器、电源和网络。如果桌上屏幕是第二台带触摸屏的 Raspberry Pi，请像上面那样在它上面克隆代码仓库，然后带上会议室 Pi 的地址运行下面的命令：",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "此后每次登录，会议室页面都会全屏打开，并带有自己的屏幕键盘。在这个页面上依次点 Options、Settings、Software，然后在 Devices waiting to join（等待加入的设备）下面，点新 Pi 旁边的 Allow（允许）。如果用平板，把自助终端（kiosk）浏览器的起始页设为同一个地址。门口的小屏幕，则把起始页设为该地址加上 /sign，例如 http://10.0.0.21:8080/sign。屏幕上请使用 IP 地址：很多平板无法解析 .local 名称。",
      },
      {
        type: "warning",
        text: "会议室的页面在本地网络上是有意开放的，在 8080 端口上使用明文 HTTP，在 8443 端口上使用 HTTPS。任何能访问这些页面的人，都可以控制会议并看到会议标题。只有 Settings 受 PIN 码保护。HTTPS 使用会议室自己的证书颁发机构签发的证书，保护信任这个机构的屏幕。HTTPS 尚未在真实设备上试过。请把会议室放在您信任的网络上。",
      },
    ],
    faq: [
      {
        q: "需要哪种 Raspberry Pi 和系统？",
        a: "4 GB 的 Raspberry Pi 4 或 Pi 5，运行带桌面的 64 位 Raspberry Pi OS，Bookworm 或 Trixie 版本。或者一台装有 Debian 13 或 Ubuntu 24.04 LTS 的 PC（x86-64），安装时不带桌面：这种安装仅在容器中验证过，而且 PC 没有笔记本切换器。",
      },
      {
        q: "会议室会自己加入会议吗？",
        a: "不会。没有任何东西会自己加入或离开会议。需要有人按下 Join now，这个按钮从预订开始前十分钟起出现。",
      },
      {
        q: "它能加入 Microsoft Teams 或 Webex 吗？",
        a: "Webex 暂时不能。Teams 可以，前提是您的组织开通了 Azure Communication Services；这一点仅用模拟程序测试过，从未在真实的会议中试过。会议室可以加入 Zoom 和 Google Meet。对于其他会议，在装有相应 USB 切换器的会议室里，Laptop mode（笔记本模式）可以把会议室的摄像头和电视借给桌上的笔记本电脑。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "connect-meeting-room-google-calendar",
    topic: "google-calendar",
    title: "如何把会议室连接到 Google Calendar",
    metaTitle: "把会议室连接到 Google Calendar",
    description:
      "让会议室的 Google Calendar 预订显示在它的屏幕上：会议室资源、一个服务账号及其密钥、共享每个日历，以及检查方法。",
    intro:
      "Croom 读取每间会议室自己的 Google Workspace 日历，所以预订会显示在桌上屏幕和门牌上，按 Join now 就能加入。Google 这一半只需为所有会议室做一次，大约 30 分钟。设备这一半，每间会议室大约五分钟。",
    body: [
      { type: "h2", text: "把会议室创建为资源" },
      {
        type: "p",
        text: "您需要一位 Google Workspace 超级管理员，或者一位能管理 Buildings and resources（建筑物和资源）并能创建 Google Cloud 项目的人。",
      },
      {
        type: "steps",
        items: [
          "打开管理控制台 admin.google.com，依次进入 Directory（目录）、Buildings and resources、Manage resources（管理资源）。",
          "在 Buildings（建筑物）下，按一次 Add building（添加建筑物），填写名称、地址和楼层。",
          "在 Resources（资源）下，为每间会议室按一次 Add new resource（添加新资源）。类别选 Meeting space (room)，类型选 Conference room，名称要与设备使用的名称相同，例如 Room 1。",
          "打开每间会议室，复制它的 Resource email（资源邮箱），以 @resource.calendar.google.com 结尾。这就是会议室的日历地址。",
        ],
      },
      { type: "h2", text: "创建一个服务账号及其密钥" },
      {
        type: "steps",
        items: [
          "打开 Cloud 控制台 console.cloud.google.com，新建一个名为 Croom 的项目，并确认已选中它。",
          "进入 APIs & Services（API 和服务），再进入 Library（库），搜索 Google Calendar API，然后按 Enable（启用）。",
          "进入 IAM & Admin（IAM 和管理），再进入 Service accounts（服务账号）。按 Create service account（创建服务账号），命名为 croom-rooms，按 Create and continue（创建并继续），跳过角色，再按 Done（完成）。",
          "打开这个账号，进入 Keys（密钥），按 Add key（添加密钥），再按 Create new key（创建新密钥），选择 JSON。浏览器会下载一个文件。把它重命名为 google-service-account.json。",
          "复制这个账号的电子邮箱地址。它以 .iam.gserviceaccount.com 结尾。",
        ],
      },
      {
        type: "tip",
        text: "如果 Google 提示不允许创建密钥，说明组织政策 Disable service account key creation（禁止创建服务账号密钥）处于开启状态，较新的 Google Cloud 组织默认如此。在 IAM & Admin 下进入 Organization policies（组织政策），对 Croom 项目关闭这项政策的强制执行，然后重新创建密钥。",
      },
      {
        type: "warning",
        text: "这个密钥相当于会议室日历的密码。不要通过电子邮件或聊天工具传送，直接复制到设备上，之后删除下载的那份。",
      },
      { type: "h2", text: "共享每间会议室的日历" },
      {
        type: "steps",
        items: [
          "只需做一次：在管理控制台中依次进入 Apps（应用）、Google Workspace、Calendar（日历）、Sharing settings（共享设置）。在 External sharing options for secondary calendars（辅助日历的外部共享选项）下，选择 Share all information, and outsiders can change calendars（共享所有信息，且外部人员可以更改日历）。会议室日历属于辅助日历，而服务账号属于外部地址。",
          "打开 calendar.google.com。在 Other calendars（其他日历）旁边按 +，选择 Browse resources（浏览资源），勾选各间会议室。",
          "对每间会议室，打开 Settings and sharing（设置和共享）。在 Share with specific people or groups（与特定用户或群组共享）下，添加服务账号的邮箱地址，并把权限设为 Make changes to events（更改活动）。",
        ],
      },
      {
        type: "p",
        text: "Make changes to events 是在屏幕上预订所需的额外权限。如果会议室只以 See all event details（查看所有活动详情）共享，它能显示预订，但无法在门牌或桌上预订：在那里做的预订会留在设备上，直到共享权限改过来为止。",
      },
      { type: "h2", text: "在 Settings 中把密钥放到设备上" },
      {
        type: "steps",
        items: [
          "在桌上屏幕上，或在笔记本电脑的浏览器中打开会议室页面的地址，点 Options（选项），再点 Settings（设置），输入 PIN 码，然后打开 Calendar。",
          "输入会议室日历的地址。",
          "提供密钥有两种方式：用 Upload 从笔记本电脑上传，或者用 From USB stick，把 .json 文件放在 U 盘的根目录，再把 U 盘插到会议室的 Pi 上。之后页面只显示这是谁的密钥，以及保存的时间。",
          "页面显示 Saved: applies after a restart（已保存：重启后生效）。点 Restart now（立即重启）。",
        ],
      },
      { type: "h2", text: "检查" },
      {
        type: "p",
        text: "打开 Settings，再打开 Check，点 Calendar。结果会列出它连接时使用的账号、会议室的日历和接下来的预订，并说明门牌和会议室页面能否在这个日历上预订。同样的检查也可以在 Pi 的终端里运行：",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "然后在 Google Calendar 中创建一个几分钟后开始的测试活动，在 Rooms（会议室）下添加这间会议室，并附上 Google Meet 或 Zoom 链接。一分钟之内，会议室页面会把它列在 Today 下；开始前十分钟，页面会显示 Join now。",
      },
    ],
    faq: [
      {
        q: "没有 Google Workspace 能用吗？",
        a: "本指南需要它：每间会议室都是 Google Workspace 管理控制台中的一个会议室资源。会议室也可以改为读取 Microsoft 365 的会议室邮箱。这样它能显示预订并加入会议，获准写入该邮箱后还能在自己的屏幕上预订；这条途径仅用模拟程序测试过。具体步骤在代码仓库的 docs/reference.md 中。",
      },
      {
        q: "这个密钥能做什么？",
        a: "它只能读取和预订您共享给它的日历。它保存在会议室主机上。要收回它的访问权限，请在 Cloud 控制台中该服务账号的 Keys 页面上删除这个密钥。",
      },
      {
        q: "连不上 Google 时会怎样？",
        a: "会议室在本地保存着当天日程的副本，会继续工作。在它的屏幕上做的预订会先保存在设备上，等 Google Calendar 恢复可达后再发送过去。",
      },
      {
        q: "为什么会议室的屏幕上少了一个预订？",
        a: "可能是活动里没有添加这间会议室，或者那个时间已被占用、会议室拒绝了邀请，或者活动在 7 天以后。已取消的预订从不显示。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "conference-room-join-google-meet",
    topic: "google-meet",
    title: "如何让会议室无需专人登录就能加入 Google Meet",
    metaTitle: "让会议室设备加入 Google Meet",
    description:
      "Google Meet 会拒绝自动化访客。给每间会议室一个自己的 Workspace 用户，让它的登录会话不过期，再在桌上登录一次即可。",
    intro:
      "Google Meet 会拒绝通过自动化浏览器进来的访客，而会议室设备正是这样入会的。解决办法是给每间会议室一个自己的 Google Workspace 用户，并登录一次。之后，会议室里的人只要按 Join now 就行。",
    body: [
      { type: "h2", text: "为什么 Meet 拒绝自动化访客" },
      {
        type: "p",
        text: "Meet 接受由人操作的浏览器以访客身份加入。但同一个浏览器如果由软件驱动，Meet 就会拒绝，并显示「You can't join this video call」（您无法加入此视频通话），因为被驱动的浏览器会表明自己是自动化的。Croom 绝不通过伪装浏览器来绕过这一点。会议室改为以 Workspace 用户的身份登录后入会，使用保存在设备上的浏览器配置文件。已登录的会议室加入贵组织的会议时无需敲门，加入其他人的会议时则以自己的名字请求加入。",
      },
      { type: "h2", text: "每间会议室一个 Workspace 用户" },
      {
        type: "steps",
        items: [
          "在管理控制台中依次打开 Directory（目录）、Users（用户）、Add new user（添加新用户）。例如：名字填 Room，姓氏填 1，主邮箱填 room1@example.com。",
          "自己设一个强密码，不要让 Google 生成那种首次登录时必须修改的密码。",
          "对每间会议室重复以上步骤。显示名称就是会议室入会时主持人看到的名字，所以请保持为会议室的名称。",
        ],
      },
      {
        type: "p",
        text: "这样每间会议室要占用一个 Workspace 席位；任何版本的席位都可以。所有会议室共用一个账号更省钱，但那样每间会议室在会议里都显示同一个名字，谁也分不清哪间是哪间。",
      },
      { type: "h2", text: "不会过期的会话" },
      {
        type: "steps",
        items: [
          "在 Directory 下进入 Organizational units（组织部门），创建一个名为 Meeting rooms 的部门。在用户列表中选中各会议室用户，用 Change organizational unit（更改组织部门）把它们移进去。",
          "在 Security（安全）下依次进入 Access and data control（访问权限和数据控制）、Google session control（Google 会话控制），选中 Meeting rooms 部门，把网页会话时长设为永不过期，或者设为可选的最长时间。",
          "在 Security 下依次进入 Authentication（身份验证）、2-Step Verification（两步验证），对同一个部门：允许用户开启，但不要强制，这样那次一次性登录只需要密码。",
        ],
      },
      {
        type: "warning",
        text: "如果没有这项会话设置，Google 会按自己的节奏让会议室退出登录，那就得有人逐间重新登录。如果某间会议室每隔几周就被退出登录，说明这项设置没有应用到 Meeting rooms 部门。",
      },
      { type: "h2", text: "一次性登录：在桌上操作，在电视上完成" },
      {
        type: "steps",
        items: [
          "在桌上屏幕上点 Options（选项），再点 Settings（设置），输入 PIN 码，然后打开 Meetings。如果会议室还没有登录文件夹，点 Use /var/lib/croom/meet-profile，再点 Restart now（立即重启）。",
          "点 Sign in to Google（登录 Google）。Google 的登录页面会铺满电视，桌上则显示一块全屏触控板，带有 Type on the TV（在电视上输入）、Done（完成）和 Cancel（取消）。",
          "用触控板点击电视上的邮箱输入框，再用 Type on the TV 输入会议室的地址，例如 room1@example.com。用同样的方法输入密码，并接受 Google 的各项提示。",
          "Google 显示出账号后，点 Done。桌上会显示 Signed in as（已登录为）和该地址，电视也恢复屏保。",
        ],
      },
      {
        type: "p",
        text: "点 Cancel，或者 15 分钟没有任何触摸，都不会改变任何东西。会议室正在开会时，登录会被拒绝。如果桌上屏幕用不了，也可以先停止会议室服务，再通过 VNC 在终端里完成同样的登录。这里的 pi 是运行服务的用户：",
      },
      {
        type: "code",
        text: "sudo -u pi DISPLAY=:0 /opt/croom/venv/bin/croom --sign-in-meet -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "测试" },
      {
        type: "p",
        text: "用贵组织内的一个账号发起会议，在桌上屏幕上输入会议代码或链接，然后按 Join。大约十五秒内会议室就会进入会议，不需要任何人准入。如果会议由其他组织或个人 Google 账号主持，会议室会以自己的名字请求加入，主持人有五分钟时间准许它进入。",
      },
      {
        type: "p",
        text: "有一个限制需要知道：会议室在 Meet 通话页面上寻找的英文按钮标签，尚未在真实的会议室设备上确认。如果找不到某个控制对应的按钮，这个控制会被隐藏，而不是被误按。",
      },
    ],
    faq: [
      {
        q: "在 Meet 会议中，会议室能从桌上做什么？",
        a: "静音、摄像头、举手、字幕、布局、表情回应、带 Pin（固定）功能的参会者列表、聊天和主持人操作。桌上只显示 Meet 当下提供给会议室的功能。",
      },
      {
        q: "登录会话保存在哪里？",
        a: "保存在会议室主机的 /var/lib/croom/meet-profile 中，它只属于会议室服务的用户，不属于其他任何人。要收回某间会议室的访问权限，请在管理控制台中停用它的用户。",
      },
      {
        q: "会议室页面提示登录已过期或从未登录。怎么办？",
        a: "这是因为出现的是 Google 的登录页面，而不是会议。请在 Settings 的 Meetings 下重新执行 Sign in to Google。",
      },
      {
        q: "登录时 Google 要求提供手机或第二重验证。为什么？",
        a: "会议室用户被强制开启了 2-Step Verification（两步验证）。请把 Meeting rooms 部门设为允许但不强制，等几分钟后再试。",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "join-zoom-meetings-raspberry-pi",
    topic: "zoom",
    title: "如何在 Raspberry Pi 上加入 Zoom 会议",
    metaTitle: "在 Raspberry Pi 上加入 Zoom 会议",
    description:
      "Zoom 的网页客户端会拦截自动化访客。让 Raspberry Pi 会议室通过 Zoom 的 Meeting SDK 入会：应用、Zoom 的审核、凭据文件。",
    intro:
      "Croom 会议室通过 Zoom 的 Meeting SDK 加入 Zoom，这是 Zoom 为自定义客户端提供的受支持途径。只要 SDK 应用的密钥放到设备上，您自己 Zoom 账号下的会议就能加入。由其他账号主持的会议则需要先通过 Zoom 的审核，这需要几周时间。",
    body: [
      { type: "h2", text: "为什么公开的网页客户端拒绝会议室" },
      {
        type: "p",
        text: "会议室设备前没有人操作键盘，它的浏览器是由软件驱动的。Zoom 的公开网页客户端会对这样的浏览器回应「Automated bots aren't allowed to join this meeting」（不允许自动化机器人加入此会议）。这是 Zoom 的政策，不是页面布局的问题，Croom 也不会通过伪装浏览器来绕过它。没有凭据文件的会议室会退回到这个网页客户端，然后被 Zoom 拦下。",
      },
      { type: "h2", text: "创建 Meeting SDK 应用" },
      {
        type: "steps",
        items: [
          "以账号所有者的身份，或以角色中带有 Zoom for developers 权限的管理员身份，登录 App Marketplace（marketplace.zoom.us）。打开 Develop，选择 Build App。",
          "选择 General App，然后按 Create。Zoom 已经把原来的 Meeting SDK 应用类型并入了 General App。",
          "在 Basic Information 页面给应用命名，例如 Croom rooms，并选择 Admin-managed。",
          "打开 Features 及其 Embed 标签页，打开 Meeting SDK 开关并保存。它下面的三个开关保持关闭。",
          "在 Scopes 页面添加 user:read:zak:admin。Scopes 页面为空时，创建流程无法继续。",
          "在 App Credentials 下，复制 Development 的 Client ID 和 Client Secret。",
        ],
      },
      { type: "h2", text: "用自己的账号，马上就能用的部分" },
      {
        type: "p",
        text: "这对 Development 密钥可以立刻加入由您自己 Zoom 账号主持的会议。如果您的会议室只加入这类会议，把这两个密钥放到设备上，到这里就可以了。",
      },
      { type: "h2", text: "Zoom 的审核带来什么" },
      {
        type: "p",
        text: "只有在 Zoom 审核过应用之后，Zoom 才允许 SDK 应用加入由其他账号主持的会议；并且自 2026 年 3 月起，只能以已登录的 Zoom 用户身份加入。要加入客户和供应商的会议，您还需要三样东西：",
      },
      {
        type: "list",
        items: [
          "审核。为应用选择 Request to publish，填写上架信息和一份简短的 Technical Design Document（技术设计文档），受众选择 External Zoom users，然后提交。获批后，把应用设为 Unlisted（不公开上架），并使用它的 Production Client ID 和 Client Secret。",
          "一个 Server-to-Server OAuth 应用，带有 user:read:zak:admin 和 user:read:token:admin 两个 scope，并已激活。复制它的 Account ID、Client ID 和 Client Secret。",
          "每间会议室一个 Zoom 用户，类型为 Basic，显示名称为会议室的名称。",
        ],
      },
      {
        type: "p",
        text: "大概要多久：审核需要几周，Zoom 要求开发者至少提前一个月提交。当时 Zoom 要求文档、隐私政策和条款页面放在一个您拥有且已验证的域名上，还要求提供一段会议室入会的演示视频或一次现场演示。每个组织都要提交自己的应用；没有共用的 Croom 应用。代码仓库的 deploy/zoom-marketplace/ 中有一份可供照抄的完整提交示例。",
      },
      {
        type: "warning",
        text: "外部主持人这条途径，尚未在由其他账号主持的真实会议上验证。如果获批后 Zoom 仍然拒绝，备选方案是 SDK 应用自身的 OAuth 授权，而这部分尚未开发。",
      },
      { type: "h2", text: "凭据文件" },
      {
        type: "p",
        text: "把 deploy/rooms/zoom-credentials.example.json 复制为 zoom-credentials.json。sdk_client_id 和 sdk_client_secret 必填；要加入外部会议，还需填写 account_id、s2s_client_id、s2s_client_secret 和 room_user。这四项是一组：要么全填，要么全不填。每间会议室有自己的文件，因为 room_user 各不相同。",
      },
      {
        type: "steps",
        items: [
          "在桌上屏幕上点 Options（选项），再点 Settings（设置），输入 PIN 码，然后打开 Meetings。",
          "提供文件的方式：从笔记本电脑上传，或者从插在会议室 Pi 上的 U 盘读取；也可以点 Type the keys，手动输入两个 SDK 密钥。",
          "点 Restart now（立即重启）。",
          "打开 Check，点 Zoom keys。结果以 Ready 结尾。",
        ],
      },
      {
        type: "p",
        text: "同样的检查也可以在 Pi 的终端里运行：",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-zoom -c /etc/croom/config.yaml",
      },
    ],
    faq: [
      {
        q: "每间会议室都需要付费的 Zoom 许可吗？",
        a: "不需要。会议室的 Zoom 用户是 Basic 用户，在付费账号下是免费的。它从不主持任何会议。",
      },
      {
        q: "通过 Zoom 审核后，应用会公开吗？",
        a: "不会。通过审核不等于公开。获批后，您把应用设为 Unlisted。它没有自己的界面，也没有自己的登录，所以离开了您设备上的凭据，它毫无用处。",
      },
      {
        q: "在 Zoom 会议中，会议室能从桌上做什么？",
        a: "静音、摄像头、举手、表情回应、字幕、画廊视图或演讲者视图、隐藏自己的画面、参会者、聊天（只读）、主持人控制，以及用 Magnify（放大）把共享屏幕最多放大到 4 倍。它寻找的按钮标签取自 Zoom 6.5.0 网页客户端的文件，尚未在真实会议中核对；如果找不到某个控制对应的按钮，这个控制会被隐藏，而不是被误按。",
      },
      {
        q: "会议密码填在哪里？",
        a: "它可以包含在链接里，可以在粘贴进预订的邀请文字里，也可以在桌上屏幕的 Passcode 栏中输入；当您输入的是单独的会议 ID 或不含密码的链接时，这一栏就会出现。",
      },
    ],
    updated: "2026-11-28",
  },
  {
    slug: "meeting-room-door-sign-free-or-busy",
    topic: "door-sign",
    title: "如何在门口的屏幕上显示会议室是否空闲",
    metaTitle: "在门口屏幕上显示会议室是否空闲",
    description:
      "在会议室门口放一块门牌：任何浏览器打开 /sign 即可，绿色、琥珀色和红色状态，在门口预订，以及 SMT1019 壁挂面板的灯条。",
    intro:
      "每间 Croom 会议室都提供一个门牌页面，显示会议室是否空闲、谁在用、用到几点。任何带浏览器的小屏幕都能显示它。在 SMT1019 壁挂面板上，还有一个应用会让面板边缘亮起对应状态的颜色。",
    body: [
      { type: "h2", text: "任何浏览器，打开 /sign" },
      {
        type: "steps",
        items: [
          "在门口放一块小屏幕，接入能访问会议室主机的网络。它只需要电源和网络，通过 PoE 或 Wi-Fi 均可。",
          "把它的浏览器起始页设为会议室主机的地址加 8080 端口，后面跟上 /sign。例如：http://10.0.0.21:8080/sign。",
        ],
      },
      {
        type: "p",
        text: "门牌显示会议室名称、徽标旁的机构名称、时间和日期，以及今天接下来的三个预订；This week（本周）显示未来七天。这个页面不需要登录：它只适合在办公室网络内使用。页面上的按钮需要触摸屏才能操作。",
      },
      { type: "h2", text: "颜色及其含义" },
      {
        type: "list",
        items: [
          "绿色：空闲。现在没有会议，十分钟内也没有预订开始。标签上会显示类似 Free until 1:00 PM（空闲至下午 1:00）的文字。",
          "琥珀色：即将开始。十分钟内有预订开始。",
          "红色：使用中或已预订。有会议或预订正在进行，例如 Booked until 2:00 PM（已预订至下午 2:00）。",
          "灰色：Sign not connected（门牌未连接）。门牌连不上会议室主机。",
        ],
      },
      {
        type: "p",
        text: "状态同时以三种方式显示，在走廊里就能看清：左侧边缘的一条色带、会议室名称下方的实心标签，以及当前预订周围的一圈边框。",
      },
      { type: "h2", text: "在门口预订" },
      {
        type: "p",
        text: "预订功能需要会议室已连接一个它可以写入的日历：共享权限允许会议室更改活动的 Google Calendar，或者会议室获准写入的 Microsoft 365 会议室邮箱。只能读取日历的 Microsoft 365 会议室会显示它的预订，并在原本放按钮的位置显示 Book this room in Outlook（请在 Outlook 中预订此会议室）。在门牌上，任何人都不需要登录或输入 PIN 码。",
      },
      {
        type: "steps",
        items: [
          "要马上使用一间空闲的会议室，点 Use now（立即使用）。输入您的名字或会议名称，选择时长，然后点 Start。门牌变为红色。",
          "要提前预订，点 Book（预订）。选择日期（今天或之后六天中的一天），再选一个空闲的开始时间。除非修改过可预订时段，否则时间从上午 8:00 到下午 6:00，每 15 分钟一档。",
          "输入名称，在 How long（时长）中选择 15 分钟到 4 小时，然后点 Book。",
        ],
      },
      {
        type: "p",
        text: "预订会写入会议室的 Google Calendar。在会议室屏幕上做的、尚未开始的预订，旁边会有 Cancel（取消）。End now（立即结束）只在桌上屏幕上有，所以走廊里的人无法结束会议。在 Google Calendar 中做的预订，要在 Google 中修改。",
      },
      {
        type: "tip",
        text: "会议标题是公开的：它们会显示在门牌上。保密的会议请用一个普通的标题。",
      },
      { type: "h2", text: "SMT1019 壁挂面板及其灯条" },
      {
        type: "p",
        text: "SMT1019 是一款 10.1 英寸的 PoE 壁挂面板，运行 Android 14。Croom Door Sign 应用全屏显示同一个页面，并点亮面板四周的 LED 灯条：空闲时为绿色，十分钟内有预订开始时为黄色，使用中为红色，门牌未连接时熄灭。",
      },
      {
        type: "p",
        text: "把应用设置为面板的设备所有者（device owner）后，会议室就可以从桌上屏幕的 Settings 中重启面板、更改它的 Wi-Fi 并更新应用。这需要恢复出厂设置、通过 USB 安装发布版 APK，再执行几条 adb 命令，每块面板大约 30 分钟；具体命令在代码仓库的 android/door-sign/README.md 中。这个应用还可以充当 UniFi Protect 的 ONVIF 摄像头，此功能默认关闭。",
      },
      {
        type: "warning",
        text: "从 Settings 中重启、更新和迁移面板，目前是用代替 Android 的模拟程序验证的，尚未在真实面板上验证。应用更新无法撤回，因为 Android 只允许安装更新的版本。",
      },
      { type: "h2", text: "Options 下的选项" },
      {
        type: "p",
        text: "门牌的外观在桌上屏幕的 Options 下、Door sign 中选择，不需要 PIN 码。几秒钟内，这间会议室的所有门牌都会跟着变化。",
      },
      {
        type: "list",
        items: [
          "Door sign background（门牌背景）：八张得克萨斯州奥斯汀的照片，上面覆盖一层深蓝色；或者选 Plain（纯色），只保留深蓝色。",
          "Your pictures（您的图片）：会议室有了自己的照片之后，就会显示在这里。照片要在办公室网络上的笔记本电脑或手机上添加：点 Settings，再点 Door sign pictures，需要 PIN 码；支持 JPEG、PNG 和 WebP，最多十二张。目前只在电脑的浏览器里用图片文件运行过，尚未在 Raspberry Pi、壁挂面板或手机上验证。",
          "Football scores（橄榄球比分）：屏幕底部的一条比分栏，可显示 Texas、Michigan、Texas A&M 和 Missouri 的比分，默认全部关闭。只要打开其中任何一个，会议室主机就会读取 ESPN 的公开赛程数据源。",
        ],
      },
    ],
    faq: [
      {
        q: "门口的屏幕必须是 SMT1019 面板吗？",
        a: "不是。任何带浏览器的小屏幕都能显示门牌。灯条是 SMT1019 特有的；在其他 Android 平板上，应用只显示门牌，没有灯光。",
      },
      {
        q: "有人能在门口结束会议吗？",
        a: "不能。End now 只在桌上的触摸屏上。",
      },
      {
        q: "会议室主机关机时，门牌显示什么？",
        a: "它会变成灰色，显示 Sign not connected，面板的灯条也会熄灭。会议室主机重新应答后，它会自己恢复。",
      },
      {
        q: "门口的屏幕需要连接互联网吗？",
        a: "不需要。它只需要能通过明文 HTTP 访问会议室主机的 8080 端口。与 Google 通信的是会议室主机。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "control-lg-samsung-tv-from-meeting-table",
    topic: "tv-control",
    title: "如何在会议桌上控制会议室的电视",
    metaTitle: "在会议桌上控制会议室的电视",
    description:
      "在桌上屏幕上配对会议室的电视：LG、Samsung、Sony、Roku TV、Fire TV 或 Google TV。Find TVs、会议前唤醒电视、遥控器和触控板。",
    intro:
      "Croom 会议室通过网络控制电视。在桌上屏幕上找到电视、配对一次，就能控制电源、输入源、音量，并使用完整的遥控器和触控板。有六种电视可以控制；其他任何 HDMI 屏幕仍然可以显示会议。",
    body: [
      { type: "h2", text: "支持哪些电视，以及桌上对每种电视能做什么" },
      { type: "visual", name: "tv-brands" },
      { type: "h2", text: "每种电视需要打开哪些选项" },
      {
        type: "list",
        items: [
          "LG webOS：打开 LG Connect Apps；除非已开启 Quick Start+，否则还要打开 Mobile TV On（有些电视叫 Turn on via Wi-Fi）。请在 Settings、General、Devices 下查找；较新的 webOS 版本通常把它们放在 TV Management 或 External Devices 下。",
          "Samsung Tizen：在电视的网络设置中打开 Power On with Mobile。如果电视反复询问是否允许 Croom，请在 Device Connection Manager 下把 Access Notification 设为 First Time Only。",
          "Sony Bravia：打开 IP control，把 Authentication 设为 Normal and Pre-Shared Key，并打开 Remote start。",
          "Roku TV：把 Control by mobile apps 设为 Enabled，并打开 Fast TV start。",
          "Fire TV：打开 ADB debugging，它在 Settings、My Fire TV、Developer options 下。",
          "Google TV：电视上什么都不用设置。",
          "所有电视都需要：电视和会议室的 Pi 在同一个本地网络上，并在路由器上保留电视的地址，使它保持不变。",
        ],
      },
      { type: "h2", text: "Find TVs 与配对" },
      {
        type: "steps",
        items: [
          "打开电视，并把电视自带的遥控器放在手边。",
          "在桌上屏幕上点 Options（选项），再点 TV，再点 Find TVs（查找电视）。几秒钟后会列出它在网络上能辨认出的电视。",
          "点会议室电视旁边的 Connect（连接）。会议室会保存它的品牌、地址和能发现的 MAC 地址，并开始配对。",
          "进行配对。LG 或 Samsung 电视：在一分钟内，用电视自带的遥控器接受 Croom 的请求。Fire TV：勾选 Always allow from this computer（始终允许这台电脑），再点 Allow（允许）。Sony 或 Google TV：在桌上输入电视显示的代码。Roku TV 什么都不问。",
          "点 Change TV，打开 Connection settings（连接设置）。检查 TV MAC address 和 Room Pi input，后者默认是 HDMI 1，除非您改过；然后点 Save connection（保存连接）。",
        ],
      },
      {
        type: "p",
        text: "不需要修改配置文件，也不需要重启。如果没能发现 MAC 地址，请输入电视网络设置中当前连接所显示的那个地址。没有它桌上也能连接，但打开电视需要它。",
      },
      { type: "h2", text: "会议前唤醒电视" },
      {
        type: "p",
        text: "LG 或 Samsung 电视用一条 Wake-on-LAN（网络唤醒）消息唤醒，这就是它的 MAC 地址重要的原因。其他四种电视还会通过各自的连接收到开机指令，只要电视在待机时仍连在网络上，这种方式就有效。默认情况下，会议室会在软件启动时和每次入会前唤醒电视。入会前，它还会把电视切换到会议室 Pi 的输入源，即使电视正在播放电视节目或运行某个应用；Samsung 电视除外。入会时最多等电视 15 秒，之后不管电视是否就绪都会继续。从桌上关掉的电视会保持关闭，直到有人把它打开，或者下一次入会开始。",
      },
      { type: "h2", text: "遥控器" },
      {
        type: "p",
        text: "打开方式：点 Options，再点 TV；会议中则点顶栏的 TV。上面有：Power、Input、Home、Menu、音量键和 Mute、频道键、带 OK 的圆形方向键、Back、Exit、Info 和 Guide、数字键，以及播放键和彩色键。按 Power 关电视时需要再点一次确认。Input 会列出电视的输入源，其中会议室 Pi 的那一个标着 Croom。打开电视最多需要大约 23 秒。",
      },
      { type: "h2", text: "触控板" },
      {
        type: "p",
        text: "按键下方有三种模式。Pointer 把方向键变成触控板，用来控制电视自己的光标，仅限 LG。Room Pi mouse 在电视后面的 Pi 上移动一个虚拟鼠标，用来在会议中点击电视上的对话框。Full-screen touchpad 把整个桌上屏幕都交给前两者之一使用。一根手指移动，轻点即点击，两根手指滚动，按住后移动则是拖拽。",
      },
      { type: "h2", text: "有些电视无法报告的信息" },
      {
        type: "p",
        text: "Samsung 的控制使用本地连接，不需要 SmartThings 账号。通过这种连接，电视无法可靠地报告当前的输入源、音量或是否静音。因此，Input 打开的是电视的信号源菜单，而不是直接切换；Mute 只是切换声音的开关状态；入会前，会议室也无法自己选中 HDMI 输入。在 Samsung 电视上，Pointer 是隐藏的。",
      },
      {
        type: "p",
        text: "只有 LG 电视有指针，可以用来控制电视自己的光标。Roku TV 和 Fire TV 不报告音量，也不报告是否静音；音量键仍然可用。Fire TV 或 Google TV 无法告知当前显示的是哪个输入源，所以会议室每次入会时都会切换一次。如果会议室 Pi 的画面没有出现，请在 Connection settings（连接设置）下试试下一个接口。",
      },
      {
        type: "warning",
        text: "关于测试，实话实说：这六种电视，本项目都没有在真电视上运行过。遥控器、配对和触控板，是用模拟程序代替电视和鼠标验证的。每间会议室要到第一次使用时，才能确认自己的电视。",
      },
    ],
    faq: [
      {
        q: "它使用 HDMI-CEC 吗？",
        a: "不使用。所有电视控制都通过网络进行，所以电视和会议室的 Pi 必须在同一个本地网络上。",
      },
      {
        q: "Find TVs 什么都没列出来。应该检查什么？",
        a: "检查电视是否已打开，LG 电视是否打开了 LG Connect Apps，以及电视和会议室的 Pi 是否在同一个网络上。如果 Pi 上的防火墙拦截了传入的 UDP，所有电视都会找不到。",
      },
      {
        q: "电视反复要求重新配对。怎么办？",
        a: "电视已经忘了桌上屏幕，比如在重置之后。点 Forget TV，再点 Pair，然后用电视自带的遥控器在电视上接受新的请求。",
      },
      {
        q: "谁可以使用遥控器？",
        a: "网络上任何能打开会议室页面的人：和页面的其他部分一样，遥控器不需要登录。请把会议室放在您信任的网络上。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-dashboard-raspberry-pi",
    topic: "dashboard",
    title: "如何用一台 Raspberry Pi 上的管理面板查看所有会议室",
    metaTitle: "Raspberry Pi 上的会议室管理面板",
    description:
      "在一台单独的 Raspberry Pi 上运行 Croom 管理面板：所有会议室一目了然，一条命令安装，注册令牌，每晚备份，明文 HTTP。",
    intro:
      "Croom 管理面板是办公室网络上一台始终开机的小型 Raspberry Pi，每间会议室都向它报告。一条命令就能安装，更新也是同一条命令。请预留大约 30 分钟，其中大部分时间是在等 Pi 下载和构建。",
    body: [
      { type: "h2", text: "它显示什么" },
      {
        type: "p",
        text: "管理面板让所有会议室一目了然：哪些会议室主机在线、它们的状态和会议。在每间会议室下面，它按会议室报告的情况列出该会议室的桌上屏幕和门牌。它的 Provisioning 页面用来生成每间会议室所需的注册令牌。管理面板关机时，会议室照常入会。它们只是在面板恢复之前显示为 Offline（离线）。",
      },
      { type: "h2", text: "需要准备什么" },
      {
        type: "list",
        items: [
          "一台 4 GB 或以上内存的 Raspberry Pi 4 或 Pi 5、官方电源、一根以太网线和一张 32 GB 的 microSD 卡。其他任何 64 位 Docker 主机也可以。",
          "一台装有 Raspberry Pi Imager 和 SSH 的电脑。管理面板的 Pi 不需要屏幕或键盘。",
          "路由器的登录信息，用来保留 Pi 的地址。",
        ],
      },
      {
        type: "tip",
        text: "让管理面板独占一台 Pi，不要装在会议室主机上。会议室的 Pi 在会议期间很忙，而且它是最先被拔掉电源或重装的那一台。",
      },
      { type: "h2", text: "准备 Pi" },
      {
        type: "steps",
        items: [
          "在 Raspberry Pi Imager 中选择 Raspberry Pi OS Lite (64-bit)。把主机名设为 croom，设置用户名和一个您记得住的密码，以及您的时区，并打开 SSH。跳过 Wi-Fi，使用网线。",
          "启动 Pi，等两分钟，然后在电脑上用 ssh pi@croom.local 登录，把 pi 换成您的用户名。",
          "输入 hostname -I 查看 Pi 的地址，然后在路由器中保留这个地址（DHCP 保留）。每间会议室的配置里都要填它。",
        ],
      },
      { type: "h2", text: "一条命令安装" },
      {
        type: "code",
        text: "sudo apt install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install-dashboard.sh --admin-email you@example.com",
      },
      {
        type: "p",
        text: "安装程序会安装 Docker，把代码复制到 /opt/croom-dashboard，把各项机密信息一次性写入一个私有文件，构建并启动管理面板及其 PostgreSQL 数据库，并设置每晚备份。在 Pi 上，构建大约需要十分钟。最后几行会显示管理面板的地址、管理员邮箱和一个只显示这一次的密码，请立刻复制下来。然后在办公室网络上的电脑上打开管理面板，登录，并在 Settings 下修改密码。",
      },
      {
        type: "p",
        text: "以后要更新，再运行一次安装程序即可。它会拉取代码、重新构建并重启；设备、用户和令牌都会保留。",
      },
      {
        type: "code",
        text: "sudo bash /opt/croom-dashboard/installer/install-dashboard.sh",
      },
      { type: "h2", text: "注册令牌" },
      {
        type: "steps",
        items: [
          "在 Provisioning 页面输入会议室的名称，然后按 Generate Token。",
          "把 Enrollment Token 下显示的令牌复制到该会议室的配置中，同时填上管理面板的地址和 3001 端口，例如 http://10.0.0.50:3001。",
          "安装或重启会议室。一分钟内，它会出现在 Devices 页面上并显示为在线。",
        ],
      },
      {
        type: "p",
        text: "一个令牌只能用一次，有效期为 24 小时。会议室用它换取一个自己的密钥，保存在设备上，此后就凭这个密钥证明自己的身份。如果设备重装了，请为它新建一个令牌。对于已经在运行的会议室，管理面板的地址和令牌也在桌上屏幕上：进入 Settings，再进入 AI & dashboard。",
      },
      { type: "h2", text: "备份" },
      {
        type: "p",
        text: "每晚 02:30 会自动备份到 /var/backups/croom-dashboard，只有 root 可以读取，保留 14 天。要立刻备份一次：",
      },
      {
        type: "code",
        text: "sudo systemctl start croom-dashboard-backup.service",
      },
      { type: "h2", text: "办公室网络上的明文 HTTP" },
      {
        type: "warning",
        text: "管理面板使用明文 HTTP，没有 TLS。它是为办公室网络设计的：除非您做了端口转发，否则从互联网上访问不到任何东西，而安装过程从不要求您这样做。它没有内置 HTTPS。",
      },
      { type: "h2", text: "放在单点登录后面，或运行在 Kubernetes 上" },
      {
        type: "p",
        text: "您可以用自己的反向代理，在管理面板前面加上 TLS 和贵组织的登录。它是第二道门：人们先登录代理，再登录管理面板本身。代码仓库中的 deploy/dashboard/single-sign-on.md 是这方面的指南，其中的两个示例仅用模拟程序运行过。",
      },
      {
        type: "p",
        text: "使用 Kubernetes 的组织，可以用 deploy/kubernetes/croom-dashboard 中的 Helm chart 安装管理面板，而不用 Docker Compose。实话实说，这份 chart 只做过渲染，并对照 Kubernetes 的 schema 检查过，从未在真实集群上安装过。",
      },
    ],
    faq: [
      {
        q: "管理面板停止运行时，会议室会停止工作吗？",
        a: "不会。会议室照常入会。它们只是在管理面板恢复之前，在面板上显示为 Offline。断电之后，管理面板会在大约一分钟内自行恢复。",
      },
      {
        q: "管理面板有托管版吗？",
        a: "没有。没有 Croom 云端，也没有账号。管理面板运行在您自己的 Raspberry Pi 或 Docker 主机上，在您自己的网络里。",
      },
      {
        q: "我忘了管理员密码。怎么办？",
        a: "从数据库中删除管理员用户，然后重启管理面板：下次启动时会根据私有设置文件重新创建管理员。代码仓库的 deploy/dashboard/README.md 中有这两条命令。",
      },
      {
        q: "更新会对数据库做什么？",
        a: "每次启动时，管理面板先升级旧版本创建的表，不删除任何一行数据，然后创建缺失的表。从没有设备密钥的版本更新之后，每间会议室都要用新的令牌重新注册一次；用户、会议室及其历史记录都会保留。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "room-camera-tv-for-teams-webex-laptop",
    topic: "laptop-mode",
    title: "如何用笔记本电脑借会议室的摄像头和电视开 Teams 或 Webex 会议",
    metaTitle: "用会议室的摄像头和电视开 Teams 或 Webex 会议",
    description:
      "遇到 Webex 会议，或会议室无法加入的 Teams 会议：Laptop mode 把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑。",
    intro:
      "Croom 会议室可以加入 Zoom 和 Google Meet；在您的组织开通了 Azure Communication Services 的地方，也能加入 Microsoft Teams（仅用模拟程序测试过，从未在真实的会议中试过）。它不能加入 Webex。遇到 Webex 会议，或会议室无法加入的 Teams 会议，Laptop mode（笔记本模式）会把会议室的摄像头、麦克风和扬声器交给桌上的笔记本电脑，并把笔记本的画面投到电视上，谁都不用去拔会议室的设备。",
    body: [
      { type: "h2", text: "Laptop mode 做什么" },
      {
        type: "p",
        text: "会议室的 Logitech MeetUp 把摄像头、麦克风和扬声器集成在一个 USB 设备里，平时归电视后面的 Pi 使用。有人在桌上屏幕上点 Laptop 后，MeetUp 会切换到桌上的一根 USB 线上，电视则切换到笔记本电脑的 HDMI 输入。笔记本电脑在它自己的应用里开会，把 MeetUp 当作摄像头、麦克风和扬声器。预订结束时，或者有人点 Back to room（返回会议室）时，一切都会切换回来，Join now 也照常可用。",
      },
      {
        type: "p",
        text: "MeetUp 在笔记本电脑上期间，会议室会拒绝加入会议，并提示：「The camera is on the laptop: press Back to room first」（摄像头在笔记本电脑上：请先按 Back to room）。这段时间里，摄像头取景和会议室的音量都由笔记本电脑控制。",
      },
      { type: "h2", text: "需要的 USB 切换器和继电器" },
      {
        type: "list",
        items: [
          "用 Raspberry Pi 作会议室主机。PC 没有接继电器用的 GPIO 排针，所以没有笔记本切换器。",
          "一个 ATEN US234 USB 共享切换器：MeetUp 接在它的一个设备端口上，会议室的 Pi 接电脑端口 1，通往桌上的线接电脑端口 2。",
          "一个接在会议室 Pi 的 GPIO 17（排针第 11 脚）上的继电器，跨接在 US234 线控按钮的两个触点上。会议室通过继电器来按这个按钮，手动按钮仍然可用。",
          "一根从桌上连到电视的 HDMI 线，占用电视的一个独立输入，用来显示笔记本电脑的画面。",
        ],
      },
      {
        type: "p",
        text: "安装继电器需要打开线控按钮的外壳，在每个触点上各焊一根线。接线方法在代码仓库的 docs/superpowers/specs/2026-10-27-laptop-switch-design.md 中。",
      },
      {
        type: "warning",
        text: "实话实说：Laptop mode 从未在真实的 ATEN US234 和继电器上运行过。到目前为止，所有测试用的都是代替真切换器的模拟程序，MeetUp 的 USB ID 046d:0866 也有待确认。在依赖它之前，请先运行 Test the switch。",
      },
      { type: "h2", text: "打开它" },
      {
        type: "steps",
        items: [
          "在桌上屏幕上点 Options（选项），再点 Settings（设置），输入 PIN 码，然后打开 Laptop switch。打开 Laptop mode，再点 Restart now（立即重启）。",
          "回到 Laptop switch，点 Test the switch（测试切换器）。它会把 MeetUp 切过去再切回来，并报告它看到的情况。",
          "在 Options 的 TV 下，打开 Connection settings（连接设置），选择 Laptop input，即会议室 Pi 所用输入之外的另一个 HDMI 输入。如果保持为 Not set（未设置），Laptop mode 就不会动电视。",
        ],
      },
      {
        type: "p",
        text: "在 Pi 的终端里，先停止会议室服务（因为它占用着这个引脚），下面的命令会显示引脚的状态和 MeetUp 当前的位置：",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-laptop -c /etc/croom/config.yaml",
      },
      { type: "h2", text: "在桌上开始和结束" },
      {
        type: "steps",
        items: [
          "把会议室里供笔记本电脑使用的 USB 线插到您的笔记本上；如果要展示屏幕，也把电视的 HDMI 线插上。",
          "在桌上屏幕的主界面点 Laptop。如果您的预订正在进行，点一下就会切换。如果会议室空闲，在 Use a laptop for 下选择时长，再点 Switch to laptop。",
          "桌上会显示 The camera, microphones and speaker are on the laptop until（摄像头、麦克风和扬声器在笔记本电脑上，直到），后面是结束时间。",
          "在 Teams 或您使用的其他应用中，打开音频和视频设置，把摄像头、麦克风和扬声器都选为 Logitech MeetUp。",
          "用完后，点 Back to room。预订结束时也会自动切回。",
        ],
      },
      { type: "h2", text: "它占用的预订" },
      {
        type: "p",
        text: "如果有预订正在进行，Laptop mode 就使用这个预订：预订结束时会议室收回 MeetUp；如果有人在 Google Calendar 中改了结束时间，它也会跟着变。如果没有预订，它会从这一分钟起，按您选择的时长，以 Laptop 为名预订会议室，这样门牌和 Google Calendar 都会显示会议室已被占用。Back to room 只会结束 Laptop mode 自己创建的预订；别人创建的预订绝不会被改动。没有 Google 日历的会议室，借出 MeetUp 时没有结束时间，也不创建预订。",
      },
    ],
    faq: [
      {
        q: "会议室能直接加入 Teams 或 Webex 会议吗？",
        a: "Webex 不能。Teams 只有在您的组织通过 Azure Communication Services 开通后才能加入，而且仅用模拟程序测试过。Webex 的预订，或会议室不加入的 Teams 预订，仍然会显示在门牌和桌上屏幕上，让大家知道会议室已被占用，但没有 Join 按钮。",
      },
      {
        q: "会议室没有 USB 切换器怎么办？",
        a: "那就没有 Laptop 按钮。请用笔记本电脑自带的摄像头和麦克风或者耳麦入会。要展示屏幕，如果会议室有电视的 HDMI 线，就把它插上，然后在桌上点 TV，再点 Input 选择输入源。",
      },
      {
        q: "电视没有显示我的笔记本电脑画面。怎么办？",
        a: "在桌上点 TV，用 Input 选择笔记本电脑的输入。在没有设置 Laptop input、电视没有响应，或者使用 Samsung 电视的情况下，会议室无法替您切换。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "mini-pc-conference-room-system-debian-ubuntu",
    topic: "pc-room",
    title: "如何用一台装有 Debian 或 Ubuntu 的迷你 PC 作会议室主机",
    metaTitle: "用迷你 PC 作会议室主机：Debian 或 Ubuntu",
    description:
      "用一台迷你 PC 代替 Raspberry Pi，放在会议室电视后面：不带桌面的 Debian 13 或 Ubuntu 24.04 LTS、一个安装程序，以及哪些地方尚未验证。",
    intro:
      "电视后面的会议室主机可以是一台普通的 PC，例如迷你 PC 或 NUC，用来代替 Raspberry Pi。两者上运行的是同一套会议室软件。先把实话说在前头：PC 还没有在会议室里试用过。PC 的安装仅在容器中验证过，所以请把第一间用 PC 的会议室当作试验。",
    body: [
      { type: "h2", text: "需要准备什么" },
      {
        type: "list",
        items: [
          "一台使用 64 位 Intel 或 AMD 处理器（x86-64）的 PC，例如迷你 PC 或 NUC，以及一根连接会议室电视的 HDMI 线。",
          "Debian 13（trixie）或 Ubuntu 24.04 LTS（noble），安装时不带桌面环境。其他任何系统，以及这两个系统的其他任何版本，都会被拒绝。不支持 macOS 和 Windows。",
          "一个 USB 摄像头和全向麦克风扬声器。Croom 是基于 Logitech MeetUp 开发的；任何 USB 摄像头和全向麦克风扬声器都能入会。",
          "您的手机或笔记本电脑，与 PC 在同一个网络上；第一场会议还需要会议室用的一个 Google 账号，或者一个 Zoom Meeting SDK 应用的密钥。",
        ],
      },
      { type: "h2", text: "安装不带桌面的系统" },
      {
        type: "steps",
        items: [
          "Debian 13：在 Debian 安装程序的 Software selection（软件选择）一步，取消勾选桌面，保留 SSH server 和 standard system utilities。",
          "Ubuntu 24.04 LTS：安装 Ubuntu Server，不要安装桌面版。",
          "安装过程中创建一个用户账号。会议室就以这个账号的身份运行。",
          "用 HDMI 接上电视，用 USB 接上摄像头和全向麦克风扬声器，并把 PC 接入网络。",
        ],
      },
      {
        type: "p",
        text: "为什么不带桌面：电视上的浏览器要在一个桌面上打开，这个桌面由安装程序来添加。如果 PC 已经会启动自己的桌面，例如 GNOME 或 KDE 的桌面，安装程序会拒绝，并提示 This PC already starts a desktop of its own（这台 PC 已经会启动自己的桌面），PC 上的任何东西都不会被改动。",
      },
      { type: "h2", text: "安装 Croom" },
      {
        type: "p",
        text: "只有一间会议室时，没有文件要编辑。用您创建的账号登录，直接用键盘操作或通过 SSH 均可，获取代码仓库并运行安装程序。如果不指定名称，会议室就以这台机器的名称命名：",
      },
      {
        type: "code",
        text: "sudo apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nsudo bash installer/install.sh --name \"Board room\"\nsudo reboot",
      },
      {
        type: "p",
        text: "如果安装时给 root 设了密码，Debian 就不会安装 sudo。在这样的 PC 上，请切换为 root，并带上会议室用户的用户名来运行安装程序：",
      },
      {
        type: "code",
        text: "apt-get install -y git\ngit clone https://github.com/amirhmoradi/croom.to.git && cd croom.to\nbash installer/install.sh --user <name>\nreboot",
      },
      {
        type: "p",
        text: "重启之后，电视上显示 Set up this room（设置这间会议室）和会议室页面的地址，旁边是二维码。不带桌面安装的 PC 不会响应任何 .local 名称，所以电视上只显示数字形式的地址。在手机或笔记本电脑上打开它：其余的一切都在 Options（选项）下的 Settings（设置）中，和在 Raspberry Pi 上一样。如果有多间会议室，请像 Raspberry Pi 那篇指南所讲的那样，为每台 PC 各准备一份配置文件。",
      },
      { type: "h2", text: "安装程序在 PC 上做什么" },
      {
        type: "steps",
        items: [
          "它先检查 PC；如果这台 PC 它配置不了，就什么都不改。系统必须是 Debian 13 或 Ubuntu 24.04 LTS，由 systemd 启动，没有自己的桌面，而且会议室需要的每个软件包都必须能安装。每一条拒绝信息都以 Nothing was changed（没有做任何改动）结尾。",
          "它获取会议室的软件：系统软件包、以发布版形式安装的会议室软件、开会用的浏览器，以及会议室的配置和密钥。如果这一步中断，什么都没有启用，PC 仍像以前一样启动。重新运行安装程序即可。",
          "到这时，它才把 PC 设置为开机就启动会议室。会议室的用户在开机时自动登录，直接进入一个没有面板、没有图标的空白桌面；电视设为 1920×1080、60 Hz；会议室的两个服务也被启用。",
        ],
      },
      {
        type: "p",
        text: "任何时候重新运行安装程序都是安全的，这也是手动更新 PC 的方法。",
      },
      { type: "h2", text: "与 Raspberry Pi 的不同之处" },
      {
        type: "list",
        items: [
          "没有笔记本切换器。PC 没有接继电器用的 GPIO 排针，所以 Settings 下的 Laptop switch 只说明原因，没有输入栏，也没有 Test the switch。",
          "没有 VNC，也没有 Start Croom 图标。让会议室登录 Google，要在桌上操作：依次进入 Settings、Meetings、Sign in to Google。",
          "密钥只能上传。空白桌面不会自己挂载 U 盘，所以 From USB stick 找不到任何 U 盘：请用 Upload 从笔记本电脑上传。",
          "Settings 下的 Network 可能没有内容可显示。不带桌面安装的 PC 不用 NetworkManager 来配置网络，安装程序也不去动它。如果装了 NetworkManager 并由它管理网络接口，这个页面就和在 Pi 上一样工作。",
          "从 Settings 更新软件之后，如果电视一直黑屏，请重新运行安装程序。只有安装程序才会添加较新的会议浏览器可能需要的系统库。",
          "屏幕上仍然写着 TV Pi、Room Pi mouse 和 Touch Pi。这些只是页面上的名称，并不是对硬件的检测。",
        ],
      },
      {
        type: "p",
        text: "如果会议室的服务停了，可以通过 SSH 启动它：",
      },
      {
        type: "code",
        text: "sudo systemctl start croom",
      },
      { type: "h2", text: "用 PC 作桌上屏幕" },
      {
        type: "p",
        text: "第二台 PC 可以作桌上屏幕，但只能用 Debian 13。这里 Ubuntu 会被拒绝，因为它的 Chromium 是 snap 包。在这台 PC 上克隆代码仓库，带上会议室主机的地址运行下面的命令，然后重启一次：",
      },
      {
        type: "code",
        text: "sudo bash installer/install-kiosk.sh --url http://<device>:8080/",
      },
      {
        type: "p",
        text: "此后每次开机，会议室页面都会全屏打开。它以 1.5 倍缩放显示，这是为 1920×1200 的触摸屏选定的，目前还没有相应的设置：在其他尺寸的触摸屏上，页面可能显示不全。",
      },
      { type: "h2", text: "哪些已经验证，哪些没有" },
      {
        type: "p",
        text: "这里讲到的一切，每次改动时都会在一次性的 Debian 13 和 Ubuntu 24.04 容器里运行一遍：各种拒绝情形、软件包、以发布版形式的安装、服务的 unit 文件，会议室页面、门牌和电视页面在 8080 端口上的响应，以及电视的浏览器在没有屏幕的桌面上打开。没有任何一项在真实的 PC 硬件上运行过。",
      },
      {
        type: "warning",
        text: "以下各项尚未验证，因为在容器里看不出来：开机时的自动登录、真实电视上的画面、真实的摄像头、麦克风和扬声器、通过 HDMI 输出的声音、虚拟鼠标、真实的 Zoom 或 Google Meet 通话、Sign in to Google、从 Settings 更新软件，以及断电之后 PC 的表现。安装程序不改动任何电源设置：请在 PC 的固件设置中设为来电后自动开机。",
      },
    ],
    faq: [
      {
        q: "已经装有桌面的 PC（例如 Ubuntu Desktop）能用吗？",
        a: "不能。安装程序会拒绝已经会启动自己桌面的 PC，并且不改动上面的任何东西。请安装不带桌面的 Debian 13，或者 Ubuntu Server 24.04 LTS。",
      },
      {
        q: "它能在 Windows、macOS 或其他 Linux 上运行吗？",
        a: "不能。在 PC 上，Croom 安装在 64 位的 Debian 13 或 Ubuntu 24.04 LTS 上。其他任何系统，以及这两个系统的其他任何版本，都会被拒绝。不支持 macOS 和 Windows。",
      },
      {
        q: "作会议室主机，PC 比 Raspberry Pi 更好吗？",
        a: "现在还没有人知道。会议室软件已经在真实的会议室里、在 Raspberry Pi 上运行过。在 PC 上，还没有任何东西在真实硬件上试过，而且 PC 没有笔记本切换器。如果您手头有一台闲置的 PC，并且愿意说说结果如何，可以选 PC。",
      },
      {
        q: "用 PC 的会议室怎么更新？",
        a: "在桌上屏幕上依次进入 Options、Settings、Software，和在 Raspberry Pi 上一样；或者在 PC 上重新运行安装程序。从 Settings 更新这一点，尚未在 PC 上验证。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "microsoft-365-room-calendar-meeting-room-display",
    topic: "microsoft-365-calendar",
    title: "如何在会议室的屏幕上显示 Microsoft 365 会议室日历",
    metaTitle: "在会议室的屏幕上显示 Microsoft 365 会议室日历",
    description:
      "让 Croom 会议室读取 Microsoft 365 的会议室邮箱：一次应用注册、仅限会议室邮箱的只读权限、Settings 中的四个值，以及检查方法。",
    intro:
      "Croom 会议室可以读取 Microsoft 365 会议室邮箱中的预订，用来代替 Google 日历。预订会显示在桌上屏幕、门牌和电视上；带有 Zoom 或 Google Meet 链接的预订，按 Join now 就能加入。先把实话说在前头：这一点仅用代替 Microsoft Graph 的模拟程序验证过，从未用真实的租户验证。",
    body: [
      { type: "h2", text: "使用 Microsoft 365 的会议室能做什么，不能做什么" },
      {
        type: "list",
        items: [
          "它显示会议室邮箱一周内的预订，包括周期性会议的每一次，并且每 15 秒检查一次日历。",
          "带有 Zoom 或 Google Meet 链接的预订，按 Join now 就能加入；会议室加入 Teams 时，Outlook 附上的 Teams 会议也能加入。如果邀请里手动写了 Zoom 或 Meet 链接，它优先于 Teams 会议。",
          "只带 Webex 链接的预订，或在不加入 Teams 的会议室里只带 Teams 链接的预订，会作为预订显示出来，但不提供加入的按钮。",
        ],
      },
      {
        type: "p",
        text: "按本指南设置的只读权限，会议室只读取这个日历，不在其中预订：它的屏幕上显示 Book this room in Outlook: booking here is not set up（请在 Outlook 中预订此会议室：这里尚未设置预订），大家在 Outlook 中预订会议室。应用同时获准写入会议室邮箱后，Use now、Book room、Cancel 和 End now 就可以使用：这需要 Application Calendars.ReadWrite 角色，按同一个作用域授予，所以仍然只针对会议室邮箱。之后会议室会自行开始预订。这一步写在代码仓库的 docs/reference.md 中，同样仅用模拟程序测试过。",
      },
      {
        type: "p",
        text: "连不上 Microsoft 时，会议室保留最后一次读到的预订，并显示 Calendar offline since 和时间，意思是日历从那个时间起离线。这些预订只保存在内存里，所以如果会议室在连不上 Microsoft 期间重启，在 Microsoft 恢复应答之前就没有预订可显示。",
      },
      { type: "h2", text: "注册应用" },
      {
        type: "p",
        text: "这只需做一次，在 Microsoft Entra 管理中心进行。门户中各项当前的名称，见 Microsoft 自己的页面 Register an application。",
      },
      {
        type: "steps",
        items: [
          "依次打开 Identity、Applications、App registrations、New registration。给它起个名字，例如 Croom rooms，选择 Accounts in this organizational directory only（仅此组织目录中的账户），重定向 URI 留空，然后按 Register。",
          "在应用的 Overview 页面上，复制 Application (client) ID 和 Directory (tenant) ID。",
          "打开 Certificates & secrets，再点 New client secret。立刻复制这个密钥的 Value：它只在这时显示。旁边的 Secret ID 不是密钥。",
        ],
      },
      {
        type: "warning",
        text: "不要在 API permissions 下添加 Microsoft Graph 的应用程序权限 Calendars.Read。在那里授予的话，应用就能读取组织内每一个邮箱的日历。这项权限只针对会议室邮箱授予，在下一步进行。",
      },
      { type: "h2", text: "只让它读取会议室邮箱，不读其他邮箱" },
      {
        type: "p",
        text: "要让应用只对部分邮箱拥有某项权限，Microsoft 提供的办法是 Exchange Online 中的 RBAC for Applications。这需要由 Organization Management 角色组的成员来操作。在 Exchange Online PowerShell 中，执行 Connect-ExchangeOnline 之后：",
      },
      {
        type: "code",
        text: "New-ServicePrincipal -AppId <Application ID> -ObjectId <Object ID of the enterprise application> -DisplayName \"Croom rooms\"\nSet-Mailbox -Identity room1@example.com -CustomAttribute1 \"CroomRoom\"\nNew-ManagementScope -Name \"Croom rooms\" -RecipientRestrictionFilter \"CustomAttribute1 -eq 'CroomRoom'\"\nNew-ManagementRoleAssignment -App <Application ID> -Role \"Application Calendars.Read\" -CustomResourceScope \"Croom rooms\"\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource room1@example.com\nTest-ServicePrincipalAuthorization -Identity <Application ID> -Resource someone.else@example.com",
      },
      {
        type: "list",
        items: [
          "第一行让 Exchange 认识这个应用。两个 ID 都取自 Entra 的 Enterprise applications 页面，而不是 App registrations，后者的 Object ID 是另一个。",
          "接下来两行给 Croom 要读取的会议室邮箱做上标记，并用它们建立一个作用域。Set-Mailbox 这一行要为每间会议室各运行一次。",
          "第四行授予对这些邮箱日历的只读权限。",
          "最后两行用来验证：对会议室的邮箱，InScope 为 True；对其他任何人的邮箱，为 False。",
        ],
      },
      {
        type: "tip",
        text: "Microsoft 说，应用权限的更改可能需要 30 分钟到 2 小时才能生效。如果刚做完这一步，会议室的检查就失败了，请等一等再试。",
      },
      { type: "h2", text: "让邀请内容留在会议室的日历里" },
      {
        type: "p",
        text: "按 Exchange 创建时的默认设置，会议室邮箱会删除每封邀请的正文，并把主题换成组织者的姓名。这样会议室上每场会议显示的都是组织者的姓名，也找不到可以加入的 Zoom 或 Meet 链接。要保留这两项，请对每间会议室执行：",
      },
      {
        type: "code",
        text: "Set-CalendarProcessing -Identity room1@example.com -DeleteComments $false -DeleteSubject $false -AddOrganizerToSubject $false",
      },
      { type: "h2", text: "把这些值填到会议室上" },
      {
        type: "steps",
        items: [
          "在桌上屏幕上，或在笔记本电脑的浏览器中打开会议室页面的地址（这样粘贴更方便），点 Options（选项），再点 Settings（设置），输入 PIN 码，然后打开 Calendar。",
          "在 Calendar 下选择 Microsoft 365。页面随即显示 Microsoft 365 的设置，取代 Google 的设置。",
          "输入 Directory (tenant) ID、Application (client) ID 和 Room mailbox（会议室邮箱），例如 room1@example.com。",
          "在 Client secret 一项，点 Type the secret，粘贴密钥的 Value。之后它不会再显示：页面只显示保存的时间。",
          "点 Save，再点 Restart now（立即重启）。",
        ],
      },
      { type: "h2", text: "检查" },
      {
        type: "p",
        text: "打开 Settings，再打开 Check，点 Calendar。它会登录，报出会议室邮箱的名称，并列出未来七天的预订以及每个预订带的链接。在不加入 Teams 的会议室里，对于 Teams 会议，它显示 Teams link (the room does not join Teams)，意思是会议室不加入 Teams。读不到日历时，它会说明原因：租户、客户端 ID 或密钥被拒绝，并附上 Microsoft 的代码；或者找不到会议室邮箱，或该邮箱没有对这个应用开放，这说明问题出在 Exchange 那一步。同样的检查也可以在会议室主机的终端里运行：",
      },
      {
        type: "code",
        text: "/opt/croom/venv/bin/croom --check-calendar -c /etc/croom/config.yaml",
      },
      {
        type: "p",
        text: "然后把会议室屏幕上头几天的预订与 Outlook 逐一对照。还没有人让会议室连接 Microsoft 365 运行过，所以这第一次对照很重要。",
      },
      {
        type: "warning",
        text: "客户端密钥会在创建时选定的日期过期，从那天起日历就读不到了。请在此之前创建一个新密钥，并在 Settings 中保存。不支持国家云，例如美国政府版和中国版。",
      },
    ],
    faq: [
      {
        q: "可以在门牌或桌上预订会议室吗？",
        a: "只有应用获准写入会议室邮箱时才可以。按本指南设置的只读权限，会议室读取日历，它的屏幕上显示 Book this room in Outlook（请在 Outlook 中预订此会议室）。会议室邮箱上有 Application Calendars.ReadWrite 角色时，Use now、Book、Cancel 和 End now 会写入这个日历。这一点仅用模拟程序测试过，从未用真实的租户测试。",
      },
      {
        q: "会议室会从日历加入 Teams 会议吗？",
        a: "只有在会议室加入 Teams 时才会，这需要您的组织开通 Azure Communication Services，而且仅用模拟程序测试过。否则，只带 Teams 链接的预订会作为预订显示出来，没有 Join 按钮。如果邀请里手动写了 Zoom 或 Google Meet 链接，会议室就加入那一个。",
      },
      {
        q: "这个应用能读取什么？",
        a: "只能读取您放进它作用域的那些会议室邮箱的日历，而且凭这个角色它从不写入。之所以使用 Application Calendars.Read 这个角色，是因为会议室需要每封邀请的正文，才能找到其中的 Zoom 或 Meet 链接和密码。",
      },
      {
        q: "客户端密钥保存在哪里？",
        a: "保存在会议室主机的 /etc/croom/microsoft-credentials.json 中，只有会议室的用户可以读取。它从不写入配置文件，从不记入日志，也不会再次显示。",
      },
      {
        q: "私密会议怎么显示？",
        a: "除非用 Set-CalendarProcessing 把 RemovePrivateProperty 设为 false，否则会议室邮箱会清除邀请上的私密标记。仍带有这个标记的预订，在会议室的屏幕上显示为 Private meeting（私密会议）。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "small-meeting-room-huddle-room-setup",
    topic: "quick-start",
    title: "如何为小会议室或讨论室搭建视频会议系统",
    metaTitle: "小会议室或讨论室的视频会议搭建",
    description:
      "用一台 Raspberry Pi、一台电视和一个 USB 摄像头搭建一间小会议室：一条命令，不需要管理面板，不需要配置文件，然后开第一场 Zoom 或 Meet 会议。",
    intro:
      "小会议室或讨论室（huddle room）需要的东西不多：一台电视、一个带麦克风的摄像头，再加一样能入会的设备。用 Croom 的话，这样设备就是电视后面的一台 Raspberry Pi，您的手机充当遥控器。这是一间会议室的快速上手：没有管理面板，没有桌上屏幕，没有门牌，没有日历，也没有文件要编辑。",
    body: [
      { type: "h2", text: "小会议室需要什么" },
      {
        type: "list",
        items: [
          "一台会议室主机：Raspberry Pi 4（4 GB）或 Pi 5，装有带桌面的 64 位 Raspberry Pi OS。也可以用一台装有 Debian 13 或 Ubuntu 24.04 LTS 的 PC 代替它；这种安装仅在容器中验证过。",
          "一台电视，接在它的 HDMI 接口上。",
          "一个带麦克风的 USB 摄像头，以及扬声器：摄像头自带的，或者电视的。",
          "您的网络。会议室主机和您的手机或笔记本电脑必须在同一个网络上。",
          "第一场会议需要以下两者之一：会议室用的一个 Google 账号，用于加入 Google Meet；或者一个 Zoom Meeting SDK 应用的密钥，用于加入 Zoom。",
        ],
      },
      {
        type: "p",
        text: "两者都没有的话，会议室能启动，也能显示它的页面，但加入不了任何会议。Google Meet 会拒绝通过自动化浏览器进来的访客，Zoom 则在它的网页客户端里拦截这样的访客。Croom 不会通过伪装浏览器来绕过这一点。本项目的会议室使用的是 Google Workspace 用户；个人 Google 账号还没有试过。",
      },
      { type: "h2", text: "安装：一条命令" },
      {
        type: "p",
        text: "在会议室主机上，以平时使用的用户身份登录，用键盘操作或通过 SSH 均可：",
      },
      {
        type: "code",
        text: "curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash\nsudo reboot",
      },
      {
        type: "p",
        text: "这就是全部的安装。这需要几分钟：它会下载会议室软件和一个浏览器。安装程序会自己写好会议室的配置：一间会议室，没有管理面板，没有日历，没有电视控制。如果不指定名称，会议室就以这台机器的名称命名。要给它起名，请把第一行的结尾换成这样：",
      },
      {
        type: "code",
        text: "| sudo bash -s -- --name \"Huddle room\"",
      },
      {
        type: "tip",
        text: "如果想在以 root 身份运行之前先读一读脚本，可以克隆代码仓库，在其中带上同样的 --name 选项运行 installer/install.sh，然后重启。",
      },
      { type: "h2", text: "您会看到什么" },
      { type: "visual", name: "first-run-tv" },
      {
        type: "steps",
        items: [
          "重启之后，电视上显示 Set up this room（设置这间会议室），并用大字显示一个地址，例如 http://192.168.1.20:8080，旁边是同一个地址的二维码。",
          "在手机或笔记本电脑上打开这个地址，或者用手机摄像头对准二维码。这就是会议室页面。",
          "如果是新会议室，会议室页面上会显示 Get started（开始使用）：Sign in to Google、Add Zoom keys、Choose a Settings PIN、Connect a calendar 和 Pair the TV。每一行都显示当前的进展，点一下就打开完成这一项的界面。",
        ],
      },
      { type: "visual", name: "get-started" },
      {
        type: "p",
        text: "如果重启几分钟后电视上仍没有新的内容，请在会议室主机上查看会议室软件的状态：",
      },
      {
        type: "code",
        text: "sudo systemctl status croom\nsudo journalctl -u croom -n 50",
      },
      { type: "h2", text: "第一场会议" },
      {
        type: "steps",
        items: [
          "用 Google Meet：点 Sign in to Google（登录 Google）。第一次操作时，您要设一个 4 到 8 位数字的 PIN 码。Google 的登录页面会在电视上打开，您的手机变成它的触控板，点 Type on the TV（在电视上输入）会调出键盘。用会议室的 Google 账号登录，然后点 Done（完成）。",
          "用 Zoom：点 Add Zoom keys（添加 Zoom 密钥），再点 Type the keys（输入密钥）。输入 SDK key 和 SDK secret，点 Save the keys（保存密钥），再点 Restart now（立即重启）。",
          "在 Join with a link（通过链接加入）下面，粘贴链接，或者输入 Zoom 会议 ID 或 Meet 会议代码，然后点 Join。",
          "会议期间，您的手机上显示会议控制：静音、摄像头和 Leave（离开）。",
        ],
      },
      {
        type: "p",
        text: "由别人主持的 Meet 会议，可能需要主持人准许会议室进入。您自己 Zoom 账号下的会议，只凭这两个密钥就能加入；由其他账号主持的会议，还需要您的应用通过 Zoom 的审核。会议室开过第一场会议后，电视回到屏保，Get started 也从会议室页面上消失，不再出现。",
      },
      { type: "h2", text: "接下来可以加什么" },
      {
        type: "list",
        items: [
          "日历，这样会议室就能显示它的预订和 Join now：依次进入 Options、Settings、Calendar。",
          "电视控制，用来控制电源、输入源、音量，并使用遥控器：依次进入 Options、TV、Find TVs。",
          "桌上屏幕：任何平板的浏览器，打开同一个地址即可。",
          "门牌：任何带浏览器的小屏幕，打开同一个地址并在后面加上 /sign。",
          "管理面板，用来查看多间会议室：它安装在另一台机器上。",
        ],
      },
      { type: "h2", text: "需要知道的事" },
      {
        type: "warning",
        text: "会议室的页面在您的网络上是开放的，使用明文 HTTP。任何能访问会议室主机 8080 端口的人，都可以通过它加入和离开会议。只有 Settings 受 PIN 码保护。同样的页面也在 8443 端口上通过 HTTPS 提供，使用会议室自己的证书颁发机构签发的证书：信任这个机构的手机或笔记本电脑，可以防止网络上有人窃听，具体做法写在会议室页面的地址加上 /trust 的页面上。这一点尚未在真实设备上试过。请把会议室放在您信任的网络上。",
      },
      {
        type: "warning",
        text: "实话实说，本项目还没有在真实硬件上试过这套快速上手流程。每次改动时，它都会在 Debian 13 容器里运行一遍，一直运行到电视上显示地址、会议室页面上出现 Get started 为止。它所安装的会议室软件，已经在真实的会议室里、在 Raspberry Pi 上运行过。",
      },
    ],
    faq: [
      {
        q: "需要先有管理面板、桌上屏幕或日历吗？",
        a: "不需要。这些都是后续的步骤，不是开第一场会议之前必须有的东西。Get started 列出的各项，之后一直都在 Options 下的 Settings 中。",
      },
      {
        q: "会议室能加入 Microsoft Teams 或 Webex 吗？",
        a: "Webex 不能。Teams 在您的组织开通后可以。会议室可以加入 Zoom 和 Google Meet。其他会议，请用您自己的笔记本电脑及其摄像头和麦克风加入。",
      },
      {
        q: "我忘了 Settings 的 PIN 码。怎么办？",
        a: "要在会议室主机上重置，用它的键盘或通过 SSH 均可：用 sudo 删除文件 /var/lib/croom/settings-pin.json。下一个打开 Settings 的人会设一个新的 PIN 码。",
      },
      {
        q: "以后怎么更新会议室？",
        a: "依次打开 Options、Settings、Software，或者重新运行安装程序。重新运行会更新软件，并保留您的设置。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-settings-updates-rollback-no-terminal",
    topic: "settings-updates",
    title: "如何在桌上屏幕上修改会议室的设置、更新软件并回退版本",
    metaTitle: "在桌上屏幕上修改会议室设置、更新和回退",
    description:
      "不用终端就能照看 Croom 会议室：受 PIN 码保护的 Settings、可以撤销的保存、会自己回退的更新，以及带保险的 Wi-Fi 更改。",
    intro:
      "安装完成后，Croom 会议室就在它的桌上屏幕上照看。Options（选项）下的 Settings（设置）里，有以前要靠 SSH 才能做的每一项会议室设置：配置、密钥、Google 登录、各项检查、日志、重启、软件更新和 Wi-Fi。在笔记本电脑的浏览器中打开会议室页面的地址，同样的页面也能用。",
    body: [
      { type: "h2", text: "PIN 码" },
      {
        type: "steps",
        items: [
          "在桌上屏幕上点 Options（选项），再点 Settings（设置）。第一次打开时，它会让您设一个 4 到 8 位数字的 PIN 码，并再输入一遍。",
          "此后它会要求输入 PIN 码；在其中做完最后一次操作后，它会保持解锁 5 分钟。顶栏会显示倒计时，例如 Locks in 4 min（4 分钟后锁定）。",
          "点 Lock 可以立刻锁定。离开 Settings 回到待机界面或进入会议，或者重新加载页面，也会锁定。",
        ],
      },
      {
        type: "p",
        text: "输错五次 PIN 码，数字键盘会锁定 10 分钟。在 Security 中可以修改 PIN 码：先输入当前的，再输入两遍新的。Security 还显示会议室的 HTTPS 地址和会议室自己的证书颁发机构的指纹，并且可以让 Settings 只能通过 HTTPS 访问。日常使用的控制不受 PIN 码限制：Camera framing、Mic level、Screensaver、Door sign 的外观、电视遥控器和 Key click。",
      },
      { type: "h2", text: "各个页面" },
      {
        type: "list",
        items: [
          "Room：会议室的名称、位置和公司，以及时区。",
          "Calendar：Google Calendar、Microsoft 365 或不使用日历，以及所选日历的设置和密钥。",
          "Meetings：会议平台、Zoom SDK 密钥，以及 Sign in to Google。",
          "Devices：扬声器、麦克风和摄像头，以及摄像头预设位的名称。",
          "Laptop switch 和 AI & dashboard：Laptop mode、自动取景，以及管理面板的地址和注册令牌。",
          "Network：每台设备一张卡片，带 Change Wi-Fi。",
          "Check：Calendar、TV、Laptop switch、Google sign-in、Zoom keys、Dashboard 和 HTTPS 各有一个按钮。",
          "Logs：会议室软件的日志，最新的在最前，可选 All 或 Warnings and errors。",
          "Software：每台设备一张卡片，显示它的版本和 GitHub 上的最新版本，带 Update 和 Reboot。",
        ],
      },
      {
        type: "tip",
        text: "不管实际用的是什么电脑，屏幕上都把会议室主机叫作 TV Pi，把桌上屏幕叫作 Touch Pi。",
      },
      { type: "h2", text: "保存、重启与撤销" },
      {
        type: "p",
        text: "写入任何东西之前，每一栏都会先检查。被拒绝的值，旁边会说明原因，并且什么都不保存。会议室能立即应用的设置（例如可预订时段）显示 Saved（已保存）。其他设置显示 Saved: applies after a restart（已保存：重启后生效），页面上会出现 Restart now（立即重启）。",
      },
      {
        type: "p",
        text: "点 Restart now 之后，会议室会被观察 2 分钟。如果它没有应答，而又有一项已保存的更改在等待这次重启，就会恢复会议室上一次启动时所用的配置，并再次重启会议室。页面随后显示 Your last change was undone: the room did not start with it（您上次的更改已撤销：会议室带着它没能启动）。一项更改只撤销一次。每次保存之前的五个版本，都保留在配置文件旁边。",
      },
      { type: "h2", text: "更新会议室" },
      {
        type: "steps",
        items: [
          "依次打开 Options、Settings、Software。每台设备有一张卡片，显示它的版本、GitHub 上的最新版本，以及两者之间的改动。",
          "点某台设备卡片上的 Update，或者点 Update all。Update all 会把会议室主机放在最后更新，因为更新它会重启会议室。",
          "在卡片上查看进度。会议室主机在正在运行的版本旁边构建新版本，然后一步切换过去，并重启会议室。",
          "桌上屏幕的 Pi 会自己安装新版本并重启。已把应用设为设备所有者（device owner）的门牌面板，会不经询问就安装应用的最新发布版。",
        ],
      },
      {
        type: "p",
        text: "版本就是 GitHub 上 main 分支的提交。会议室主机不用账号就向 GitHub 查询最新的版本，并把结果保留 10 分钟。GitHub 没有应答时，Software 显示 Can't check for updates right now（暂时无法检查更新），其他一切照常工作。会议期间，以及有已保存的更改在等待重启时，更新会被拒绝：请先点 Restart now，再更新。",
      },
      { type: "h2", text: "哪些会自己回退，以及 Switch back to" },
      {
        type: "list",
        items: [
          "会议室主机：如果更新后 3 分钟内会议室没有应答，它会回退到之前的版本并重启，并说明更新已被撤销，因为会议室带着新版本没能启动。",
          "构建失败，或者构建被断电打断，都不会碰到正在运行的版本。",
          "桌上屏幕的 Pi：如果重启后 5 分钟内，它没有带着新版本报到，就会切换回去并再次重启。",
          "门牌面板：无法回退，因为 Android 只允许安装更新的版本。",
        ],
      },
      {
        type: "p",
        text: "会议室主机保留最新的两个版本。它卡片上的 Switch back to 用来手动回到前一个版本。",
      },
      { type: "h2", text: "带保险的 Wi-Fi 更改" },
      {
        type: "p",
        text: "设备卡片上的 Change Wi-Fi 把这台设备移到另一个网络。设备会保留当前所在的网络，加入新网络，并且必须在 90 秒内在新网络上正常工作：桌上屏幕或门牌必须能连上会议室主机，会议室主机则必须能连上它的网关和它的桌上屏幕。否则它会回到原来的网络，并说明原因。WPA-Enterprise 和 WEP 网络会被拒绝，会议期间更改 Wi-Fi 也会被拒绝。",
      },
      { type: "h2", text: "什么时候仍然需要终端" },
      {
        type: "p",
        text: "第一次安装是一条命令；忘记的 PIN 码也只能在会议室主机上重置，用它的键盘或通过 SSH 均可。不需要重启：下一个打开 Settings 的人会设一个新的 PIN 码。",
      },
      {
        type: "code",
        text: "sudo rm /var/lib/croom/settings-pin.json",
      },
      {
        type: "warning",
        text: "关于测试，实话实说：保存与撤销、软件更新与回退，以及带保险的 Wi-Fi 更改，都是用代替系统自带工具、GitHub 和 Android 的模拟程序测试的，尚未在会议室自己的设备上测试。通过明文 HTTP 时，PIN 码和上传的密钥在办公室网络上传输时没有加密。在信任会议室自己的证书颁发机构的屏幕上，通过会议室的 HTTPS 地址访问时，它们在传输时是加密的。HTTPS 是在开发用的电脑上和容器中测试的，尚未在会议室自己的设备上测试。",
      },
    ],
    faq: [
      {
        q: "更新把会议室弄坏了怎么办？",
        a: "会议室主机会自己回退：如果会议室 3 分钟内没有应答，它会回到之前的版本并重启。您也可以用它卡片上的 Switch back to 手动回退。门牌面板的应用更新无法撤销。",
      },
      {
        q: "会议期间可以更新吗？",
        a: "不可以。会议期间，重启会议室、重启设备、更新、更改 Wi-Fi 和 Google 登录都会被拒绝，并提示 Leave the meeting first（请先离开会议）。在切换到新版本之前，更新还会等待正在进行的会议结束，最多等 30 分钟。",
      },
      {
        q: "同样的页面在笔记本电脑上能用吗？",
        a: "能。在办公室网络上的笔记本电脑浏览器中打开会议室页面的地址，例如 http://10.0.0.21:8080，再依次进入 Options、Settings。这样粘贴密钥更方便。只是没有屏幕键盘。",
      },
      {
        q: "谁可以打开 Settings？",
        a: "网络上任何知道 PIN 码的人。会议室页面的其他部分不需要登录。输错五次 PIN 码，数字键盘会锁定 10 分钟。",
      },
      {
        q: "会议室主机是 PC 时，这些也能用吗？",
        a: "同样的页面都在。从 Settings 更新软件这一点尚未在 PC 上验证，Network 页面可能会提示这台 PC 的网络是用另一种方式配置的。如果在 PC 上更新后电视一直黑屏，请重新运行安装程序。",
      },
    ],
    updated: "2026-11-29",
  },
  {
    slug: "meeting-room-join-jitsi-meet-own-server",
    topic: "jitsi-meet",
    title: "如何让会议室加入您自己服务器上的 Jitsi Meet",
    metaTitle: "让会议室加入您自己服务器上的 Jitsi Meet",
    description:
      "让 Croom 会议室加入您自己托管的服务器上的 Jitsi Meet：在 Settings 中指定服务器，再按 Join now。已在容器中测试，尚未在真实的会议室里试过。",
    intro:
      "Jitsi Meet 是免费软件，组织可以把它运行在自己的服务器上。Croom 会议室通过 Join now，或者通过在桌上输入的链接，加入那里的会议，会议随后就运行在您指定的服务器上。先把实话说在前头：这一点用模拟程序和运行在容器中的自托管服务器测试过，尚未在真实的会议室里试过。",
    body: [
      { type: "h2", text: "为什么要用自己的服务器" },
      {
        type: "p",
        text: "Zoom 会议运行在 Zoom 的服务器上，Google Meet 会议运行在 Google 的服务器上，不管是用什么加入的。Jitsi Meet 不一样：服务器可以由您自己托管，这样上面的会议就运行在您自己的机器上。会议室通过 Jitsi 自己为嵌入它的页面提供的接口加入，也就是 IFrame API。桌上的每个控制都是这个接口的一条命令，桌上随后显示的，则是 Jitsi 给出的回答。",
      },
      {
        type: "warning",
        text: "目前的情况：加入 Jitsi Meet 这一点，是用代替 Jitsi Meet 服务器的模拟程序测试的，并在一台开发用的机器上，用无头浏览器对着一台运行在容器中的自托管服务器试过。它尚未在配有摄像头、麦克风和电视的真实会议室里试过，声音和画面也都没有经过任何检查。",
      },
      { type: "h2", text: "开始之前" },
      {
        type: "list",
        items: [
          "一台您自己的、会议室能通过 https 访问的 Jitsi Meet 服务器，以及它的名称，例如 meet.example.org。",
          "会议室 Settings 的 PIN 码。",
          "仅当服务器要求令牌时：应用的 ID，以及配置在服务器上的那个密钥（secret）。",
        ],
      },
      { type: "h2", text: "在 Settings 中指定服务器" },
      {
        type: "steps",
        items: [
          "在会议室页面上点 Options（选项），再点 Settings（设置），输入 PIN 码，然后打开 Meetings。",
          "在 Platforms（平台）下，打开 Jitsi Meet。",
          "在 Jitsi Meet servers（Jitsi Meet 服务器）下，输入服务器的名称，每行一个：meet.example.org；如果服务器用的是自己的端口，则是 meet.example.org:8443。只输入名称本身，前面不加 https，后面也不加会议的名称。",
          "点 Save；页面提示需要重启时，重启会议室软件。",
        ],
      },
      {
        type: "p",
        text: "在有人指定服务器之前，这份列表是空的；一个链接只有当它的服务器在列表上时，才算 Jitsi 会议。匹配是精确的：sub.meet.example.org 是另一台服务器。指向不在列表上的服务器的链接，绝不会被打开。带有这种链接的预订，显示时没有 Join now；在桌上输入这种链接，得到的回答是「Unsupported meeting link」（不支持的会议链接）。",
      },
      { type: "h2", text: "把链接放进预订，或者在桌上输入" },
      {
        type: "p",
        text: "会议的链接由服务器的名称和会议的名称组成：",
      },
      {
        type: "code",
        text: "https://meet.example.org/WeeklyReview",
      },
      {
        type: "p",
        text: "在 Google Calendar 或 Microsoft 365 的预订里，会议室从地点和说明中读取链接，Join now 加入的就是它。在桌上，把完整的链接输入或粘贴到待机界面的输入框里：这里没有简短的写法，不像 Zoom 有会议 ID。会议室只读取链接中的服务器和会议名称，其余一概不读，因为它用自己的设置、以自己的身份加入。它在会议里的名字就是会议室的名称，除非在 Settings 的 Meetings 中设置了 Name in meetings。",
      },
      { type: "h2", text: "会议中桌上能做什么，不能做什么" },
      {
        type: "list",
        items: [
          "Mute（静音）、Turn camera off（关闭摄像头）和 Raise hand（举手），与其他平台上一样。",
          "Gallery view（画廊视图）和 Speaker view（演讲者视图）：打开和关闭 Jitsi 的平铺视图。",
          "Participants（参会者）：Jitsi 自己的列表，带有 Muted（已静音）、Video off（视频已关闭）和 Hand raised（已举手），主持人（moderator）则标为 Host。",
          "Chat（聊天）：阅读消息，以及发送消息。",
          "会议室是主持人时：Mute all（全部静音），以及某个人所在行上的 Mute 和 Remove（移除）。",
          "Leave（离开），以及会议室自己的 Magnify（放大）、TV、Touchpad（触控板）、音量和摄像头控制。",
        ],
      },
      {
        type: "p",
        text: "以下各项不提供，因为 Jitsi 的接口没有给出办法：Reactions（表情回应）、Captions（字幕）、Hide self view（隐藏自己的画面）、Pin（固定）、在桌上准许等候室里的人进入、录制、锁定会议，以及为所有人结束会议。会议室不共享自己的屏幕。在 Jitsi 会议期间，桌上不显示摄像头的实时画面，Frame people（框住所有人）和 Auto framing（自动取景）这时也没有画面可用：会议室是从通话自己的页面上取得这个画面的，而 Jitsi 在它自己的框架里打开摄像头。预设位和微调按钮照常移动摄像头。如果服务器上那个版本的 Jitsi Meet 没有某个控制所需的命令，这个控制就不会显示。",
      },
      { type: "h2", text: "密码和等候室" },
      {
        type: "list",
        items: [
          "密码。Jitsi 的链接里不带密码。如果会议设了密码，加入会以「Jitsi needs the meeting password」（Jitsi 需要会议密码）结束，桌上的卡片会把链接放回去，并带有 Passcode 栏和 Join again（再次加入）。",
          "等候室（lobby）。会议室会自己敲门，报上自己的名字，桌上显示「Waiting for the host to let the room in.」（正在等待主持人让会议室进入），最长五分钟。如果主持人拒绝，加入会以「The meeting's moderator did not let the room in」（会议的主持人没有让会议室进入）结束。",
          "因任何原因没能进入。桌上会用平实的话说明原因，电视回到屏保。电视前没有人看着，会议室绝不会被留在某场会议门外一直敲门。",
        ],
      },
      { type: "h2", text: "要求令牌的服务器" },
      {
        type: "p",
        text: "Jitsi Meet 服务器可以设置为只允许自己的人发起或加入会议，凭的是 JSON Web Token（JWT）。这时会议室要保存一个密钥文件，和它的其他密钥一样保管。文件里写明它对应的那一台服务器，并包含应用的 ID 及其密钥（secret）：",
      },
      {
        type: "code",
        text: '{"domain": "meet.example.org", "app_id": "croom", "app_secret": "the secret the server was given"}',
      },
      {
        type: "steps",
        items: [
          "在会议室页面上点 Options，再点 Settings，输入 PIN 码，然后打开 Meetings。",
          "在 Jitsi server key（Jitsi 服务器密钥）下，点 Upload 从笔记本电脑上传文件，或者点 From USB stick。",
          "看一看页面随后显示的内容：这个密钥对应的应用和服务器，以及日期。密钥本身不会再显示。",
        ],
      },
      {
        type: "p",
        text: "有了这个文件，会议室每次加入时都会签发一个令牌：只用于那一场会议，有效期三小时，带有会议室在会议里的名字。密钥只用在它写明的那台服务器上，不用于其他任何服务器；在列表上的其他服务器上，会议室以访客身份加入。密钥文件只有一个，所以受保护的服务器也只能有一台。没有密钥时，这样的服务器会拒绝会议室，桌上会提示到 Settings 的 Meetings 中添加服务器的密钥。",
      },
      { type: "h2", text: "会议室的页面加载什么" },
      {
        type: "p",
        text: "会议显示在会议室自己的一个页面上，这个页面只提供给会议室自己的浏览器，不提供给其他任何人。它的安全策略允许它从您指定的服务器加载一个脚本和一个框架（frame），不允许从别处加载。它只把摄像头、麦克风和扬声器交给这台服务器，并且不交出屏幕。",
      },
      {
        type: "p",
        text: "这些并不涵盖以下部分：框架里的会议页面是服务器的，遵循服务器自己的规则。它加载什么，会议的声音和画面经过哪里，都由运行这台服务器的人决定。指定服务器的意义正在于此。",
      },
      { type: "h2", text: "为什么不用 meet.jit.si" },
      {
        type: "p",
        text: "meet.jit.si 是 Jitsi 自己的公共服务。只有您输入了它，它才会在会议室的列表上，而且它不是您的服务器。它要求会议里的第一个人用 Google、GitHub 或 Facebook 账号登录。对于嵌入在其他页面里的通话（会议室的通话正是这样），它自己的界面说，嵌入只用于演示目的，通话会在几分钟后断开。本项目没有用它试过任何东西。不要指望把它用在会议室上。",
      },
    ],
    faq: [
      {
        q: "会议室加入 Jitsi Meet 需要账号吗？",
        a: "不需要，除非服务器要求令牌。会议室需要的是 Settings 中填好的服务器名称，它以会议室自己的名称加入。如果服务器要求令牌，会议室会用您在 Settings 中提供的密钥文件签发一个。",
      },
      {
        q: "这在真实的会议室里试过吗？",
        a: "没有。每次改动时，它都会用代替 Jitsi Meet 服务器的模拟程序测试一遍；它还在一台开发用的机器上，用无头浏览器以及虚构的摄像头和麦克风，对着一台运行在容器中的自托管服务器试过。它尚未在真实的会议室里试过，声音和画面也都没有经过任何检查。",
      },
      {
        q: "Jitsi Meet 会议会留在我们自己的机器上吗？",
        a: "会议运行在您指定的服务器上。如果这台服务器由您自己托管，会议就运行在您自己的机器上。服务器的会议页面加载什么，声音和画面经过哪里，都由运行这台服务器的人决定。Zoom 或 Google Meet 会议则运行在 Zoom 或 Google 的服务器上。",
      },
      {
        q: "桌上显示「Unsupported meeting link」。为什么？",
        a: "链接里的服务器不在会议室的列表上。请依次进入 Settings、Meetings，在 Jitsi Meet servers 下添加它的名称，写法要与链接中的完全一致，然后保存并重启会议室软件。前面多了东西的名称，例如 sub.meet.example.org，是另一台服务器。",
      },
      {
        q: "桌上能准许等候室里的人进入，或者录制会议吗？",
        a: "不能。Jitsi 为嵌入它的页面提供的接口没有给出办法，所以这两项桌上都不提供。有人敲门时，电视上会显示 Jitsi 自己的通知，用桌上的 Touchpad 来回应它。",
      },
    ],
    updated: "2026-11-30",
  },
];
