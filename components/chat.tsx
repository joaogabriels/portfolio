import type { Message } from "@/content/site";
import { cn } from "@/lib/utils";

const who = {
  cliente: "Cliente",
  ia: "IA",
  acao: "Ação do agente",
  nota: "Nota interna",
};

// Um trecho de conversa de exemplo: o cliente à esquerda, a IA à direita e, entre as falas, o que o agente fez.
export function Chat({ messages }: Readonly<{ messages: Message[] }>) {
  return (
    <ol
      aria-label="Conversa de exemplo"
      className="flex flex-col gap-3 rounded-2xl border border-ink/14 bg-ground/70 p-6 max-sm:p-4"
    >
      {messages.map(({ from, text, tool }) => (
        <li
          key={text}
          className={cn(
            "max-w-[82%] text-base leading-6",
            from === "cliente" &&
              "self-start rounded-2xl rounded-bl-sm border border-ink/14 px-4 py-3",
            from === "ia" &&
              "self-end rounded-2xl rounded-br-sm bg-mist px-4 py-3",
            from === "acao" &&
              "flex max-w-none flex-wrap items-baseline gap-x-2 self-center py-1 font-mono text-sm text-soft",
            from === "nota" &&
              "max-w-none self-stretch rounded-xl border border-dashed border-ink/25 px-4 py-3 text-soft",
          )}
        >
          {from === "acao" ? (
            <>
              <span className="sr-only">{who.acao}: </span>
              <span
                aria-hidden="true"
                className="size-1.5 shrink-0 self-center rounded-full bg-sky"
              />
              <span className="text-deep">{tool}</span>
              <span>{text}</span>
            </>
          ) : (
            <>
              <span
                className={
                  from === "cliente"
                    ? "sr-only"
                    : "block font-mono text-sm text-deep"
                }
              >
                {who[from]}
                {from === "cliente" && ": "}
              </span>
              {text}
            </>
          )}
        </li>
      ))}
    </ol>
  );
}
