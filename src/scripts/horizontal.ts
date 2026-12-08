/**
 * Scroll orizzontale a pagina intera + animazioni guidate dallo scroll.
 *
 * Ispirato a https://demos.gsap.com/demo/horizontal-text/ ma applicato
 * all'intero layout: lo scroll verticale (smussato da Lenis) diventa una
 * traslazione X del track, e ogni elemento interno si anima usando
 * `containerAnimation`, cioè "sa" quando entra nel viewport orizzontale.
 *
 * Attributi disponibili sugli elementi:
 *   data-split="chars|words|lines"  testo che sale lettera per lettera
 *   data-reveal                      dissolvenza + salita
 *   data-clip                        rivelazione con maschera da sinistra
 *   data-speed="0.3"                 parallasse (scrub) rispetto al pannello
 *   data-marquee                     testo gigante che scorre (anche su mobile)
 *   data-spin="180"                  rotazione (scrub) in gradi
 *   data-count="1200"                contatore numerico
 *   data-delay="0.2"                 ritardo (per split/reveal)
 */
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);

/* ---------- Lenis: smooth scroll sincronizzato col ticker GSAP ---------- */
const lenis = new Lenis({ lerp: 0.09 });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add((t) => lenis.raf(t * 1000));
gsap.ticker.lagSmoothing(0);

const wrap = document.querySelector<HTMLElement>('[data-hscroll]');
const track = wrap?.querySelector<HTMLElement>('[data-track]') ?? null;
const bar = document.querySelector<HTMLElement>('[data-progress]');
const hint = document.querySelector<HTMLElement>('[data-hint]');

let hTween: gsap.core.Tween | null = null;
const distance = () => (track ? Math.max(0, track.scrollWidth - window.innerWidth) : 0);

function emit(x: number, progress: number) {
	window.dispatchEvent(new CustomEvent('hscroll', { detail: { x, progress, horizontal: !!hTween } }));
}

/** L'elemento sta nel primo schermo? (allora si anima subito, senza trigger) */
function inFirstScreen(el: Element) {
	const r = el.getBoundingClientRect();
	if (hTween) {
		const panel = el.closest('.panel') as HTMLElement | null;
		return !!panel && panel.offsetLeft < window.innerWidth * 0.5;
	}
	return r.top + window.scrollY < window.innerHeight * 0.85;
}

/** Config ScrollTrigger che funziona sia in orizzontale che in verticale. */
function st(el: Element, extra: ScrollTrigger.Vars = {}, edge = 0.88): ScrollTrigger.Vars | undefined {
	if (inFirstScreen(el)) return undefined;
	const pct = `${Math.round(edge * 100)}%`;
	return hTween
		? { trigger: el, containerAnimation: hTween, start: `left ${pct}`, ...extra }
		: { trigger: el, start: `top ${pct}`, ...extra };
}

const $$ = <T extends HTMLElement = HTMLElement>(sel: string) => Array.from(document.querySelectorAll<T>(sel));
const panelOf = (el: HTMLElement) => (el.closest('.panel') as HTMLElement) ?? el.parentElement!;

function initAnimations() {
	const once = { toggleActions: 'play none none reverse' };

	// Testo diviso: caratteri che emergono dalla riga, come nella demo GSAP
	$$('[data-split]').forEach((el) => {
		const type = (el.dataset.split || 'chars') as 'chars' | 'words' | 'lines';
		const split = SplitText.create(el, {
			type: type === 'lines' ? 'lines' : `${type},lines`,
			mask: 'lines',
			linesClass: 'split-line',
		});
		const targets = type === 'lines' ? split.lines : type === 'words' ? split.words : split.chars;
		gsap.from(targets, {
			yPercent: 115,
			rotate: type === 'chars' ? 7 : 0,
			duration: 1.15,
			ease: 'expo.out',
			stagger: type === 'chars' ? 0.022 : type === 'words' ? 0.05 : 0.09,
			delay: Number(el.dataset.delay || 0),
			scrollTrigger: st(el, once),
		});
	});

	$$('[data-reveal]').forEach((el) => {
		gsap.from(el, {
			y: 44,
			autoAlpha: 0,
			duration: 1.1,
			ease: 'power3.out',
			delay: Number(el.dataset.delay || 0),
			scrollTrigger: st(el, once),
		});
	});

	$$('[data-clip]').forEach((el) => {
		gsap.fromTo(
			el,
			{ clipPath: 'inset(0% 100% 0% 0%)' },
			{
				clipPath: 'inset(0% 0% 0% 0%)',
				duration: 1.5,
				ease: 'expo.inOut',
				scrollTrigger: st(el, once, 0.82),
			},
		);
	});

	// Parallasse: in orizzontale sposta su X, in verticale su Y
	$$('[data-speed]').forEach((el) => {
		const s = parseFloat(el.dataset.speed || '0.2');
		const panel = panelOf(el);
		if (hTween) {
			gsap.fromTo(
				el,
				{ x: () => window.innerWidth * s * 0.5 },
				{
					x: () => -window.innerWidth * s * 0.5,
					ease: 'none',
					scrollTrigger: {
						trigger: panel,
						containerAnimation: hTween,
						start: 'left right',
						end: 'right left',
						scrub: true,
						invalidateOnRefresh: true,
					},
				},
			);
		} else {
			gsap.fromTo(
				el,
				{ y: 50 * s },
				{ y: -50 * s, ease: 'none', scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true } },
			);
		}
	});

	// Marquee: su mobile fa scorrere orizzontalmente le parole giganti
	$$('[data-marquee]').forEach((el) => {
		if (hTween) return; // su desktop si muove già col track (+ eventuale data-speed)
		const panel = panelOf(el);
		gsap.fromTo(
			el,
			{ x: 0 },
			{
				x: () => -(el.scrollWidth - panel.clientWidth),
				ease: 'none',
				scrollTrigger: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true, invalidateOnRefresh: true },
			},
		);
	});

	$$('[data-spin]').forEach((el) => {
		const deg = parseFloat(el.dataset.spin || '180');
		const panel = panelOf(el);
		gsap.fromTo(
			el,
			{ rotate: 0 },
			{
				rotate: deg,
				ease: 'none',
				scrollTrigger: hTween
					? { trigger: panel, containerAnimation: hTween, start: 'left right', end: 'right left', scrub: true }
					: { trigger: panel, start: 'top bottom', end: 'bottom top', scrub: true },
			},
		);
	});

	$$('[data-count]').forEach((el) => {
		const to = parseFloat(el.dataset.count || '0');
		const obj = { v: 0 };
		gsap.to(obj, {
			v: to,
			duration: 2,
			ease: 'power2.out',
			onUpdate: () => (el.textContent = Math.round(obj.v).toLocaleString('it-IT')),
			scrollTrigger: st(el, { toggleActions: 'play none none none' }),
		});
	});
}

/* ---------- Navigazione verso ancore (#contatti) dentro il track ---------- */
function scrollToTarget(target: HTMLElement, immediate = false) {
	if (hTween && track?.contains(target)) {
		const panel = (target.closest('.panel') as HTMLElement) ?? target;
		const trig = hTween.scrollTrigger!;
		const y = trig.start + Math.min(panel.offsetLeft, distance());
		lenis.scrollTo(y, { immediate, duration: 1.6, force: true });
	} else {
		lenis.scrollTo(target, { immediate, offset: -70, duration: 1.4, force: true });
	}
}

document.addEventListener('click', (e) => {
	const a = (e.target as HTMLElement).closest<HTMLAnchorElement>('a[href*="#"]');
	if (!a) return;
	const url = new URL(a.href, location.href);
	if (url.pathname !== location.pathname || !url.hash) return;
	const target = document.querySelector<HTMLElement>(url.hash);
	if (!target) return;
	e.preventDefault();
	document.querySelector('.nav')?.classList.remove('is-open');
	document.querySelector('.nav__toggle')?.setAttribute('aria-expanded', 'false');
	history.replaceState(null, '', url.hash);
	scrollToTarget(target);
});

/* ---------- Avvio (dopo i font, così SplitText misura le righe giuste) ---------- */
function init() {
	const mm = gsap.matchMedia();
	mm.add(
		{
			desktop: '(min-width: 900px) and (prefers-reduced-motion: no-preference)',
			mobile: '(max-width: 899px) and (prefers-reduced-motion: no-preference)',
			reduced: '(prefers-reduced-motion: reduce)',
		},
		(ctx) => {
			const { desktop, reduced } = ctx.conditions as Record<string, boolean>;

			if (desktop && wrap && track && wrap.dataset.mode !== 'vertical') {
				hTween = gsap.to(track, {
					x: () => -distance(),
					ease: 'none',
					scrollTrigger: {
						trigger: wrap,
						pin: true,
						scrub: true,
						start: 'top top',
						end: () => '+=' + distance(),
						invalidateOnRefresh: true,
						anticipatePin: 1,
						onUpdate(self) {
							if (bar) bar.style.transform = `scaleX(${self.progress})`;
							if (hint) hint.style.opacity = self.progress > 0.015 ? '0' : '1';
							emit(self.progress * distance(), self.progress);
						},
					},
				});
			} else {
				hTween = null;
				if (hint) hint.style.display = 'none';
				ScrollTrigger.create({
					start: 0,
					end: 'max',
					onUpdate: (self) => {
						if (bar) bar.style.transform = `scaleX(${self.progress})`;
						emit(window.scrollY, self.progress);
					},
				});
			}

			if (!reduced) initAnimations();
			emit(0, 0);

			return () => {
				hTween = null;
			};
		},
	);

	if (location.hash) {
		const target = document.querySelector<HTMLElement>(location.hash);
		if (target) requestAnimationFrame(() => scrollToTarget(target, true));
	}
}

/* ---------- Avvio ----------
 * Niente loader: la pagina si vede subito. Lo script e' un modulo (quindi
 * differito, con il DOM gia' pronto) e costruisce scroll e animazioni al volo.
 * I webfont arrivano dopo, con font-display:swap: quando sono pronti le
 * misure dei testi cambiano, percio' si ricalcolano i trigger.
 */
const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

function start() {
	// Il browser ripristinerebbe la posizione di scroll: con le sezioni
	// "pinnate" conviene ripartire dall'alto, a meno di un'ancora esplicita.
	if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
	if (!location.hash) window.scrollTo(0, 0);

	init();
	// Stato, non solo evento: chi si monta dopo (es. la scena 3D, caricata
	// in idle) non puo' "perdere" il segnale perche' lo trova gia' scritto.
	document.documentElement.dataset.ready = '';
	window.dispatchEvent(new Event('site:ready'));

	const fonts: Promise<unknown> = (document as any).fonts?.ready ?? Promise.resolve();
	Promise.race([fonts, wait(2500)]).then(() => ScrollTrigger.refresh());
}

if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start, { once: true });
else start();
