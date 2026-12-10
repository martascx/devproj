import { isExpired, today } from './dates';
import { LicenseStock } from './models';

const DAY = 86_400_000;
const daysUntil = (date: string) => Math.ceil((Date.parse(date.slice(0, 10)) - Date.parse(today())) / DAY);

// Lotes que expiram nos próximos 90 dias. Um lote precisa de renovação quando o stock livre dos
// outros lotes do mesmo software (que duram mais de 60 dias) não chega para as licenças em uso.
export function expiryForecast(lots: LicenseStock[]) {
  const valid = lots.filter((l) => !isExpired(l.expirationDate));
  const rows = valid
    .filter((l) => l.expirationDate && daysUntil(l.expirationDate) <= 90)
    .map((l) => {
      const days = daysUntil(l.expirationDate!);
      const inUse = l.quantity - l.stock;
      const cover = valid
        .filter((o) => o.softwareId === l.softwareId && o.licenseId !== l.licenseId)
        .filter((o) => !o.expirationDate || daysUntil(o.expirationDate) > 60)
        .reduce((sum, o) => sum + o.stock, 0);
      return { ...l, days, inUse, cover, renew: inUse > cover };
    })
    .sort((a, b) => a.days - b.days);
  const within = (limit: number) => {
    const list = rows.filter((r) => r.days <= limit);
    return { limit, lots: list.length, licenses: list.reduce((sum, r) => sum + r.inUse, 0) };
  };
  return { rows, windows: [within(30), within(60), within(90)], toRenew: rows.filter((r) => r.renew).length };
}
