"use client";

import { useEffect, useState } from "react";

import { still } from "@/lib/motion";

const TYPE = 55;
const ERASE = 28;
const HOLD = 1800;

// Digita e apaga os papéis, um de cada vez. Sem JavaScript, com movimento reduzido ou pausado, fica o primeiro.
export function RoleRotator({ roles }: Readonly<{ roles: string[] }>) {
  const [text, setText] = useState(roles[0]);

  useEffect(() => {
    let index = 0;
    let length = roles[0].length;
    let erasing = true;
    let timer = 0;
    const step = () => {
      if (still()) {
        setText(roles[0]);
        return;
      }
      const word = roles[index];
      length += erasing ? -1 : 1;
      setText(word.slice(0, length));
      let wait = erasing ? ERASE : TYPE;
      if (erasing && length === 0) {
        erasing = false;
        index = (index + 1) % roles.length;
      } else if (!erasing && length === roles[index].length) {
        erasing = true;
        wait = HOLD;
      }
      timer = window.setTimeout(step, wait);
    };
    const start = () => {
      clearTimeout(timer);
      index = 0;
      length = roles[0].length;
      erasing = true;
      setText(roles[0]);
      if (!still()) timer = window.setTimeout(step, HOLD);
    };
    start();
    document.addEventListener("motionchange", start);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("motionchange", start);
    };
  }, [roles]);

  return (
    <p className="font-mono text-xl text-deep max-sm:text-lg">
      {/* Leitores de tela recebem a lista inteira, parada. */}
      <span className="sr-only">{roles.join(", ")}</span>
      <span aria-hidden="true">
        {text}
        <span className="caret">_</span>
      </span>
    </p>
  );
}
