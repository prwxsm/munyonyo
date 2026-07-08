// Reactive localStorage-backed collection store.
// Keeps API narrow so a Supabase-backed impl can drop in later.
import { useSyncExternalStore } from "react";

type Listener = () => void;

const STORAGE_PREFIX = "munyonyo:v1:";

export type WithId = { id: string };

export class Collection<T extends WithId> {
  private key: string;
  private data: T[];
  private listeners = new Set<Listener>();

  constructor(private name: string, seed: () => T[]) {
    this.key = STORAGE_PREFIX + name;
    if (typeof window === "undefined") {
      this.data = seed();
      return;
    }
    const raw = window.localStorage.getItem(this.key);
    if (raw) {
      try { this.data = JSON.parse(raw) as T[]; }
      catch { this.data = seed(); this.persist(); }
    } else {
      this.data = seed();
      this.persist();
    }
  }

  private persist() {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(this.key, JSON.stringify(this.data));
  }

  private emit() {
    this.persist();
    this.listeners.forEach(l => l());
  }

  subscribe = (l: Listener) => {
    this.listeners.add(l);
    return () => { this.listeners.delete(l); };
  };

  getAll = (): T[] => this.data;

  getById = (id: string) => this.data.find(r => r.id === id);

  add = (row: T) => {
    this.data = [row, ...this.data];
    this.emit();
    return row;
  };

  update = (id: string, patch: Partial<T>) => {
    this.data = this.data.map(r => r.id === id ? { ...r, ...patch } : r);
    this.emit();
    return this.getById(id);
  };

  remove = (id: string) => {
    this.data = this.data.filter(r => r.id !== id);
    this.emit();
  };

  bulkRemove = (ids: string[]) => {
    const s = new Set(ids);
    this.data = this.data.filter(r => !s.has(r.id));
    this.emit();
  };

  replaceAll = (rows: T[]) => {
    this.data = rows;
    this.emit();
  };

  reset(seed: () => T[]) {
    this.data = seed();
    this.emit();
  }
}

export function useCollection<T extends WithId>(c: Collection<T>): T[] {
  return useSyncExternalStore(
    c.subscribe,
    c.getAll,
    c.getAll,
  );
}

export function resetAllCollections() {
  if (typeof window === "undefined") return;
  const keys: string[] = [];
  for (let i = 0; i < window.localStorage.length; i++) {
    const k = window.localStorage.key(i);
    if (k && k.startsWith(STORAGE_PREFIX)) keys.push(k);
  }
  keys.forEach(k => window.localStorage.removeItem(k));
}

export function newId(prefix: string) {
  return `${prefix}${Date.now().toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;
}
