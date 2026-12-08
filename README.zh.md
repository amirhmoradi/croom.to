# Croom

[English](README.md) · [Français](README.fr.md) · [Deutsch](README.de.md) · [Español](README.es.md) · [Português](README.pt.md) · [Nederlands](README.nl.md) · [日本語](README.ja.md) · **简体中文** · [العربية](README.ar.md) · [فارسی](README.fa.md) · [Bahasa Indonesia](README.id.md)

**用 Raspberry Pi 运行的开源会议室。** 电视后面的一台 Pi 加入 Zoom 和 Google Meet 会议，桌上的触摸屏控制会议，门口的小屏幕显示会议室是否空闲，一个管理面板照看所有会议室。它运行在您的网络上，用的是您自己的硬件。

### 👉 网站，简体中文版：**[croom.to/zh](https://croom.to/zh)**

| 桌上屏幕 | 会议中 |
|---|---|
| ![桌上屏幕上的会议室页面：今天的预订、Join now 和 Options](deploy/zoom-marketplace/gallery-2-room-page.png) | ![会议画面：静音、摄像头、表情回应、参会者和离开](deploy/zoom-marketplace/gallery-3-in-meeting.png) |
| **没有会议时的电视** | **门牌** |
| ![电视的屏保，显示会议室名称和下一场预订](deploy/zoom-marketplace/gallery-4-tv.png) | ![门牌：会议室的状态、时间和今天的预订](deploy/zoom-marketplace/gallery-5-door-sign.png) |

## 为什么会有 Croom

会议室只需要做到一件事：有人走进来，按下一个按钮，会议就出现在电视上。能做到这一点的系统，每间会议室要花好几千，每个月还要交许可费，并且把会议室绑在一个会议平台上。

Croom 用一台 Raspberry Pi 完成同样的事。不用在我们这里注册账号，会议室和会议之间没有云服务，软件也不用花钱。会议室做的每一件事都在这个代码仓库里，可以阅读，也可以修改。

- **能省多少。** 需要许可的会议室，先是硬件，之后每间会议室每年还要交一笔费用。Croom 会议室只有硬件，买一次就行。[一间会议室要花多少钱](https://croom.to/zh/cost)列出了各项标价和它们的来源，还有一个计算器。
- **哪些始终是您的。** 没有需要续订的许可，没有厂商的云，没有账号：外面的人谁也没法把会议室关掉。Zoom 或 Google Meet 的会议仍然运行在它们的服务器上。在您自己的 Jitsi Meet 服务器上开的会议，运行在您自己的服务器上：这一点已用模拟程序和容器中自建的服务器测试过，还没有在真实的会议室里试过。[哪些掌握在您手里，哪些不是](https://croom.to/zh/sovereignty)。
- **与其他系统相比如何。** [Croom 与 Zoom Rooms、Google Meet hardware、Microsoft Teams Rooms、Cisco 和 Neat 的对比](https://croom.to/zh/compare)，附有来源，也写明了哪些情况下其他系统更合适。

## 三步搭好一间会议室

您需要一台 Raspberry Pi 4（4 GB）或 5，装有 Raspberry Pi OS（64 位，带桌面），一台接在它 HDMI 接口上的电视，以及一个带麦克风和扬声器的 USB 摄像头。

1. 在会议室主机上运行：

   ```bash
   curl -fsSL https://raw.githubusercontent.com/amirhmoradi/croom.to/main/installer/install.sh | sudo bash
   sudo reboot
   ```

2. 重启之后，电视会显示会议室页面的地址，并附有二维码。
3. 用手机打开它，按 **Get started**（开始使用）一步步操作。第一场会议需要以下两者之一：会议室用的一个 Google 账号，用于加入 Google Meet；或者一个 Zoom Meeting SDK 应用的密钥，用于加入 Zoom。

[指南](https://croom.to/zh/guides)逐步讲解每一项：日历、Zoom、Google Meet、门牌、电视和管理面板。

## 面向受监管行业和保密工作

对政府部门、医疗、金融、律师事务所和科研实验室来说，Croom 的每一行代码都可以审计：代码以 Apache 2.0 许可公开。会议室、它的密钥和管理面板运行在您自己的硬件和网络上；用您自己的 Jitsi Meet 服务器，再让会议纪要使用您自己的模型，会议和纪要也都留在您的机器上。Croom 不向开发者发送任何东西：没有 Croom 服务器，没有账号，也没有发给开发者的遥测。会议室只有在有人按下 **Update** 时才安装新版本，新版本无法启动时，会议室主机和桌上的 Raspberry Pi 会自己退回。您可以让会议室从您自己网络上的代码镜像更新，并把它们固定在您指定的版本。还没有做到的是：Croom 没有任何认证，没有经过独立的安全审计，也没有在真实硬件上试过；除非您指定自己的镜像，更新来自 GitHub，而且还不校验提交的签名；Zoom、Google Meet 或 Teams 上的会议运行在这些公司的服务器上。

## 实话实说

- Croom 还很年轻。它的大部分功能，是在它所源自的那个分支（fork）里，在真实的会议室中、在 Raspberry Pi 上开发和运行的。本项目自己还没有在真实硬件上验证过。
- 它能加入 Zoom 和 Google Meet。它也能加入 Jitsi Meet，服务器由您指定（[设置方法](docs/reference.md#join-jitsi-meet-on-a-server-of-your-own)）：这一点已用模拟程序和容器中自建的服务器测试过，还没有在真实的会议室里试过。它能通过 Azure Communication Services 以外部参会者身份加入 Microsoft Teams，这项服务由您的组织开通并付费（[设置方法](docs/reference.md#join-microsoft-teams-through-azure-communication-services)）：这一点仅用模拟程序测试过，从未在真实的 Teams 会议中试过。它不能加入 Webex：遇到 Webex 会议，或会议室无法加入的 Teams 会议，Laptop mode（笔记本模式）会把会议室的摄像头和电视借给桌上的笔记本电脑。
- 会议室的页面在您的网络上开放，无需登录，通过明文 HTTP 和 HTTPS 都可以访问。HTTPS 使用会议室自己的证书颁发机构签发的证书，屏幕信任了这个机构之后才受到保护；HTTPS 尚未在真实设备上试过。只有 Settings（设置）受 PIN 码保护。请把会议室放在您信任的网络上。
- 会议室自己的屏幕（门牌、电视，以及桌上屏幕的日常画面）使用会议室的语言，在 Settings（设置）、Room（会议室）、Language（语言）中选择：英语，或本页的十种语言之一。Settings（设置）以及 Options（选项）后面的画面仍是英文的。这些译文还没有经过母语人士审读，目前只在浏览器中试过，尚未在真实的会议室中验证。

## 文档

本页是简短版本。完整的文档是英文的：[README](README.md)、[快速上手](docs/quick-start.md)和[参考手册](docs/reference.md)。

发现这份翻译有错？[请提交 issue](https://github.com/amirhmoradi/croom.to/issues/new/choose)。

## 许可

Croom 采用 [Apache License 2.0](LICENSE) 发布。网站的代码在 `site/` 目录下，采用 AGPL-3.0，因为它是在 [Cachety](https://github.com/cachety/cachety) 的代码基础上构建的。
