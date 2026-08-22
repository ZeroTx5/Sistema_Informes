import { useCallback, useRef, useState } from "react";
import { uid } from "../lib/format";
import { IconAlert, IconCheck, IconInfo, IconX } from "./icons";

export type ToastKind = "ok" | "error" | "info";

export interface Toast {
  id: string;
  kind: ToastKind;
  msg: string;
}

export function useToasts() {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const timers = useRef<Record<string, number>>({});

  const dismiss = useCallback((id: string) => {
    setToasts((t) => t.filter((x) => x.id !== id));
    if (timers.current[id]) {
      window.clearTimeout(timers.current[id]);
      delete timers.current[id];
    }
  }, []);

  const push = useCallback(
    (kind: ToastKind, msg: string) => {
      const id = uid();
      setToasts((t) => [...t.slice(-3), { id, kind, msg }]);
      timers.current[id] = window.setTimeout(() => dismiss(id), 4200);
    },
    [dismiss],
  );

  return { toasts, push, dismiss };
}

const ESTILO: Record<ToastKind, { borde: string; icono: string }> = {
  ok: { borde: "border-l-pine-600", icono: "bg-pine-600 text-white" },
  error: { borde: "border-l-danger-500", icono: "bg-danger-500 text-white" },
  info: { borde: "border-l-ink-700", icono: "bg-ink-700 text-white" },
};

export function ToastShelf({
  toasts,
  onDismiss,
}: {
  toasts: Toast[];
  onDismiss: (id: string) => void;
}) {
  return (
    <div className="fixed bottom-5 right-5 z-50 flex w-[min(92vw,360px)] flex-col gap-2.5">
      {toasts.map((t) => {
        const e = ESTILO[t.kind];
        return (
          <div
            key={t.id}
            role="status"
            className={`anim-toast panel flex items-start gap-3 border-l-4 p-3.5 ${e.borde}`}
          >
            <span
              className={`anim-pop mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full ${e.icono}`}
            >
              {t.kind === "ok" ? (
                <IconCheck size={13} />
              ) : t.kind === "error" ? (
                <IconAlert size={13} />
              ) : (
                <IconInfo size={13} />
              )}
            </span>
            <p className="flex-1 text-[13.5px] font-medium leading-snug text-ink-800">{t.msg}</p>
            <button
              onClick={() => onDismiss(t.id)}
              className="icon-btn h-6! w-6!"
              aria-label="Cerrar aviso"
            >
              <IconX size={13} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
