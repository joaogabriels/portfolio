import { site } from "@/content/site";
import { freeSlots, parseRequest } from "@/lib/booking";
import { busy, configured, hold } from "@/lib/google";

const DAY = 86_400_000;
const free = async () => {
  const now = new Date();
  return freeSlots(now, await busy(now, new Date(now.getTime() + 16 * DAY)));
};
const off = () => Response.json({ error: "agenda indisponível" }, { status: 503 });

export async function GET() {
  // Sem agenda configurada não é erro: o contato cai no e-mail, e o console do visitante fica limpo.
  if (!configured()) return Response.json({ slots: null });
  try {
    return Response.json({ slots: await free() });
  } catch (error) {
    console.error(error);
    return off();
  }
}

// shortcut: sem limite por IP; cada pedido ocupa um horário, então o teto é o número de horários livres. Pôr limite se houver abuso.
export async function POST(request: Request) {
  if (!configured()) return off();
  const data = parseRequest(await request.json().catch(() => null));
  if (!data) return Response.json({ error: "pedido inválido" }, { status: 400 });
  try {
    if (!(await free()).includes(data.slot)) return Response.json({ error: "horário ocupado" }, { status: 409 });
    await hold(data);
  } catch (error) {
    console.error(error);
    return off();
  }
  // O aviso por e-mail é um extra: o pedido já está na agenda. Só o dono recebe, para a rota não virar disparador de e-mail.
  if (process.env.RESEND_API_KEY) {
    const when = new Intl.DateTimeFormat("pt-BR", { dateStyle: "full", timeStyle: "short", timeZone: "America/Sao_Paulo" }).format(new Date(data.slot));
    await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${process.env.RESEND_API_KEY}`, "content-type": "application/json" },
      body: JSON.stringify({
        from: process.env.RESEND_FROM || "Portfólio <onboarding@resend.dev>",
        to: site.email,
        reply_to: data.email,
        subject: `Conversa sugerida: ${data.name}, ${when}`,
        text: `${data.name} <${data.email}> sugeriu ${when} (horário de Brasília).\n\n${data.about || "Sem mensagem."}\n\nO evento está na agenda como provisório. Responda este e-mail para confirmar.`,
      }),
    })
      .then((res) => res.ok || console.error(`resend ${res.status}`))
      .catch(console.error);
  }
  return Response.json({ ok: true });
}
