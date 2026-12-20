const pad = (n) => String(n).padStart(2, '0');
export const toDateKey = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const addDays = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
// "2026-12-20" + "19:00" -> Date in local time
export const slotToDate = (dateKey, slot) => {
  const [y, m, d] = dateKey.split('-').map(Number);
  const [h, min] = slot.split(':').map(Number);
  return new Date(y, m - 1, d, h, min, 0, 0);
};
