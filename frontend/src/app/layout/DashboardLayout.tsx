import type { ReactNode } from "react";

type DashboardLayoutProps = {
  sidebar: ReactNode;
  header: ReactNode;
  children: ReactNode;
};

export function DashboardLayout({ sidebar, header, children }: DashboardLayoutProps) {
  return (
    <main className="dashboard-shell">
      <aside className="dashboard-sidebar">{sidebar}</aside>
      <section className="dashboard-main">
        <header className="dashboard-header">{header}</header>
        <div className="dashboard-content">{children}</div>
      </section>
    </main>
  );
}
