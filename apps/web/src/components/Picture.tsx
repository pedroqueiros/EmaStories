import { useState, type ReactNode } from "react";
import { useSession } from "../lib/session";

const S = { stroke: "#1E2A38", strokeWidth: 2.5, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function Avatar({ bg, head, body }: { bg: string; head: string; body: string }) {
  return (
    <svg viewBox="0 0 48 48" width="100%" height="100%" aria-hidden="true">
      <rect width="48" height="48" fill={bg} />
      <circle cx="24" cy="19" r="8" fill={head} />
      <path d="M8 48c0-10 7-15 16-15s16 5 16 15z" fill={body} />
    </svg>
  );
}

const Pict = ({ children }: { children: ReactNode }) => (
  <svg viewBox="0 0 48 48" width="72%" height="72%" aria-hidden="true">
    {children}
  </svg>
);

const Person = ({ fill }: { fill: string }) => (
  <Pict>
    <circle cx="24" cy="13" r="6" fill="#F3C9A4" {...S} />
    <path d="M12 42c0-9 5-15 12-15s12 6 12 15z" fill={fill} {...S} />
    <path d="M20 27l4 6 4-6" fill="#fff" {...S} />
  </Pict>
);

/** Placeholder art. Real pictograms come from ARASAAC (FR-6.1); personal photos are marked `photo`. */
const art: Record<string, { photo?: boolean; node: ReactNode }> = {
  child: { photo: true, node: <Avatar bg="#CFE0F5" head="#8FB1DD" body="#2C4A73" /> },
  mum: { photo: true, node: <Avatar bg="#F6D5D3" head="#E7A3A0" body="#7A3B38" /> },
  grandma: { photo: true, node: <Avatar bg="#E4DDF0" head="#B7A6D6" body="#5A4A82" /> },
  tomorrow_morning: {
    node: (
      <Pict>
        <circle cx="24" cy="24" r="8" fill="#F6C453" {...S} />
        <path d="M24 7v5M24 36v5M7 24h5M36 24h5M12 12l3.5 3.5M32.5 32.5L36 36M36 12l-3.5 3.5M15.5 32.5L12 36" fill="none" {...S} />
      </Pict>
    ),
  },
  dentist: { node: <Person fill="#DCEFEC" /> },
  person: { node: <Person fill="#EFE7D6" /> },
  go: {
    node: (
      <Pict>
        <circle cx="22" cy="9" r="4.5" fill="#fff" {...S} />
        <path d="M22 14v14M22 18l-8 6M22 18l9 4M22 28l-6 13M22 28l8 13" fill="none" {...S} />
        <path d="M34 10h8M39 7l3 3-3 3" fill="none" {...S} />
      </Pict>
    ),
  },
  chair: {
    node: (
      <Pict>
        <path d="M14 8v18h20M14 26v14M34 26v14" fill="none" {...S} />
        <path d="M12 26h24" fill="none" {...S} />
      </Pict>
    ),
  },
  dentist_chair: {
    node: (
      <Pict>
        <path d="M10 14l6-3 10 14h14" fill="#DCEFEC" {...S} />
        <path d="M12 26h22M20 26v13M34 26v13M14 39h26" fill="none" {...S} />
        <circle cx="12" cy="11" r="3" fill="#fff" {...S} />
      </Pict>
    ),
  },
  armchair: {
    node: (
      <Pict>
        <path d="M10 22c0-6 4-10 14-10s14 4 14 10v12H10z" fill="#F6D5D3" {...S} />
        <path d="M14 34v6M34 34v6" fill="none" {...S} />
      </Pict>
    ),
  },
  stool: {
    node: (
      <Pict>
        <ellipse cx="24" cy="18" rx="12" ry="4" fill="#FFF0D1" {...S} />
        <path d="M14 20l-3 20M34 20l3 20M24 22v18" fill="none" {...S} />
      </Pict>
    ),
  },
  sofa: {
    node: (
      <Pict>
        <path d="M8 26v-6c0-3 2-5 5-5h22c3 0 5 2 5 5v6" fill="#DCEFEC" {...S} />
        <path d="M6 26h36v10H6zM10 36v4M38 36v4" fill="#fff" {...S} />
      </Pict>
    ),
  },
  bench: {
    node: (
      <Pict>
        <path d="M8 22h32M8 28h32M12 28v12M36 28v12" fill="none" {...S} />
      </Pict>
    ),
  },
  afterwards: {
    node: (
      <Pict>
        <circle cx="24" cy="24" r="15" fill="#fff" {...S} />
        <path d="M24 14v10l7 4" fill="none" {...S} />
      </Pict>
    ),
  },
  home: {
    node: (
      <Pict>
        <path d="M6 22L24 8l18 14" fill="#F08A66" {...S} />
        <path d="M11 22v18h26V22" fill="#fff" {...S} />
        <path d="M21 40V29h6v11" fill="#DCEFEC" {...S} />
      </Pict>
    ),
  },
  school: {
    node: (
      <Pict>
        <path d="M6 20L24 8l18 12v20H6z" fill="#FFF0D1" {...S} />
        <path d="M20 40V28h8v12M14 24h4M30 24h4" fill="none" {...S} />
      </Pict>
    ),
  },
};

const fallback = (
  <Pict>
    <rect x="9" y="9" width="30" height="30" rx="6" fill="#EFE7D6" {...S} />
    <path d="M18 18h12M18 24h12M18 30h7" fill="none" {...S} />
  </Pict>
);

export function isPhoto(concept: string): boolean {
  return art[concept]?.photo === true;
}

interface Props {
  concept: string;
  label: string;
  size?: number;
  /** Decorative when the sentence is shown next to it (child view). */
  decorative?: boolean;
}

export function Picture({ concept, label, size = 104, decorative = true }: Props) {
  const { me, photos } = useSession();
  const [noPictogram, setNoPictogram] = useState(false);
  const [pictogramReady, setPictogramReady] = useState(false);
  // FR-6.4: personal photo by label, then an ARASAAC pictogram (via our server cache), then placeholder art.
  const want = concept === "child" ? me?.child?.name : concept.replace(/_/g, " ");
  const photo = want ? photos.find((p) => p.label.trim().toLowerCase() === want.toLowerCase()) : undefined;
  const a = art[concept];
  return (
    <div
      className="picture"
      style={{ width: size, height: size }}
      role={decorative ? undefined : "img"}
      aria-label={decorative ? undefined : label}
      aria-hidden={decorative ? true : undefined}
    >
      {photo ? (
        <img src={photo.url} alt="" width={size} height={size} style={{ objectFit: "cover", width: "100%", height: "100%" }} />
      ) : (
        <>
          {/* Placeholder art shows at once; the ARASAAC pictogram replaces it only after it has loaded. */}
          {a ? a.node : fallback}
          {!noPictogram && /^[a-z0-9_]{1,40}$/.test(concept) && (
            <img
              src={`/api/pictograms/${concept}`}
              alt=""
              width={size}
              height={size}
              onLoad={() => setPictogramReady(true)}
              onError={() => setNoPictogram(true)}
              style={{ position: "absolute", inset: 0, margin: "auto", objectFit: "contain", width: "86%", height: "86%", background: "#fff", opacity: pictogramReady ? 1 : 0 }}
            />
          )}
        </>
      )}
    </div>
  );
}
