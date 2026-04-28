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

export async function getDashboardSummary() {
  const response = await fetch(`${API_URL}/dashboard/summary`);
  return parseResponse(response);
}

export async function getAccounts() {
  const response = await fetch(`${API_URL}/accounts`);
  return parseResponse(response);
}

export async function getTransactions() {
  const response = await fetch(`${API_URL}/transactions`);
  return parseResponse(response);
}

export async function createUser(payload: Record<string, unknown>) {
  const response = await fetch(`${API_URL}/users`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  return parseResponse(response);
}

export async function createDeposit(payload: Record<string, unknown>) {
  const response = await fetch(`${API_URL}/transactions/deposit`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  return parseResponse(response);
}

export async function createWithdraw(payload: Record<string, unknown>) {
  const response = await fetch(`${API_URL}/transactions/withdraw`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  return parseResponse(response);
}

export async function createTransfer(payload: Record<string, unknown>) {
  const response = await fetch(`${API_URL}/transactions/transfer`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });

  return parseResponse(response);
}

export async function createPartnerDeposit(payload: Record<string, unknown>) {
  const response = await fetch(`${API_URL}/partner/deposits`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "x-api-key": PARTNER_API_KEY
    },
    body: JSON.stringify(payload)
  });

  return parseResponse(response);
}

export function openTransactionReceipt(transactionId: string) {
  window.open(getReceiptUrl(transactionId), "_blank", "noopener,noreferrer");
}
