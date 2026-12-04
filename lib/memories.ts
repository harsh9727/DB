/**
 * Centralized Romantic Memory Album Configuration
 * 
 * Each memory represents a precious moment with an image, title, date,
 * heartfelt description, caption, row assignment, and organic hanging rotation.
 * Easily replace or reorder any item.
 */

export interface MemoryItem {
  id: number;
  mediaType?: 'image' | 'video';
  image: string;
  video?: string;
  music?: string;
  title: string;
  date: string;
  description: string;
  caption: string;
  row: 1 | 2 | 3; // Assigned garland string row (1 = top, 2 = middle, 3 = bottom)
  rotation: number; // Organic polaroid tilt in degrees (-3 to +3)
}

export const MEMORIES_DATA: MemoryItem[] = [
  // --- ROW 1: TOP GARLAND (4 Polaroids) ---
  {
    id: 1,
    image: '/memories/memory-01.jpg',
    title: 'The Smile That Started It All',
    date: 'Our Beginning',
    description: 'Some moments are etched in time. The very first moment your smile lit up the whole room, everything felt warmer, softer, and brighter.',
    caption: 'A memory forever in my heart ❤️',
    row: 1,
    rotation: -2.4,
  },
  {
    id: 2,
    image: '/memories/memory-02.jpg',
    title: 'Under a Thousand Stars',
    date: 'A Magical Evening',
    description: 'Underneath the quiet night sky, talking about everything and nothing at all. Time stood completely still with you.',
    caption: 'Lost in the magic of our conversation ✨',
    row: 1,
    rotation: 1.8,
  },
  {
    id: 3,
    image: '/memories/memory-03.jpg',
    title: 'Warmth and Gentle Laughter',
    date: 'Cozy Moments',
    description: 'The sweetest kind of laughter that comes so easily when we are together. Every worry just melts away in your presence.',
    caption: 'Your happiness is my favourite sight 💕',
    row: 1,
    rotation: -1.5,
  },
  {
    id: 4,
    image: '/memories/memory-04.jpg',
    title: 'Those Unfiltered Giggles',
    date: 'Pure Happiness',
    description: 'A candid moment of joy. Life feels so effortlessly beautiful when you are smiling with your whole heart.',
    caption: 'Every smile has a story, and this is my favourite 🥰',
    row: 1,
    rotation: 2.2,
  },

  // --- ROW 2: MIDDLE GARLAND (4 Polaroids) ---
  {
    id: 5,
    image: '/memories/memory-05.jpg',
    title: 'A Picture-Perfect Day',
    date: 'Golden Memories',
    description: 'No fancy plans needed, just good vibes, quiet glances, and the comforting feeling that I am exactly where I belong.',
    caption: 'Home is wherever you are 🏡❤️',
    row: 2,
    rotation: 2.0,
  },
  {
    id: 6,
    image: '/memories/memory-06.jpg',
    title: 'Walking Hand in Hand',
    date: 'Together Always',
    description: 'Side by side, step by step. Even the simplest stroll turns into an unforgettable adventure with you by my side.',
    caption: 'Every step is sweeter with you 🌹',
    row: 2,
    rotation: -1.8,
  },
  {
    id: 7,
    image: '/memories/memory-07.jpg',
    title: 'Golden Sunset Glow',
    date: 'Sunset Whispers',
    description: 'As the sun dipped below the horizon painting the sky in gold and rose, I realized how lucky I am to share this life with you.',
    caption: 'Golden hours are made for us 🌅',
    row: 2,
    rotation: 1.6,
  },
  {
    id: 8,
    image: '/memories/memory-08.jpg',
    title: 'Sweet Celebrations',
    date: 'Special Milestone',
    description: 'Celebrating you today, celebrating us tomorrow, and celebrating every single memory we will create in the future.',
    caption: 'Life feels sweeter with you 🍰',
    row: 2,
    rotation: -2.2,
  },

  // --- ROW 3: BOTTOM GARLAND (4 Polaroids) ---
  {
    id: 9,
    image: '/memories/memory-09.jpg',
    title: 'Quiet Comfort & Gentle Hugs',
    date: 'Peaceful Moments',
    description: 'In a loud and busy world, you are my quiet peace. Just being near you brings a stillness that words cannot describe.',
    caption: 'My calm in every storm 🕊️',
    row: 3,
    rotation: -1.6,
  },
  {
    id: 10,
    image: '/memories/memory-10.jpg',
    title: 'Chasing Dreams Together',
    date: 'Unbreakable Bond',
    description: 'With your hand in mine, any challenge feels conquerable and any horizon feels within reach.',
    caption: 'Better together, in every way 💫',
    row: 3,
    rotation: 2.0,
  },
  {
    id: 11,
    image: '/memories/memory-11.jpg',
    title: 'The Little Things',
    date: 'Cherished Days',
    description: 'Sharing a cup of tea, a shared secret glance across the room, or a sudden burst of laughter. The small moments are the biggest treasures.',
    caption: 'Treasuring every tiny second with you ☕✨',
    row: 3,
    rotation: -1.2,
  },
  {
    id: 12,
    image: '/memories/memory-12.jpg',
    title: 'Forever and Always',
    date: 'Our Unwritten Future',
    description: 'Every chapter with you is my favourite, but I know the best ones are still waiting to be written. Here is to our endless story.',
    caption: 'To countless memories yet to come 🥂💖',
    row: 3,
    rotation: 1.8,
  },
];
