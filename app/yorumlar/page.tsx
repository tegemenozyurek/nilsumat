"use client";

import type { ChangeEventHandler, FormEvent, InvalidEvent } from "react";
import { useEffect, useState } from "react";
import {
  equalTo,
  onValue,
  orderByChild,
  push,
  query,
  ref,
} from "firebase/database";
import { Header } from "@/components/Header";
import { db, ROOT } from "@/lib/firebase";

type Yorum = {
  id: string;
  veli: string;
  yorum: string;
  createdAt: number;
};

const formatTarih = (ms: number) =>
  new Date(ms).toLocaleDateString("tr-TR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const SINIF_LABELS: Record<string, string> = {
  ortaokul: "Ortaokul",
  lgs: "LGS Hazırlık",
  tyt: "TYT",
  ayt: "AYT",
};

export default function YorumlarPage() {
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">(
    "idle",
  );
  const [yorumlar, setYorumlar] = useState<Yorum[] | null>(null);

  useEffect(() => {
    const q = query(
      ref(db, `${ROOT}/reviews`),
      orderByChild("approved"),
      equalTo(true),
    );
    return onValue(
      q,
      (snap) => {
        const list: Yorum[] = [];
        snap.forEach((child) => {
          const v = child.val();
          list.push({
            id: child.key!,
            veli: v.veli,
            yorum: v.yorum,
            createdAt: v.createdAt,
          });
        });
        list.sort((a, b) => b.createdAt - a.createdAt);
        setYorumlar(list);
      },
      () => setYorumlar([]),
    );
  }, []);

  type Validatable =
    | HTMLInputElement
    | HTMLSelectElement
    | HTMLTextAreaElement;

  const clearNativeValidity = (e: FormEvent<Validatable>) => {
    e.currentTarget.setCustomValidity("");
  };

  const clearSelectValidity: ChangeEventHandler<HTMLSelectElement> = (e) => {
    e.currentTarget.setCustomValidity("");
  };

  const setTurkishRequiredMessage = (
    e: InvalidEvent<Validatable>,
    emptyMessage: string,
  ) => {
    const el = e.currentTarget;
    if (el.validity.valueMissing) {
      el.setCustomValidity(emptyMessage);
      return;
    }
    if (el.validity.typeMismatch) {
      el.setCustomValidity("Lütfen geçerli bir değer girin.");
      return;
    }
    el.setCustomValidity("");
  };

  return (
    <>
      <Header />
      <main className="min-h-screen bg-gradient-to-b from-rose-50 to-white pb-16 pt-20">
        {/* Başlık ve açıklama */}
        <section className="mx-auto mt-10 max-w-6xl px-4 md:mt-14 md:px-8">
          <h1 className="text-2xl font-semibold text-rose-950 md:text-3xl">
            Öğrenci ve Veli Yorumları
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-rose-900/85 md:text-base">
            Öğrencilerim ve velilerimden gelen geri bildirimler. Her öğrencinin
            başarısı benim için en büyük motivasyon kaynağı.
          </p>
        </section>

        {/* Yorumlar (sol) + form (sağ) */}
        <section className="mx-auto mt-8 max-w-6xl px-4 md:mt-10 md:px-8">
          <div className="grid gap-8 md:grid-cols-2 md:items-start lg:gap-10">
            <div className="flex min-w-0 flex-col gap-6">
              {yorumlar === null && (
                <p className="text-sm text-rose-900/60">Yorumlar yükleniyor...</p>
              )}
              {yorumlar?.length === 0 && (
                <p className="text-sm text-rose-900/60">
                  Henüz yayınlanmış yorum yok. İlk yorumu siz bırakın!
                </p>
              )}
              {yorumlar?.map((yorum) => (
                <article
                  key={yorum.id}
                  className="rounded-2xl border border-rose-100 bg-white/95 p-5 shadow-sm"
                >
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="flex-1">
                      <h3 className="text-sm font-semibold text-rose-950 md:text-base">
                        {yorum.veli}
                      </h3>
                    </div>
                    <span className="text-[10px] text-rose-400 md:text-xs">
                      {formatTarih(yorum.createdAt)}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-rose-900/80 md:text-sm">
                    "{yorum.yorum}"
                  </p>
                </article>
              ))}
            </div>

            <article className="min-w-0 rounded-2xl border border-rose-100 bg-white/95 p-5 shadow-sm md:p-6 lg:sticky lg:top-24">
              <h2 className="text-lg font-semibold text-rose-950 md:text-xl">
                Yorum Bırakın
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-rose-900/80 md:text-sm">
                Derslerimiz hakkındaki görüşlerinizi paylaşmak ister misiniz?
                Yorumunuz onaylandıktan sonra bu sayfada yayınlanacaktır.
              </p>

              <form
                lang="tr"
                className="mt-4 space-y-3 text-xs md:text-sm"
                onSubmit={async (e) => {
                  e.preventDefault();
                  const form = e.currentTarget;
                  const fd = new FormData(form);
                  const veli = String(fd.get("veli") ?? "").trim();
                  const ogrenci = String(fd.get("ogrenci") ?? "").trim();
                  const sinifKey = String(fd.get("sinif") ?? "").trim();
                  const yorum = String(fd.get("yorum") ?? "").trim();

                  const sinifLabel =
                    SINIF_LABELS[sinifKey] ?? (sinifKey || "");

                  setStatus("sending");
                  try {
                    await push(ref(db, `${ROOT}/reviews`), {
                      veli,
                      ogrenci,
                      sinif: sinifLabel,
                      yorum,
                      createdAt: Date.now(),
                      approved: false,
                    });
                    form.reset();
                    setStatus("sent");
                  } catch {
                    setStatus("error");
                  }
                }}
              >
                <div>
                  <label className="block text-[11px] font-medium text-rose-900/90 md:text-xs">
                    Veli Adı Soyadı
                  </label>
                  <input
                    type="text"
                    name="veli"
                    required
                    onInvalid={(e) =>
                      setTurkishRequiredMessage(
                        e,
                        "Lütfen veli adı ve soyadını yazın.",
                      )
                    }
                    onInput={clearNativeValidity}
                    className="mt-1 w-full rounded-lg border border-rose-100 bg-white px-3 py-2 text-sm text-rose-950 shadow-sm outline-none ring-0 focus:border-pink-300 focus:ring-2 focus:ring-pink-100"
                  />
                </div>

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-[11px] font-medium text-rose-900/90 md:text-xs">
                    Öğrenci Adı
                  </label>
                  <input
                    type="text"
                    name="ogrenci"
                    required
                      onInvalid={(e) =>
                        setTurkishRequiredMessage(
                          e,
                          "Lütfen öğrenci adını yazın.",
                        )
                      }
                      onInput={clearNativeValidity}
                    className="mt-1 w-full rounded-lg border border-rose-100 bg-white px-3 py-2 text-sm text-rose-950 shadow-sm outline-none ring-0 focus:border-pink-300 focus:ring-2 focus:ring-pink-100"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-medium text-rose-900/90 md:text-xs">
                    Sınıf / Seviye
                  </label>
                  <select
                    name="sinif"
                    className="mt-1 w-full rounded-lg border border-rose-100 bg-white px-3 py-2 text-sm text-rose-950 shadow-sm outline-none ring-0 focus:border-pink-300 focus:ring-2 focus:ring-pink-100"
                    defaultValue=""
                    required
                      onInvalid={(e) =>
                        setTurkishRequiredMessage(
                          e,
                          "Lütfen sınıf veya seviye seçin.",
                        )
                      }
                      onChange={clearSelectValidity}
                  >
                    <option value="" disabled>
                      Seçiniz
                    </option>
                    <option value="ortaokul">Ortaokul</option>
                    <option value="lgs">LGS Hazırlık</option>
                    <option value="tyt">TYT</option>
                    <option value="ayt">AYT</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-rose-900/90 md:text-xs">
                  Yorumunuz
                </label>
                <textarea
                  rows={4}
                  name="yorum"
                  required
                    onInvalid={(e) =>
                      setTurkishRequiredMessage(e, "Lütfen yorumunuzu yazın.")
                    }
                    onInput={clearNativeValidity}
                  className="mt-1 w-full resize-none rounded-lg border border-rose-100 bg-white px-3 py-2 text-sm text-rose-950 shadow-sm outline-none ring-0 focus:border-pink-300 focus:ring-2 focus:ring-pink-100"
                  placeholder="Derslerimiz hakkındaki görüşlerinizi paylaşın..."
                />
              </div>

              <button
                type="submit"
                disabled={status === "sending"}
                className="mt-1 inline-flex w-full items-center justify-center rounded-full bg-pink-500 px-4 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-pink-600 disabled:opacity-60 md:text-sm"
              >
                {status === "sending" ? "Gönderiliyor..." : "Gönder"}
              </button>
              </form>

              {status === "sent" && (
                <div
                  role="status"
                  className="mt-3 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs text-emerald-800 shadow-sm md:text-sm"
                >
                  <p className="font-semibold">Yorumunuz gönderildi! 💌</p>
                  <p className="mt-1">
                    Teşekkür ederim. Yorumunuz incelemeye alındı ve
                    onaylandıktan sonra bu sayfada yayınlanacaktır.
                  </p>
                </div>
              )}
              {status === "error" && (
                <div
                  role="alert"
                  className="mt-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800 shadow-sm md:text-sm"
                >
                  Yorumunuz gönderilemedi. Lütfen biraz sonra tekrar deneyin.
                </div>
              )}
            </article>
          </div>
        </section>
      </main>

      <footer className="border-t border-slate-200 bg-white/95">
        <div className="mx-auto flex max-w-6xl items-center justify-center px-4 py-4 text-[11px] text-slate-600 md:px-8">
          © 2026 Nilsu Uğurlu • Matematik Öğretmeni
        </div>
      </footer>
    </>
  );
}
