// Data de hoje em UTC no formato aaaa-mm-dd (o mesmo que a API usa)
export const today = () => new Date().toISOString().slice(0, 10);

// A validade já passou (sem validade = nunca expira)
export const isExpired = (date: string | null) => !!date && date.slice(0, 10) < today();
