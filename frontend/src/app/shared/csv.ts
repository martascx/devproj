// Descarrega uma lista como CSV (separador ';' e BOM, para o Excel em português abrir bem)
export function exportCsv<T>(name: string, rows: T[], columns: [string, (row: T) => unknown][]) {
  const cell = (value: unknown) => `"${String(value ?? '').replace(/"/g, '""')}"`;
  const lines = [
    columns.map(([header]) => cell(header)).join(';'),
    ...rows.map((row) => columns.map(([, get]) => cell(get(row))).join(';')),
  ];
  const blob = new Blob(['\uFEFF' + lines.join('\r\n')], { type: 'text/csv;charset=utf-8' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${name}-${new Date().toISOString().slice(0, 10)}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}

// Data no formato dd/mm/aaaa (vazio se não houver)
export const ptDate = (value: string | null) => (value ? new Date(value).toLocaleDateString('pt-PT') : '');
