import { useState } from "react";
import { SectionCard } from "../../../components/ui/SectionCard";

type UserSectionProps = {
  onCreateUser: (payload: Record<string, unknown>) => Promise<unknown>;
};

const initialUser = {
  firstName: "",
  lastName: "",
  email: "",
  accountAlias: ""
};

export function UserSection({ onCreateUser }: UserSectionProps) {
  const [form, setForm] = useState(initialUser);

  return (
    <SectionCard title="Alta de usuarios" description="Cada usuario nace con una cuenta principal.">
      <form
        onSubmit={async (event) => {
          event.preventDefault();
          await onCreateUser(form);
          setForm(initialUser);
        }}
      >
        <input placeholder="Nombre" value={form.firstName} onChange={(event) => setForm((current) => ({ ...current, firstName: event.target.value }))} />
        <input placeholder="Apellido" value={form.lastName} onChange={(event) => setForm((current) => ({ ...current, lastName: event.target.value }))} />
        <input placeholder="Correo" type="email" value={form.email} onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))} />
        <input placeholder="Alias de cuenta" value={form.accountAlias} onChange={(event) => setForm((current) => ({ ...current, accountAlias: event.target.value }))} />
        <button type="submit">Crear usuario</button>
      </form>
    </SectionCard>
  );
}
