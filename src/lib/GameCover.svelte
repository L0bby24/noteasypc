<script lang="ts">
	import type { Product } from './products';

	let { product }: { product: Product } = $props();
	const id = $props.id();
	const cover = $derived(product.cover!);
	const a = $derived(cover.accent);
	// A long title is split over a few lines, and shrinks to fit the widest one.
	const words = $derived(product.name.toUpperCase().split(' ').reduce<string[]>((lines, w) => {
		if (lines.length && (lines.at(-1) + ' ' + w).length <= 10) lines[lines.length - 1] += ' ' + w;
		else lines.push(w);
		return lines;
	}, []));
	const size = $derived(Math.min(17, 120 / Math.max(...words.map((w) => w.length))));
	const TOP = { PS5: '#1d4fc4', 'Xbox Series X': '#1f7a37', Switch: '#d5261c' } as const;
	const turns = (n: number) => Array.from({ length: n }, (_, i) => (i * 360) / n);
</script>

<!-- A game case, seen from the front. The scene is drawn on a 104 by 132 cover. -->
<svg viewBox="0 0 200 200" class="block w-full" aria-hidden="true" font-family="'Archivo Variable', sans-serif" font-weight="800" text-anchor="middle">
	<defs>
		<linearGradient id="{id}-sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color={cover.main} /><stop offset="1" stop-color="#07090c" /></linearGradient>
		<linearGradient id="{id}-fade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#07090c" stop-opacity="0" /><stop offset="0.75" stop-color="#07090c" stop-opacity="0.85" /></linearGradient>
		<clipPath id="{id}-clip"><rect width="104" height="132" /></clipPath>
	</defs>
	<ellipse cx="102" cy="182" rx="62" ry="5" opacity="0.16" />
	<rect x="43" y="18" width="116" height="163" rx="4" fill="#cfd8dc" /><rect x="43" y="18" width="6" height="163" rx="2" fill="#9ba7ad" />
	<rect x="52" y="22" width="104" height="19" fill={TOP[product.platform ?? 'PS5']} /><text x="104" y="35.5" font-size="11" fill="#fff">{product.platform}</text>
	<g transform="translate(52 43)" clip-path="url(#{id}-clip)">
		<rect width="104" height="132" fill="url(#{id}-sky)" />
		{#if cover.scene === 'sea'}
			{#each [[6, 40, 14], [24, 26, 12], [40, 46, 16], [62, 18, 12], [80, 36, 18]] as [x, y, w] (x)}<rect {x} {y} width={w} height="60" fill="#0a2536" />{#each [6, 16, 26] as d (d)}<rect x={x + 4} y={y + d} width="3" height="4" fill={a} opacity={(x + d) % 4 ? 0.9 : 0.15} />{/each}{/each}
			<path d="M0 72q13-7 26 0t26 0 26 0 26 0v60H0z" fill="#17607a" /><path d="M36 66h34l-7 11H43z" fill="#e8dcc4" /><path d="M52 66V38l17 24z" fill={a} /><circle cx="42" cy="58" r="4" fill="#fff3c9" /><circle cx="42" cy="58" r="10" fill={a} opacity="0.3" />
			<path d="M0 82q13-7 26 0t26 0 26 0 26 0v50H0z" fill="#0d4259" />
		{:else if cover.scene === 'road'}
			<circle cx="52" cy="44" r="26" fill={a} /><path d="M0 60h104v72H0z" fill="#5d1a12" /><path d="M42 60h20l40 72H2z" fill="#2b2e33" /><path d="M50 62h4l4 60H46z" fill={a} />
			<rect x="26" y="40" width="52" height="38" rx="5" fill="#2456b8" /><rect x="30" y="45" width="44" height="13" rx="2" fill="#cfeaf5" /><rect x="26" y="60" width="52" height="5" fill={a} /><rect x="40" y="66" width="24" height="9" fill="#cdd3d6" /><circle cx="32" cy="71" r="4" fill="#fff6d5" /><circle cx="72" cy="71" r="4" fill="#fff6d5" /><rect x="29" y="78" width="9" height="7" fill="#0b0c0e" /><rect x="66" y="78" width="9" height="7" fill="#0b0c0e" /><rect x="34" y="33" width="36" height="8" rx="2" fill="#d5261c" />
		{:else if cover.scene === 'gears'}
			{#each [[36, 50, 24], [80, 28, 15]] as [x, y, r] (x)}{#each turns(10) as t (t)}<rect x={x - 3.5} y={y - r - 5} width="7" height="10" fill={a} transform="rotate({t} {x} {y})" />{/each}<circle cx={x} cy={y} {r} fill={a} /><circle cx={x} cy={y} r={r * 0.45} fill="#2a351c" />{/each}
			<path d="M78 90V60" stroke="#4a2d17" stroke-width="6" /><circle cx="78" cy="58" r="15" fill="#6f8f3a" /><circle cx="72" cy="55" r="3" fill="#d5402b" /><circle cx="83" cy="62" r="3" fill="#d5402b" /><circle cx="81" cy="50" r="3" fill="#d5402b" /><path d="M0 86q52-14 104 0v46H0z" fill="#20290f" />
		{:else if cover.scene === 'tree'}
			<circle cx="52" cy="44" r="40" fill={a} opacity="0.16" /><path d="M48 96q4-28-2-44M56 96q-4-28 2-44M52 60q-16-6-24-22M52 60q16-6 24-22M52 56V20" fill="none" stroke={a} stroke-width="4" stroke-linecap="round" />{#each [[28, 34], [40, 22], [52, 14], [64, 22], [76, 34], [34, 46], [70, 46], [52, 34]] as [x, y] (x + y * 200)}<circle cx={x} cy={y} r="11" fill={a} opacity="0.55" />{/each}<path d="M0 98l20-12 16 8 18-6 22 8 28-12v48H0z" fill="#070605" />
		{:else if cover.scene === 'islands'}
			<circle cx="80" cy="22" r="12" fill={a} />{#each [[30, 34, 1], [72, 58, 1.25], [22, 78, 0.7]] as [x, y, s] (x)}<g transform="translate({x} {y}) scale({s})"><path d="M-22 0h44l-10 14-8 4-6 10-8-12-6-4z" fill="#5a4a35" /><path d="M-24 0q24-9 48 0l-3 4h-42z" fill="#8fd16a" /><path d="M-2-4v-9" stroke="#4a3420" stroke-width="3" /><circle cx="-2" cy="-16" r="7" fill="#3f8f4f" /></g>{/each}
			<path d="M46 20l12 6-12 6 3-6z" fill="#fff" /><path d="M0 46h20M70 88h34M40 100h20" stroke="#fff" stroke-width="3" stroke-linecap="round" opacity="0.35" />
		{:else if cover.scene === 'burst'}
			{#each turns(12) as t (t)}<path d="M52 48l-7-90h14z" fill={a} opacity={t % 60 ? 0.35 : 0.75} transform="rotate({t} 52 48)" />{/each}<path d="M52 22l7 15 16-7-7 16 15 7-16 5 6 16-15-8-6 16-6-16-16 7 7-15-16-6 16-6-6-16 15 7z" fill="#fff" /><path d="M8 96l40-46M96 96L56 50" stroke="#120718" stroke-width="13" stroke-linecap="round" /><circle cx="43" cy="51" r="9" fill="#ff9a3d" /><circle cx="61" cy="51" r="9" fill="#4bb4ff" />
		{:else if cover.scene === 'flags'}
			{#each [0, 1, 2, 3, 4, 5, 6, 7] as x (x)}{#each [0, 1, 2] as y (y)}<rect x={x * 13} y={y * 11 + 6} width="13" height="11" fill={(x + y) % 2 ? '#fff' : '#15171a'} />{/each}{/each}
			<path d="M-4 104Q30 54 108 62v70H-4z" fill="#33373d" /><path d="M4 108Q38 68 106 74" fill="none" stroke={a} stroke-width="3" stroke-dasharray="9 7" />
			<rect x="38" y="62" width="34" height="13" rx="5" fill={a} /><circle cx="54" cy="54" r="8" fill="#fff" /><path d="M46 53a8 8 0 0 1 16 0z" fill="#2456b8" /><circle cx="42" cy="77" r="7" fill="#0b0c0e" /><circle cx="68" cy="77" r="7" fill="#0b0c0e" />
		{:else if cover.scene === 'desert'}
			<circle cx="52" cy="50" r="28" fill={a} /><path d="M0 66l22-22 16 14 24-24 42 32v66H0z" fill="#7d2a63" /><path d="M0 78q52-16 104 0v54H0z" fill="#e08a3c" /><path d="M14 78V56M14 68H7v-8M14 64h7v-9" fill="none" stroke="#2f6b45" stroke-width="5" stroke-linecap="round" />
			<path d="M30 90q3-3 12-4l9-9h22l10 9q12 1 12 8v5H30z" fill="#1fa3c7" /><path d="M46 86l7-6h8v6zM64 80h8l6 6H64z" fill="#10242c" /><circle cx="44" cy="99" r="6" fill="#0b0c0e" /><circle cx="82" cy="99" r="6" fill="#0b0c0e" />
		{:else if cover.scene === 'mask'}
			<path d="M0 0h60L0 70zM104 20v80L50 132H20z" fill="#0b0b0c" /><path d="M10 40q42 16 84-4-2 40-26 40-10 0-16-12-6 12-18 13Q14 78 10 40z" fill="#fff" /><path d="M24 54q12-2 18 9-14 5-18-9zM82 51q-12 0-18 10 14 5 18-10z" fill="#0b0b0c" /><path d="M78 6l3 8 9 0-7 6 3 9-8-6-8 6 3-9-7-6 9 0z" fill="#fff" />
		{:else if cover.scene === 'ring'}
			{#each [[12, 12], [30, 28], [84, 14], [70, 34], [94, 48], [18, 52], [54, 8]] as [x, y] (x)}<circle cx={x} cy={y} r="1.2" fill="#fff" />{/each}
			<path d="M30 110C20 50 34-10 60-10s34 50 14 120" fill="none" stroke={a} stroke-width="9" /><path d="M36 110C28 52 40-2 60-2s26 44 8 112" fill="none" stroke="#4c7f8c" stroke-width="4" /><path d="M0 92l18-16 14 10 20-20 20 18 14-10 18 14v44H0z" fill="#173038" /><path d="M0 100l30-12 30 10 44-8v42H0z" fill="#2f5a3d" />
		{:else}
			<path d="M0 84l30-54 16 26 22-40 36 60v56H0z" fill="#3f5f7e" /><path d="M30 30l-10 18 10-3 7 6 4-3zM68 16L55 40l11-4 8 7 8-6z" fill={a} /><path d="M0 92q52-18 104 0v40H0z" fill={a} opacity="0.85" />
			{#each [[14, 14], [40, 10], [88, 12], [24, 62], [84, 52], [52, 60], [6, 40], [96, 34]] as [x, y] (x)}<circle cx={x} cy={y} r="1.6" fill="#fff" />{/each}
			<g fill="#16202c"><path d="M58 70q8-3 10 5l3 22H53z" /><circle cx="62" cy="65" r="5.5" /><path d="M42 80q5-2 7 3l2 15H40z" /><circle cx="45" cy="76" r="4" /></g><path d="M76 98V66M76 66q10-2 10 8-4 4-10 3" stroke="#16202c" stroke-width="3" fill="#8fa3b3" />
		{/if}
		<rect y="66" width="104" height="66" fill="url(#{id}-fade)" />
		{#each words as word, i (i)}<text x="52" y={124 - (words.length - 1 - i) * size * 1.02} font-size={size} fill="#fff">{word}</text>{/each}
	</g>
	<path d="M52 43h38L52 128z" fill="#fff" opacity="0.07" />
</svg>
