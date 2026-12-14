// Data de hoje em UTC no formato aaaa-mm-dd (o mesmo que a API usa)
export const today = () => new Date().toISOString().slice(0, 10);

// A validade já passou (sem validade = nunca expira)
export const isExpired = (date: string | null) => !!date && date.slice(0, 10) < today();

// O lote ainda não entrou em vigor (data de início no futuro)
export const isNotStarted = (date: string | null) => !!date && date.slice(0, 10) > today();

// Dias inteiros até à data (em UTC; 0 = hoje, < 0 = já passou)
export const daysUntil = (date: string) =>
  Math.round((Date.parse(date.slice(0, 10)) - Date.parse(today())) / 86_400_000);
