import { SectionCard } from "../../../components/ui/SectionCard";
import type { DashboardSummary } from "../../../types/banking";

type OverviewSectionProps = {
  summary: DashboardSummary | null;
  status: string;
};

export function OverviewSection({ summary, status }: OverviewSectionProps) {
  const stats = [
    { label: "Usuarios", value: summary?.stats.usersCount ?? 0 },
    { label: "Cuentas", value: summary?.stats.accountsCount ?? 0 },
    { label: "Movimientos", value: summary?.stats.transactionsCount ?? 0 },
    { label: "Saldo visible", value: `Q ${(summary?.stats.totalBalance ?? 0).toFixed(2)}` }
  ];

  return (
    <div className="section-stack">
      <section className="stats-grid">
        {stats.map((stat) => (
          <article key={stat.label} className="panel stat-card">
            <span>{stat.label}</span>
            <strong>{stat.value}</strong>
          </article>
        ))}
      </section>

      <div className="content-grid content-grid--wide">
        <SectionCard title="Lectura del sistema" description="Resumen de la lógica operativa actual.">
          <div className="bullet-stack">
            <p>El backend separa usuarios, cuentas, transacciones y partner API.</p>
            <p>El frontend ahora organiza la app por apartados funcionales.</p>
            <p>Estado actual: <strong>{status}</strong></p>
          </div>
        </SectionCard>

        <SectionCard title="Últimas cuentas" description="Vista rápida de las cuentas creadas más recientemente.">
          <div className="stack">
            {(summary?.latestAccounts ?? []).map((account) => (
              <div key={account.id} className="account-card">
                <div>
                  <strong>{account.alias}</strong>
                  <p>{account.number}</p>
                </div>
                <div>
                  <strong>{account.currency} {account.balance.toFixed(2)}</strong>
                </div>
              </div>
            ))}
            {(summary?.latestAccounts ?? []).length === 0 ? <p className="empty">Sin cuentas recientes.</p> : null}
          </div>
        </SectionCard>
      </div>
    </div>
  );
}
