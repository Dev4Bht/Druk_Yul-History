export const ROLES = ["contributor", "editor", "historian", "admin"] as const;
export type Role = (typeof ROLES)[number];
export type Perm = "view-admin" | "edit-citations" | "add-note" | "review" | "publish" | "triage-submissions" | "decide-candidates" | "demote";
const MATRIX: Record<Role, Perm[]> = {
  contributor: [],                                                        // public contributors never enter the console
  editor: ["view-admin", "edit-citations", "add-note", "review", "triage-submissions", "decide-candidates"],
  historian: ["view-admin", "edit-citations", "add-note", "review", "publish", "demote", "triage-submissions", "decide-candidates"],
  admin: ["view-admin", "edit-citations", "add-note", "review", "publish", "demote", "triage-submissions", "decide-candidates"],
};
export const can = (role: Role | undefined | null, perm: Perm) => !!role && MATRIX[role]?.includes(perm) === true;
