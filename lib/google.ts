import { createSign } from "node:crypto";

import { SLOT_MS, type Busy, type Request } from "./booking";

// Google Agenda por conta de serviço, sem SDK: a agenda é compartilhada com o e-mail da conta, com permissão de edição.
const API = "https://www.googleapis.com/calendar/v3";
const b64 = (value: string) => Buffer.from(value).toString("base64url");

export const configured = () =>
  Boolean(process.env.GOOGLE_CLIENT_EMAIL && process.env.GOOGLE_PRIVATE_KEY && process.env.GOOGLE_CALENDAR_ID);

async function call(path: string, body: unknown) {
  const iat = Math.floor(Date.now() / 1000);
  const claims = { iss: process.env.GOOGLE_CLIENT_EMAIL, scope: "https://www.googleapis.com/auth/calendar", aud: "https://oauth2.googleapis.com/token", iat, exp: iat + 600 };
  const unsigned = `${b64(JSON.stringify({ alg: "RS256", typ: "JWT" }))}.${b64(JSON.stringify(claims))}`;
  // Na Vercel a chave vem numa linha só, com \n escrito.
  const signature = createSign("RSA-SHA256").update(unsigned).sign(process.env.GOOGLE_PRIVATE_KEY!.replace(/\\n/g, "\n"), "base64url");
  const auth = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    body: new URLSearchParams({ grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer", assertion: `${unsigned}.${signature}` }),
  });
  if (!auth.ok) throw new Error(`google token ${auth.status}`);
  const { access_token } = await auth.json();
  const res = await fetch(API + path, {
    method: "POST",
    headers: { authorization: `Bearer ${access_token}`, "content-type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`google ${path} ${res.status}`);
  return res.json();
}

export async function busy(from: Date, to: Date): Promise<Busy[]> {
  const id = process.env.GOOGLE_CALENDAR_ID!;
  const data = await call("/freeBusy", { timeMin: from.toISOString(), timeMax: to.toISOString(), items: [{ id }] });
  return data.calendars[id].busy;
}

// Evento provisório: segura o horário até a confirmação e some da lista de livres.
export const hold = ({ name, email, slot, about }: Request) =>
  call(`/calendars/${encodeURIComponent(process.env.GOOGLE_CALENDAR_ID!)}/events`, {
    summary: `Conversa com ${name} (a confirmar)`,
    description: `${name} <${email}>\n\n${about}`,
    status: "tentative",
    start: { dateTime: slot },
    end: { dateTime: new Date(Date.parse(slot) + SLOT_MS).toISOString() },
  });
