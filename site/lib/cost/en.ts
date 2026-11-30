// The cost page, in English: the source language. No price is written here:
// each one arrives as a parameter from lib/cost/data.ts.

import type { CostCopy } from "./types";

const COPY: CostCopy = {
  nav: "Cost",
  home: {
    title: "What you save",
    caption: (rooms, years) => `${rooms} rooms over ${years} years, at list prices`,
    link: "Every price, and a calculator",
  },
  title: "What a meeting room costs",
  lead: "A licensed room is a few thousand dollars of hardware, then a fee for every room, every year. A Croom room is the hardware, bought once. Here are the list prices, with their sources, and a calculator for your own rooms.",
  calc: {
    title: "Your rooms, over the years",
    lead: "Change the numbers. Everything is at list price, in US dollars, with no discount.",
    rooms: "Rooms",
    years: "Years",
    croomRoom: "The Croom room",
    full: "Camera bar and table screen",
    small: "Small camera, your phone as the remote",
    chartTitle: (rooms, years) => `Cost of ${rooms} rooms over ${years} years`,
    headline: (amount, name) => `With Croom you spend ${amount} less than with ${name}.`,
    legendHardware: "Hardware, bought once",
    legendFees: "License fees",
    colSystem: "System",
    colHardware: "Hardware",
    colFees: "License fees",
    colTotal: "Total",
    colVsCroom: "Compared with Croom",
    dearer: (amount, percent) => `${amount} more. Croom costs ${percent} less.`,
    cheaper: (amount) => `${amount} less than Croom`,
    notPublished: "Not published",
    from: (amount) => `from ${amount}`,
    googleNote: (kit) => `Google does not publish the yearly fee of a Meet hardware device, so there is no total. Its own figure for a kit is that they start around ${kit}.`,
    basicNote: (rooms) => `Teams Rooms Basic is free for up to ${rooms} rooms, with fewer features. Microsoft says rooms beyond that need Teams Rooms Pro, and they are counted so here.`,
    listNote: "The licensed rooms are all priced with the same video bar and touch controller.",
  },
  parts: {
    title: "What is in each price",
    lead: "Every part, with the price its seller showed on the day we looked.",
    full: "A Croom room with a camera bar and a table screen",
    small: "The smallest Croom room",
    licensed: "The hardware of a licensed room",
    colPart: "Part",
    colPrice: "Price",
    sum: "Total",
    notBuilt: "To be honest, the project has not built a room from this exact list. The room Croom was built on uses the earlier Logitech MeetUp and a 10.1-inch touch display.",
    feesTitle: "The fees",
    fees: (f) => [
      `Zoom Rooms: ${f.zoomMonth} a room a month, billed annually. That is ${f.zoomYear} a room a year. Billed monthly, it is ${f.zoomMonthMonthly}.`,
      `Microsoft Teams Rooms Pro: ${f.teamsMonth} a room a month, paid yearly. That is ${f.teamsYear} a room a year.`,
      `Microsoft Teams Rooms Basic: free, for up to ${f.basicRooms} rooms, on a certified device.`,
      `Google Meet hardware: a license and a yearly fee for each device. Google does not publish the amount.`,
      `Croom: no license and no fee.`,
    ],
  },
  leftOut: {
    title: "What these figures leave out",
    items: [
      "The TV, the mounting, the cables, tax and shipping. Every room needs them, whatever runs it.",
      "Your time. You install a Croom room and look after it yourself. A licensed room comes with a vendor's support, a warranty and certified hardware. That is worth money, and it is not in these figures.",
      "What each room joins. Zoom Rooms and Teams Rooms join more kinds of meeting than Croom, which joins Zoom, Google Meet, Jitsi Meet on a server you name, and Teams through Azure Communication Services (tested against a stand-in only). Each comparison page says when the other system is the better choice.",
      "The subscriptions your people already have with Zoom, Google or Microsoft. You pay those either way.",
      "Discounts. Resellers often sell below list price, and vendors negotiate for many rooms.",
      "The difference between the camera bars. The licensed rooms are priced with a video bar that has its computer built in. The Croom room has a USB bar from the same maker, and a Raspberry Pi as its computer.",
    ],
  },
  switch: {
    title: "A fee is also a switch",
    paras: [
      "A license does more than cost money. It decides whether the room works. Google's help page says that a Meet hardware device whose license is not renewed cannot join meetings.",
      "A Croom room has no license to renew, so nobody can switch it off.",
    ],
    link: "What stays in your hands",
  },
  faq: (f) => [
    {
      q: "How much does a Zoom Room cost?",
      a: `Zoom lists the Zoom Rooms license at ${f.zoomMonth} a room a month billed annually, or ${f.zoomMonthMonthly} billed monthly. The hardware is separate. With a small video bar and a touch controller at list price, that is ${f.barKit} for the room, then ${f.zoomYear} every year.`,
    },
    {
      q: "How much does Microsoft Teams Rooms cost?",
      a: `Microsoft lists Teams Rooms Pro at ${f.teamsMonth} a room a month, paid yearly. Teams Rooms Basic is free for up to ${f.basicRooms} rooms, with fewer features. Both need a certified device, which is bought separately.`,
    },
    {
      q: "How much does a Raspberry Pi meeting room cost?",
      a: `At the list prices on this page, ${f.croomSmall} for the smallest room: a Raspberry Pi 5, its power supply, cooler and memory card, and a camera with a speakerphone. A room with a camera bar and a table screen comes to ${f.croomFull}. The TV is extra, as in every room.`,
    },
    {
      q: "Is there a meeting room system with no subscription?",
      a: `Yes. Croom has no license and no fee: you pay for the hardware. Microsoft Teams Rooms Basic is also free, for up to ${f.basicRooms} rooms on certified devices.`,
    },
    {
      q: "Why are the Raspberry Pi prices higher than I remember?",
      a: "Memory became more expensive in 2025 and 2026, and Raspberry Pi raised its prices several times. This page uses what an approved reseller showed on the day we looked.",
    },
  ],
  meta: {
    title: "Meeting room cost: Croom, Zoom Rooms, Teams Rooms",
    description: "What a meeting room costs over the years, at list prices with sources: Zoom Rooms, Microsoft Teams Rooms, Google Meet hardware and a Raspberry Pi with Croom.",
  },
};

export default COPY;
