import { PageHero, ScrubText, Reveal } from "@/components/story";
export const metadata = { title: "About" };
export default function About() {
  return (<>
    <PageHero kicker="About" title="DRUK YUL — Through the Ages" lead="The Land. The Legends. The Legacy." />
    <div className="px-[7vw] pb-32 space-y-[22vh] [&>*]:max-w-3xl [&>*:nth-child(even)]:ml-auto">
      <ScrubText className="font-display text-4xl md:text-6xl leading-[1.15]" text="Bhutan calls itself Druk Yul — the land of the Thunder Dragon. This project is an attempt to let anyone travel through its history, slowly, and to know how we know." />
      <ScrubText className="font-display text-3xl md:text-5xl leading-[1.2]" text="Every record is classified: documented, disputed, tradition, legend. We never present a legend as a fact, and we say plainly when we do not know." />
      <ScrubText className="font-display text-3xl md:text-5xl leading-[1.2]" text="This is a draft. It is meant to be corrected and extended by Bhutanese historians, researchers and communities — and nothing is published without a human editor." />
      <Reveal className="panel max-w-2xl"><p className="dz text-4xl text-rubric" lang="dz">འབྲུག་ཡུལ།</p>
        <p className="mt-4">Not yet built: reviewed Dzongkha, a royal photographic gallery, researched district histories, and measured 3D reconstructions. See <a className="link" href="/methodology">Methodology</a> for exactly what exists today.</p>
        <p className="mt-4"><a className="btn" href="/contribute">Help correct it</a></p></Reveal>
    </div></>);
}
