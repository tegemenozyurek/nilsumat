"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  type User,
} from "firebase/auth";
import { onValue, ref, remove, update } from "firebase/database";
import { FaSignOutAlt, FaTrashAlt } from "react-icons/fa";
import { ADMIN_EMAIL, ROOT, auth, db } from "@/lib/firebase";

type Review = {
  id: string;
  veli: string;
  ogrenci?: string;
  sinif?: string;
  yorum: string;
  createdAt: number;
  approved: boolean;
};

type Application = {
  id: string;
  ogrenci: string;
  telefon: string;
  sinif?: string;
  saat?: string;
  gunler?: string;
  notlar?: string;
  createdAt: number;
  seen?: boolean;
};

const SINIF_LABELS: Record<string, string> = {
  ortaokul: "Ortaokul",
  lgs: "LGS Hazırlık",
  tyt: "TYT",
  ayt: "AYT",
};

const fmt = (ms: number) =>
  new Date(ms).toLocaleString("tr-TR", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

function toList<T>(val: Record<string, Omit<T, "id">> | null): T[] {
  if (!val) return [];
  return Object.entries(val)
    .map(([id, v]) => ({ id, ...v }) as T)
    .sort(
      (a, b) =>
        (b as { createdAt: number }).createdAt -
        (a as { createdAt: number }).createdAt,
    );
}

export default function AdminPage() {
  const [user, setUser] = useState<User | null | undefined>(undefined);

  useEffect(() => onAuthStateChanged(auth, setUser), []);

  return (
    <main className="min-h-screen bg-gradient-to-b from-rose-50 to-white px-4 py-10 md:px-8">
      {user === undefined ? (
        <p className="text-center text-sm text-rose-900/60">Yükleniyor...</p>
      ) : user && user.email === ADMIN_EMAIL ? (
        <Dashboard />
      ) : (
        <Login />
      )}
    </main>
  );
}

function Login() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const username = String(fd.get("username") ?? "").trim().toLowerCase();
    const password = String(fd.get("password") ?? "");
    if (username !== "admin") {
      setError("Kullanıcı adı veya şifre hatalı.");
      return;
    }
    setBusy(true);
    setError("");
    try {
      await signInWithEmailAndPassword(auth, ADMIN_EMAIL, password);
    } catch {
      setError("Kullanıcı adı veya şifre hatalı.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form
      onSubmit={onSubmit}
      className="mx-auto mt-16 w-full max-w-sm space-y-4 rounded-2xl border border-rose-100 bg-white p-6 shadow-sm"
    >
      <h1 className="text-xl font-semibold text-rose-950">Yönetim Paneli</h1>
      <label className="block text-xs font-medium text-rose-900/90">
        Kullanıcı adı
        <input
          name="username"
          autoComplete="username"
          required
          className="mt-1 w-full rounded-lg border border-rose-100 px-3 py-2 text-sm text-rose-950 outline-none focus:border-pink-300 focus:ring-2 focus:ring-pink-100"
        />
      </label>
      <label className="block text-xs font-medium text-rose-900/90">
        Şifre
        <input
          name="password"
          type="password"
          autoComplete="current-password"
          required
          className="mt-1 w-full rounded-lg border border-rose-100 px-3 py-2 text-sm text-rose-950 outline-none focus:border-pink-300 focus:ring-2 focus:ring-pink-100"
        />
      </label>
      {error && <p className="text-xs text-red-600">{error}</p>}
      <button
        type="submit"
        disabled={busy}
        className="w-full rounded-full bg-pink-500 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-pink-600 disabled:opacity-60"
      >
        {busy ? "Giriş yapılıyor..." : "Giriş yap"}
      </button>
    </form>
  );
}

function Switch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
        checked ? "bg-emerald-500" : "bg-slate-300"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${
          checked ? "translate-x-5" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

function Dashboard() {
  const [tab, setTab] = useState<"reviews" | "applications">("reviews");
  const [reviews, setReviews] = useState<Review[] | null>(null);
  const [apps, setApps] = useState<Application[] | null>(null);

  useEffect(() => {
    const u1 = onValue(ref(db, `${ROOT}/reviews`), (s) =>
      setReviews(toList<Review>(s.val())),
    );
    const u2 = onValue(ref(db, `${ROOT}/applications`), (s) =>
      setApps(toList<Application>(s.val())),
    );
    return () => {
      u1();
      u2();
    };
  }, []);

  const pending = reviews?.filter((r) => !r.approved).length ?? 0;
  const unseen = apps?.filter((a) => !a.seen).length ?? 0;

  const tabBtn = (key: typeof tab, text: string, badge: number) => (
    <button
      type="button"
      onClick={() => setTab(key)}
      className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-sm font-semibold transition ${
        tab === key ? "bg-white text-rose-700 shadow-sm" : "text-rose-900/60"
      }`}
    >
      {text}
      {badge > 0 && (
        <span className="rounded-full bg-pink-500 px-1.5 text-[11px] text-white">
          {badge}
        </span>
      )}
    </button>
  );

  return (
    <div className="mx-auto max-w-4xl">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-rose-950">Yönetim Paneli</h1>
        <button
          type="button"
          onClick={() => signOut(auth)}
          className="inline-flex items-center gap-2 rounded-full border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50"
        >
          <FaSignOutAlt /> Çıkış
        </button>
      </div>

      <div className="mt-6 inline-flex gap-1 rounded-full bg-rose-100/70 p-1">
        {tabBtn("reviews", "Yorumlar", pending)}
        {tabBtn("applications", "Ders Talepleri", unseen)}
      </div>

      {tab === "reviews" ? (
        <section className="mt-6 space-y-3">
          <p className="text-xs text-rose-900/70">
            Anahtarı açık olan yorumlar Yorumlar sayfasında görünür.
          </p>
          {reviews === null && <p className="text-sm">Yükleniyor...</p>}
          {reviews?.length === 0 && (
            <p className="text-sm text-rose-900/60">Henüz yorum yok.</p>
          )}
          {reviews?.map((r) => (
            <article
              key={r.id}
              className={`rounded-2xl border bg-white p-4 shadow-sm ${
                r.approved ? "border-emerald-200" : "border-rose-100"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-rose-950">{r.veli}</p>
                  <p className="text-xs text-rose-600">
                    {[r.ogrenci, r.sinif, fmt(r.createdAt)]
                      .filter(Boolean)
                      .join(" • ")}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`text-xs font-medium ${
                      r.approved ? "text-emerald-600" : "text-slate-500"
                    }`}
                  >
                    {r.approved ? "Yayında" : "Gizli"}
                  </span>
                  <Switch
                    checked={!!r.approved}
                    label="Yorumu sitede göster"
                    onChange={(v) =>
                      update(ref(db, `${ROOT}/reviews/${r.id}`), { approved: v })
                    }
                  />
                  <button
                    type="button"
                    aria-label="Yorumu sil"
                    onClick={() => {
                      if (confirm("Bu yorum kalıcı olarak silinsin mi?"))
                        remove(ref(db, `${ROOT}/reviews/${r.id}`));
                    }}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <FaTrashAlt />
                  </button>
                </div>
              </div>
              <p className="mt-2 whitespace-pre-line text-sm text-rose-900/85">
                {r.yorum}
              </p>
            </article>
          ))}
        </section>
      ) : (
        <section className="mt-6 space-y-3">
          {apps === null && <p className="text-sm">Yükleniyor...</p>}
          {apps?.length === 0 && (
            <p className="text-sm text-rose-900/60">Henüz ders talebi yok.</p>
          )}
          {apps?.map((a) => (
            <article
              key={a.id}
              className={`rounded-2xl border bg-white p-4 shadow-sm ${
                a.seen ? "border-rose-100 opacity-80" : "border-pink-300"
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-semibold text-rose-950">{a.ogrenci}</p>
                  <a
                    href={`tel:+90${a.telefon}`}
                    className="text-sm font-medium text-pink-600 hover:underline"
                  >
                    {a.telefon}
                  </a>
                  <p className="text-xs text-rose-600">{fmt(a.createdAt)}</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-slate-500">
                    {a.seen ? "Görüldü" : "Yeni"}
                  </span>
                  <Switch
                    checked={!!a.seen}
                    label="Görüldü olarak işaretle"
                    onChange={(v) =>
                      update(ref(db, `${ROOT}/applications/${a.id}`), {
                        seen: v,
                      })
                    }
                  />
                  <button
                    type="button"
                    aria-label="Talebi sil"
                    onClick={() => {
                      if (confirm("Bu talep kalıcı olarak silinsin mi?"))
                        remove(ref(db, `${ROOT}/applications/${a.id}`));
                    }}
                    className="text-slate-400 hover:text-red-600"
                  >
                    <FaTrashAlt />
                  </button>
                </div>
              </div>
              <dl className="mt-2 grid gap-x-4 gap-y-1 text-sm text-rose-900/85 sm:grid-cols-3">
                <div>
                  <dt className="text-[11px] text-rose-500">Seviye</dt>
                  <dd>{SINIF_LABELS[a.sinif ?? ""] ?? (a.sinif || "-")}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-rose-500">Saat</dt>
                  <dd>{a.saat || "-"}</dd>
                </div>
                <div>
                  <dt className="text-[11px] text-rose-500">Günler</dt>
                  <dd>{a.gunler || "-"}</dd>
                </div>
              </dl>
              {a.notlar && (
                <p className="mt-2 whitespace-pre-line text-sm text-rose-900/85">
                  {a.notlar}
                </p>
              )}
            </article>
          ))}
        </section>
      )}
    </div>
  );
}
