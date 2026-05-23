import { useState } from "react";
import { SectionCard } from "../../../components/ui/SectionCard";

const initialDeposit = { accountNumber: "", amount: "", description: "" };
const initialWithdraw = { accountNumber: "", amount: "", description: "" };
const initialTransfer = {
  sourceAccountNumber: "",
  destinationAccountNumber: "",
  amount: "",
  description: ""
};

type OperationsSectionProps = {
  onDeposit: (payload: Record<string, unknown>) => Promise<unknown>;
  onWithdraw: (payload: Record<string, unknown>) => Promise<unknown>;
  onTransfer: (payload: Record<string, unknown>) => Promise<unknown>;
  mode?: "admin" | "customer";
};

export function OperationsSection({
  onDeposit,
  onWithdraw,
  onTransfer,
  mode = "admin"
}: OperationsSectionProps) {
  const [depositForm, setDepositForm] = useState(initialDeposit);
  const [withdrawForm, setWithdrawForm] = useState(initialWithdraw);
  const [transferForm, setTransferForm] = useState(initialTransfer);

  return (
    <div className="content-grid">
      {mode === "admin" ? (
        <SectionCard title="Depósito" description="Acredita fondos a una cuenta existente.">
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              await onDeposit({ ...depositForm, amount: Number(depositForm.amount) });
              setDepositForm(initialDeposit);
            }}
          >
            <input placeholder="Cuenta destino" value={depositForm.accountNumber} onChange={(event) => setDepositForm((current) => ({ ...current, accountNumber: event.target.value }))} />
            <input placeholder="Monto" type="number" step="0.01" value={depositForm.amount} onChange={(event) => setDepositForm((current) => ({ ...current, amount: event.target.value }))} />
            <input placeholder="Descripción" value={depositForm.description} onChange={(event) => setDepositForm((current) => ({ ...current, description: event.target.value }))} />
            <button type="submit">Registrar depósito</button>
          </form>
        </SectionCard>
      ) : null}

      {mode === "admin" ? (
        <SectionCard title="Débito o retiro" description="Descuenta fondos validando saldo suficiente.">
          <form
            onSubmit={async (event) => {
              event.preventDefault();
              await onWithdraw({ ...withdrawForm, amount: Number(withdrawForm.amount) });
              setWithdrawForm(initialWithdraw);
            }}
          >
            <input placeholder="Cuenta origen" value={withdrawForm.accountNumber} onChange={(event) => setWithdrawForm((current) => ({ ...current, accountNumber: event.target.value }))} />
            <input placeholder="Monto" type="number" step="0.01" value={withdrawForm.amount} onChange={(event) => setWithdrawForm((current) => ({ ...current, amount: event.target.value }))} />
            <input placeholder="Descripción" value={withdrawForm.description} onChange={(event) => setWithdrawForm((current) => ({ ...current, description: event.target.value }))} />
            <button type="submit">Registrar débito</button>
          </form>
        </SectionCard>
      ) : null}

      <SectionCard
        title="Transferencia entre cuentas"
        description={
          mode === "admin"
            ? "Genera salida y entrada para mantener trazabilidad."
            : "Mueve fondos desde tu cuenta hacia otra cuenta."
        }
      >
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            await onTransfer({ ...transferForm, amount: Number(transferForm.amount) });
            setTransferForm(initialTransfer);
          }}
        >
          <input placeholder="Cuenta origen" value={transferForm.sourceAccountNumber} onChange={(event) => setTransferForm((current) => ({ ...current, sourceAccountNumber: event.target.value }))} />
          <input placeholder="Cuenta destino" value={transferForm.destinationAccountNumber} onChange={(event) => setTransferForm((current) => ({ ...current, destinationAccountNumber: event.target.value }))} />
          <input placeholder="Monto" type="number" step="0.01" value={transferForm.amount} onChange={(event) => setTransferForm((current) => ({ ...current, amount: event.target.value }))} />
          <input placeholder="Descripción" value={transferForm.description} onChange={(event) => setTransferForm((current) => ({ ...current, description: event.target.value }))} />
          <button type="submit">Transferir</button>
        </form>
      </SectionCard>
    </div>
  );
}
