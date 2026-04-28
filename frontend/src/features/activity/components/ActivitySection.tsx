import { SectionCard } from "../../../components/ui/SectionCard";
import { openTransactionReceipt } from "../../../services/api";
import type { Account, Transaction } from "../../../types/banking";

type ActivitySectionProps = {
  accounts: Account[];
  transactions: Transaction[];
  onRefresh: () => Promise<void>;
};

export function ActivitySection({ accounts, transactions, onRefresh }: ActivitySectionProps) {
  return (
    <div className="content-grid">
      <SectionCard title="Cuentas registradas" description="Listado visible para pruebas funcionales.">
        <div className="panel-heading">
          <p className="hint">Consulta rápida del catálogo actual.</p>
          <button type="button" onClick={() => void onRefresh()}>
            Refrescar
          </button>
        </div>
        <div className="stack">
          {accounts.length === 0 ? (
            <p className="empty">Aún no hay cuentas creadas.</p>
          ) : (
            accounts.map((account) => (
              <div key={account.id} className="account-card">
                <div>
                  <strong>{account.alias}</strong>
                  <p>{account.number}</p>
                </div>
                <div>
                  <strong>{account.currency} {account.balance.toFixed(2)}</strong>
                  <p>{account.user?.firstName} {account.user?.lastName}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </SectionCard>

      <SectionCard title="Movimientos recientes" description="Trazabilidad de operaciones ejecutadas.">
        <div className="stack">
          {transactions.length === 0 ? (
            <p className="empty">Todavía no hay movimientos.</p>
          ) : (
            transactions.map((transaction) => (
              <div key={transaction.id} className="transaction-card">
                <div>
                  <strong>{transaction.type}</strong>
                  <p>{transaction.description ?? "Sin descripción"}</p>
                  <p className="transaction-meta">
                    Ref. interna: {transaction.reference ?? "Sin referencia"}
                  </p>
                  {transaction.externalReference ? (
                    <p className="transaction-meta">
                      Ref. externa: {transaction.externalReference}
                    </p>
                  ) : null}
                </div>
                <div className="transaction-actions">
                  <strong>Q {transaction.amount.toFixed(2)}</strong>
                  <p>{new Date(transaction.createdAt).toLocaleString()}</p>
                  <button
                    type="button"
                    className="secondary-button"
                    onClick={() => openTransactionReceipt(transaction.id)}
                  >
                    Imprimir comprobante
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </SectionCard>
    </div>
  );
}
