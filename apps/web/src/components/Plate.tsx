/* eslint-disable @next/next/no-img-element */
/** Book-style illustrated plate with an honest caption. */
export default function Plate({ src, alt, caption }: { src: string; alt: string; caption: string }) {
  return (<figure className="my-8 mx-auto max-w-2xl">
    <div className="border border-rule p-4 bg-[color:var(--paper)]"><img src={src} alt={alt} className="w-full h-auto" loading="lazy" /></div>
    <figcaption className="text-sm italic mt-2 text-center opacity-80">{caption}</figcaption>
  </figure>);
}
export const DZONG_ART: Record<string, string> = {
  "punakha-dzong": "/art/punakha-dzong.svg", "trongsa-dzong": "/art/trongsa-dzong.svg", "simtokha-dzong": "/art/simtokha-dzong.svg",
};
export const ART_CAPTION = "Stylised facade study from supplied artwork, based on public visual references. Not a surveyed elevation or exact tracing.";
