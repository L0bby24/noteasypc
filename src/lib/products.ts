import type photos from './photos.json';

export type Photo = keyof typeof photos;
export const TYPES = {
	cpu: { name: 'Processors', dept: 'parts' },
	gpu: { name: 'Graphics cards', dept: 'parts' },
	board: { name: 'Motherboards', dept: 'parts' },
	ram: { name: 'Memory', dept: 'parts' },
	ssd: { name: 'Storage', dept: 'parts' },
	psu: { name: 'Power supplies', dept: 'parts' },
	console: { name: 'Consoles', dept: 'consoles' },
	controller: { name: 'Controllers', dept: 'consoles' },
	headset: { name: 'Headsets', dept: 'consoles' },
	game: { name: 'Games', dept: 'games' }
} as const;
export const DEPTS = { parts: 'PC parts', consoles: 'Consoles and accessories', games: 'Games' } as const;
export const PLATFORMS = ['PS5', 'Xbox Series X', 'Switch'] as const;

export type Type = keyof typeof TYPES;
export type Dept = keyof typeof DEPTS;
export type Platform = (typeof PLATFORMS)[number];
export type Cover = { scene: 'sea' | 'road' | 'gears' | 'tree' | 'islands' | 'burst' | 'flags' | 'desert' | 'mask' | 'ring' | 'snow'; main: string; accent: string };
export type Product = {
	slug: string;
	name: string;
	brand: string;
	type: Type;
	price: number; // centavos
	was?: number; // the price before a deal
	stock: number;
	platform?: Platform;
	about: string;
	specs: Record<string, string>;
	photo?: Photo; // a file in static/photos, credited in photos.json
	cover?: Cover; // games have a drawn cover, because real box art belongs to its makers
	/** Not out yet: it comes out this many months from now, and only the deposit is paid today. */
	preorder?: { months: number; deposit: number };
};

type Extra = Partial<Pick<Product, 'was' | 'platform' | 'preorder'>>;

/** Prices are typed in pesos here and kept in centavos. `look` is a photo's name, or a game's cover. */
function item(type: Type, brand: string, name: string, price: number, stock: number, look: Photo | Cover, about: string, specs: Record<string, string>, extra: Extra = {}): Product {
	const { was, preorder, platform } = extra;
	return {
		slug: name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
		name, brand, type, stock, about, platform,
		price: price * 100,
		was: was && was * 100,
		specs: platform ? { Console: platform, ...specs } : specs,
		photo: typeof look === 'string' ? look : undefined,
		cover: typeof look === 'string' ? undefined : look,
		preorder: preorder && { months: preorder.months, deposit: preorder.deposit * 100 }
	};
}

/** Newest first. The hardware is what the photos show. Prices, stock and the pre-order games are made up. */
export const products: Product[] = [
	item('game', 'Lantern Works', 'Hollow Tide', 3495, 60, { scene: 'sea', main: '#0f3a52', accent: '#ffd98a' }, 'Sail a drowned city at night and bring its lights back, one lamp at a time.', { Players: '1', Kind: 'Adventure' }, { platform: 'PS5', preorder: { months: 2, deposit: 500 } }),
	item('game', 'Kanto Kids', 'Jeepney Rush', 1995, 80, { scene: 'road', main: '#c2331f', accent: '#ffd23f' }, 'Pick up passengers, count the change and beat the traffic. Loud horns included.', { Players: '1 to 4', Kind: 'Racing' }, { platform: 'Switch', preorder: { months: 3, deposit: 300 } }),
	item('game', 'Northlight', 'Iron Orchard', 3295, 40, { scene: 'gears', main: '#3b4a27', accent: '#e59a3c' }, 'Farm by day, repair giant machines by night, and try to keep both running.', { Players: '1 to 2', Kind: 'Strategy' }, { platform: 'Xbox Series X', preorder: { months: 5, deposit: 500 } }),
	item('gpu', 'Palit', 'GeForce RTX 5090 GameRock', 164995, 2, 'rtx-5090', 'The fastest card here, and the one that needs the biggest case.', { Memory: '32 GB GDDR7', 'Power needed': '1,000 W supply', Connector: 'PCIe 5.0' }),
	item('console', 'Nintendo', 'Switch 2', 28995, 9, 'switch-2', 'Play on the TV or take it with you. The controllers snap on with magnets.', { Storage: '256 GB', Screen: '7.9-inch, 1080p', Plays: 'TV, table and handheld' }),
	item('ssd', 'Samsung', '990 Pro 4TB', 19995, 14, '990-pro', 'Room for a whole game library, and fast enough for a PS5.', { Size: '4 TB', Speed: 'Up to 7,450 MB/s read', Slot: 'M.2, PCIe 4.0' }, { was: 21995 }),
	item('controller', 'Sony', 'DualSense Chroma Pearl', 4490, 7, 'dualsense', 'The standard PS5 controller in a colour that shifts with the light.', { 'Works with': 'PS5, PC', Battery: 'Built in, USB-C', Wireless: 'Yes' }),
	item('cpu', 'AMD', 'Ryzen 5 7600', 11495, 20, 'ryzen-5-7600', 'The sensible pick for a first AM5 build. A cooler is in the box.', { Cores: '6 cores, 12 threads', Socket: 'AM5', 'Boost speed': '5.1 GHz', Power: '65 W' }),
	item('gpu', 'Gigabyte', 'GeForce RTX 4070 Aero OC', 36995, 6, 'rtx-4070', 'A white card for a white build, and comfortable at 1440p.', { Memory: '12 GB GDDR6X', 'Power needed': '750 W supply', Connector: 'PCIe 4.0' }, { was: 39995 }),
	item('board', 'ASUS', 'ROG Strix Z690-A Gaming WiFi', 17995, 5, 'z690', 'White armour, WiFi and plenty of room to add more later.', { Socket: 'LGA 1700', Memory: 'DDR5, 4 slots', Size: 'ATX' }),
	item('console', 'Sony', 'PlayStation 5', 30990, 8, 'ps5', 'The disc version, so your old PS4 discs still work.', { Storage: '825 GB', 'Disc drive': 'Yes', Output: 'Up to 4K at 120 Hz' }),
	item('ram', 'Crucial', 'DDR5 4800 16GB', 3495, 22, 'crucial-ddr5', 'One plain stick that just works. Buy two for better speed.', { Size: '16 GB (1 x 16 GB)', Speed: '4,800 MT/s', Fits: 'Desktop PCs' }),
	item('controller', 'Sony', 'DualSense Edge', 11990, 3, 'dualsense-edge', 'Extra buttons on the back, and sticks you can replace yourself.', { 'Works with': 'PS5, PC', Battery: 'Built in, USB-C', Extras: 'Back buttons, swappable sticks' }),
	item('game', 'FromSoftware', 'Elden Ring', 2495, 16, { scene: 'tree', main: '#1a1712', accent: '#e0ac4a' }, 'A huge world that does not hold your hand.', { Players: '1, online co-op', Kind: 'Action RPG' }, { platform: 'PS5', was: 2995 }),
	item('headset', 'Avell', 'Fusion Wireless', 4990, 13, 'avell', 'Soft fabric cushions for long nights, and no cable to roll over.', { Connection: 'Wireless', Fit: 'Over the ear' }),
	item('console', 'Microsoft', 'Xbox Series X', 33990, 5, 'xbox-x', 'A quiet black box with serious power inside.', { Storage: '1 TB', 'Disc drive': 'Yes', Output: 'Up to 4K at 120 Hz' }),
	item('controller', 'Microsoft', 'Xbox Wireless Controller', 3490, 21, 'xbox-pad', 'Feels right in most hands, and works with a PC right away.', { 'Works with': 'Xbox, PC, phone', Battery: '2 AA batteries', Wireless: 'Yes' }, { was: 3990 }),
	item('game', 'Nintendo', 'Zelda: Tears of the Kingdom', 3195, 12, { scene: 'islands', main: '#1c6b62', accent: '#f3e3a1' }, 'Build strange machines and fly them between islands in the sky.', { Players: '1', Kind: 'Adventure' }, { platform: 'Switch' }),
	item('ssd', 'Samsung', '980 Pro 1TB', 5495, 17, '980-pro', 'Still quick, for less than the newer ones.', { Size: '1 TB', Speed: 'Up to 7,000 MB/s read', Slot: 'M.2, PCIe 4.0' }),
	item('ram', 'SK hynix', 'DDR5 5600 16GB', 3795, 15, 'hynix-ddr5', 'A faster plain stick for newer desktops.', { Size: '16 GB (1 x 16 GB)', Speed: '5,600 MT/s', Fits: 'Desktop PCs' }),
	item('game', 'Bandai Namco', 'Tekken 8', 2795, 9, { scene: 'burst', main: '#2a1140', accent: '#ff4f6d' }, 'Settle it on the couch, or online with strangers.', { Players: '1 to 2', Kind: 'Fighting' }, { platform: 'PS5' }),
	item('controller', 'Sony', 'DualSense Cobalt Blue', 4290, 18, 'dualsense-blue', 'Triggers that push back, and a rumble you can feel the rain in.', { 'Works with': 'PS5, PC', Battery: 'Built in, USB-C', Wireless: 'Yes' }),
	item('ram', 'Kingston', 'Fury Impact DDR5 32GB', 7495, 9, 'fury-ddr5', 'A big upgrade for a gaming laptop. It does not fit a desktop.', { Size: '32 GB (1 x 32 GB)', Type: 'DDR5 SO-DIMM', Fits: 'Laptops' }),
	item('game', 'Nintendo', 'Mario Kart 8 Deluxe', 2795, 25, { scene: 'flags', main: '#c4281c', accent: '#ffe066' }, 'The one everyone at the party already knows.', { Players: '1 to 4, 12 online', Kind: 'Racing' }, { platform: 'Switch' }),
	item('gpu', 'MSI', 'GeForce RTX 2080 Gaming X Trio', 14995, 1, 'rtx-2080', 'An older flagship that still runs most games well at 1080p.', { Memory: '8 GB GDDR6', 'Power needed': '650 W supply', Connector: 'PCIe 3.0' }, { was: 17995 }),
	item('headset', 'Hama', 'PS4 Headset', 1490, 19, 'hama', 'A light headset with a mic that swings out of the way.', { Connection: 'Wired', Fit: 'Over the ear', 'Works with': 'PS4' }),
	item('game', 'Playground Games', 'Forza Horizon 5', 2495, 7, { scene: 'desert', main: '#d0417e', accent: '#ffd23f' }, 'Hundreds of cars and a sunny map of Mexico.', { Players: '1, online', Kind: 'Racing' }, { platform: 'Xbox Series X', was: 2995 }),
	item('cpu', 'AMD', 'Ryzen 7 3700X', 6995, 8, 'ryzen-7-3700x', 'Eight cores to give an older AM4 PC a few more years.', { Cores: '8 cores, 16 threads', Socket: 'AM4', 'Boost speed': '4.4 GHz', Power: '65 W' }, { was: 7995 }),
	item('game', 'Atlus', 'Persona 5 Royal', 1995, 11, { scene: 'mask', main: '#c4121a', accent: '#ffffff' }, 'Student by day, phantom thief by night. About a hundred hours of it.', { Players: '1', Kind: 'RPG' }, { platform: 'PS5' }),
	item('board', 'ASRock', 'A320M-DVS', 2995, 13, 'a320m', 'A small, cheap board that keeps an older Ryzen going.', { Socket: 'AM4', Memory: 'DDR4, 2 slots', Size: 'Micro ATX' }),
	item('console', 'Nintendo', 'Switch', 13995, 10, 'switch', 'The original, with the red and blue controllers.', { Storage: '32 GB', Screen: '6.2-inch, 720p', Plays: 'TV, table and handheld' }, { was: 14995 }),
	item('controller', '8BitDo', 'Ultimate C Bluetooth', 1790, 15, '8bitdo-c', 'Good sticks, orange buttons and a friendly price.', { 'Works with': 'Switch', Battery: 'Built in, USB-C', Wireless: 'Yes' }),
	item('game', '343 Industries', 'Halo Infinite', 1495, 2, { scene: 'ring', main: '#23424f', accent: '#bfe3ec' }, 'A grappling hook and a very large ring to explore.', { Players: '1 to 4, 24 online', Kind: 'Shooter' }, { platform: 'Xbox Series X' }),
	item('ram', 'Kingston', 'DDR4 2400 32GB Kit', 4495, 12, 'kingston-ddr4', 'Two sticks to wake up an older laptop.', { Size: '32 GB (2 x 16 GB)', Speed: '2,400 MT/s', Fits: 'Laptops' }),
	item('headset', 'ELECOM', 'HS-ARMA100WH', 5990, 4, 'elecom', 'A white metal frame, cloth cushions and a mic you can bend.', { Connection: 'Wired', Fit: 'Over the ear' }),
	item('game', 'Santa Monica Studio', 'God of War Ragnarök', 2495, 14, { scene: 'snow', main: '#1c2f45', accent: '#dcebf4' }, 'A father and son on a long, cold road trip.', { Players: '1', Kind: 'Action' }, { platform: 'PS5' }),
	item('psu', 'FSP', 'ATX-450PNF 450W', 1995, 19, 'psu-a', 'Simple power for a basic PC without a big graphics card.', { Power: '450 W', Size: 'ATX', Cables: 'Fixed' }),
	item('controller', '8BitDo', 'M30 Bluetooth', 1690, 6, '8bitdo-m30', 'Six buttons up front, just right for old fighting games.', { 'Works with': 'Switch, PC, phone', Battery: 'Built in, USB-C', Wireless: 'Yes' }),
	item('board', 'Gigabyte', 'GA-H87M-D3H', 2495, 0, 'h87m', 'A spare board for an older Intel PC.', { Socket: 'LGA 1150', Memory: 'DDR3, 4 slots', Size: 'Micro ATX' })
];

export const findProduct = (slug: string, list = products) => list.find((p) => p.slug === slug);

/** Release dates move with today, so the demo always has games that are not out yet. */
export function releaseDate(months: number, now = new Date()) {
	return new Date(now.getFullYear(), now.getMonth() + months, 1).toLocaleDateString('en-PH', { month: 'long', year: 'numeric' });
}

// ---------- finding products ----------

export const PRICES = {
	'0-3000': 'Under ₱3,000',
	'3000-10000': '₱3,000 to ₱10,000',
	'10000-25000': '₱10,000 to ₱25,000',
	'25000-': '₱25,000 and up'
} as const;
export const SORTS = { new: 'Newest', low: 'Lowest price', high: 'Highest price', name: 'Name' } as const;

/** What the Shop page shows. It is kept in the page's address, so a search can be shared and Back works. */
export type Filters = Partial<Record<'q' | 'dept' | 'type' | 'brand' | 'platform' | 'price' | 'only' | 'sort', string>>;

export function findProducts(filters: Filters, list = products): Product[] {
	const words = (filters.q ?? '').toLowerCase().split(/\s+/).filter(Boolean);
	const range = filters.price && filters.price in PRICES ? filters.price.split('-') : undefined;
	const from = Number(range?.[0] ?? 0) * 100;
	const to = range?.[1] ? Number(range[1]) * 100 : Infinity;
	const found = list.filter((p) => {
		const text = [p.name, p.brand, TYPES[p.type].name, p.platform].join(' ').toLowerCase();
		return (
			words.every((w) => text.includes(w)) &&
			(!filters.dept || TYPES[p.type].dept === filters.dept) &&
			(!filters.type || p.type === filters.type) &&
			(!filters.brand || p.brand === filters.brand) &&
			(!filters.platform || p.platform === filters.platform) &&
			p.price >= from && p.price < to &&
			(filters.only !== 'deals' || !!p.was) &&
			(filters.only !== 'preorders' || !!p.preorder) &&
			(filters.only !== 'stock' || (p.stock > 0 && !p.preorder))
		);
	});
	if (filters.sort === 'low') return found.toSorted((a, b) => a.price - b.price);
	if (filters.sort === 'high') return found.toSorted((a, b) => b.price - a.price);
	if (filters.sort === 'name') return found.toSorted((a, b) => a.name.localeCompare(b.name));
	return found;
}
