// @ts-check
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';

// https://astro.build/config
export default defineConfig({
	integrations: [react()],
	vite: {
		// Una sola copia di GSAP tra gli script della pagina (scripts/horizontal.ts)
		// e le isole React, altrimenti ScrollTrigger avrebbe due istanze scollegate.
		resolve: { dedupe: ['gsap', 'react', 'react-dom'] },
	},
});
