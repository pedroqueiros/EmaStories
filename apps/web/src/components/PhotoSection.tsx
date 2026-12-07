import { useRef, useState } from "react";
import type { PhotoCategory } from "@emastories/shared";
import { t } from "../i18n";
import { api } from "../lib/api";
import { toUploadJpeg } from "../lib/resize";
import { useSession } from "../lib/session";

const labels = { people: "gallery.people", places: "gallery.places", activities: "gallery.activities" } as const;
const suggestionKey = { people: "photo.suggest.people", places: "photo.suggest.places", activities: "photo.suggest.activities" } as const;

/** Photos grouped by category with add and delete (FR-1.6, FR-8.2). Photos stay in the account, never go to the AI (FR-1.8). */
export function PhotoSection({ categories }: { categories: PhotoCategory[] }) {
  const { photos, reloadPhotos } = useSession();
  const file = useRef<HTMLInputElement>(null);
  const [adding, setAdding] = useState<PhotoCategory | null>(null);
  const [pending, setPending] = useState<File | null>(null);
  const [label, setLabel] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const start = (c: PhotoCategory) => {
    setAdding(c);
    setError("");
    file.current?.click();
  };
  const reset = () => { setAdding(null); setPending(null); setLabel(""); if (file.current) file.current.value = ""; };

  const save = async () => {
    if (!pending || !adding || !label.trim()) return;
    setBusy(true);
    setError("");
    try {
      await api.uploadPhoto(await toUploadJpeg(pending), label.trim(), adding);
      await reloadPhotos();
      reset();
    } catch (e) {
      setError(e instanceof Error ? e.message : t("error.photo"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack">
      <input ref={file} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) { setPending(f); setLabel(adding ? t(suggestionKey[adding]) : ""); } }} />
      {categories.map((c) => {
        const items = photos.filter((p) => p.category === c);
        return (
          <section key={c} aria-label={t(labels[c])}>
            <div className="section-head">
              <h2>{t(labels[c])}</h2>
              <button type="button" className="link-btn" onClick={() => start(c)}>{t("common.add")}<span className="sr-only"> {t(labels[c])}</span></button>
            </div>
            {items.length === 0 ? <p className="muted small">{t("gallery.empty")}</p> : (
              <div className="photo-row">
                {items.map((p) => (
                  <figure key={p.id} className="photo">
                    <div className="picture" style={{ width: 88, height: 88 }}><img src={p.url} alt={p.label} width={88} height={88} /></div>
                    <figcaption>{p.label}</figcaption>
                    <button type="button" className="link-btn danger" onClick={async () => { await api.deletePhoto(p.id); await reloadPhotos(); }}>
                      {t("common.delete")}<span className="sr-only"> {p.label}</span>
                    </button>
                  </figure>
                ))}
              </div>
            )}
          </section>
        );
      })}
      {pending && (
        <div className="card" role="group" aria-label={t("gallery.labelTitle")}>
          <label className="field">
            <span>{t("gallery.labelTitle")}</span>
            <input value={label} onChange={(e) => setLabel(e.target.value)} maxLength={40} autoFocus onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); void save(); } }} />
          </label>
          {error && <p className="err small" role="alert">{error}</p>}
          <div className="row">
            <button type="button" className="btn ghost grow" onClick={reset}>{t("common.cancel")}</button>
            <button type="button" className="btn primary grow" disabled={busy || !label.trim()} onClick={save}>{busy ? t("gallery.saving") : t("common.save")}</button>
          </div>
        </div>
      )}
    </div>
  );
}
