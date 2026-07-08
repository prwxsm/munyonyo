// Mock data for Munyonyo Martyrs Shrine Church Operations
export type Role = "Super Admin" | "Team Leader" | "Finance Officer" | "Team Member";

export const TEAMS = [
  "Administration",
  "Finance",
  "Choir",
  "Ushers",
  "Security",
  "Maintenance",
  "Cleaning",
  "Media",
] as const;

const FIRST = ["Andrew","Grace","Peter","Mary","John","Sarah","Paul","Ruth","David","Esther","Joseph","Rebecca","Samuel","Deborah","Isaac","Hannah","Simon","Miriam","Daniel","Rachel","Emmanuel","Faith","Timothy","Joan","Moses","Naomi","Elijah","Lydia","Aaron","Priscilla","Michael","Susan","Stephen","Agnes","Charles","Rose","Patrick","Christine","Bosco","Jane","Fred","Betty","Julius","Sylvia","Ivan","Sandra","Brian","Cynthia","Kenneth","Rita"];
const LAST = ["Ssemakula","Nakato","Mukasa","Namugga","Kasozi","Nabirye","Wasswa","Nalubega","Kizza","Nansubuga","Katende","Nakabugo","Ssebunya","Nakalema","Kigongo","Nabbanja","Sserwadda","Nakayima","Kabuye","Nassuna","Lubega","Namutebi","Kayemba","Nagawa","Ssenyonga","Nabukenya","Kigozi","Nalwoga","Ssentongo","Namuli","Musoke","Nakanwagi","Lukwago","Nassali","Bbosa","Namakula","Ssekitto","Nakiganda","Muwanga","Nabatanzi"];

const roles: Role[] = ["Super Admin","Team Leader","Finance Officer","Team Member"];
const statuses = ["Active","Inactive","On Leave"] as const;

function seed(n: number) { let s = n; return () => (s = (s * 9301 + 49297) % 233280) / 233280; }
const rand = seed(42);
const pick = <T,>(a: readonly T[]) => a[Math.floor(rand() * a.length)];

export type User = {
  id: string;
  name: string;
  initials: string;
  email: string;
  phone: string;
  team: string;
  role: Role;
  status: typeof statuses[number];
  joined: string;
  attendanceRate: number;
  color: string;
};

const COLORS = ["#2563EB","#059669","#DC2626","#D97706","#7C3AED","#DB2777","#0891B2","#65A30D"];

export const USERS: User[] = Array.from({ length: 50 }, (_, i) => {
  const f = FIRST[i % FIRST.length];
  const l = LAST[Math.floor(rand()*LAST.length)];
  const name = `${f} ${l}`;
  const role: Role = i === 0 ? "Super Admin" : i < 4 ? "Team Leader" : i === 4 ? "Finance Officer" : "Team Member";
  return {
    id: `U${1000 + i}`,
    name,
    initials: (f[0] + l[0]).toUpperCase(),
    email: `${f.toLowerCase()}.${l.toLowerCase()}@munyonyo.org`,
    phone: `+256 7${Math.floor(10000000 + rand()*89999999)}`,
    team: pick(TEAMS),
    role,
    status: rand() < 0.85 ? "Active" : rand() < 0.6 ? "On Leave" : "Inactive",
    joined: `202${Math.floor(rand()*4)+1}-0${Math.floor(rand()*9)+1}-1${Math.floor(rand()*9)}`,
    attendanceRate: Math.floor(70 + rand()*30),
    color: COLORS[i % COLORS.length],
  };
});

export type Team = {
  name: string;
  leader: string;
  members: number;
  attendanceRate: number;
  activeProjects: number;
  description: string;
};

export const TEAMS_DATA: Team[] = [
  { name: "Administration", leader: "Andrew Ssemakula", members: 6, attendanceRate: 94, activeProjects: 4, description: "Oversees shrine operations, scheduling and coordination." },
  { name: "Finance", leader: "Grace Nakato", members: 5, attendanceRate: 92, activeProjects: 3, description: "Manages collections, budgeting and financial reporting." },
  { name: "Choir", leader: "Peter Mukasa", members: 12, attendanceRate: 88, activeProjects: 2, description: "Leads liturgical music for masses and celebrations." },
  { name: "Ushers", leader: "Mary Namugga", members: 10, attendanceRate: 90, activeProjects: 1, description: "Welcomes pilgrims and manages seating during services." },
  { name: "Security", leader: "John Kasozi", members: 8, attendanceRate: 95, activeProjects: 2, description: "Ensures the safety of visitors and shrine premises." },
  { name: "Maintenance", leader: "Paul Wasswa", members: 5, attendanceRate: 86, activeProjects: 5, description: "Keeps facilities and equipment in excellent condition." },
  { name: "Cleaning", leader: "Ruth Nalubega", members: 6, attendanceRate: 89, activeProjects: 2, description: "Maintains cleanliness across the shrine grounds." },
  { name: "Media", leader: "David Kizza", members: 4, attendanceRate: 91, activeProjects: 3, description: "Handles broadcasting, photography and communications." },
];

export const ATTENDANCE_STATUSES = ["Present","Absent","Leave","Sick","Excused","Late"] as const;
export type AttendanceStatus = typeof ATTENDANCE_STATUSES[number];

export const ATTENDANCE = Array.from({ length: 300 }, (_, i) => {
  const user = USERS[Math.floor(rand()*USERS.length)];
  const daysAgo = Math.floor(rand()*30);
  const d = new Date(); d.setDate(d.getDate() - daysAgo);
  const r = rand();
  const status: AttendanceStatus = r < 0.75 ? "Present" : r < 0.82 ? "Late" : r < 0.88 ? "Excused" : r < 0.93 ? "Leave" : r < 0.97 ? "Sick" : "Absent";
  return {
    id: `A${i}`,
    userId: user.id,
    userName: user.name,
    team: user.team,
    date: d.toISOString().slice(0,10),
    checkIn: status === "Absent" || status === "Leave" ? null : `0${6 + Math.floor(rand()*3)}:${String(Math.floor(rand()*59)).padStart(2,"0")}`,
    checkOut: status === "Absent" || status === "Leave" ? null : `1${5 + Math.floor(rand()*4)}:${String(Math.floor(rand()*59)).padStart(2,"0")}`,
    hours: status === "Absent" || status === "Leave" ? 0 : +(6 + rand()*4).toFixed(1),
    status,
  };
});

export const CHECKED_IN = USERS.slice(0, 12).map((u, i) => ({
  ...u,
  checkInTime: `0${7 + (i%3)}:${String((i*7)%59).padStart(2,"0")}`,
  duration: `${2 + (i%5)}h ${(i*11)%60}m`,
}));

export const REPORT_CATEGORIES = ["Suggestion","Maintenance","Complaint","Incident"] as const;
export const REPORT_STATUSES = ["Submitted","Assigned","In Progress","Resolved","Closed"] as const;
export const REPORT_PRIORITIES = ["Low","Medium","High","Critical"] as const;

export const REPORTS = Array.from({ length: 20 }, (_, i) => {
  const titles = [
    "Broken bench near main altar","Suggestion: additional water dispensers","Faulty microphone in choir stand",
    "Restroom door hinge needs repair","Proposal for improved parking signage","Lighting flicker in prayer hall",
    "AC unit not cooling in office","Damaged hymn books in section B","Request for extra ushers on Sundays",
    "Water leak near sacristy","Suggestion: digital donation kiosks","Cracked tile at entrance walkway",
    "Feedback on youth ministry schedule","Missing candles at side chapel","Sound system distortion during mass",
    "Suggestion for improved lost & found","Painting peeling in confessional","Incident: minor accident in parking",
    "Request for additional prayer cards","Fan malfunction in hall B",
  ];
  const u = USERS[Math.floor(rand()*USERS.length)];
  return {
    id: `R${100+i}`,
    title: titles[i],
    category: pick(REPORT_CATEGORIES),
    status: pick(REPORT_STATUSES),
    priority: pick(REPORT_PRIORITIES),
    location: pick(["Main Shrine","Prayer Hall","Parking","Sacristy","Office","Grounds","Side Chapel"]),
    reportedBy: u.name,
    team: u.team,
    date: `2026-0${Math.floor(rand()*6)+1}-${String(Math.floor(rand()*28)+1).padStart(2,"0")}`,
  };
});

export const INVENTORY = Array.from({ length: 100 }, (_, i) => {
  const items = ["Candles","Hymn Books","Microphones","Cleaning Detergent","Communion Wafers","Altar Wine","Chairs","Tables","Speakers","Cables","Light Bulbs","Toilet Paper","Hand Sanitizer","Prayer Cards","Rosaries","Incense","Charcoal","Vestments","Chalices","Table Cloths","Brooms","Mops","Buckets","Trash Bags","First Aid Kits","Fire Extinguishers","Cameras","Tripods","Batteries","Extension Cords","Ceremonial Cloths","Flowers","Vases","Umbrellas","Notebooks","Pens","Paper Reams","Ink Cartridges","Water Bottles","Snacks"];
  const cats = ["Liturgical","Facilities","Cleaning","Media","Office","Safety"];
  const item = `${items[i%items.length]}`;
  const qty = Math.floor(rand()*200);
  const min = Math.floor(rand()*40) + 10;
  const status = qty === 0 ? "Out of Stock" : qty < min ? "Running Low" : "Healthy";
  return {
    id: `I${200+i}`,
    item: `${item} ${Math.floor(i/items.length) > 0 ? `#${Math.floor(i/items.length)+1}` : ""}`.trim(),
    category: cats[i % cats.length],
    quantity: qty,
    unit: pick(["pcs","kg","liters","packs","boxes","rolls"]),
    minQuantity: min,
    status,
    lastUpdated: `2026-0${Math.floor(rand()*6)+1}-${String(Math.floor(rand()*28)+1).padStart(2,"0")}`,
  };
});

export const FINANCE_MONTHLY = ["Jan","Feb","Mar","Apr","May","Jun"].map((m,i) => ({
  month: m,
  tithes: 4200000 + Math.floor(rand()*1200000),
  offerings: 3200000 + Math.floor(rand()*900000),
  donations: 1800000 + Math.floor(rand()*700000),
  fundraising: 900000 + Math.floor(rand()*500000),
  special: 600000 + Math.floor(rand()*400000),
  total: 0,
})).map(r => ({ ...r, total: r.tithes + r.offerings + r.donations + r.fundraising + r.special }));

export const COLLECTION_SOURCES = [
  { name: "Tithes", value: 32, color: "#2563EB" },
  { name: "Offerings", value: 26, color: "#059669" },
  { name: "Donations", value: 18, color: "#D97706" },
  { name: "Fundraising", value: 14, color: "#7C3AED" },
  { name: "Special", value: 10, color: "#DC2626" },
];

export const EVENTS = Array.from({ length: 15 }, (_, i) => {
  const titles = ["Sunday Mass","Choir Rehearsal","Ushers Meeting","Youth Vigil","Martyrs Day Prep","Finance Review","Security Briefing","Maintenance Walkthrough","Media Training","Community Outreach","Parish Council","Bible Study","Marriage Preparation","Confirmation Class","Novena Prayers"];
  const d = new Date(); d.setDate(d.getDate() + i + 1);
  return {
    id: `E${i}`,
    title: titles[i],
    date: d.toISOString().slice(0,10),
    time: `${8 + (i%10)}:00`,
    location: pick(["Main Shrine","Hall A","Hall B","Office","Grounds"]),
    team: pick(TEAMS),
  };
});

export const NOTIFICATIONS = Array.from({ length: 30 }, (_, i) => {
  const types = [
    { type: "attendance", title: "Attendance reminder", msg: "Please check in for today's service." },
    { type: "inventory", title: "Inventory running low", msg: "Candles stock is below minimum threshold." },
    { type: "report_assigned", title: "Report assigned", msg: "You have been assigned an incident report." },
    { type: "report_resolved", title: "Report resolved", msg: "A previously assigned report is now resolved." },
    { type: "meeting", title: "Upcoming meeting", msg: "Team leaders meeting starts in 30 minutes." },
    { type: "event", title: "Event reminder", msg: "Youth Vigil begins this evening at 6:00 PM." },
  ];
  const t = types[i % types.length];
  return {
    id: `N${i}`,
    ...t,
    read: rand() > 0.55,
    time: `${Math.floor(rand()*23)}h ago`,
  };
});

export const ACTIVITIES = [
  { user: "Grace Nakato", action: "logged monthly collections", time: "2m ago" },
  { user: "Andrew Ssemakula", action: "approved a new team member", time: "18m ago" },
  { user: "Peter Mukasa", action: "scheduled choir rehearsal", time: "1h ago" },
  { user: "Ruth Nalubega", action: "submitted a maintenance report", time: "2h ago" },
  { user: "John Kasozi", action: "checked in 8 security members", time: "3h ago" },
  { user: "David Kizza", action: "uploaded event photos", time: "5h ago" },
];

export const ATTENDANCE_TREND = Array.from({ length: 14 }, (_, i) => {
  const d = new Date(); d.setDate(d.getDate() - (13 - i));
  return { day: d.toLocaleDateString("en-US", { weekday: "short" }), rate: 78 + Math.floor(rand()*18) };
});
