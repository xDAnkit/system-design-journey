import { users } from "@/mocks";
import { clearSession, readSession, writeSession } from "@/services/session";
import { readStorage, removeStorage, writeStorage } from "@/services/storage";
import { createId } from "@/utils";
import type { UserSummary } from "@/types";
import type {
  AuthAccount,
  DemoAccount,
  OtpChallenge,
  OtpFlow,
  PendingSignup,
  SignupInput,
} from "./auth.types";

/**
 * Mock auth backed by local storage.
 * Passwords live only in this demo store, never in a real backend.
 */
const ACCOUNTS_KEY = "shopfront.auth.accounts";
const PENDING_SIGNUP_KEY = "shopfront.auth.pending-signup";
const RESET_KEY = "shopfront.auth.reset";
const DEMO_PASSWORD = "shopfront123";

const SEED_ACCOUNTS: AuthAccount[] = users.map((user, index) => ({
  ...user,
  phone: index === 0 ? "+91 90000 11111" : "",
  password: DEMO_PASSWORD,
}));

function normaliseEmail(value: string) {
  return value.trim().toLowerCase();
}

function readAccounts(): AuthAccount[] {
  const raw = readStorage(ACCOUNTS_KEY);
  if (!raw) return SEED_ACCOUNTS.map((account) => ({ ...account }));

  try {
    const parsed = JSON.parse(raw) as AuthAccount[];
    return Array.isArray(parsed)
      ? parsed
      : SEED_ACCOUNTS.map((account) => ({ ...account }));
  } catch {
    return SEED_ACCOUNTS.map((account) => ({ ...account }));
  }
}

function writeAccounts(accounts: AuthAccount[]) {
  writeStorage(ACCOUNTS_KEY, JSON.stringify(accounts));
}

function toUser(account: AuthAccount): UserSummary {
  return {
    id: account.id,
    name: account.name,
    email: account.email,
    role: account.role,
    phone: account.phone,
  };
}

function readPendingSignup(): PendingSignup | null {
  const raw = readStorage(PENDING_SIGNUP_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as PendingSignup;
  } catch {
    return null;
  }
}

function writePendingSignup(pending: PendingSignup) {
  writeStorage(PENDING_SIGNUP_KEY, JSON.stringify(pending));
}

function readResetChallenge(): OtpChallenge | null {
  const raw = readStorage(RESET_KEY);
  if (!raw) return null;

  try {
    return JSON.parse(raw) as OtpChallenge;
  } catch {
    return null;
  }
}

function writeResetChallenge(challenge: OtpChallenge) {
  writeStorage(RESET_KEY, JSON.stringify(challenge));
}

function createOtpCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function createSession(userId: string) {
  writeSession({ userId, token: createId("mock-token") });
}

export function getCurrentUser(): UserSummary | null {
  const session = readSession();
  if (!session.userId) return null;

  const account = readAccounts().find((item) => item.id === session.userId);
  if (!account) {
    clearSession();
    return null;
  }

  return toUser(account);
}

export function signIn(email: string, password: string): UserSummary {
  const account = readAccounts().find(
    (item) => item.email === normaliseEmail(email),
  );
  if (!account)
    throw new Error(
      "No account found for this email. Create an account first.",
    );

  if (account.password !== password) {
    throw new Error("Incorrect password. Check the password and try again.");
  }

  createSession(account.id);
  return toUser(account);
}

export function signOut(): void {
  clearSession();
}

export function startSignup(input: SignupInput): {
  email: string;
  code: string;
} {
  const email = normaliseEmail(input.email);
  const existing = readAccounts().find((item) => item.email === email);
  if (existing)
    throw new Error(
      "An account with this email already exists. Sign in instead.",
    );

  const code = createOtpCode();
  writePendingSignup({
    name: input.name.trim(),
    email,
    password: input.password,
    code,
  });
  return { email, code };
}

export function resendSignupOtp(email: string): {
  email: string;
  code: string;
} {
  const pending = readPendingSignup();
  const target = normaliseEmail(email);
  if (!pending || pending.email !== target) {
    throw new Error("No signup is waiting for this email. Start signup again.");
  }

  return { email: pending.email, code: pending.code };
}

export function verifySignup(email: string, code: string): UserSummary {
  const pending = readPendingSignup();
  const target = normaliseEmail(email);

  if (!pending || pending.email !== target) {
    throw new Error("Signup session expired. Start signup again.");
  }

  if (pending.code !== code.trim()) {
    throw new Error(
      "That code is incorrect. Check the demo code and try again.",
    );
  }

  const accounts = readAccounts();
  if (accounts.some((item) => item.email === pending.email)) {
    throw new Error(
      "An account with this email already exists. Sign in instead.",
    );
  }

  const account: AuthAccount = {
    id: createId("u"),
    name: pending.name,
    email: pending.email,
    role: "customer",
    phone: "",
    password: pending.password,
  };

  writeAccounts([...accounts, account]);
  removeStorage(PENDING_SIGNUP_KEY);
  createSession(account.id);
  return toUser(account);
}

export function startPasswordReset(email: string): {
  email: string;
  code: string;
} {
  const target = normaliseEmail(email);
  const account = readAccounts().find((item) => item.email === target);
  if (!account)
    throw new Error(
      "No account found with this email. Check the spelling or sign up.",
    );

  const code = createOtpCode();
  writeResetChallenge({ email: target, code, flow: "reset", verified: false });
  return { email: target, code };
}

export function verifyResetCode(email: string, code: string): void {
  const challenge = readResetChallenge();
  const target = normaliseEmail(email);
  if (!challenge || challenge.email !== target) {
    throw new Error("Reset session expired. Request a new code.");
  }

  if (challenge.code !== code.trim()) {
    throw new Error(
      "That code is incorrect. Check the demo code and try again.",
    );
  }

  writeResetChallenge({ ...challenge, verified: true });
}

export function resetPassword(
  email: string,
  code: string,
  password: string,
): void {
  const challenge = readResetChallenge();
  const target = normaliseEmail(email);

  if (!challenge || challenge.email !== target) {
    throw new Error("Reset session expired. Request a new code.");
  }

  if (challenge.code !== code.trim()) {
    throw new Error("That code no longer matches. Request a new code.");
  }

  if (!challenge.verified) {
    throw new Error("Verify the code before setting a new password.");
  }

  const accounts = readAccounts();
  const next = accounts.map((account) =>
    account.email === target ? { ...account, password } : account,
  );
  writeAccounts(next);
  removeStorage(RESET_KEY);
}

export function getOtpCode(flow: OtpFlow, email: string): string | null {
  const target = normaliseEmail(email);

  if (flow === "signup") {
    const pending = readPendingSignup();
    return pending && pending.email === target ? pending.code : null;
  }

  const challenge = readResetChallenge();
  return challenge && challenge.email === target ? challenge.code : null;
}

export function getDemoAccounts(): DemoAccount[] {
  const accounts = readAccounts();
  const picks: Array<{ email: string; label: string }> = [
    { email: "aarav@example.com", label: "Customer" },
    { email: "meera@example.com", label: "Admin" },
    { email: "seller@example.com", label: "Seller" },
  ];

  return picks.flatMap((pick) => {
    const account = accounts.find((item) => item.email === pick.email);
    if (!account) return [];
    return [
      {
        label: pick.label,
        email: account.email,
        password: account.password,
        role: account.role,
      },
    ];
  });
}

export function updateProfile(
  userId: string,
  input: { name: string; phone: string },
): UserSummary {
  const accounts = readAccounts();
  const account = accounts.find((item) => item.id === userId);
  if (!account) throw new Error("Account not found. Sign in again.");

  const name = input.name.trim();
  if (!name) throw new Error("Name cannot be empty.");

  const updated: AuthAccount = { ...account, name, phone: input.phone.trim() };
  writeAccounts(accounts.map((item) => (item.id === userId ? updated : item)));
  return toUser(updated);
}

export function getAccountUsers(): UserSummary[] {
  return readAccounts().map(toUser);
}
