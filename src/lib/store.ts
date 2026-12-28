/** The store's name, used everywhere. Change it here only. */
export const STORE = 'NotEasyPc';

const pesos = new Intl.NumberFormat('en-PH', { style: 'currency', currency: 'PHP', minimumFractionDigits: 0 });
/** All money is stored in centavos (whole numbers), so totals never pick up rounding errors. */
export const peso = (centavos: number) => pesos.format(centavos / 100);
