"use client";

import { useSyncExternalStore } from "react";

const format = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
const subscribe = (notify: () => void) => {
  const id = setInterval(notify, 10_000);
  return () => clearInterval(id);
};
const now = () => format.format(new Date());
const onServer = () => null;

// Sem JavaScript fica só o fuso; a hora de Betim entra depois da hidratação.
export function Clock() {
  const time = useSyncExternalStore(subscribe, now, onServer);

  return (
    <span>
      GMT−3{time && <time> {time}</time>}
    </span>
  );
}
