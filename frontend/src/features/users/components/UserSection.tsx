import { useEffect, useState } from "react";
import { SectionCard } from "../../../components/ui/SectionCard";
import { getUserById, getUsers, updateUser } from "../../../services/api";
import type { UserDetail, UserSummary } from "../../../types/banking";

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
  const [users, setUsers] = useState<UserSummary[]>([]);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [selectedUser, setSelectedUser] = useState<UserDetail | null>(null);
  const [editForm, setEditForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    role: "CUSTOMER"
  });

  async function loadUsers() {
    const list = (await getUsers()) as UserSummary[];
    setUsers(list);
    if (!selectedUserId && list.length > 0) {
      setSelectedUserId(list[0].id);
    }
  }

  useEffect(() => {
    loadUsers().catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!selectedUserId) return;
    getUserById(selectedUserId)
      .then((detail) => {
        const typed = detail as UserDetail;
        setSelectedUser(typed);
        setEditForm({
          firstName: typed.firstName,
          lastName: typed.lastName,
          email: typed.email,
          role: typed.role
        });
      })
      .catch(() => undefined);
  }, [selectedUserId]);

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
            await loadUsers();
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
        title="Detalle de usuario"
        description="Selecciona un usuario para ver su información completa y editarla."
      >
        <form
          onSubmit={async (event) => {
            event.preventDefault();
            if (!selectedUserId) return;
            await updateUser(selectedUserId, editForm);
            const refreshed = (await getUserById(selectedUserId)) as UserDetail;
            setSelectedUser(refreshed);
            await loadUsers();
          }}
        >
          <select
            value={selectedUserId}
            onChange={(event) => setSelectedUserId(event.target.value)}
          >
            {users.length === 0 ? <option value="">Sin usuarios</option> : null}
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.firstName} {user.lastName} ({user.email})
              </option>
            ))}
          </select>
          <input
            placeholder="Nombre"
            value={editForm.firstName}
            onChange={(event) =>
              setEditForm((current) => ({ ...current, firstName: event.target.value }))
            }
            disabled={!selectedUser}
          />
          <input
            placeholder="Apellido"
            value={editForm.lastName}
            onChange={(event) =>
              setEditForm((current) => ({ ...current, lastName: event.target.value }))
            }
            disabled={!selectedUser}
          />
          <input
            placeholder="Correo"
            type="email"
            value={editForm.email}
            onChange={(event) =>
              setEditForm((current) => ({ ...current, email: event.target.value }))
            }
            disabled={!selectedUser}
          />
          <select
            value={editForm.role}
            onChange={(event) => setEditForm((current) => ({ ...current, role: event.target.value }))}
            disabled={!selectedUser}
          >
            <option value="CUSTOMER">Cliente</option>
            <option value="ADMIN">Administrador</option>
          </select>
          {selectedUser ? (
            <p className="hint">
              ID: {selectedUser.id} | Creado: {new Date(selectedUser.createdAt).toLocaleString()}
            </p>
          ) : (
            <p className="empty">Selecciona un usuario para ver su detalle.</p>
          )}
          <button type="submit" disabled={!selectedUser}>
            Guardar cambios
          </button>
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
