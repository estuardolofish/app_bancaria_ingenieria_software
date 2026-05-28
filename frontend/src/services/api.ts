const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:3000";
const PARTNER_API_KEY = import.meta.env.VITE_PARTNER_API_KEY ?? "demo-bank-partner-key";

export function getReceiptUrl(transactionId: string) {
  return `${API_URL}/transactions/${transactionId}/receipt`;
}

async function parseResponse(response: Response) {
  if (!response.ok) {
    const errorBody = await response.json().catch(() => ({}));
    throw new Error(errorBody.message ?? "Ocurrió un error inesperado.");
  }

  return response.json();
}

async function request(path: string, init?: RequestInit) {
  const response = await fetch(`${API_URL}${path}`, {
    ...init,
    credentials: "include",
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  return parseResponse(response);
}

export async function getDashboardSummary() {
  return request("/dashboard/summary", { method: "GET" });
}

export async function getAccounts() {
  return request("/accounts", { method: "GET" });
}

export async function getTransactions() {
  return request("/transactions", { method: "GET" });
}

export async function getMyTransactions() {
  return request("/transactions/me", { method: "GET" });
}

export async function getCards() {
  return request("/cards", { method: "GET" });
}

export async function createUser(payload: Record<string, unknown>) {
  return request("/users", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function getUsers() {
  return request("/users", { method: "GET" });
}

export async function getUserById(userId: string) {
  return request(`/users/${userId}`, { method: "GET" });
}

export async function updateUser(userId: string, payload: Record<string, unknown>) {
  return request(`/users/${userId}`, {
    method: "PATCH",
    body: JSON.stringify(payload)
  });
}

export async function createDeposit(payload: Record<string, unknown>) {
  return request("/transactions/deposit", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function createWithdraw(payload: Record<string, unknown>) {
  return request("/transactions/withdraw", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function createTransfer(payload: Record<string, unknown>) {
  return request("/transactions/transfer", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function enableCard(payload: Record<string, unknown>) {
  return request("/cards/enable", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function confirmCardTransfer(payload: Record<string, unknown>) {
  return request("/cards/confirm-transfer", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function createPartnerDeposit(payload: Record<string, unknown>) {
  return request("/partner/deposits", {
    method: "POST",
    headers: {
      "x-api-key": PARTNER_API_KEY
    },
    body: JSON.stringify(payload)
  });
}

export async function login(payload: { identifier: string; password: string }) {
  return request("/auth/login", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function getMe() {
  return request("/auth/me", { method: "GET" });
}

export async function logout() {
  return request("/auth/logout", { method: "POST" });
}

export async function recoverPassword(payload: { email: string; newPassword: string }) {
  return request("/auth/recover-password", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export async function changePassword(payload: {
  currentPassword: string;
  newPassword: string;
}) {
  return request("/auth/change-password", {
    method: "POST",
    body: JSON.stringify(payload)
  });
}

export function openTransactionReceipt(transactionId: string) {
  window.open(getReceiptUrl(transactionId), "_blank", "noopener,noreferrer");
}
