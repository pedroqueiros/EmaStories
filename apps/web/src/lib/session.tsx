import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Me, PhotoDto } from "@emastories/shared";
import { api } from "./api";

interface Session {
  /** undefined while loading, null when signed out. */
  me: Me | null | undefined;
  photos: PhotoDto[];
  setMe: (m: Me | null) => void;
  reloadPhotos: () => Promise<void>;
}

const Ctx = createContext<Session | null>(null);

export function SessionProvider({ children }: { children: ReactNode }) {
  const [me, setMe] = useState<Me | null | undefined>(undefined);
  const [photos, setPhotos] = useState<PhotoDto[]>([]);

  const reloadPhotos = useCallback(async () => setPhotos(await api.photos().catch(() => [])), []);

  useEffect(() => {
    api.me().then(setMe, () => setMe(null));
  }, []);
  useEffect(() => {
    if (me) void reloadPhotos();
    else setPhotos([]);
  }, [me?.email, reloadPhotos]); // eslint-disable-line react-hooks/exhaustive-deps

  const value = useMemo(() => ({ me, photos, setMe, reloadPhotos }), [me, photos, reloadPhotos]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useSession(): Session {
  const s = useContext(Ctx);
  if (!s) throw new Error("useSession outside SessionProvider");
  return s;
}

/** The child's profile, with safe defaults while onboarding is incomplete. */
export function useChild() {
  const { me } = useSession();
  return me?.child ?? { id: "", name: "your child", pronoun: "he" as const, level: "medium" as const };
}
