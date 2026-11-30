/* eslint-disable @next/next/no-img-element */
import type { Photo } from "@/lib/photos";
/** A real, credited photograph. Always shows photographer, licence and the Commons page; never rendered without them. */
export default function PhotoFigure({ photo, alt, className = "" }: { photo: Photo; alt: string; className?: string }) {
  return (<figure className={className}>
    <img src={photo.file} alt={alt} loading="lazy" decoding="async" className="w-full h-auto block" />
    <figcaption className="text-[11px] leading-snug mt-1.5 opacity-80">Present-day photograph. {photo.author ?? "Unknown"} · <a className="underline" href={photo.pageUrl} rel="noreferrer noopener">{photo.licence}</a> via Wikimedia Commons</figcaption>
  </figure>);
}
