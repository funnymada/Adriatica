import { useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useGSAP } from "@gsap/react";
import "./HeroScrollLavorazioni.css";

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP);

export type HeroStat = { value: number; suffix?: string; label: string };

/**
 * Una delle tre schermate dello scrollytelling.
 * Le props delle isole Astro vengono serializzate in JSON, quindi il testo
 * evidenziato non può essere JSX: si passa a parte in `mark`.
 */
export type HeroScene = { title: string; mark?: string; lead?: string };

export type HeroScrollProps = {
  /** URL dell'immagine di sfondo (es. `capannone.src` da un import di Astro) */
  image: string;
  imageAlt?: string;
  /** Lunghezza dello scroll "bloccato", in percentuale dell'altezza schermo */
  scrollLength?: number;
  /** Le tre scene, nell'ordine in cui compaiono */
  scenes?: [HeroScene, HeroScene, HeroScene];
  stats?: HeroStat[];
  ctaLabel?: string;
  ctaHref?: string;
};

const defaultScenes: [HeroScene, HeroScene, HeroScene] = [
  {
    title: "Ogni metro",
    mark: "lavora.",
    lead: "Spazi industriali progettati per crescere con la tua produzione.",
  },
  {
    title: "Luce naturale. Campate libere.",
    mark: "Zero ostacoli.",
    lead: "Lucernari continui e pilastri a passo largo: la logistica decide il layout, non la struttura.",
  },
  { title: "Pronto", mark: "da domani." },
];

const defaultStats: HeroStat[] = [
  { value: 24000, suffix: " m²", label: "superficie coperta" },
  { value: 12, suffix: " m", label: "altezza utile sotto trave" },
  { value: 48, label: "baie di carico" },
];

const fmt = new Intl.NumberFormat("it-IT");

export default function HeroScroll({
  image,
  imageAlt = "Capannone industriale vuoto con pilastri in acciaio e file di lucernari",
  scrollLength = 400,
  scenes: sceneData = defaultScenes,
  stats = defaultStats,
  ctaLabel = "Prenota un sopralluogo →",
  ctaHref = "#contatti",
}: HeroScrollProps) {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();

      // Animazione completa solo se l'utente non ha chiesto meno movimento
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        root.current?.classList.add("is-animated");

        // Spezza i testi in parole. Ogni blocco è identificato da data-split
        // ("t0", "l0", …) invece che dalla posizione: così una scena senza
        // occhiello o senza testo non sfasa la coreografia.
        const splits = new Map<string, SplitText>();
        q("[data-split]").forEach((el) => {
          const key = (el as HTMLElement).dataset.split!;
          splits.set(key, new SplitText(el, { type: "words", wordsClass: "hs-w" }));
        });
        const words = (key: string) => splits.get(key)?.words ?? [];

        const scenes = q(".hs-scene");
        const counters = q<HTMLElement>("[data-count]");
        const nums = q(".hs-num");
        const cta = q(".hs-cta");

        gsap.set(scenes.slice(1), { autoAlpha: 0 });
        gsap.set([...splits.values()].flatMap((s) => s.words), {
          autoAlpha: 0, yPercent: 60, filter: "blur(8px)",
        });
        gsap.set([...nums, ...cta], { autoAlpha: 0, y: 24 });
        counters.forEach((el) => (el.textContent = "0" + (el.dataset.suffix ?? "")));
        // Il CSS nasconde il titolo finché GSAP non è pronto (niente flash all'idratazione)
        gsap.set(q(".hs-h1"), { visibility: "visible" });

        // Titolo d'apertura: entra all'idratazione, non allo scroll
        gsap.to(words("t0"), {
          autoAlpha: 1, yPercent: 0, filter: "blur(0px)",
          duration: 0.9, stagger: 0.08, ease: "power3.out", delay: 0.15,
        });

        const wordsIn = { autoAlpha: 1, yPercent: 0, filter: "blur(0px)", stagger: 0.12, duration: 0.6, ease: "power2.out" };
        const sceneOut = { autoAlpha: 0, y: -40, duration: 0.5, ease: "power1.in" };

        const tl = gsap.timeline({
          defaults: { ease: "none" },
          scrollTrigger: {
            trigger: root.current,
            start: "top top",
            end: `+=${scrollLength}%`,
            pin: q(".hs-stage")[0],
            pinSpacing: true,
            scrub: 0.6,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        // Sfondo: avanzamento nella navata, luce in fondo, barra di progresso
        tl.to(q(".hs-photo"), { scale: 1.45, duration: 10 }, 0)
          .to(q(".hs-glow"), { opacity: 0.9, duration: 10 }, 0)
          .to(q(".hs-rail i"), { scaleY: 1, duration: 10 }, 0);

        // Scena 1
        tl.to(words("l0"), wordsIn, 0.4)
          .to(scenes[0], sceneOut, 3.2);

        // Scena 2
        tl.to(scenes[1], { autoAlpha: 1, duration: 0.01 }, 3.7)
          .to(words("t1"), wordsIn, 3.8)
          .to(words("l1"), { ...wordsIn, stagger: 0.06 }, 5)
          .to(scenes[1], sceneOut, 6.4);

        // Scena 3: titolo, contatori, CTA
        tl.to(scenes[2], { autoAlpha: 1, duration: 0.01 }, 6.9)
          .to(words("t2"), wordsIn, 7);
        nums.forEach((n, i) => {
          const el = counters[i];
          const obj = { v: 0 };
          const at = 7.6 + i * 0.4;
          tl.to(n, { autoAlpha: 1, y: 0, duration: 0.7, ease: "power2.out" }, at).to(
            obj,
            {
              v: Number(el.dataset.count),
              duration: 0.9,
              ease: "power1.out",
              onUpdate: () => {
                el.textContent = fmt.format(Math.round(obj.v)) + (el.dataset.suffix ?? "");
              },
            },
            at
          );
        });
        tl.to(cta, { autoAlpha: 1, y: 0, duration: 0.6, ease: "power2.out" }, 9.2);

        return () => {
          splits.forEach((s) => s.revert());
          root.current?.classList.remove("is-animated");
        };
      });

      return () => mm.revert();
    },
    { scope: root, dependencies: [scrollLength] }
  );

  return (
    /* data-tone="dark": fa virare al chiaro il logo della nav e l'HUD
       mentre ci passano sopra (vedi components/Nav.astro). */
    <header ref={root} className="hs-root" data-tone="dark">
      <div className="hs-stage">
        <div
          className="hs-photo"
          role="img"
          aria-label={imageAlt}
          style={{ backgroundImage: `url(${image})` }}
        />
        <div className="hs-glow" />
        <div className="hs-shade" />

        <div className="hs-copy">
          {sceneData.map((s, i) => (
            <div className="hs-scene" key={i}>
              {i === 0 ? (
                <h1 className="hs-h hs-h1" data-split="t0">
                  {s.title} {s.mark && <span className="hs-mk">{s.mark}</span>}
                </h1>
              ) : (
                <h2 className="hs-h hs-h2" data-split={`t${i}`}>
                  {s.title} {s.mark && <span className="hs-mk">{s.mark}</span>}
                </h2>
              )}

              {s.lead && (
                <p className="hs-lead" data-split={`l${i}`}>
                  {s.lead}
                </p>
              )}

              {i === 2 && (
                <>
                  <div className="hs-nums">
                    {stats.map((st) => (
                      <div className="hs-num" key={st.label}>
                        <strong data-count={st.value} data-suffix={st.suffix ?? ""}>
                          {fmt.format(st.value)}
                          {st.suffix}
                        </strong>
                        <span>{st.label}</span>
                      </div>
                    ))}
                  </div>
                  <a className="hs-cta" href={ctaHref}>
                    {ctaLabel}
                  </a>
                </>
              )}
            </div>
          ))}
        </div>

        <div className="hs-rail" aria-hidden="true"><i /></div>
      </div>
    </header>
  );
}
