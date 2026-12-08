# Legatoria Adriatica

Sito vetrina di **Legatoria Adriatica S.R.L.** — legatoria industriale e artigianale a Pesaro.
Costruito con [Astro](https://astro.build), GSAP (ScrollTrigger + SplitText), Lenis e Three.js.

## Comandi

Tutti i comandi si lanciano dalla radice del progetto:

| Comando           | Cosa fa                                          |
| :---------------- | :----------------------------------------------- |
| `npm install`     | Installa le dipendenze                           |
| `npm run dev`     | Dev server su `localhost:4321`                   |
| `npm run build`   | Build di produzione in `./dist/`                 |
| `npm run preview` | Anteprima della build                            |

Richiede Node >= 22.23.4.

## Struttura

```text
/
├── public/              # asset statici (favicon)
├── src/
│   ├── components/      # Panel, Figure, Nav, ContactPanel, BookScene
│   ├── data/site.ts     # contenuti e dati azienda (unica fonte di verità)
│   ├── layouts/         # Layout.astro (head, loader, nav, HUD)
│   ├── pages/           # home, chi-siamo, lavorazioni, partner
│   ├── scripts/         # horizontal.ts (scroll + animazioni), book.ts (scena 3D)
│   └── styles/          # global.css
├── astro.config.mjs
└── package.json
```

## Come funziona lo scroll

Le pagine sono composte da `<Panel>` dentro `<HorizontalScroll>`: su desktop i pannelli
scorrono in orizzontale (ScrollTrigger pinna la sezione), su mobile e con
`prefers-reduced-motion` tornano in verticale. Gli attributi `data-reveal`,
`data-split`, `data-speed` e `data-marquee` sono gestiti da `src/scripts/horizontal.ts`.

## Da completare

Testi e dati di contatto sono una base da validare con l'azienda. I punti aperti sono
raccolti in `src/data/site.ts` (vedi i `TODO`): indirizzo completo, telefono, email,
P.IVA ed elenco effettivo di lavorazioni e macchinari.
