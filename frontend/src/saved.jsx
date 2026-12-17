import { createContext, useContext, useEffect, useState } from "react";
import { api } from "./api";
import { useAuth } from "./auth.jsx";
import { useToast } from "./toast.jsx";

const SavedCtx = createContext({ ids: new Set(), toggle: () => {} });
export const useSaved = () => useContext(SavedCtx);

export function SavedProvider({ children }) {
  const { user } = useAuth();
  const toast = useToast();
  const [ids, setIds] = useState(new Set());

  useEffect(() => {
    if (user?.role === "job_seeker") api("/saved/ids").then((a) => setIds(new Set(a))).catch(() => {});
    else setIds(new Set());
  }, [user]);

  const toggle = async (jobId) => {
    const was = ids.has(jobId);
    const next = new Set(ids);
    was ? next.delete(jobId) : next.add(jobId);
    setIds(next);
    try {
      await api(`/saved/${jobId}`, { method: was ? "DELETE" : "POST" });
      toast(was ? "Removed from saved" : "Saved for later");
    } catch {
      setIds(ids);
      toast("Couldn’t update saved jobs");
    }
  };

  return <SavedCtx.Provider value={{ ids, toggle }}>{children}</SavedCtx.Provider>;
}
