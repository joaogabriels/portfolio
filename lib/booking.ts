// Agenda do contato: horários de 30 min que o visitante pode sugerir e a validação do pedido.
export type Busy = { start: string; end: string };
export type Request = { name: string; email: string; slot: string; about: string };

export const SLOT_MS = 30 * 60_000;
// shortcut: fuso fixo em UTC-3, trocar por Intl se o Brasil voltar a ter horário de verão
const OFFSET_MS = -3 * 3_600_000;
const DAYS = 14;
const FIRST = 9; // primeira conversa às 9h, última às 17h30, horário de Brasília
const LAST = 18;

// Do dia seguinte em diante, de segunda a sexta, sem o que já está ocupado na agenda.
export function freeSlots(now: Date, busy: Busy[]): string[] {
  const local = new Date(now.getTime() + OFFSET_MS);
  const taken = busy.map(({ start, end }) => [Date.parse(start), Date.parse(end)]);
  const slots: string[] = [];
  for (let day = 1; day <= DAYS; day++) {
    const midnight = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + day);
    const weekday = new Date(midnight).getUTCDay();
    if (weekday === 0 || weekday === 6) continue;
    for (let at = midnight + FIRST * 3_600_000; at < midnight + LAST * 3_600_000; at += SLOT_MS) {
      const start = at - OFFSET_MS;
      if (!taken.some(([from, to]) => start < to && start + SLOT_MS > from)) slots.push(new Date(start).toISOString());
    }
  }
  return slots;
}

const clean = (value: unknown, max: number) =>
  typeof value === "string" && value.trim().length <= max && !/[\u0000-\u0008\u000b-\u001f]/.test(value) ? value.trim() : null;

// website é a isca: fica escondido das pessoas, e só um robô o preenche.
export function parseRequest(body: unknown): Request | null {
  if (!body || typeof body !== "object") return null;
  const { name, email, slot, about, website } = body as Record<string, unknown>;
  const n = clean(name, 80), e = clean(email, 120), a = clean(about ?? "", 1000);
  if (website || !n || n.length < 2 || /[\r\n]/.test(n) || !e || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) || a === null) return null;
  if (typeof slot !== "string" || Number.isNaN(Date.parse(slot)) || new Date(slot).toISOString() !== slot) return null;
  return { name: n, email: e, slot, about: a };
}
