import type { NavSection } from "../types/banking";

export const navigationItems: Array<{ id: NavSection; label: string; description: string }> = [
  { id: "overview", label: "Resumen", description: "Indicadores y estado general" },
  { id: "users", label: "Usuarios", description: "Creación y cuentas base" },
  { id: "operations", label: "Operaciones", description: "Depósitos, débitos y transferencias" },
  { id: "partner", label: "API externa", description: "Integración con software tercero" },
  { id: "activity", label: "Actividad", description: "Cuentas y movimientos recientes" }
];
