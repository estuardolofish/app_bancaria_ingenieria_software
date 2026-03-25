import { useState } from "react";
import { SectionCard } from "../../../components/ui/SectionCard";

const initialPartnerDeposit = {
  accountNumber: "",
  amount: "",
  externalReference: "",
  description: ""
};

type PartnerSectionProps = {
  onPartnerDeposit: (payload: Record<string, unknown>) => Promise<unknown>;
};

export function PartnerSection({ onPartnerDeposit }: PartnerSectionProps) {
  const [form, setForm] = useState(initialPartnerDeposit);

  return (
    <SectionCard title="Integración externa" description="Simula un sistema tercero depositando con API key.">
      <div className="bullet-stack">
        <p>Endpoint pensado para terceros: <code>POST /partner/deposits</code></p>
        <p>Header requerido: <code>x-api-key</code></p>
      </div>
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          await onPartnerDeposit({ ...form, amount: Number(form.amount) });
          setForm(initialPartnerDeposit);
        }}
      >
        <input placeholder="Cuenta destino" value={form.accountNumber} onChange={(event) => setForm((current) => ({ ...current, accountNumber: event.target.value }))} />
        <input placeholder="Monto" type="number" step="0.01" value={form.amount} onChange={(event) => setForm((current) => ({ ...current, amount: event.target.value }))} />
        <input placeholder="Referencia externa" value={form.externalReference} onChange={(event) => setForm((current) => ({ ...current, externalReference: event.target.value }))} />
        <input placeholder="Descripción" value={form.description} onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))} />
        <button type="submit">Enviar depósito externo</button>
      </form>
    </SectionCard>
  );
}
