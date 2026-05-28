import { useMemo, useState } from "react";
import { SectionCard } from "../../../components/ui/SectionCard";
import type { Card } from "../../../types/banking";

const initialEnableForm = {
  accountNumber: "",
  holderName: "",
  cardNumber: "",
  expiryMonth: "",
  expiryYear: "",
  cvc: ""
};

const initialConfirmForm = {
  holderName: "",
  cardNumber: "",
  expiryMonth: "",
  expiryYear: "",
  cvc: "",
  destinationAccountNumber: "",
  amount: "",
  description: ""
};

type CardsSectionProps = {
  cards: Card[];
  mode?: "admin" | "customer";
  onEnableCard: (payload: Record<string, unknown>) => Promise<unknown>;
  onConfirmCardTransfer: (payload: Record<string, unknown>) => Promise<unknown>;
};

export function CardsSection({
  cards,
  mode = "customer",
  onEnableCard,
  onConfirmCardTransfer
}: CardsSectionProps) {
  const [enableForm, setEnableForm] = useState(initialEnableForm);
  const [confirmForm, setConfirmForm] = useState(initialConfirmForm);
  const visibleCards = useMemo(
    () =>
      cards.slice().sort((a, b) => {
        const aDate = a.enabledAt ? new Date(a.enabledAt).getTime() : 0;
        const bDate = b.enabledAt ? new Date(b.enabledAt).getTime() : 0;
        return bDate - aDate;
      }),
    [cards]
  );

  return (
    <div className="content-grid">
      <SectionCard
        title="Habilitar tarjeta"
        description={
          mode === "admin"
            ? "Como administrador puedes habilitar tarjetas para cualquier cuenta."
            : "Habilita tu tarjeta para operar pagos y transferencias."
        }
      >
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            await onEnableCard({
              ...enableForm,
              expiryMonth: Number(enableForm.expiryMonth),
              expiryYear: Number(enableForm.expiryYear)
            });
            setEnableForm(initialEnableForm);
          }}
        >
          <input
            placeholder="Cuenta asociada"
            value={enableForm.accountNumber}
            onChange={(event) =>
              setEnableForm((current) => ({ ...current, accountNumber: event.target.value }))
            }
          />
          <input
            placeholder="Nombre del titular"
            value={enableForm.holderName}
            onChange={(event) =>
              setEnableForm((current) => ({ ...current, holderName: event.target.value }))
            }
          />
          <input
            placeholder="Numero de tarjeta"
            value={enableForm.cardNumber}
            onChange={(event) =>
              setEnableForm((current) => ({ ...current, cardNumber: event.target.value }))
            }
          />
          <input
            placeholder="Mes expiracion (MM)"
            type="number"
            min={1}
            max={12}
            value={enableForm.expiryMonth}
            onChange={(event) =>
              setEnableForm((current) => ({ ...current, expiryMonth: event.target.value }))
            }
          />
          <input
            placeholder="Anio expiracion (YYYY)"
            type="number"
            min={2024}
            value={enableForm.expiryYear}
            onChange={(event) =>
              setEnableForm((current) => ({ ...current, expiryYear: event.target.value }))
            }
          />
          <input
            placeholder="CVC"
            type="password"
            value={enableForm.cvc}
            onChange={(event) => setEnableForm((current) => ({ ...current, cvc: event.target.value }))}
          />
          <button type="submit">Habilitar tarjeta</button>
        </form>
      </SectionCard>

      <SectionCard
        title="Pagar con tarjeta"
        description="Debita la cuenta asociada a la tarjeta y acredita la cuenta destino."
      >
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            await onConfirmCardTransfer({
              ...confirmForm,
              expiryMonth: Number(confirmForm.expiryMonth),
              expiryYear: Number(confirmForm.expiryYear),
              amount: Number(confirmForm.amount)
            });
            setConfirmForm(initialConfirmForm);
          }}
        >
          <input
            placeholder="Nombre del titular"
            value={confirmForm.holderName}
            onChange={(event) =>
              setConfirmForm((current) => ({ ...current, holderName: event.target.value }))
            }
          />
          <input
            placeholder="Numero de tarjeta"
            value={confirmForm.cardNumber}
            onChange={(event) =>
              setConfirmForm((current) => ({ ...current, cardNumber: event.target.value }))
            }
          />
          <input
            placeholder="Mes expiracion (MM)"
            type="number"
            min={1}
            max={12}
            value={confirmForm.expiryMonth}
            onChange={(event) =>
              setConfirmForm((current) => ({ ...current, expiryMonth: event.target.value }))
            }
          />
          <input
            placeholder="Anio expiracion (YYYY)"
            type="number"
            min={2024}
            value={confirmForm.expiryYear}
            onChange={(event) =>
              setConfirmForm((current) => ({ ...current, expiryYear: event.target.value }))
            }
          />
          <input
            placeholder="CVC"
            type="password"
            value={confirmForm.cvc}
            onChange={(event) =>
              setConfirmForm((current) => ({ ...current, cvc: event.target.value }))
            }
          />
          <input
            placeholder="Cuenta destino"
            value={confirmForm.destinationAccountNumber}
            onChange={(event) =>
              setConfirmForm((current) => ({
                ...current,
                destinationAccountNumber: event.target.value
              }))
            }
          />
          <input
            placeholder="Monto"
            type="number"
            step="0.01"
            value={confirmForm.amount}
            onChange={(event) =>
              setConfirmForm((current) => ({ ...current, amount: event.target.value }))
            }
          />
          <input
            placeholder="Descripcion"
            value={confirmForm.description}
            onChange={(event) =>
              setConfirmForm((current) => ({ ...current, description: event.target.value }))
            }
          />
          <button type="submit">Confirmar pago con tarjeta</button>
        </form>
      </SectionCard>

      <SectionCard
        title="Tarjetas habilitadas"
        description={
          mode === "admin"
            ? "Vista global de tarjetas registradas en la plataforma."
            : "Estas son tus tarjetas habilitadas."
        }
      >
        <div className="stack">
          {visibleCards.length === 0 ? (
            <p className="empty">No hay tarjetas registradas.</p>
          ) : (
            visibleCards.map((card) => (
              <article key={card.id} className="account-card">
                <div>
                  <strong>{card.maskedNumber}</strong>
                  <p>{card.holderName}</p>
                  <p>
                    Expira: {String(card.expiryMonth).padStart(2, "0")}/{card.expiryYear}
                  </p>
                  <p>
                    Cuenta: {card.account.number} ({card.account.alias})
                  </p>
                  {mode === "admin" ? (
                    <p>
                      Usuario: {card.user.firstName} {card.user.lastName}
                    </p>
                  ) : null}
                </div>
                <div className="transaction-actions">
                  <strong>{card.status}</strong>
                  <p>{card.enabledAt ? new Date(card.enabledAt).toLocaleString() : "Sin fecha"}</p>
                </div>
              </article>
            ))
          )}
        </div>
      </SectionCard>
    </div>
  );
}
