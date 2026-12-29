export const somaDias = (d: Date, n: number) =>
  new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);

export const segundaDe = (d: Date) => somaDias(d, -((d.getDay() + 6) % 7));

// AAAA-MM-DD no horário local
export const iso = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export const curta = (d: Date) =>
  d.toLocaleDateString("pt-BR", { day: "numeric", month: "short" });
