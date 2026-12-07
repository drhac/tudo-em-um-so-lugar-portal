"use client";

import { useState } from "react";

type Artwork = {
  title: string;
  image: string;
  alt: string;
  credit: string;
  source: string;
  license?: string;
};

const artworks: Record<string, Artwork> = {
  "elementos-das-artes-visuais": {
    title: "A noite estrelada — Vincent van Gogh",
    image: "https://upload.wikimedia.org/wikipedia/commons/a/a7/The_Starry_Night.jpg",
    alt: "Fotografia da pintura A noite estrelada, de Vincent van Gogh",
    credit: "Fotografia: AIKATERINI PAPOUTSA",
    source: "https://commons.wikimedia.org/wiki/File:The_Starry_Night.jpg",
    license: "https://creativecommons.org/licenses/by-sa/4.0/",
  },
  "renascimento-e-barroco": {
    title: "Mona Lisa — Leonardo da Vinci",
    image: "https://upload.wikimedia.org/wikipedia/commons/6/6a/Mona_Lisa.jpg",
    alt: "Mona Lisa, pintura de Leonardo da Vinci",
    credit: "Reprodução: Musée du Louvre; domínio público",
    source: "https://commons.wikimedia.org/wiki/File:Mona_Lisa.jpg",
  },
  "leitura-de-obras": {
    title: "Mona Lisa — Leonardo da Vinci",
    image: "https://upload.wikimedia.org/wikipedia/commons/6/6a/Mona_Lisa.jpg",
    alt: "Mona Lisa, pintura de Leonardo da Vinci",
    credit: "Reprodução: Musée du Louvre; domínio público",
    source: "https://commons.wikimedia.org/wiki/File:Mona_Lisa.jpg",
  },
  "arte-brasileira": {
    title: "Tarsila do Amaral, cerca de 1925",
    image: "https://upload.wikimedia.org/wikipedia/commons/f/f6/Tarsila_do_Amaral%2C_ca._1925.jpg",
    alt: "Retrato de Tarsila do Amaral",
    credit: "Fotógrafo desconhecido; Biblioteca Mário de Andrade; domínio público",
    source: "https://commons.wikimedia.org/wiki/File:Tarsila_do_Amaral,_ca._1925.jpg",
  },
};

export function ArtworkFigure({ slug }: { slug: string }) {
  const [failed, setFailed] = useState(false);
  const a = artworks[slug];
  if (!a || failed) return null;

  return (
    <figure className="w-full overflow-hidden rounded-xl border border-line bg-surface-2">
      <img
        src={a.image}
        alt={a.alt}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="max-h-[32rem] w-full object-contain"
      />
      <figcaption className="px-5 py-4 text-sm text-text-soft">
        <strong className="block text-text">{a.title}</strong>
        <span>{a.credit} · </span>
        <a
          href={a.source}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
        >
          Wikimedia Commons
        </a>
        {a.license ? (
          <>
            {" · "}
            <a
              href={a.license}
              target="_blank"
              rel="noopener noreferrer"
              className="underline"
            >
              CC BY-SA 4.0
            </a>
            {" · sem alterações"}
          </>
        ) : null}
      </figcaption>
    </figure>
  );
}
