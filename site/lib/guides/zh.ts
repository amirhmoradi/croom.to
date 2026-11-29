import type { Guide } from "./types";

// Simplified Chinese guides (zh), translated from lib/guides/en.ts.
// Plain text only: no links, no HTML, no markdown.
// The product's screens are in English: the names of buttons and screens stay as they are written there.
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
        text: "会议室的页面在本地网络上是有意开放的，使用明文 HTTP。任何能访问 8080 端口的人，都可以控制会议并看到会议标题。只有 Settings 受 PIN 码保护。请把会议室放在您信任的网络上。",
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
        a: "暂时不能。会议室可以加入 Zoom 和 Google Meet。对于其他会议，在装有相应 USB 切换器的会议室里，Laptop mode（笔记本模式）可以把会议室的摄像头和电视借给桌上的笔记本电脑。",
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
        a: "本指南需要它：每间会议室都是 Google Workspace 管理控制台中的一个会议室资源。会议室也可以改为读取 Microsoft 365 的会议室邮箱。这样它能显示预订并加入会议，但无法在自己的屏幕上预订，而且这条途径仅用模拟程序测试过。具体步骤在代码仓库的 docs/reference.md 中。",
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
        text: "预订功能需要会议室已连接 Google Calendar，并且日历的共享权限允许会议室更改活动。读取 Microsoft 365 日历的会议室会显示它的预订，并在原本放按钮的位置显示 Book this room in Outlook（请在 Outlook 中预订此会议室）。在门牌上，任何人都不需要登录或输入 PIN 码。",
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
      "Croom 会议室不能加入 Teams 或 Webex。Laptop mode 把会议室的摄像头、全向麦克风扬声器和电视借给桌上的笔记本电脑，并在此期间预订会议室。",
    intro:
      "Croom 会议室可以加入 Zoom 和 Google Meet，但不能加入 Microsoft Teams 或 Webex。遇到这类会议，Laptop mode（笔记本模式）会把会议室的摄像头、麦克风和扬声器交给桌上的笔记本电脑，并把笔记本的画面投到电视上，谁都不用去拔会议室的设备。",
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
        a: "不能。不支持加入 Teams 和 Webex。Teams 或 Webex 的预订仍然会显示在门牌和桌上屏幕上，让大家知道会议室已被占用，但没有 Join 按钮。",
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
