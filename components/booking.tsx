"use client";

import { useEffect, useState, type FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const zone = { timeZone: "America/Sao_Paulo" } as const;
const dayKey = new Intl.DateTimeFormat("en-CA", zone);
const dayName = new Intl.DateTimeFormat("pt-BR", { ...zone, weekday: "short", day: "2-digit", month: "2-digit" });
const hour = new Intl.DateTimeFormat("pt-BR", { ...zone, hour: "2-digit", minute: "2-digit" });
const full = new Intl.DateTimeFormat("pt-BR", { ...zone, weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });

// Uma folha de registro, como as outras listas: fios finos, rótulo pequeno à esquerda e o conteúdo à direita.
const row = "grid gap-x-6 gap-y-3 py-5 sm:grid-cols-[7rem_1fr]";
const line = "grid cursor-text grid-cols-[5rem_1fr] items-center gap-x-6 focus-within:shadow-[inset_0_-2px_0_var(--color-deep)] sm:grid-cols-[7rem_1fr]";
const name = "text-sm leading-5 text-soft";
const field = "h-14 w-full bg-transparent text-base text-ink outline-none placeholder:text-soft";
const note = "py-6 text-center text-base leading-6 text-soft";
const pick = (on: boolean) =>
  cn("rounded-full border text-base tabular-nums transition-colors motion-reduce:transition-none", on ? "border-ink bg-ink text-ground" : "border-ink/14 hover:border-ink/25 hover:bg-mist active:bg-mist");

// O visitante sugere um horário livre da agenda (app/api/agenda/route.ts). Sem agenda no ar, fica o e-mail logo abaixo.
export function Booking() {
  const [slots, setSlots] = useState<string[] | null | "off">(null);
  const [day, setDay] = useState("");
  const [slot, setSlot] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "taken" | "error">("idle");

  const load = () =>
    fetch("/api/agenda")
      .then((res) => (res.ok ? res.json() : Promise.reject(res.status)))
      .then(({ slots }: { slots: string[] | null }) => {
        if (!slots) return setSlots("off");
        setSlots(slots);
        setDay((current) => current || (slots[0] ? dayKey.format(new Date(slots[0])) : ""));
      })
      .catch(() => setSlots("off"));
  useEffect(() => void load(), []);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setState("sending");
    const body = JSON.stringify({ ...Object.fromEntries(new FormData(event.currentTarget)), slot });
    const res = await fetch("/api/agenda", { method: "POST", headers: { "content-type": "application/json" }, body }).catch(() => null);
    if (res?.ok) return setState("sent");
    if (res?.status === 409) {
      setSlot("");
      await load();
      return setState("taken");
    }
    setState("error");
  };

  if (state === "sent") {
    return (
      <p role="status" className="border-y border-ink/14 py-6 text-lg leading-7">
        Recebi a sugestão para {full.format(new Date(slot))}. Confirmo por e-mail em até um dia útil.
      </p>
    );
  }

  const list = Array.isArray(slots) ? slots : [];
  const days = [...new Set(list.map((s) => dayKey.format(new Date(s))))];

  return (
    <form onSubmit={submit} aria-label="Sugira um horário" className="text-left">
      <div className="divide-y divide-ink/14 border-y border-ink/14">
        {slots === null && <p role="status" className={note}>Carregando horários</p>}
        <noscript>
          <p className={note}>A agenda precisa de JavaScript. Sem ele, me manda um e-mail.</p>
        </noscript>
        {slots === "off" && <p role="status" className={note}>A agenda não carregou agora. Me manda um e-mail que eu respondo.</p>}
        {Array.isArray(slots) && !days.length && <p role="status" className={note}>Sem horário livre nos próximos dias. Me manda um e-mail.</p>}
        {days.length > 0 && (
          <>
            <div role="group" aria-labelledby="booking-day" className={row}>
              <span id="booking-day" className={cn(name, "sm:pt-3")}>Dia</span>
              {/* Cinco por linha: cada linha é uma semana de dias úteis. */}
              <div className="grid grid-cols-5 gap-2 max-sm:gap-1">
                {days.map((key) => {
                  const [week, date] = dayName.format(new Date(list.find((s) => dayKey.format(new Date(s)) === key)!)).replace(".,", "").split(" ");
                  return (
                    <button key={key} type="button" aria-pressed={key === day} onClick={() => { setDay(key); setSlot(""); }} className={cn(pick(key === day), "flex h-14 flex-col items-center justify-center leading-5")}>
                      <span className="text-sm text-soft in-aria-pressed:text-mist">{week}</span>
                      {date}
                    </button>
                  );
                })}
              </div>
            </div>
            <div role="group" aria-labelledby="booking-time" className={row}>
              <span id="booking-time" className={cn(name, "sm:pt-3")}>
                Horário <span className="sm:block">de Brasília</span>
              </span>
              <div className="grid grid-cols-4 gap-2">
                {list.filter((s) => dayKey.format(new Date(s)) === day).map((s) => (
                  <button key={s} type="button" aria-pressed={s === slot} onClick={() => setSlot(s)} className={cn(pick(s === slot), "h-11")}>
                    {hour.format(new Date(s))}
                  </button>
                ))}
              </div>
            </div>
            <label className={line}>
              <span className={name}>Nome</span>
              <input name="name" required minLength={2} maxLength={80} autoComplete="name" className={field} />
            </label>
            <label className={line}>
              <span className={name}>E-mail</span>
              <input name="email" type="email" required maxLength={120} autoComplete="email" className={field} />
            </label>
            <label className={cn(line, "items-start max-sm:grid-cols-1")}>
              <span className={cn(name, "pt-4.5 max-sm:pt-5")}>Sobre o projeto</span>
              <textarea name="about" maxLength={1000} rows={2} placeholder="Opcional" className={cn(field, "field-sizing-content h-auto min-h-14 resize-none py-4 leading-6 max-sm:pt-2")} />
            </label>
          </>
        )}
      </div>
      {days.length > 0 && (
        <div className="mt-6 flex flex-col-reverse items-start gap-3 sm:flex-row sm:items-center sm:gap-4">
          {/* Isca para robô: fora da tela e do teclado. */}
          <input name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" className="sr-only" />
          <Button type="submit" disabled={!slot || state === "sending"}>
            {state === "sending" ? "Enviando" : "Sugerir horário"}
          </Button>
          <p role="status" className={cn("text-base leading-6", slot && state !== "taken" && state !== "error" ? "text-ink" : "text-soft")}>
            {state === "taken" && "Esse horário acabou de ser ocupado. Escolhe outro."}
            {state === "error" && "Não consegui enviar. Tenta de novo ou me manda um e-mail."}
            {state !== "taken" && state !== "error" && (slot ? full.format(new Date(slot)) : "Escolhe um dia e um horário")}
          </p>
        </div>
      )}
    </form>
  );
}
