import { useState } from "react";
import { DashboardLayout } from "./layout/DashboardLayout";
import { SidebarNav } from "../components/ui/SectionCard";
import { navigationItems } from "../data/navigation";
import { ActivitySection } from "../features/activity/components/ActivitySection";
import { OperationsSection } from "../features/operations/components/OperationsSection";
import { OverviewSection } from "../features/overview/components/OverviewSection";
import { PartnerSection } from "../features/partner/components/PartnerSection";
import { UserSection } from "../features/users/components/UserSection";
import { useBankingDashboard } from "../hooks/useBankingDashboard";
import type { NavSection } from "../types/banking";

export default function App() {
  const [activeSection, setActiveSection] = useState<NavSection>("overview");
  const { summary, accounts, transactions, status, loading, refreshData, actions } =
    useBankingDashboard();

  function renderSection() {
    switch (activeSection) {
      case "users":
        return <UserSection onCreateUser={actions.createUser} />;
      case "operations":
        return (
          <OperationsSection
            onDeposit={actions.createDeposit}
            onWithdraw={actions.createWithdraw}
            onTransfer={actions.createTransfer}
          />
        );
      case "partner":
        return <PartnerSection onPartnerDeposit={actions.createPartnerDeposit} />;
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
          </div>
          <div className="status-chip">{loading ? "Cargando datos..." : status}</div>
        </>
      }
    >
      {renderSection()}
    </DashboardLayout>
  );
}
