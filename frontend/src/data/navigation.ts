import type { NavSection } from "../types/banking";

export const adminNavigationItems: Array<{
  id: NavSection;
  label: string;
  description: string;
}> = [
  { id: "overview", label: "Resumen", description: "Indicadores y estado general" },
  { id: "users", label: "Usuarios", description: "Creación y cuentas base" },
  { id: "operations", label: "Operaciones", description: "Depósitos, débitos y transferencias" },
  { id: "cards", label: "Tarjetas", description: "Habilitar y operar pagos con tarjeta" },
  { id: "partner", label: "API externa", description: "Integración con software tercero" },
  { id: "activity", label: "Actividad", description: "Cuentas y movimientos recientes" }
];

export const customerNavigationItems: Array<{
  id: NavSection;
  label: string;
  description: string;
}> = [
  { id: "overview", label: "Resumen", description: "Estado de cuenta personal" },
  { id: "operations", label: "Transferencias", description: "Transferencias entre cuentas" },
  { id: "cards", label: "Tarjetas", description: "Habilitar y usar tu tarjeta" },
  { id: "activity", label: "Actividad", description: "Tus movimientos recientes" }
];
