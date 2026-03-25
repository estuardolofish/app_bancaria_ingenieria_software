import { useEffect, useState } from "react";
import {
  createDeposit,
  createPartnerDeposit,
  createTransfer,
  createUser,
  createWithdraw,
  getAccounts,
  getDashboardSummary,
  getTransactions
} from "../services/api";
import type { Account, DashboardSummary, Transaction } from "../types/banking";

export function useBankingDashboard() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [status, setStatus] = useState("Listo para operar.");
  const [loading, setLoading] = useState(true);

  async function refreshData() {
    const [summaryResponse, accountsResponse, transactionsResponse] = await Promise.all([
      getDashboardSummary(),
      getAccounts(),
      getTransactions()
    ]);

    setSummary(summaryResponse);
    setAccounts(accountsResponse);
    setTransactions(transactionsResponse);
  }

  useEffect(() => {
    refreshData()
      .catch((error: Error) => setStatus(error.message))
      .finally(() => setLoading(false));
  }, []);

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
        runAction("Depósito externo registrado.", () => createPartnerDeposit(payload))
    }
  };
}
