import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import tailwindcss from '@tailwindcss/vite';
import { defineConfig } from 'vite';

// GitHub Pages serves the site from /<repo-name>, so the deploy sets BASE_PATH=/noteasypc.
const base = (process.env.BASE_PATH ?? '') as '' | `/${string}`;

export default defineConfig({
	server: { port: 5175 },
	plugins: [tailwindcss(), sveltekit({ adapter: adapter({ fallback: '404.html' }), paths: { base } })]
});
