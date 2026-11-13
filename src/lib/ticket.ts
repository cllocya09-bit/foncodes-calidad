const TICKET_RE = /^FONCODES-\d{4}-T-\d{5}$/;

export const isValidTicketCode = (code: string) => TICKET_RE.test(code);

/** Genera un código de ticket que no colisiona con los ya existentes. */
export function generateTicketCode(
  existing: string[],
  now: Date = new Date(),
  random: () => number = Math.random,
): string {
  const taken = new Set(existing);
  for (let attempt = 0; attempt < 1000; attempt++) {
    const code = `FONCODES-${now.getFullYear()}-T-${Math.floor(10000 + random() * 90000)}`;
    if (!taken.has(code)) return code;
  }
  throw new Error('No se pudo generar un código de ticket único.');
}
