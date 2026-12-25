const MONTHS = ['jan', 'fev', 'mar', 'abr', 'mai', 'jun', 'jul', 'ago', 'set', 'out', 'nov', 'dez'];

/** Converte "2023-07" em um índice contínuo de meses */
export const monthIndex = (value: string) => {
  const [year, month] = value.split('-').map(Number);
  return year * 12 + (month - 1);
};

export const currentMonthIndex = (now = new Date()) => now.getFullYear() * 12 + now.getMonth();

export const formatMonth = (value: string) => {
  const index = monthIndex(value);
  return `${MONTHS[index % 12]} ${Math.floor(index / 12)}`;
};

/** Conta o mês final, igual ao LinkedIn: jan 2013 a dez 2020 = 8 anos */
export const durationInMonths = (start: string, end?: string, now = new Date()) =>
  (end ? monthIndex(end) : currentMonthIndex(now)) - monthIndex(start) + 1;

export const formatDuration = (months: number) => {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(`${years} ${years === 1 ? 'ano' : 'anos'}`);
  if (rest) parts.push(`${rest} ${rest === 1 ? 'mês' : 'meses'}`);
  return parts.join(' e ');
};
