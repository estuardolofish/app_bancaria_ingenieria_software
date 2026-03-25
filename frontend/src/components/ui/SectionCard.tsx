import type { ReactNode } from "react";
import type { NavSection } from "../../types/banking";

type SectionCardProps = {
  title: string;
  description?: string;
  children: ReactNode;
};

export function SectionCard({ title, description, children }: SectionCardProps) {
  return (
    <article className="panel section-card">
      <div className="section-card__header">
        <h2>{title}</h2>
        {description ? <p className="hint">{description}</p> : null}
      </div>
      {children}
    </article>
  );
}

type SidebarNavProps = {
  activeSection: NavSection;
  items: Array<{ id: NavSection; label: string; description: string }>;
  onSelect: (section: NavSection) => void;
};

export function SidebarNav({ activeSection, items, onSelect }: SidebarNavProps) {
  return (
    <div className="sidebar-nav">
      <div className="brand-block">
        <p className="eyebrow">BankFlow</p>
        <h1>Panel bancario</h1>
        <p className="hint">Secciones separadas para que el flujo del sistema sea más claro.</p>
      </div>

      <nav className="nav-list">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={item.id === activeSection ? "nav-item is-active" : "nav-item"}
            onClick={() => onSelect(item.id)}
          >
            <strong>{item.label}</strong>
            <span>{item.description}</span>
          </button>
        ))}
      </nav>
    </div>
  );
}
