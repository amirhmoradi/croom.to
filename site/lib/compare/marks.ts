// The marks of the comparison tables: for each product, row by row in the
// order of its table (lib/compare/<lang>.ts), whether Croom and the other
// product do what the row is about. A fact, not a text: the same in every
// language, like the rows' `edge`.
//
// A mark only sums up what the two cells beside it say, in words and with
// their sources. A row that describes instead of answering yes or no (what
// each product is, what it costs, where it is managed) has no mark. Where
// another product joins a meeting with limits its own pages list, the mark
// is still "yes": the limits are in the words. Croom gets "partly" where a
// condition decides whether it works at all. Support and warranty are not a
// yes or a no: those rows keep to their words.

export type CompareMark = "yes" | "partly" | "no";
export type RowMarks = readonly [croom: CompareMark, other: CompareMark] | null;

export const COMPARE_MARKS: Record<string, readonly RowMarks[]> = {
  "zoom-rooms": [
    null, // What it is
    null, // License and fee
    null, // Hardware
    ["partly", "yes"], // Zoom meetings
    ["yes", "yes"], // Google Meet meetings
    ["partly", "yes"], // Microsoft Teams and Webex meetings
    ["partly", "yes"], // Calendar
    ["yes", "yes"], // Door sign and booking
    null, // Management and access
    null, // Certification and support
    null, // Accounts and servers
  ],
  "google-meet-hardware": [
    null, // What it is
    null, // License and fee
    null, // Hardware
    null, // Google Workspace
    null, // How the room joins Google Meet
    ["partly", "yes"], // Zoom meetings
    ["partly", "yes"], // Microsoft Teams and Webex meetings
    ["yes", "yes"], // Calendar and booking
    null, // Management and access
    null, // Certification and support
  ],
  "teams-rooms": [
    null, // What it is
    null, // License and fee
    null, // Hardware
    ["partly", "yes"], // Microsoft Teams meetings
    ["partly", "yes"], // Zoom meetings
    ["yes", "yes"], // Google Meet meetings
    ["no", "yes"], // Webex meetings
    ["partly", "yes"], // Calendar
    null, // Management and security
    null, // Certification and support
    null, // Accounts and servers
  ],
  "cisco-room-kit": [
    null, // What it is
    null, // License and fee
    null, // Hardware
    ["no", "yes"], // Webex meetings
    ["partly", "yes"], // Microsoft Teams meetings
    ["partly", "yes"], // Zoom meetings
    ["yes", "yes"], // Google Meet meetings
    ["partly", "yes"], // Calendar
    null, // Where it registers
    null, // Management and security
    null, // Warranty and support
  ],
  neat: [
    null, // What it is
    null, // License and fee
    null, // Hardware
    null, // Meeting platforms
    ["partly", "yes"], // Microsoft Teams meetings
    null, // Using your own laptop
    ["yes", "yes"], // Table controller and door display
    null, // Management and access
    null, // Warranty and support
    null, // Accounts and servers
  ],
  "logitech-rally-bar": [
    null, // What it is
    null, // License and fee
    null, // Hardware
    null, // Meeting platforms
    ["partly", "yes"], // Microsoft Teams meetings
    null, // Using your own laptop
    ["yes", "yes"], // Table controller and door display
    null, // Management and access
    null, // Warranty and support
    null, // Accounts and servers
  ],
  "poly-studio-x": [
    null, // What it is
    null, // License and fee
    null, // Hardware
    null, // Meeting platforms
    ["partly", "yes"], // Microsoft Teams meetings
    ["no", "yes"], // SIP and H.323 calls
    null, // Using your own laptop
    ["yes", "yes"], // Table controller and door display
    null, // Management and access
    null, // Warranty and support
    null, // Accounts and servers
  ],
  "yealink-meetingbar": [
    null, // What it is
    null, // License and fee
    null, // Hardware
    ["partly", "yes"], // Microsoft Teams meetings
    ["partly", "yes"], // Zoom meetings
    null, // Google Meet meetings: the vendor's pages do not say, so the row keeps to its words
    ["no", "yes"], // SIP and H.323 calls
    null, // Using your own laptop
    ["yes", "yes"], // Table controller and door display
    null, // Management and access
    null, // Warranty and support
    null, // Accounts and servers
  ],
  // Joan books rooms and does not run meetings: its rows are about the door sign and booking.
  joan: [
    null, // What it is
    null, // License and fee
    null, // Door display hardware
    ["yes", "no"], // Video meetings
    ["partly", "yes"], // Calendar
    ["yes", "yes"], // Booking at the door
    ["partly", "yes"], // Check-in and release of unused rooms
    null, // Other ways to book
    null, // Usage analytics
    null, // Management and access
    null, // Where the data is
    null, // Certification and support
  ],
};
