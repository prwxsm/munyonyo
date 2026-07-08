import { createContext, useContext, useState, type ReactNode } from "react";
import type { Role } from "./mock-data";

type Ctx = {
  role: Role;
  setRole: (r: Role) => void;
};

const RoleContext = createContext<Ctx>({ role: "Super Admin", setRole: () => {} });

export function RoleProvider({ children }: { children: ReactNode }) {
  const [role, setRole] = useState<Role>("Super Admin");
  return <RoleContext.Provider value={{ role, setRole }}>{children}</RoleContext.Provider>;
}

export const useRole = () => useContext(RoleContext);

// Which modules each role can access
export const ROLE_ACCESS: Record<Role, string[]> = {
  "Super Admin": ["dashboard","attendance","checkin","calendar","teams","users","reports-inbox","inventory","finance","notifications","reports","settings"],
  "Team Leader": ["dashboard","attendance","checkin","calendar","teams","users","reports-inbox","notifications","reports","settings"],
  "Finance Officer": ["dashboard","finance","notifications","reports","settings"],
  "Team Member": ["dashboard","attendance","checkin","reports-inbox","notifications","settings"],
};
