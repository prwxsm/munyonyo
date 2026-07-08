// Central data service. All CRUD flows through these collections.
// Swap this file to a Supabase-backed implementation to migrate later.
import { Collection, resetAllCollections } from "./store";
import {
  USERS, TEAMS_DATA, ATTENDANCE, REPORTS, INVENTORY,
  FINANCE_MONTHLY, EVENTS, NOTIFICATIONS, ACTIVITIES,
  CHECKED_IN, type User, type Team,
} from "./mock-data";

// -------------------- Types --------------------

export type UserRecord = User;
export type TeamRecord = Team & { id: string };
export type AttendanceRecord = (typeof ATTENDANCE)[number];
export type ReportRecord = (typeof REPORTS)[number];
export type InventoryRecord = (typeof INVENTORY)[number];
export type FinanceRecord = (typeof FINANCE_MONTHLY)[number] & { id: string };
export type EventRecord = (typeof EVENTS)[number];
export type NotificationRecord = (typeof NOTIFICATIONS)[number];

export type CheckinRecord = {
  id: string;
  userId: string;
  userName: string;
  team: string;
  color: string;
  initials: string;
  checkInTime: string;
  checkOutTime: string | null;
  date: string;
};

export type ActivityRecord = {
  id: string;
  user: string;
  action: string;
  time: string;
  timestamp: number;
};

// -------------------- Seeds --------------------

const seedUsers = () => USERS.map(u => ({ ...u }));
const seedTeams = (): TeamRecord[] => TEAMS_DATA.map(t => ({ ...t, id: t.name }));
const seedAttendance = () => ATTENDANCE.map(a => ({ ...a }));
const seedReports = () => REPORTS.map(r => ({ ...r }));
const seedInventory = () => INVENTORY.map(i => ({ ...i }));
const seedFinance = (): FinanceRecord[] => FINANCE_MONTHLY.map((f, i) => ({ ...f, id: `F${i}` }));
const seedEvents = () => EVENTS.map(e => ({ ...e }));
const seedNotifs = () => NOTIFICATIONS.map(n => ({ ...n }));
const seedCheckins = (): CheckinRecord[] => {
  const today = new Date().toISOString().slice(0, 10);
  return CHECKED_IN.map((u, i) => ({
    id: `CI${i}`,
    userId: u.id,
    userName: u.name,
    team: u.team,
    color: u.color,
    initials: u.initials,
    checkInTime: u.checkInTime,
    checkOutTime: null,
    date: today,
  }));
};
const seedActivities = (): ActivityRecord[] =>
  ACTIVITIES.map((a, i) => ({ id: `AC${i}`, ...a, timestamp: Date.now() - i * 3600000 }));

// -------------------- Collections --------------------

export const usersStore = new Collection<UserRecord>("users", seedUsers);
export const teamsStore = new Collection<TeamRecord>("teams", seedTeams);
export const attendanceStore = new Collection<AttendanceRecord>("attendance", seedAttendance);
export const reportsStore = new Collection<ReportRecord>("reports", seedReports);
export const inventoryStore = new Collection<InventoryRecord>("inventory", seedInventory);
export const financeStore = new Collection<FinanceRecord>("finance", seedFinance);
export const eventsStore = new Collection<EventRecord>("events", seedEvents);
export const notificationsStore = new Collection<NotificationRecord>("notifications", seedNotifs);
export const checkinsStore = new Collection<CheckinRecord>("checkins", seedCheckins);
export const activitiesStore = new Collection<ActivityRecord>("activities", seedActivities);

// -------------------- Helpers --------------------

export function logActivity(user: string, action: string) {
  const now = Date.now();
  activitiesStore.add({
    id: `AC${now.toString(36)}`,
    user,
    action,
    time: "just now",
    timestamp: now,
  });
}

export function relativeTime(ts: number) {
  const s = Math.floor((Date.now() - ts) / 1000);
  if (s < 60) return "just now";
  if (s < 3600) return `${Math.floor(s / 60)}m ago`;
  if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
  return `${Math.floor(s / 86400)}d ago`;
}

export function resetDemoData() {
  resetAllCollections();
  usersStore.reset(seedUsers);
  teamsStore.reset(seedTeams);
  attendanceStore.reset(seedAttendance);
  reportsStore.reset(seedReports);
  inventoryStore.reset(seedInventory);
  financeStore.reset(seedFinance);
  eventsStore.reset(seedEvents);
  notificationsStore.reset(seedNotifs);
  checkinsStore.reset(seedCheckins);
  activitiesStore.reset(seedActivities);
}

export function inventoryStatus(qty: number, min: number): InventoryRecord["status"] {
  if (qty === 0) return "Out of Stock";
  if (qty < min) return "Running Low";
  return "Healthy";
}
