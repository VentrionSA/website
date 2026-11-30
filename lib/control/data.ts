/**
 * Ventrion Control: the seven connections, as placeholders until live records replace
 * them. Dates are kept relative to today (days ago / days from now) so the sample stays
 * current: "what happened" is the latest event in each history.
 */

export const STAGES = ["Enquiry", "Due diligence", "Terms", "LOI", "Contract", "Execution", "Closed"] as const;
export type Stage = (typeof STAGES)[number];

export type Status = "On track" | "Awaiting counterpart" | "Action needed" | "On hold";

export type EventKind = "meeting" | "document" | "diligence" | "terms" | "agreement" | "delivery" | "note";

export type ControlEvent = {
  /** days before today (0 = today) */
  daysAgo: number;
  /** 24-hour time, Riyadh */
  time: string;
  kind: EventKind;
  text: string;
  by: string;
};

export type Connection = {
  id: string;
  name: string;
  sides: [Side, Side];
  stage: Stage;
  status: Status;
  /** the next step, its owner, and when it is due (days from today; negative = overdue) */
  next: { text: string; owner: string; dueInDays: number };
  history: ControlEvent[];
  note?: string;
};

export type Side = { role: string; party: string; market: string };

export const CONNECTIONS: Connection[] = [
  {
    id: "C-01",
    name: "Gulf buyer · Central Asian producer",
    sides: [
      { role: "Buyer", party: "Principal A", market: "Saudi Arabia" },
      { role: "Seller", party: "Principal B", market: "Kazakhstan" },
    ],
    stage: "Terms",
    status: "On track",
    next: { text: "Producer to confirm an offer against the buyer's target price", owner: "Principal B", dueInDays: 2 },
    history: [
      { daysAgo: 1, time: "16:40", kind: "terms", text: "Buyer's target price received and shared with the producer", by: "KTK" },
      { daysAgo: 4, time: "11:05", kind: "meeting", text: "Meeting with the buyer in Riyadh: volumes and timing agreed in principle", by: "KTK" },
      { daysAgo: 9, time: "09:30", kind: "diligence", text: "Due diligence on the producer completed: passed", by: "Ventrion" },
      { daysAgo: 15, time: "14:15", kind: "document", text: "Company documents and references received from the producer", by: "Principal B" },
      { daysAgo: 21, time: "10:00", kind: "meeting", text: "First meeting with the buyer: requirement taken", by: "KTK" },
    ],
  },
  {
    id: "C-02",
    name: "Bahrain distributor · Indian manufacturer",
    sides: [
      { role: "Buyer", party: "Principal C", market: "Bahrain" },
      { role: "Seller", party: "Principal D", market: "India" },
    ],
    stage: "Due diligence",
    status: "Awaiting counterpart",
    next: { text: "Sanctions screening and two trade references for the manufacturer", owner: "KTK", dueInDays: 1 },
    history: [
      { daysAgo: 3, time: "12:20", kind: "document", text: "Registration and ownership documents received from the manufacturer", by: "Principal D" },
      { daysAgo: 6, time: "15:45", kind: "diligence", text: "Due diligence opened on the manufacturer", by: "Ventrion" },
      { daysAgo: 8, time: "10:10", kind: "meeting", text: "Meeting with the distributor in Manama: requirement and standards agreed", by: "KTK" },
    ],
  },
  {
    id: "C-03",
    name: "Qatar buyer · Indonesian supplier",
    sides: [
      { role: "Buyer", party: "Principal E", market: "Qatar" },
      { role: "Seller", party: "Principal F", market: "Indonesia" },
    ],
    stage: "LOI",
    status: "Action needed",
    next: { text: "Settle the payment-terms wording and reissue the LOI", owner: "KTK", dueInDays: 0 },
    history: [
      { daysAgo: 2, time: "18:05", kind: "agreement", text: "LOI draft returned by the buyer with two comments on payment terms", by: "Principal E" },
      { daysAgo: 5, time: "09:50", kind: "agreement", text: "LOI draft sent to both principals", by: "KTK" },
      { daysAgo: 11, time: "13:30", kind: "terms", text: "Price and delivery schedule agreed by both sides", by: "KTK" },
      { daysAgo: 18, time: "11:00", kind: "diligence", text: "Due diligence on the supplier completed: passed", by: "Ventrion" },
      { daysAgo: 26, time: "16:20", kind: "meeting", text: "First meeting with the buyer in Doha", by: "KTK" },
    ],
  },
  {
    id: "C-04",
    name: "UAE trading house · Azerbaijani producer",
    sides: [
      { role: "Buyer", party: "Principal G", market: "United Arab Emirates" },
      { role: "Seller", party: "Principal H", market: "Azerbaijan" },
    ],
    stage: "Contract",
    status: "On track",
    next: { text: "Sign-off on contract draft v2 from both legal teams", owner: "Both principals", dueInDays: 6 },
    history: [
      { daysAgo: 5, time: "10:35", kind: "agreement", text: "Contract draft v2 circulated to both principals", by: "KTK" },
      { daysAgo: 12, time: "14:00", kind: "agreement", text: "LOI signed by both sides", by: "Both principals" },
      { daysAgo: 20, time: "12:45", kind: "terms", text: "Commercial terms agreed after a second round", by: "KTK" },
      { daysAgo: 33, time: "09:15", kind: "diligence", text: "Due diligence on both parties completed: passed", by: "Ventrion" },
    ],
  },
  {
    id: "C-05",
    name: "Saudi industrial buyer · Chinese manufacturer",
    sides: [
      { role: "Buyer", party: "Principal I", market: "Saudi Arabia" },
      { role: "Seller", party: "Principal J", market: "China" },
    ],
    stage: "Execution",
    status: "On track",
    next: { text: "Confirm the schedule for the second lot", owner: "Principal J", dueInDays: 9 },
    history: [
      { daysAgo: 1, time: "08:55", kind: "delivery", text: "Documents for the first lot checked and in order", by: "Ventrion" },
      { daysAgo: 7, time: "17:10", kind: "delivery", text: "First lot dispatched", by: "Principal J" },
      { daysAgo: 24, time: "11:40", kind: "agreement", text: "Contract signed by both sides", by: "Both principals" },
      { daysAgo: 41, time: "15:30", kind: "terms", text: "Price and quality specifications agreed", by: "KTK" },
    ],
  },
  {
    id: "C-06",
    name: "Kazakh exporter · Gulf importer",
    sides: [
      { role: "Seller", party: "Principal K", market: "Kazakhstan" },
      { role: "Buyer", party: "Principal L", market: "United Arab Emirates" },
    ],
    stage: "Enquiry",
    status: "On track",
    next: { text: "Collect identity and ownership documents from the exporter", owner: "KTK", dueInDays: 3 },
    history: [
      { daysAgo: 0, time: "10:20", kind: "meeting", text: "First meeting with the exporter in Riyadh: what they can supply, and when", by: "KTK" },
      { daysAgo: 2, time: "13:05", kind: "note", text: "Enquiry received through an existing relationship", by: "KTK" },
    ],
  },
  {
    id: "C-07",
    name: "Indian buyer · Bahraini supplier",
    sides: [
      { role: "Buyer", party: "Principal M", market: "India" },
      { role: "Seller", party: "Principal N", market: "Bahrain" },
    ],
    stage: "Terms",
    status: "On hold",
    next: { text: "Follow up with the buyer on their internal approval", owner: "KTK", dueInDays: -1 },
    history: [
      { daysAgo: 8, time: "12:00", kind: "note", text: "Buyer paused pending an internal budget approval", by: "Principal M" },
      { daysAgo: 13, time: "16:25", kind: "terms", text: "Offer from the supplier passed to the buyer", by: "KTK" },
      { daysAgo: 19, time: "10:45", kind: "diligence", text: "Due diligence on the supplier completed: passed", by: "Ventrion" },
      { daysAgo: 27, time: "14:30", kind: "meeting", text: "Meeting with the buyer: requirement taken", by: "KTK" },
    ],
    note: "Re-confirm the offer's validity before the buyer returns.",
  },
];
