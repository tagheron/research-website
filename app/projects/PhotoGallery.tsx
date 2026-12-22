"use client";

import { useEffect, useRef, useState } from "react";
import type { Photo } from "./travel";

// Project photos are user-supplied in arbitrary dimensions. Keep their originals
// accessible and use native lazy-loaded thumbnails without requiring an image service.
/* eslint-disable @next/next/no-img-element */

export default function PhotoGallery({ photos, title }: { photos: Photo[]; title: string }) {
  const [index, setIndex] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const openedFrom = useRef<HTMLButtonElement | null>(null);
  const photo = index === null ? null : photos[index];

  useEffect(() => {
    const element = dialog.current;
    if (index !== null && element && !element.open) element.showModal();
  }, [index]);

  function close() { dialog.current?.close(); }
  function move(step: number) {
    setIndex(current => current === null ? null :
      (current + step + photos.length) % photos.length);
  }

  if (!photos.length) return null;

  return (
    <>
      <div className="photo-grid">
        {photos.map((item, i) => (
          <figure key={item.src}>
            <button
              className="photo-thumbnail"
              type="button"
              aria-label={"View photo " + (i + 1) + ": " + item.alt}
              onClick={event => { openedFrom.current = event.currentTarget; setIndex(i); }}
            >
              <img src={item.src} alt={item.alt} loading="lazy" decoding="async" />
            </button>
            {item.caption && <figcaption>{item.caption}</figcaption>}
          </figure>
        ))}
      </div>
      <dialog
        ref={dialog}
        className="photo-dialog"
        aria-label={title + " photos"}
        onClose={() => { setIndex(null); openedFrom.current?.focus(); }}
        onClick={event => { if (event.target === event.currentTarget) close(); }}
        onKeyDown={event => {
          if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
            event.preventDefault();
            move(event.key === "ArrowLeft" ? -1 : 1);
          }
        }}
      >
        {photo && index !== null && (
          <div className="photo-dialog-content">
            <div className="photo-toolbar">
              <span>{title} · {index + 1} / {photos.length}</span>
              <button type="button" onClick={close}>Close</button>
            </div>
            <div className="photo-large">
              <img src={photo.src} alt={photo.alt} />
            </div>
            <div className="photo-controls">
              <button type="button" disabled={photos.length < 2} onClick={() => move(-1)} aria-label="Previous photo">←</button>
              <p className="photo-caption" aria-live="polite">{photo.caption || <a href={photo.src} target="_blank" rel="noreferrer">Open original</a>}</p>
              <button type="button" disabled={photos.length < 2} onClick={() => move(1)} aria-label="Next photo">→</button>
            </div>
          </div>
        )}
      </dialog>
    </>
  );
}
