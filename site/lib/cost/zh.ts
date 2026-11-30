// The cost page, in Simplified Chinese (zh), translated from lib/cost/en.ts.
// No price is written here: each one arrives as a parameter from lib/cost/data.ts.

import type { CostCopy } from "./types";

const COPY: CostCopy = {
  nav: "成本",
  home: {
    title: "能省多少",
    caption: (rooms, years) => `${rooms} 间会议室，${years} 年，按标价计算`,
    link: "每一项价格，还有一个计算器",
  },
  title: "一间会议室要花多少钱",
  lead: "需要许可的会议室，先要花几千美元买硬件，之后每间会议室每年还要交一笔费用。Croom 会议室只有硬件，买一次就行。下面是各项标价和它们的来源，还有一个计算器，可以按您自己的会议室来算。",
  calc: {
    title: "您的会议室，几年算下来",
    lead: "改一改这些数字。全部按标价计算，以美元计，不含任何折扣。",
    rooms: "会议室数量",
    years: "年数",
    croomRoom: "Croom 会议室",
    full: "条形摄像头和桌上屏幕",
    small: "小型摄像头，用您的手机作遥控器",
    chartTitle: (rooms, years) => `${rooms} 间会议室 ${years} 年的花费`,
    headline: (amount, name) => `用 Croom，比用 ${name} 少花 ${amount}。`,
    legendHardware: "硬件，只买一次",
    legendFees: "许可费",
    colSystem: "系统",
    colHardware: "硬件",
    colFees: "许可费",
    colTotal: "合计",
    colVsCroom: "与 Croom 相比",
    dearer: (amount, percent) => `多 ${amount}。Croom 要少花 ${percent}。`,
    cheaper: (amount) => `比 Croom 少 ${amount}`,
    notPublished: "未公布",
    from: (amount) => `${amount} 起`,
    googleNote: (kit) => `Google 没有公布 Meet hardware 设备每年的费用，所以这里没有合计。按 Google 自己的说法，一套设备的价格大约从 ${kit} 起。`,
    basicNote: (rooms) => `Teams Rooms Basic 最多可供 ${rooms} 间会议室免费使用，功能较少。Microsoft 说，超出的会议室需要 Teams Rooms Pro，这里也是这样计算的。`,
    listNote: "需要许可的会议室，都按同一款视频条和触控控制器计价。",
  },
  parts: {
    title: "每个价格里包含什么",
    lead: "每一个部件，以及我们查看当天卖家标出的价格。",
    full: "配条形摄像头和桌上屏幕的 Croom 会议室",
    small: "最小的 Croom 会议室",
    licensed: "需要许可的会议室所用的硬件",
    colPart: "部件",
    colPrice: "价格",
    sum: "合计",
    notBuilt: "实话实说，本项目还没有照这份清单原样搭建过一间会议室。Croom 当初开发时所用的那间会议室，用的是更早的 Logitech MeetUp 和一块 10.1 英寸触摸屏。",
    feesTitle: "各家的费用",
    fees: (f) => [
      `Zoom Rooms：每间会议室每月 ${f.zoomMonth}，按年计费。也就是每间会议室每年 ${f.zoomYear}。按月计费则是 ${f.zoomMonthMonthly}。`,
      `Microsoft Teams Rooms Pro：每间会议室每月 ${f.teamsMonth}，按年付费。也就是每间会议室每年 ${f.teamsYear}。`,
      `Microsoft Teams Rooms Basic：免费，最多 ${f.basicRooms} 间会议室，需使用认证设备。`,
      `Google Meet hardware：每台设备需要一份许可，并且每年交一笔费用。Google 没有公布金额。`,
      `Croom：没有许可，没有费用。`,
    ],
  },
  leftOut: {
    title: "这些数字没有算进去的东西",
    items: [
      "电视、安装支架、线缆、税和运费。不管用哪种系统，每间会议室都少不了这些。",
      "您的时间。Croom 会议室要您自己安装、自己照看。需要许可的会议室则带有厂商的支持、保修和认证硬件。这些是值钱的，却没有算在这些数字里。",
      "每种会议室能加入哪些会议。Zoom Rooms 和 Teams Rooms 能加入的会议种类比 Croom 多，Croom 加入的是 Zoom、Google Meet、您指定的服务器上的 Jitsi Meet，以及通过 Azure Communication Services 加入的 Teams（仅用模拟程序测试过）。每一页对比都写明了什么时候其他系统更合适。",
      "贵组织的人已经在 Zoom、Google 或 Microsoft 那里付的订阅费。无论用哪种系统，这笔钱都要付。",
      "折扣。经销商的售价常常低于标价，会议室数量多的时候，厂商也会谈价格。",
      "条形摄像头之间的差别。需要许可的会议室，是按一款内置电脑的视频条计价的。Croom 会议室用的是同一厂家的 USB 条形摄像头，电脑则是一台 Raspberry Pi。",
    ],
  },
  switch: {
    title: "许可费也是一个开关",
    paras: [
      "许可不只是要花钱。它还决定会议室能不能用。Google 的帮助页面说，Meet hardware 设备的许可如果没有续订，就无法加入会议。",
      "Croom 会议室没有需要续订的许可，所以谁也没法把它关掉。",
    ],
    link: "哪些掌握在您手里",
  },
  faq: (f) => [
    {
      q: "Zoom Room 要多少钱？",
      a: `Zoom 公布的 Zoom Rooms 许可标价是：按年计费，每间会议室每月 ${f.zoomMonth}；按月计费则是 ${f.zoomMonthMonthly}。硬件另算。按标价配一款小型视频条和一个触控控制器，一间会议室的硬件是 ${f.barKit}，之后每年 ${f.zoomYear}。`,
    },
    {
      q: "Microsoft Teams Rooms 要多少钱？",
      a: `Microsoft 公布的 Teams Rooms Pro 标价是每间会议室每月 ${f.teamsMonth}，按年付费。Teams Rooms Basic 最多可供 ${f.basicRooms} 间会议室免费使用，功能较少。两者都需要认证设备，设备要另外购买。`,
    },
    {
      q: "用 Raspberry Pi 搭一间会议室要多少钱？",
      a: `按本页的标价，最小的会议室是 ${f.croomSmall}：一台 Raspberry Pi 5，它的电源、散热器和存储卡，以及一个带全向麦克风扬声器的摄像头。配条形摄像头和桌上屏幕的会议室是 ${f.croomFull}。电视另算，每种会议室都一样。`,
    },
    {
      q: "有没有不用订阅的会议室系统？",
      a: `有。Croom 没有许可，没有费用：您只需为硬件付钱。Microsoft Teams Rooms Basic 也是免费的，最多 ${f.basicRooms} 间会议室，需使用认证设备。`,
    },
    {
      q: "为什么 Raspberry Pi 的价格比我记得的高？",
      a: "2025 年和 2026 年内存涨价，Raspberry Pi 也几次提价。本页用的是我们查看当天一家授权经销商标出的价格。",
    },
  ],
  meta: {
    title: "会议室成本：Croom、Zoom Rooms、Teams Rooms 对比",
    description: "一间会议室几年下来要花多少钱，按标价计算并附来源：Zoom Rooms、Microsoft Teams Rooms、Google Meet hardware，以及运行 Croom 的 Raspberry Pi。",
  },
};

export default COPY;
