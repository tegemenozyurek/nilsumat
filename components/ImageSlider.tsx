"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";
import { basePath } from "@/lib/config";

const images = [`${basePath}/slider1.png`, `${basePath}/slider2.png`, `${basePath}/slider3.png`];
const INTERVAL = 4500;

export function ImageSlider() {
  const [index, setIndex] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused) return;
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % images.length);
    }, INTERVAL);
    return () => clearInterval(id);
  }, [paused, index]);

  const go = (dir: number) =>
    setIndex((prev) => (prev + dir + images.length) % images.length);

  return (
    <div className="relative mx-auto w-full max-w-xs sm:max-w-sm md:max-w-md lg:max-w-full">
      {/* Arka plan dekoru */}
      <div
        aria-hidden="true"
        className="absolute -inset-3 -z-10 rotate-2 rounded-3xl bg-gradient-to-br from-rose-200/70 via-pink-100/60 to-amber-100/60 blur-[2px]"
      />

      <div
        className="group relative aspect-video overflow-hidden rounded-2xl border border-white/80 bg-white shadow-lg shadow-rose-200/60 ring-1 ring-rose-100"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
        aria-roledescription="carousel"
      >
        {images.map((src, i) => (
          <Image
            key={src}
            src={src}
            alt="Matematik öğretmeni Nilsu Uğurlu için tanıtım görseli"
            fill
            sizes="(max-width: 1024px) 448px, 40vw"
            className={`object-cover transition-all duration-1000 ease-out ${
              i === index ? "scale-100 opacity-100" : "scale-105 opacity-0"
            }`}
            priority={i === 0}
            aria-hidden={i !== index}
          />
        ))}

        {/* Alt gölge: noktaların okunması için */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-black/25 to-transparent" />

        {/* Oklar */}
        <button
          type="button"
          onClick={() => go(-1)}
          aria-label="Önceki görsel"
          className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-rose-700 opacity-0 shadow backdrop-blur transition hover:bg-white focus-visible:opacity-100 group-hover:opacity-100"
        >
          <FaChevronLeft className="h-3.5 w-3.5" />
        </button>
        <button
          type="button"
          onClick={() => go(1)}
          aria-label="Sonraki görsel"
          className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/80 text-rose-700 opacity-0 shadow backdrop-blur transition hover:bg-white focus-visible:opacity-100 group-hover:opacity-100"
        >
          <FaChevronRight className="h-3.5 w-3.5" />
        </button>

        {/* Noktalar */}
        <div className="absolute inset-x-0 bottom-3 flex justify-center gap-2">
          {images.map((src, i) => (
            <button
              key={src}
              type="button"
              onClick={() => setIndex(i)}
              aria-label={`${i + 1}. görsele git`}
              aria-current={i === index}
              className={`h-2 rounded-full transition-all duration-300 ${
                i === index ? "w-6 bg-white" : "w-2 bg-white/60 hover:bg-white/90"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
