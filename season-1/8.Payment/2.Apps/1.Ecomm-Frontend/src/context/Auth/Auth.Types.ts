import type { UserSummary } from "@/types";

export interface ProfileInput {
  name: string;
  phone: string;
}

export interface AuthContextValue {
  user: UserSummary | null;
  signIn: (email: string, password: string) => Promise<UserSummary>;
  signOut: () => void;
  refreshSession: () => UserSummary | null;
  updateProfile: (input: ProfileInput) => UserSummary;
}
