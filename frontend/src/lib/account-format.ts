export const formatMoney = (value: number) => new Intl.NumberFormat("es-AR", { style: "currency", currency: "ARS" }).format(value);
export const formatNumber = (value: number) => new Intl.NumberFormat("es-AR", { maximumFractionDigits: 3 }).format(value);
export const formatDate = (value: string) => new Date(value).toLocaleString("es-AR");
export const orderStatusLabels = { PENDIENTE: "Pendiente", EN_PREPARACION: "En preparación", COMPLETADO: "Completado", CANCELADO: "Cancelado" };
export const requestStatusLabels = { PENDIENTE: "Pendiente", APROBADA: "Aprobada", RECHAZADA: "Rechazada" };
