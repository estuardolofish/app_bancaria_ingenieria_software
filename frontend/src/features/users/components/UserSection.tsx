import { useState } from "react";
import { SectionCard } from "../../../components/ui/SectionCard";

type UserSectionProps = {
  onCreateUser: (payload: Record<string, unknown>) => Promise<unknown>;
  onChangePassword: (payload: { currentPassword: string; newPassword: string }) => Promise<unknown>;
};

const initialUser = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  accountAlias: "",
  role: "CUSTOMER"
};

const initialPasswordForm = {
  currentPassword: "",
  newPassword: ""
};

export function UserSection({ onCreateUser, onChangePassword }: UserSectionProps) {
  const [form, setForm] = useState(initialUser);
  const [passwordForm, setPasswordForm] = useState(initialPasswordForm);

  return (
    <div className="section-stack">
      <SectionCard
        title="Alta de usuarios"
        description="Cada usuario nace con una cuenta principal."
      >
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            await onCreateUser(form);
            setForm(initialUser);
          }}
        >
          <input
            placeholder="Nombre"
            value={form.firstName}
            onChange={(event) =>
              setForm((current) => ({ ...current, firstName: event.target.value }))
            }
          />
          <input
            placeholder="Apellido"
            value={form.lastName}
            onChange={(event) =>
              setForm((current) => ({ ...current, lastName: event.target.value }))
            }
          />
          <input
            placeholder="Correo"
            type="email"
            value={form.email}
            onChange={(event) => setForm((current) => ({ ...current, email: event.target.value }))}
          />
          <input
            placeholder="Contraseña inicial"
            type="password"
            value={form.password}
            onChange={(event) =>
              setForm((current) => ({ ...current, password: event.target.value }))
            }
          />
          <input
            placeholder="Alias de cuenta"
            value={form.accountAlias}
            onChange={(event) =>
              setForm((current) => ({ ...current, accountAlias: event.target.value }))
            }
          />
          <select
            value={form.role}
            onChange={(event) => setForm((current) => ({ ...current, role: event.target.value }))}
          >
            <option value="CUSTOMER">Cliente</option>
            <option value="ADMIN">Administrador</option>
          </select>
          <button type="submit">Crear usuario</button>
        </form>
      </SectionCard>

      <SectionCard
        title="Cambiar mi contraseña"
        description="Usuario autenticado: actualiza su contraseña actual."
      >
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            await onChangePassword(passwordForm);
            setPasswordForm(initialPasswordForm);
          }}
        >
          <input
            placeholder="Contraseña actual"
            type="password"
            value={passwordForm.currentPassword}
            onChange={(event) =>
              setPasswordForm((current) => ({
                ...current,
                currentPassword: event.target.value
              }))
            }
          />
          <input
            placeholder="Nueva contraseña"
            type="password"
            value={passwordForm.newPassword}
            onChange={(event) =>
              setPasswordForm((current) => ({ ...current, newPassword: event.target.value }))
            }
          />
          <button type="submit">Actualizar contraseña</button>
        </form>
      </SectionCard>
    </div>
  );
}
