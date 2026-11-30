import type { Metadata } from "next";
import { Cormorant_Garamond, Source_Serif_4, Noto_Serif_Tibetan } from "next/font/google";
import Masthead from "@/components/Masthead";
import GlobalWorld from "@/components/world/GlobalWorld";
import Delight from "@/components/Delight";
import Backdrop from "@/components/backdrop/Backdrop";
import "./globals.css";

const display = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "600"], variable: "--font-cormorant" });
const body = Source_Serif_4({ subsets: ["latin"], variable: "--font-source" });
const tibetan = Noto_Serif_Tibetan({ weight: ["400", "600"], variable: "--font-tibetan", preload: false });

export const metadata: Metadata = {
  title: { default: "DRUK YUL — Through the Ages", template: "%s · DRUK YUL" },
  description: "The Land. The Legends. The Legacy. A living digital museum of Bhutanese history — draft research build.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${display.variable} ${body.variable} ${tibetan.variable}`}>
      <body>
        <a href="#main" className="skip">Skip to content</a>
        <GlobalWorld />
        <Backdrop />
        <Delight />
        <Masthead />
        <main id="main">{children}</main>
        <footer className="px-6 py-12 mt-24 text-center text-sm" style={{ background: "linear-gradient(180deg, transparent, rgba(5,5,8,.85))" }}>
          <hr className="hr-double max-w-3xl mx-auto mb-5" />
          <p className="max-w-2xl mx-auto italic opacity-80">Colophon — a draft research edition. Every record awaits editorial review; citations name works but page references are not yet verified. This archive does not claim to be complete, and Dzongkha beyond the title has not yet been reviewed.</p>
        </footer>
      </body>
    </html>
  );
}
