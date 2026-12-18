/*
 * EVENTS – edit this file to add, change or remove events.
 *
 * Each event is one { ... } block. Copy a block to add an event; delete a block
 * (and the comma after it) to remove one. Keep the quotation marks and commas.
 *
 * Fields:
 *  month          "YEAR-MONTH", for example "2027-02" (required)
 *  date           "YEAR-MONTH-DAY" once the exact day is confirmed, for example "2027-02-25".
 *                 Leave "" while it is still being planned.
 *  time           How the time should read, for example "6 to 8 PM". Leave "" if unknown.
 *  event          Event name, for example "Village Circle" (required)
 *  theme          The theme or topic
 *  where          Place, for example "Ajax Public Library, Main Branch, Program Room, and online".
 *                 Leave "" and the page shows "Date and place coming soon".
 *  signupUrl      Sign-up link. Leave "" and the page shows "Opens soon".
 *  language       Language(s) of the event (optional)
 *  accessibility  Accessibility details, such as step-free entry or captions (optional)
 *  description    One or two plain sentences (optional)
 *
 * The next upcoming event is highlighted at the top automatically, and past
 * events are hidden automatically. If no events are left, the page shows
 * "New events are coming soon. Join the Village to hear first."
 */
window.VOC_EVENTS = [
  {
    month: "2027-01", date: "2027-01-28", time: "6 to 8 PM",
    event: "Village Circle", theme: "Welcome to the Village",
    where: "Ajax Public Library, Main Branch, Program Room, and online",
    signupUrl: "https://tinyurl.com/JoinVillageCircle"
  },
  { month: "2027-02", date: "", time: "", event: "Village Circle", theme: "Caring for the carer", where: "", signupUrl: "" },
  { month: "2027-03", date: "", time: "", event: "Village Circle", theme: "Getting the most from appointments", where: "", signupUrl: "" },
  { month: "2027-04", date: "", time: "", event: "Caregiver Conference: Building the Village", theme: "Caregivers as partners in care", where: "", signupUrl: "" },
  { month: "2027-04", date: "", time: "", event: "Village Circle", theme: "After the conference: what we heard", where: "", signupUrl: "" },
  { month: "2027-05", date: "", time: "", event: "Village Circle", theme: "Memory changes and dementia", where: "", signupUrl: "" },
  { month: "2027-06", date: "", time: "", event: "Village Circle", theme: "Caring for children and youth", where: "", signupUrl: "" },
  { month: "2027-07", date: "", time: "", event: "Summer Village Circle", theme: "An outdoor summer gathering for caregivers", where: "", signupUrl: "" },
  { month: "2027-08", date: "", time: "", event: "Village Circle", theme: "Money and work", where: "", signupUrl: "" },
  { month: "2027-09", date: "", time: "", event: "Village Circle", theme: "Planning ahead", where: "", signupUrl: "" },
  { month: "2027-10", date: "", time: "", event: "Village Circle", theme: "Mind and heart", where: "", signupUrl: "" },
  { month: "2027-11", date: "", time: "", event: "Village Circle", theme: "Safe at home", where: "", signupUrl: "" },
  { month: "2027-12", date: "", time: "", event: "Village Circle", theme: "Celebration and gratitude", where: "", signupUrl: "" }
];
