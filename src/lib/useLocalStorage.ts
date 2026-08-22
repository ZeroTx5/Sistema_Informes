import { useEffect, useRef, useState } from "react";

export function useLocalStorage<T>(
  key: string,
  inicial: T,
  validar?: (v: unknown) => T,
) {
  const [valor, setValor] = useState<T>(() => {
    try {
      const crudo = window.localStorage.getItem(key);
      if (crudo === null) return inicial;
      const parsed = JSON.parse(crudo) as unknown;
      return validar ? validar(parsed) : (parsed as T);
    } catch {
      return inicial;
    }
  });

  const claveRef = useRef(key);

  useEffect(() => {
    try {
      window.localStorage.setItem(claveRef.current, JSON.stringify(valor));
    } catch {
      /* almacenamiento no disponible: la app sigue en memoria */
    }
  }, [valor]);

  return [valor, setValor] as const;
}
