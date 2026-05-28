import { useEffect, useState } from "react";
import {
  changePassword,
  confirmCardTransfer as confirmCardTransferApi,
  createDeposit,
  createPartnerDeposit,
  createTransfer,
  createUser,
  createWithdraw,
  enableCard as enableCardApi,
  getAccounts,
  getCards,
  getDashboardSummary,
  getMyTransactions
} from "../services/api";
import type { Account, Card, DashboardSummary, Transaction } from "../types/banking";

export function useBankingDashboard(enabled = true) {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [cards, setCards] = useState<Card[]>([]);
  const [status, setStatus] = useState("Listo para operar.");
  const [loading, setLoading] = useState(true);

  async function refreshData() {
    const [summaryResponse, accountsResponse, transactionsResponse, cardsResponse] = await Promise.all([
      getDashboardSummary(),
      getAccounts(),
      getMyTransactions(),
      getCards()
    ]);

    setSummary(summaryResponse);
    setAccounts(accountsResponse);
    setTransactions(transactionsResponse);
    setCards(cardsResponse);
  }

  useEffect(() => {
    if (!enabled) {
      setLoading(false);
      return;
    }

    setLoading(true);
    refreshData()
      .catch((error: Error) => setStatus(error.message))
      .finally(() => setLoading(false));
  }, [enabled]);

  async function runAction(successMessage: string, action: () => Promise<unknown>) {
    try {
      await action();
      await refreshData();
      setStatus(successMessage);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Ocurrió un error.");
      throw error;
    }
  }

  return {
    summary,
    accounts,
    transactions,
    cards,
    status,
    loading,
    refreshData,
    actions: {
      createUser: (payload: Record<string, unknown>) =>
        runAction("Usuario creado con cuenta principal.", () => createUser(payload)),
      createDeposit: (payload: Record<string, unknown>) =>
        runAction("Depósito aplicado.", () => createDeposit(payload)),
      createWithdraw: (payload: Record<string, unknown>) =>
        runAction("Débito aplicado.", () => createWithdraw(payload)),
      createTransfer: (payload: Record<string, unknown>) =>
        runAction("Transferencia completada.", () => createTransfer(payload)),
      createPartnerDeposit: (payload: Record<string, unknown>) =>
        runAction("Depósito externo registrado.", () => createPartnerDeposit(payload)),
      enableCard: (payload: Record<string, unknown>) =>
        runAction("Tarjeta habilitada correctamente.", () => enableCardApi(payload)),
      confirmCardTransfer: (payload: Record<string, unknown>) =>
        runAction("Transferencia con tarjeta completada.", () => confirmCardTransferApi(payload)),
      changePassword: (payload: { currentPassword: string; newPassword: string }) =>
        runAction("Contraseña actualizada correctamente.", () => changePassword(payload))
    }
  };
}
