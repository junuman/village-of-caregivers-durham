/*
 * RESOURCES – edit this file to add, change or remove resources.
 *
 * How to edit:
 *  - Each category has a "category" name (shown as a heading) and a list of "items".
 *  - Each item can have:
 *      name     the service name (required)
 *      url      its web address, starting with https:// (leave "" if none)
 *      text     one or two plain sentences. Phone numbers (like 905-666-0483,
 *               1-800-742-1890, 310-2222, 9-8-8, 8-1-1, 2-1-1, 911) and email
 *               addresses are turned into tap-to-call and tap-to-email links
 *               automatically.
 *      address  a street address, opened in maps when tapped (optional)
 *  - To add an item, copy one { ... } block, paste it after a comma, and change the text.
 *  - To remove one, delete its whole { ... } block and the comma after it.
 *  - Keep the quotation marks and commas. If the page goes blank, a comma or quote
 *    is probably missing.
 *
 * Village staff: confirm every number and link before launch, and every six months after.
 * Last checked: [date]
 */
window.VOC_RESOURCES = [
  {
    category: "In an emergency",
    emergency: true,
    items: [
      { name: "Call 911", url: "", text: "If someone is in danger or needs urgent medical help, call 911." }
    ]
  },
  {
    category: "Crisis and mental health",
    items: [
      { name: "988 Suicide Crisis Helpline", url: "https://988.ca/", text: "Call or text 9-8-8, 24/7." },
      { name: "Durham Mental Health Services crisis line (Lakeridge Health)", url: "", text: "905-666-0483 or 1-800-742-1890, 24/7." }
    ]
  },
  {
    category: "Mental health and addictions care after a hospital visit",
    items: [
      {
        name: "Lakeridge Health Bridging Clinic",
        url: "https://www.lakeridgehealth.on.ca/",
        text: "Developed with CAMH, the Bridging Clinic supports people after an emergency department visit and connects them to ongoing mental health and substance use care in the community. Access is by referral from a Lakeridge Health emergency department or care team, so ask your care team whether it is right for you or your family member."
      },
      {
        name: "Central Connect (Lakeridge Health)",
        url: "",
        text: "For other Lakeridge Health mental health and addictions services, Central Connect is the single point of access: 905-440-7534 or 1-833-392-7363, CentralConnectMHA@lh.ca, Monday to Friday, 8:30 a.m. to 4:30 p.m."
      }
    ]
  },
  {
    category: "Health advice, any time",
    items: [
      { name: "Health811", url: "https://health811.ontario.ca/", text: "Call 8-1-1 (TTY 1-866-797-0007) or chat online, 24/7, with interpretation in many languages. Health811 can also help you find a family doctor or nurse practitioner." }
    ]
  },
  {
    category: "Community, social and government services",
    items: [
      { name: "211 Ontario", url: "https://211ontario.ca/", text: "Dial 2-1-1 or chat online, 24/7, in many languages." }
    ]
  },
  {
    category: "Caregiver support",
    items: [
      { name: "Ontario Caregiver Helpline", url: "https://ontariocaregiver.ca/", text: "1-833-416-2273, 24/7, with online chat on weekdays and interpretation available." },
      { name: "Ontario Health atHome, Resources for Caregivers", url: "https://ontariohealthathome.ca/", text: "" }
    ]
  },
  {
    category: "Home and community care",
    items: [
      { name: "Ontario Health atHome", url: "https://ontariohealthathome.ca/", text: "310-2222 (no area code), for home care, respite and long-term care." },
      { name: "Community Care Durham", url: "", text: "1-888-255-6680, for Meals on Wheels, transportation, adult day programs and in-home respite." }
    ]
  },
  {
    category: "Hospital care and feedback",
    items: [
      {
        name: "Lakeridge Health Patient Experience Office",
        url: "https://www.lakeridgehealth.on.ca/",
        text: "905-576-8711 ext. 34402, patientexperience@lh.ca, or by mail. Patients and families can share compliments or concerns, or get help resolving a problem with care at a Lakeridge Health hospital or site. Speaking with the care team first is often the quickest route.",
        address: "Patient Experience, Lakeridge Health, 1 Hospital Court, Oshawa, ON L1G 2B9"
      }
    ]
  },
  {
    category: "Memory and dementia",
    items: [
      { name: "Alzheimer Society of Durham Region", url: "https://alzheimer.ca/durham/en", text: "" }
    ]
  },
  {
    category: "Public health in Durham",
    items: [
      { name: "Durham Health Connection Line", url: "", text: "905-668-2020 or 1-800-841-2729." }
    ]
  },
  {
    category: "Safety and abuse",
    items: [
      { name: "Seniors Safety Line", url: "", text: "1-866-299-1011, 24/7, for older adults experiencing abuse." },
      { name: "Assaulted Women's Helpline", url: "", text: "1-866-863-0511, 24/7." }
    ]
  },
  {
    category: "Young caregivers",
    items: [
      { name: "Kids Help Phone", url: "https://kidshelpphone.ca/", text: "1-800-668-6868 or text CONNECT to 686868, 24/7." }
    ]
  },
  {
    category: "Newcomer and multilingual services",
    items: [
      { name: "Local settlement agencies in Durham", url: "", text: "[Agency names and links to be added]" },
      { name: "211 Ontario", url: "https://211ontario.ca/", text: "Can connect you to services with interpretation in many languages." },
      { name: "Cultural and faith-based community organizations", url: "", text: "" }
    ]
  }
];
