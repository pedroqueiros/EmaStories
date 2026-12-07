import { getLocale, t } from "../i18n";
import type { Credentials, Me, PhotoCategory, PhotoDto, ProfileUpdate, Story } from "@emastories/shared";

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function call<T>(method: string, path: string, body?: BodyInit | object, headers: Record<string, string> = {}): Promise<T> {
  const lang = { "x-lang": getLocale() };
  const isObj = body !== undefined && !(body instanceof Blob) && typeof body !== "string";
  let res: Response;
  try {
    res = await fetch(path, {
      method,
      credentials: "same-origin",
      headers: isObj ? { "content-type": "application/json", ...lang, ...headers } : { ...lang, ...headers },
      body: isObj ? JSON.stringify(body) : (body as BodyInit | undefined),
    });
  } catch {
    throw new ApiError(0, t("error.network"));
  }
  const data = (await res.json().catch(() => ({}))) as { error?: string };
  if (!res.ok) throw new ApiError(res.status, data.error ?? t("common.error"));
  return data as T;
}

export const api = {
  me: () => call<Me>("GET", "/api/me"),
  signup: (c: Credentials) => call<Me>("POST", "/api/auth/signup", c),
  login: (c: Credentials) => call<Me>("POST", "/api/auth/login", c),
  logout: () => call<{ ok: true }>("POST", "/api/auth/logout"),
  updateProfile: (u: ProfileUpdate) => call<Me>("PUT", "/api/profile", u),
  photos: () => call<PhotoDto[]>("GET", "/api/photos"),
  uploadPhoto: (blob: Blob, label: string, category: PhotoCategory) =>
    call<PhotoDto>("POST", `/api/photos?${new URLSearchParams({ label, category })}`, blob, { "content-type": "image/jpeg" }),
  generateStory: (transcript: string) => call<Story>("POST", "/api/stories/generate", { transcript, language: getLocale() }),
  story: (id: string) => call<Story>("GET", `/api/stories/${id}`),
  deletePhoto: (id: string) => call<{ ok: true }>("DELETE", `/api/photos/${id}`),
};
