import { FormEvent, useEffect, useState } from "react";
import { DashboardLayout } from "./layout/DashboardLayout";
import { SidebarNav } from "../components/ui/SectionCard";
import { adminNavigationItems, customerNavigationItems } from "../data/navigation";
import { ActivitySection } from "../features/activity/components/ActivitySection";
import { CardsSection } from "../features/cards/components/CardsSection";
import { OperationsSection } from "../features/operations/components/OperationsSection";
import { OverviewSection } from "../features/overview/components/OverviewSection";
import { PartnerSection } from "../features/partner/components/PartnerSection";
import { UserSection } from "../features/users/components/UserSection";
import { useBankingDashboard } from "../hooks/useBankingDashboard";
import { getMe, login, logout, recoverPassword } from "../services/api";
import type { AuthUser, NavSection } from "../types/banking";

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>("overview");
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [authLoading, setAuthLoading] = useState(true);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState("");
  const [recoverMode, setRecoverMode] = useState(false);
  const [recoverEmail, setRecoverEmail] = useState("");
  const [recoverPasswordValue, setRecoverPasswordValue] = useState("");
  const [recoverMessage, setRecoverMessage] = useState("");
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authUser, setAuthUser] = useState<AuthUser | null>(null);
  const { summary, accounts, transactions, cards, status, loading, refreshData, actions } =
    useBankingDashboard(isAuthenticated);
  const navigationItems =
    authUser?.role === "ADMIN" ? adminNavigationItems : customerNavigationItems;
  const isAdmin = authUser?.role === "ADMIN";

  useEffect(() => {
    getMe()
      .then((user) => {
        setAuthUser(user as AuthUser);
        setIsAuthenticated(true);
      })
      .catch(() => {
        setAuthUser(null);
        setIsAuthenticated(false);
      })
      .finally(() => setAuthLoading(false));
  }, []);

  useEffect(() => {
    if (!navigationItems.some((item) => item.id === activeSection)) {
      setActiveSection(navigationItems[0]?.id ?? "overview");
    }
  }, [activeSection, navigationItems]);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthSubmitting(true);
    setAuthError("");

    try {
      await login({ identifier, password });
      const me = (await getMe()) as AuthUser;
      setAuthUser(me);
      setIsAuthenticated(true);
      setPassword("");
      await refreshData();
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "No fue posible iniciar sesión.");
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function handleLogout() {
    try {
      await logout();
    } finally {
      setIsAuthenticated(false);
      setAuthUser(null);
      setIdentifier("");
      setPassword("");
    }
  }

  async function handleRecoverPassword(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthSubmitting(true);
    setAuthError("");
    setRecoverMessage("");

    try {
      await recoverPassword({ email: recoverEmail, newPassword: recoverPasswordValue });
      setRecoverMessage("Si el correo existe, la contraseña fue actualizada.");
      setRecoverPasswordValue("");
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : "No fue posible recuperar contraseña.");
    } finally {
      setAuthSubmitting(false);
    }
  }

  if (authLoading) {
    return <div className="login-shell">Cargando sesión...</div>;
  }

  if (!isAuthenticated) {
    return (
      <main className="login-shell">
        <section className="login-card">
          <p className="eyebrow">Aplicación bancaria</p>
          <h1>{recoverMode ? "Recuperar contraseña" : "Iniciar sesión"}</h1>
          {recoverMode ? (
            <form onSubmit={handleRecoverPassword}>
              <input
                type="text"
                placeholder="correo@ejemplo.com"
                value={recoverEmail}
                onChange={(event) => setRecoverEmail(event.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Nueva contraseña"
                value={recoverPasswordValue}
                onChange={(event) => setRecoverPasswordValue(event.target.value)}
                required
              />
              {authError ? <p className="login-error">{authError}</p> : null}
              {recoverMessage ? <p className="login-success">{recoverMessage}</p> : null}
              <button type="submit" disabled={authSubmitting}>
                {authSubmitting ? "Actualizando..." : "Recuperar"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleLogin}>
              <input
                type="text"
                placeholder="correo o alias"
                value={identifier}
                onChange={(event) => setIdentifier(event.target.value)}
                autoComplete="username"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                required
              />
              <input
                type="password"
                placeholder="Contraseña"
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
              />
              {authError ? <p className="login-error">{authError}</p> : null}
              <button type="submit" disabled={authSubmitting}>
                {authSubmitting ? "Ingresando..." : "Entrar"}
              </button>
            </form>
          )}
          <button
            className="secondary-button"
            type="button"
            onClick={() => {
              setRecoverMode((current) => !current);
              setAuthError("");
              setRecoverMessage("");
            }}
          >
            {recoverMode ? "Volver a login" : "Olvidé mi contraseña"}
          </button>
        </section>
      </main>
    );
  }

  function renderSection() {
    switch (activeSection) {
      case "users":
        if (!isAdmin) {
          return <OverviewSection summary={summary} status={status} />;
        }
        return (
          <UserSection
            onCreateUser={actions.createUser}
            onChangePassword={actions.changePassword}
          />
        );
      case "operations":
        return (
          <OperationsSection
            onDeposit={actions.createDeposit}
            onWithdraw={actions.createWithdraw}
            onTransfer={actions.createTransfer}
            mode={isAdmin ? "admin" : "customer"}
          />
        );
      case "cards":
        return (
          <CardsSection
            cards={cards}
            mode={isAdmin ? "admin" : "customer"}
            onEnableCard={actions.enableCard}
            onConfirmCardTransfer={actions.confirmCardTransfer}
          />
        );
      case "partner":
        return isAdmin ? (
          <PartnerSection onPartnerDeposit={actions.createPartnerDeposit} />
        ) : (
          <OverviewSection summary={summary} status={status} />
        );
      case "activity":
        return (
          <ActivitySection
            accounts={accounts}
            transactions={transactions}
            onRefresh={refreshData}
          />
        );
      case "overview":
      default:
        return <OverviewSection summary={summary} status={status} />;
    }
  }

  return (
    <DashboardLayout
      sidebar={
        <SidebarNav
          activeSection={activeSection}
          items={navigationItems}
          onSelect={setActiveSection}
        />
      }
      header={
        <>
          <div>
            <p className="eyebrow">Aplicación bancaria</p>
            <h2 className="page-title">
              {navigationItems.find((item) => item.id === activeSection)?.label}
            </h2>
            <p className="hint">
              {authUser?.firstName} {authUser?.lastName} • {isAdmin ? "Administrador" : "Cliente"}
            </p>
          </div>
          <div className="header-actions">
            <div className="status-chip">{loading ? "Cargando datos..." : status}</div>
            <button className="secondary-button" type="button" onClick={handleLogout}>
              Cerrar sesión
            </button>
          </div>
        </>
      }
    >
      {renderSection()}
    </DashboardLayout>
  );
}
