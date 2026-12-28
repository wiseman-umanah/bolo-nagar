import { useEffect, useState } from "react";
import { useGame } from "@/store/game";
export function Toast() {
  const toast = useGame((s) => s.toast), talking = useGame((s) => s.talking), [seen, setSeen] = useState(0);
  useEffect(() => { if (!toast) return; const t = setTimeout(() => setSeen(toast.id), 3800); return () => clearTimeout(t); }, [toast]);
  return <p className="toast" role="status" data-on={Boolean(toast) && toast!.id !== seen} data-talking={talking}>{toast?.text}</p>;
}
