/**
 * Libro 3D (Three.js) per la landing: si apre e sfoglia le pagine
 * mentre l'utente scorre (evento `hscroll` emesso da horizontal.ts).
 * Tutte le texture sono disegnate su canvas: nessun asset esterno.
 */
import * as THREE from 'three';

const W = 3;
const H = 4.2;
const D = 0.5; // spessore blocco pagine
const T = 0.07; // spessore copertina
const PAGES = 6;

const C = {
	leather: '#7d2a1e',
	leatherDark: '#561b13',
	gold: '#c9a466',
	paper: '#f4eee2',
	paperEdge: '#e9e0cd',
	ink: '#1b1815',
};

function canvasTex(w: number, h: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
	const c = document.createElement('canvas');
	c.width = w;
	c.height = h;
	const g = c.getContext('2d')!;
	draw(g, w, h);
	const t = new THREE.CanvasTexture(c);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 8;
	return t;
}

function grain(g: CanvasRenderingContext2D, w: number, h: number, alpha = 0.06, n = 9000) {
	for (let i = 0; i < n; i++) {
		g.fillStyle = Math.random() > 0.5 ? `rgba(0,0,0,${alpha})` : `rgba(255,255,255,${alpha * 0.6})`;
		g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
	}
}

const coverTex = () =>
	canvasTex(1024, 1434, (g, w, h) => {
		const grd = g.createRadialGradient(w * 0.4, h * 0.35, 50, w * 0.5, h * 0.5, w);
		grd.addColorStop(0, C.leather);
		grd.addColorStop(1, C.leatherDark);
		g.fillStyle = grd;
		g.fillRect(0, 0, w, h);
		grain(g, w, h, 0.07, 26000);

		g.strokeStyle = C.gold;
		g.lineWidth = 3;
		g.strokeRect(60, 60, w - 120, h - 120);
		g.lineWidth = 1.5;
		g.strokeRect(80, 80, w - 160, h - 160);

		// fregio ad onde (l'Adriatico)
		g.lineWidth = 2.5;
		for (let r = 0; r < 3; r++) {
			g.beginPath();
			const y = h * 0.62 + r * 26;
			for (let x = 200; x <= w - 200; x += 4) {
				const yy = y + Math.sin((x / (w - 400)) * Math.PI * 6) * 9;
				x === 200 ? g.moveTo(x, yy) : g.lineTo(x, yy);
			}
			g.stroke();
		}

		g.fillStyle = C.gold;
		g.textAlign = 'center';
		g.font = '600 34px "Inter Tight", sans-serif';
		g.fillText('L E G A T O R I A', w / 2, h * 0.34);
		g.font = 'italic 300 150px Fraunces, serif';
		g.fillText('Adriatica', w / 2, h * 0.47);
		g.font = '500 26px "Inter Tight", sans-serif';
		g.fillText('P E S A R O', w / 2, h * 0.84);
	});

const spineTex = () =>
	canvasTex(128, 1434, (g, w, h) => {
		g.fillStyle = C.leatherDark;
		g.fillRect(0, 0, w, h);
		grain(g, w, h, 0.08, 3000);
		g.fillStyle = C.gold;
		[0.12, 0.14, 0.86, 0.88].forEach((p) => g.fillRect(0, h * p, w, 5));
		g.save();
		g.translate(w / 2, h / 2);
		g.rotate(Math.PI / 2);
		g.textAlign = 'center';
		g.font = 'italic 300 54px Fraunces, serif';
		g.fillText('Legatoria Adriatica', 0, 18);
		g.restore();
	});

const edgeTex = (vertical: boolean) =>
	canvasTex(512, 512, (g, w, h) => {
		g.fillStyle = C.paperEdge;
		g.fillRect(0, 0, w, h);
		for (let i = 0; i < 160; i++) {
			g.fillStyle = `rgba(90,70,40,${0.05 + Math.random() * 0.1})`;
			const p = (i / 160) * (vertical ? w : h);
			vertical ? g.fillRect(p, 0, 1, h) : g.fillRect(0, p, w, 1);
		}
	});

const pageTex = (n: number) =>
	canvasTex(768, 1075, (g, w, h) => {
		g.fillStyle = C.paper;
		g.fillRect(0, 0, w, h);
		grain(g, w, h, 0.025, 6000);
		g.fillStyle = 'rgba(27,24,21,.16)';
		const m = 90;
		for (let y = 170; y < h - 120; y += 26) {
			if ((y / 26) % 9 < 1) continue; // paragrafi
			const len = w - m * 2 - (Math.random() < 0.15 ? Math.random() * 200 : 0);
			g.fillRect(m, y, len, 6);
		}
		g.fillStyle = 'rgba(27,24,21,.55)';
		g.font = 'italic 300 52px Fraunces, serif';
		g.fillText(['Capitolo I', 'Il filo', 'La carta', 'La colla', 'Il dorso', 'L’oro'][n % 6], m, 120);
		g.font = '500 20px "Inter Tight", sans-serif';
		g.fillText(String(n + 1), w / 2, h - 50);
	});

const endpaperTex = () =>
	canvasTex(768, 1075, (g, w, h) => {
		g.fillStyle = '#ddd2bc';
		g.fillRect(0, 0, w, h);
		g.strokeStyle = 'rgba(125,42,30,.35)';
		g.lineWidth = 2;
		for (let y = -40; y < h + 40; y += 34) {
			g.beginPath();
			for (let x = 0; x <= w; x += 6) {
				const yy = y + Math.sin(x / 40 + y) * 8;
				x === 0 ? g.moveTo(x, yy) : g.lineTo(x, yy);
			}
			g.stroke();
		}
	});

export function mountBook(host: HTMLElement) {
	const canvas = host.querySelector('canvas')!;
	const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
	renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
	renderer.toneMapping = THREE.ACESFilmicToneMapping;
	renderer.toneMappingExposure = 1.05;

	const scene = new THREE.Scene();
	const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
	camera.position.set(0, 0.2, 13);

	scene.add(new THREE.HemisphereLight('#fff7ea', '#8a6a4c', 1.5));
	const key = new THREE.DirectionalLight('#fff3e0', 2.6);
	key.position.set(4, 6, 8);
	scene.add(key);
	const rim = new THREE.DirectionalLight('#ffe2c4', 0.7);
	rim.position.set(-6, 2, -4);
	scene.add(rim);

	const mat = (map?: THREE.Texture, rough = 0.85, color?: string) =>
		new THREE.MeshStandardMaterial({ map, roughness: rough, metalness: 0, color: color ?? '#ffffff' });

	const leatherPlain = mat(undefined, 0.7, C.leatherDark);
	const cover = mat(coverTex(), 0.62);
	const endpaper = mat(endpaperTex(), 0.9);
	const edgeV = mat(edgeTex(true));
	const edgeH = mat(edgeTex(false));
	const paperPlain = mat(undefined, 0.95, C.paper);

	const book = new THREE.Group();
	const inner = new THREE.Group(); // il centro si sposta quando il libro si apre
	book.add(inner);
	scene.add(book);

	// blocco pagine — ordine facce: +x, -x, +y, -y, +z, -z
	const BD = D - 0.05; // blocco un filo più sottile: lascia spazio alle pagine mobili
	const block = new THREE.Mesh(new THREE.BoxGeometry(W, H, BD), [edgeH, paperPlain, edgeV, edgeV, mat(pageTex(PAGES)), paperPlain]);
	block.position.z = -0.025;
	inner.add(block);

	const CW = W + 0.12;
	const CH = H + 0.16;

	const back = new THREE.Mesh(new THREE.BoxGeometry(CW, CH, T), [leatherPlain, leatherPlain, leatherPlain, leatherPlain, endpaper, leatherPlain]);
	back.position.set(0.06, 0, -D / 2 - T / 2);
	inner.add(back);

	const spine = new THREE.Mesh(
		new THREE.BoxGeometry(T, CH, D + T * 2),
		[leatherPlain, mat(spineTex(), 0.6), leatherPlain, leatherPlain, leatherPlain, leatherPlain],
	);
	spine.position.set(-W / 2 - T / 2, 0, 0);
	inner.add(spine);

	const frontPivot = new THREE.Group();
	frontPivot.position.set(-W / 2, 0, D / 2 + T / 2);
	const front = new THREE.Mesh(new THREE.BoxGeometry(CW, CH, T), [leatherPlain, leatherPlain, leatherPlain, leatherPlain, cover, endpaper]);
	front.position.x = CW / 2;
	frontPivot.add(front);
	inner.add(frontPivot);

	// pagine sfogliabili, leggermente bombate
	const pages: THREE.Group[] = [];
	for (let i = 0; i < PAGES; i++) {
		const geo = new THREE.PlaneGeometry(W - 0.04, H - 0.06, 24, 1);
		const pos = geo.attributes.position;
		for (let v = 0; v < pos.count; v++) {
			const x = pos.getX(v) + (W - 0.04) / 2; // 0..W
			pos.setZ(v, Math.sin((x / W) * Math.PI) * 0.012);
		}
		geo.translate((W - 0.04) / 2, 0, 0);
		geo.computeVertexNormals();
		const front = new THREE.Mesh(geo, mat(pageTex(PAGES - 1 - i), 0.95));
		// il retro usa UV specchiate, così il testo si legge dritto quando la pagina è girata
		const geoBack = geo.clone();
		const uv = geoBack.attributes.uv;
		for (let v = 0; v < uv.count; v++) uv.setX(v, 1 - uv.getX(v));
		const backSide = new THREE.Mesh(geoBack, new THREE.MeshStandardMaterial({ map: pageTex(i + 7), roughness: 0.95, side: THREE.BackSide }));
		const pivot = new THREE.Group();
		pivot.position.set(-W / 2, 0, D / 2 - 0.048 + (PAGES - i) * 0.006);
		pivot.add(front, backSide);
		inner.add(pivot);
		pages.push(pivot);
	}

	/* ---------- stato ---------- */
	let target = 0; // apertura desiderata 0..1
	let open = 0;
	let mx = 0; // mouse smussato
	let my = 0;
	let tmx = 0; // mouse target
	let tmy = 0;
	let intro = 0;
	let introStarted = false;
	let visible = true;
	let dirty = true; // serve un nuovo disegno?
	let running = false;
	const clock = new THREE.Clock();

	// Render "on demand": il loop gira solo finché qualcosa si sta muovendo,
	// poi si ferma. Prima disegnava 60 volte al secondo anche da fermo.
	const wake = () => {
		dirty = true;
		if (!running && visible) {
			running = true;
			clock.getDelta();
			requestAnimationFrame(frame);
		}
	};

	window.addEventListener('hscroll', (e: Event) => {
		const { x, horizontal } = (e as CustomEvent).detail;
		const span = horizontal ? window.innerWidth * 0.85 : window.innerHeight * 0.9;
		const t = THREE.MathUtils.clamp(x / span, 0, 1);
		if (t !== target) {
			target = t;
			wake();
		}
	});
	if (window.matchMedia('(pointer: fine)').matches) {
		window.addEventListener('pointermove', (e) => {
			tmx = (e.clientX / window.innerWidth) * 2 - 1;
			tmy = (e.clientY / window.innerHeight) * 2 - 1;
			wake();
		});
	}
	// L'animazione d'ingresso parte quando il sito e' pronto. La scena viene
	// montata in idle, quindi "site:ready" puo' essere gia' passato: in quel
	// caso lo stato e' su <html> e partiamo subito, senza aspettare l'evento.
	const startIntro = () => {
		introStarted = true;
		wake();
	};
	if (document.documentElement.dataset.ready !== undefined) startIntro();
	else window.addEventListener('site:ready', startIntro, { once: true });

	new IntersectionObserver(([en]) => {
		visible = en.isIntersecting;
		if (visible) wake();
	}).observe(host);

	function resize() {
		const { clientWidth: w, clientHeight: h } = host;
		if (!w || !h) return;
		renderer.setSize(w, h, false);
		camera.aspect = w / h;
		camera.updateProjectionMatrix();
		// su schermi stretti allontaniamo la camera
		camera.position.z = w / h < 0.9 ? 17 : 13;
		wake();
	}
	new ResizeObserver(resize).observe(host);
	resize();

	const ease = (t: number) => t * t * (3 - 2 * t);

	function update(dt: number) {
		if (introStarted) intro = Math.min(1, intro + dt * 0.6);
		const k = Math.min(1, dt * 5);
		open += (target - open) * k;
		mx += (tmx - mx) * k;
		my += (tmy - my) * k;

		const ci = ease(intro);
		const pCover = ease(THREE.MathUtils.clamp(open / 0.45, 0, 1));
		frontPivot.rotation.y = -pCover * Math.PI * 0.97;
		pages.forEach((pg, i) => {
			const start = 0.35 + i * 0.09;
			const p = ease(THREE.MathUtils.clamp((open - start) / 0.3, 0, 1));
			pg.rotation.y = -p * Math.PI * (0.955 - i * 0.004);
		});

		inner.position.x = pCover * (W / 2);
		book.rotation.x = THREE.MathUtils.lerp(-0.35, -0.12, pCover) + my * 0.06 + (1 - ci) * 0.6;
		book.rotation.y = THREE.MathUtils.lerp(0.55, 0.12, pCover) + mx * 0.12 - (1 - ci) * 1.2;
		book.rotation.z = THREE.MathUtils.lerp(0.1, 0.02, pCover);
		book.position.y = -(1 - ci) * 3;
		book.scale.setScalar(THREE.MathUtils.lerp(1, 0.86, pCover));

		// ancora in movimento?
		const settling =
			(introStarted && intro < 1) ||
			Math.abs(target - open) > 1e-4 ||
			Math.abs(tmx - mx) > 1e-4 ||
			Math.abs(tmy - my) > 1e-4;
		return settling;
	}

	function frame() {
		if (!visible) {
			running = false;
			return;
		}
		const moving = update(Math.min(clock.getDelta(), 0.05));
		if (moving || dirty) renderer.render(scene, camera);
		dirty = false;
		if (moving) requestAnimationFrame(frame);
		else running = false;
	}

	// Pre-compila shader e carica texture sulla GPU, poi segnala che è pronto:
	// così il primo frame non "scatta" e il loader può aspettare questo momento.
	update(0);
	renderer.compile(scene, camera);
	renderer.render(scene, camera);
	requestAnimationFrame(() => window.dispatchEvent(new Event('book:ready')));
}
