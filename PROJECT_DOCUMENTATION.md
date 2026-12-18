# Romantic Birthday Surprise — Full Project Documentation

**Project Name:** `romantic-birthday-surprise`  
**Framework:** Next.js `14.2.x` (App Router) + React `18.3.x` + TypeScript `5.7.x`  
**Architecture Style:** Feature-sliced frontend + File-backed JSON CMS + Local Media Pipeline

---

## 1. Project Overview

**Romantic Birthday Surprise** is a full-screen, distraction-free, interactive 10-step digital celebration experience built with Next.js App Router, Tailwind CSS, Framer Motion, Three.js, and HTML5 Canvas. Designed around a unified **Deep Burgundy Velvet (`#1B0307`)**, **Blush Pink**, **Romantic Rose**, **Cream**, and **Champagne Gold** aesthetic, the application guides the recipient through a horizontal multi-step storytelling journey with no website header, footer, or vertical page scrolling (`100dvh`, `overflow-hidden`).

A built-in **Admin CMS** (`/admin`) backed by local JSON storage (`data/site-content.json`) and local media upload/compression (`/api/upload`) allows full customization of steps, ordering, navigation lock mode, background music, text copy, quiz questions, memories gallery items, letter pages, and uploaded photos/videos/audio without editing source code.

---

## 2. Tech Stack & Dependencies

| Category | Package / Tool | Version (`package.json`) | Purpose |
| --- | --- | --- | --- |
| **Core Framework** | `next` | `^14.2.24` (installed `14.2.35`) | App Router SSR/API routes, routing, `next/font/local`, `next/dynamic` |
| **UI Library** | `react`, `react-dom` | `^18.3.1` | Component rendering & hooks |
| **Language** | `typescript` | `^5.7.3` | Strict static typing (`"strict": true`) |
| **Styling** | `tailwindcss`, `postcss`, `autoprefixer` | `^3.4.17` | Utility-first styling, custom romantic palette & font variables |
| **3D Rendering** | `three`, `@types/three` | `^0.187.0` | Interactive 3D Cupcake + Sparkler + Knife (Step 03) and 3D Gift Box (Step 06) |
| **UI Animations** | `framer-motion` | `^11.18.2` | `LazyMotion` (`domAnimation`), horizontal step transitions, interactive UI motion |
| **Particle Effects** | `canvas-confetti` | `^1.9.4` | Celebration confetti bursts |
| **Icons** | `lucide-react` | `^0.475.0` | Crisp UI iconography |
| **Media Processing** | `sharp` (devDependency) + optional `ffmpeg` | `^0.35.5` | Server-side upload compression & batch image/video compression script |
| **Package Manager** | `pnpm` | — | Workspace dependency management (`pnpm-lock.yaml`) |

---

## 3. Functional & Non-Functional Requirements

### 3.1 Multi-Step Interactive Journey (10 Default Steps)

All steps are defined in `src/lib/constants/steps.ts` (`STEP_DEFINITIONS`) and dynamically managed via `content.steps` in `data/site-content.json`:

| Default Order | Step `id` | Default Title | Default Subtitle | Feature Module | Core Interactive Mechanics |
| :---: | --- | --- | --- | --- | --- |
| **01** | `password` | The Secret Key | Unlock the surprise | `src/features/secret-password` | Single romantic passcode gate (case-insensitive, trimmed), show/hide toggle, hint toggle, shake animation on error. |
| **02** | `welcome` | Happy Birthday | Welcome to your journey | `src/features/welcome` | Birthday greeting, ambient background media/video fallback, romantic confetti burst, CTA transition. |
| **03** | `cake` | Birthday Cupcake | Make a wish & cut the cupcake | `src/features/cake-cutting` | Three.js 3D chocolate cupcake with sprinkles & sparkler: light sparkler → blow out with smoke → pick up metallic knife → drag-cut reveal of slice (with 2D fallback if WebGL is unavailable). |
| **04** | `puzzle` | Memory Puzzle | Piece our memories together | `src/features/image-puzzle` | Interactive photo puzzle game (intro → drag/swap tiles → completion celebration). |
| **05** | `quiz` | How Well Do You Know Us? | A playful little love quiz | `src/features/love-quiz` | Configurable 10-question romantic multiple-choice quiz with progress bar, sound effects, score summary & dynamic personalized score messages. |
| **06** | `gift` | One Special Gift | Unwrap your romantic surprise | `src/features/special-gift` | Interactive 3D gift box: tap to untie bow & slide ribbon → box lid opens → golden light + 3D emergence & Y-axis rotation → reveal photo/video/message surprise. |
| **07** | `memories` | Memories With You | Every picture holds a little piece of my heart | `src/features/memories` | Horizontal hanging polaroid wall with wooden clips & fairy lights; supports photos & videos, audio-synced lightbox viewer, mobile & desktop navigation. |
| **08** | `fireworks` | Midnight Fireworks | A sky full of sparkles just for you | `src/features/grand-finale` | Multi-stage HTML5 Canvas celebration: night sky → launching fireworks → pixel-sampled particle photo formation → sparkle-particle `"HAPPY BIRTHDAY"` reveal → grand finale message. |
| **09** | `letter` | A Letter From My Heart | Words from my soul | `src/features/love-letter` | Vintage paper reading experience with pagination (`auto` or `custom` page mode), highlighted phrases, handwriting/calligraphy typography, `Next Page` / `Continue` controls. |
| **10** | `thankyou` | Thank You | With lots of love | `src/features/thank-you` | Closing romantic heart screen with ambient decorations (progress indicator hidden on this final step). |

### 3.2 Admin CMS Requirements (`/admin`)

- **Passcode-Protected Access:** Verifies `x-admin-passcode` against persisted `adminPasscode` (`POST /api/cms` with `action: 'verify'`).
- **Step Manager:** Enable/disable individual steps, reorder steps, edit step titles/subtitles, assign per-step background audio tracks, and configure `navigationMode` (`after-password`, `always-free`, `sequential`).
- **Full Section Editors:** Dedicated editors for General/Passcodes, Cake messages/labels, Puzzle copy, Quiz questions/options/scores, Gift photo/video/message, Memories polaroid items, Fireworks palette/timings/particles, Love Letter paragraphs/highlights/pagination, and Thank You screen.
- **Media Upload & Library Picker:** Upload local images, videos, or audio directly to `public/uploads/` via `/api/upload` (with automatic image compression) or pick any existing asset from `public/{uploads,memories,gifts,videos,audio,images}`.
- **Deep-Link Step Preview:** Supports `/?step=<stepId>` query parameter for direct testing/preview of any step.
- **Factory Reset:** Admin can reset `data/site-content.json` back to `DEFAULT_SITE_CONTENT` (`POST /api/cms` with `action: 'reset'`).

### 3.3 Non-Functional Requirements

- **Viewport & Layout:** `100dvh` / `100svh` full-screen container, zero vertical/horizontal document overflow (`overflow-x-hidden overflow-y-hidden` on `body`), responsive across mobile, tablet, and desktop.
- **Local-First Assets:** Zero dependency on external image/video CDNs (`images: { unoptimized: true }` in `next.config.mjs`); all visual/audio assets reside under `public/`. External requests are limited to asynchronous decorative font CSS (`GoogleFontsLoader` in `src/components/layout/GoogleFontsLoader.tsx`).
- **Graceful Degradation:** Handles missing audio/video files silently, provides Web Audio synthesized chimes when `.mp3` files are absent (`src/lib/audio/soundEngine.ts`), respects `prefers-reduced-motion` (`src/hooks/useReducedMotion.ts`), and provides 2D fallback where 3D WebGL is unavailable (`Cupcake2DFallback.tsx`).
- **Performance:** Code-split step modules via `next/dynamic` and idle-prefetch only the next step (`850ms` delay in `BirthdayExperience.tsx`), keeping initial Step 01 load lightweight.

---

## 4. System & Application Architecture

### 4.1 High-Level Runtime Architecture

```text
┌───────────────────────────────────────────────────────────────────────────┐
│                         Next.js 14 App Router                             │
├───────────────────────────────┬───────────────────────────────────────────┤
│   Server Pages (SSR)          │   API Route Handlers (force-dynamic)      │
│   • src/app/page.tsx          │   • GET/PUT/POST  /api/cms                │
│     Reads data/site-content   │   • POST          /api/upload             │
│     Masks adminPasscode       │                                           │
│   • src/app/admin/page.tsx    │   Server CMS Layer (src/lib/cms/)         │
│     Renders AdminDashboard    │   • cmsServer.ts (fs read/write/scan)     │
│                               │   • siteContentSchema.ts (merge/defaults) │
└───────────────┬───────────────┴───────────────────┬───────────────────────┘
                │                                   │
                ▼                                   ▼
┌───────────────────────────────┐   ┌───────────────────────────────────────┐
│  Client Orchestrator          │   │  Local Persistence & Media            │
│  BirthdayExperience.tsx       │   │  • data/site-content.json             │
│  • LazyMotion (domAnimation)  │   │  • public/uploads/ (auto-compressed)  │
│  • SiteContentProvider        │   │  • public/{images,memories,gifts,     │
│  • useStepNavigation          │   │            videos,audio,fonts}/       │
│  • ProgressIndicator          │   └───────────────────────────────────────┘
│  • StepMusicPlayer            │
│  • StepTransition             │
│  • Dynamic Step Modules (x10) │
└───────────────────────────────┘
```

### 4.2 Directory Structure

```text
c:\Users\Infinity\Desktop\Harsh\DB
├── data/
│   └── site-content.json          # Live persisted CMS configuration & step content
├── public/
│   ├── audio/                     # Default step & SFX audio files (.mp3)
│   ├── fonts/                     # Local .ttf fonts (handwriting-font.ttf, calligraphy-font.ttf)
│   ├── gifts/                     # Gift reveal media assets
│   ├── images/                    # Core backgrounds, cupcake assets, letter paper, puzzle/finale photos
│   ├── memories/                  # Pre-bundled memory polaroid images (memory-01..12.jpg)
│   ├── uploads/                   # CMS-uploaded & compressed photos (.webp/.jpg) & videos (.mp4)
│   └── videos/                    # Background video assets
├── scripts/
│   └── compress-media.mjs         # Batch Sharp (image) & FFmpeg (video) optimizer + JSON URL updater
├── src/
│   ├── app/
│   │   ├── admin/page.tsx         # /admin CMS entry page
│   │   ├── api/cms/route.ts       # GET/PUT/POST CMS configuration API
│   │   ├── api/upload/route.ts    # POST multipart upload + Sharp auto-compression API
│   │   ├── globals.css            # Global CSS & Tailwind layers
│   │   ├── layout.tsx             # RootLayout, local fonts, viewport, GoogleFontsLoader
│   │   └── page.tsx               # Server entry fetching site-content (passcode masked)
│   ├── components/
│   │   ├── animations/            # Shared ambient visual animations (FloatingHearts.tsx)
│   │   ├── layout/                # BirthdayExperience, ProgressIndicator, StepMusicPlayer, StepTransition
│   │   └── ui/                    # Reusable UI primitives (RomanticButton, SoundToggleButton, StepModal)
│   ├── features/                  # Self-contained feature slices (each exposing barrel index.ts)
│   │   ├── admin/                 # AdminDashboard, AdminLoginScreen, StepManagerTab, ContentEditorsPart1/2, MediaPickerModal
│   │   ├── cake-cutting/          # 3D Three.js Cupcake + Sparkler + Knife + 2D fallback
│   │   ├── grand-finale/          # Fireworks sky + pixel photo reveal + particle text reveal
│   │   ├── image-puzzle/          # Interactive drag/tile puzzle game
│   │   ├── love-letter/           # Vintage paper multi-page letter reader
│   │   ├── love-quiz/             # Configurable romantic quiz with scoring & audio
│   │   ├── memories/              # Hanging polaroid photo wall & lightbox modal
│   │   ├── secret-password/       # Step 01 passcode gate & validator
│   │   ├── special-gift/          # Interactive 3D gift box opening + emergence animation
│   │   ├── thank-you/             # Closing screen
│   │   └── welcome/               # Step 02 birthday greeting & confetti
│   ├── hooks/
│   │   ├── useReducedMotion.ts    # OS reduced-motion media query hook
│   │   ├── useSiteContent.tsx     # React Context exposing active SiteContentConfig
│   │   └── useStepNavigation.ts   # Step state, CMS focus-sync, deep-link, session persistence
│   ├── lib/
│   │   ├── audio/soundEngine.ts   # Shared Web Audio context + MP3 playback + synth chime fallback
│   │   ├── cms/                   # cmsServer.ts & siteContentSchema.ts
│   │   ├── constants/steps.ts     # BIRTHDAY_CONFIG & STEP_DEFINITIONS defaults
│   │   └── effects/confettiBurst.ts
│   └── types/
│       └── birthday.types.ts      # Shared domain types (StepId, StepDefinition, BirthdayExperienceConfig)
├── next.config.mjs                # Next.js config (unoptimized images, package import optimization)
├── tailwind.config.ts             # Custom colors, fonts, keyframes
├── tsconfig.json                  # Strict TypeScript compiler configuration
└── cspell.json                    # Domain spellcheck dictionary
```

### 4.3 Step Orchestration & Navigation Modes

Managed by `src/hooks/useStepNavigation.ts` and `src/components/layout/BirthdayExperience.tsx`:

1. **Initial Load & SSR Hydration:** `src/app/page.tsx` (`force-dynamic`) reads `data/site-content.json` via `getSiteContent()`, strips `adminPasscode` (`''`), and passes `initialContent` to `<BirthdayExperience />`.
2. **Live Tab Sync:** Whenever the user switches back to the browser tab (`window` `focus` event, throttled to once every `5000ms`), `useStepNavigation` fetches `GET /api/cms` (`cache: 'no-store'`) and merges updated CMS data via `mergeSiteContent()`.
3. **Navigation Modes (`StepNavigationMode`):**
   - `'after-password'` *(default)*: Steps remain locked on Step 01 (`password`) until unlocked; once passed, all enabled steps become freely navigable in the progress bar.
   - `'always-free'`: Every enabled step is immediately unlocked in `ProgressIndicator`.
   - `'sequential'`: Steps unlock strictly one by one as the user advances through each interaction.
4. **Session & Deep-Link State:**
   - Persists `birthday_step_index` and `birthday_unlocked_steps` in `sessionStorage`.
   - Reading `?step=<id>` on initial mount jumps directly to that active step for quick previewing from `/admin`.
5. **On-Demand Bundle Loading:**
   - Only `PasswordScreen` is imported eagerly on initial load.
   - All remaining 9 steps are loaded via `next/dynamic` (`loading: () => null`) and preloaded `850ms` after entering the preceding step via `NEXT_STEP_PRELOADERS`.

### 4.4 Audio & Media Architecture

- **Per-Step Background Music (`StepMusicPlayer.tsx`):**
  - Plays looping background audio when the active `StepDefinition.music` is populated in CMS.
  - Automatically retries playback on first user interaction if browser autoplay policy blocks initial playback.
  - Pauses automatically when `document.hidden` becomes `true` or when `MemoryLightbox` dispatches the custom window event `birthday:lightbox-audio-active` (`true`), preventing overlapping audio tracks during video/memory playback.
- **SFX Fallback Engine (`src/lib/audio/soundEngine.ts`):**
  - `tryPlayAudioFile()` attempts local `.mp3` playback and gracefully resolves `false` on missing files or autoplay blocks.
  - `playSynthNoteSequence()` provides a synthesized Web Audio chime fallback using a lazily resumed `AudioContext`.
- **Media Compression Pipeline:**
  - **Batch Optimizer (`scripts/compress-media.mjs`):**
    - Reads files as `Buffer` (`sharp.cache(false)`) to prevent Windows file-handle locks.
    - Resizes oversized images (`maxDim = 1920` for primary backgrounds, `1400` otherwise) while respecting EXIF orientation (`.rotate()`).
    - Converts opaque uploaded PNGs in `public/uploads/` (`!meta.hasAlpha`) to `.webp` (`quality: 82`), deletes the source `.png`, and rewrites matching URLs in `data/site-content.json`.
    - Compresses JPEGs (`mozjpeg`, `quality: 78`, progressive), WebPs (`quality: 82`), and alpha PNGs (`palette: true`, `quality: 85`), keeping changes only when savings exceed `4%` (`< 0.96 * originalSize`).
    - Compresses videos (`> 1024` bytes) via `ffmpeg` (`libx264`, `-crf 28`, `yuv420p`, `scale='min(720,iw)':-2`, `+faststart`, `aac 96k`) when `FFMPEG_PATH`, `ffmpeg-static` (including `pnpm` dlx cache), or system `ffmpeg` is available.
  - **Upload Auto-Compression (`src/app/api/upload/route.ts`):**
    - Runs `sharp` compression automatically on every uploaded image (excluding `.gif`) before writing to `public/uploads/`.

### 4.5 Theme, Typography & Motion Design System

Defined in `tailwind.config.ts`, `src/app/layout.tsx`, and `src/components/layout/GoogleFontsLoader.tsx`:

- **Color Tokens:**
  - `burgundy`: `velvet` (`#1B0307`), `950` (`#23040A`), `deep` (`#24040A`), `900` (`#3D0A11`), `rich` (`#450B17`), `800` (`#58111A`), `wine` (`#5B1425`)
  - `blush`: `50` (`#FFF1F2`) to `500` (`#F43F5E`)
  - `rose`: `romantic` (`#E25C80`), `glow` (`#FF758F`), `petals` (`#FF94A8`)
  - `champagne`: `light` (`#F8F1E5`), `DEFAULT` (`#E6C687`), `gold` (`#D4AF37`), `dark` (`#B89230`)
  - `cream`: `50` (`#FFFDF9`), `100` (`#FFF8F0`), `200` (`#FDF2E3`)
- **Typography:**
  - Local fonts via `next/font/local`: `--font-handwriting` (`public/fonts/handwriting-font.ttf`) and `--font-calligraphy` (`public/fonts/calligraphy-font.ttf`).
  - Decorative serif/script fonts (`Cormorant Garamond`, `Dancing Script`, `Great Vibes`, `Playfair Display`) injected post-hydration by `GoogleFontsLoader` so network fonts never block First Contentful Paint or cause SSR hydration mismatches.
- **Animation Budget:** `<LazyMotion features={domAnimation} strict>` wraps the root experience so only lightweight DOM animation primitives are shipped, and `next.config.mjs` applies `optimizePackageImports: ['lucide-react', 'framer-motion']`.

---

## 5. Data Model & API Reference

### 5.1 Root CMS Schema (`SiteContentConfig`)

Defined in `src/lib/cms/siteContentSchema.ts`:

```ts
interface SiteContentConfig {
  adminPasscode: string;                 // Admin CMS passcode (masked as "" in public responses)
  navigationMode?: StepNavigationMode;   // 'after-password' | 'always-free' | 'sequential'
  steps: ManagedStepItem[];              // Ordered step metadata, enabled toggle, & per-step music URL
  general: GeneralContentConfig;         // Recipient name, welcome copy, Step 01 passcodes, core media URLs
  cake: CakeContentConfig;               // Step 03 interactive prompts & button labels
  puzzle: PuzzleContentConfig;           // Step 04 intro, gameplay, & completion strings
  quiz: QuizContentConfig;               // Step 05 questions (4 options each), feedback, & score ranges
  gift: GiftSurpriseContent;             // Step 06 photo/video/message reveal & audio paths
  memories: MemoriesSectionConfig;       // Step 07 heading, subtitle, & MemoryItem[] gallery entries
  fireworks: FireworksConfig;            // Step 08 palette, timings, particle counts, & audio paths
  letter: LetterContentConfig;           // Step 09 heading, signature, paginationMode, & paragraphs
  thankyou: ThankYouContentConfig;       // Step 10 closing message & signature
}
```

### 5.2 API Endpoints

#### `GET /api/cms`
- **Headers (optional):** `x-admin-passcode: <passcode>`
- **Unauthenticated Response (`200`):** `{ content }` with `adminPasscode` masked to `""`.
- **Authenticated Admin Response (`200`):** `{ content, mediaImages, mediaAssets }` including unmasked config and `listPublicMedia()` results.

#### `PUT /api/cms`
- **Headers (required):** `x-admin-passcode: <passcode>`
- **Body:** `{ content: Partial<SiteContentConfig>, newAdminPasscode?: string }`
- **Behavior:** Validates admin passcode (`401` on mismatch), merges payload onto defaults via `mergeSiteContent()`, writes `data/site-content.json`, and returns updated `{ ok: true, content, mediaImages, mediaAssets }`.

#### `POST /api/cms`
- **Actions:**
  - `{ action: 'verify', passcode }`: Validates candidate passcode; returns `200` `{ valid: true, content, mediaImages, mediaAssets }` or `401` `{ valid: false }`.
  - `{ action: 'reset' }` *(requires `x-admin-passcode` header)*: Resets `data/site-content.json` to `DEFAULT_SITE_CONTENT` (`401` on invalid passcode).

#### `POST /api/upload`
- **Headers (required):** `x-admin-passcode: <passcode>`
- **Body:** `multipart/form-data` with `file` field.
- **Limits & Formats:**
  - Images (`.jpg`, `.jpeg`, `.png`, `.webp`, `.gif`): max `10 MB` (auto-compressed via `sharp` except `.gif`; opaque `.png` converts to `.webp`).
  - Videos (`.mp4`, `.webm`, `.mov`, `.m4v`): max `80 MB`.
  - Audio (`.mp3`, `.wav`, `.ogg`, `.m4a`): max `25 MB`.
- **Response (`200`):** `{ ok: true, url: '/uploads/<timestamp>-<sanitized-name>.<ext>', mediaImages, mediaAssets }`.

---

## 6. Code Standards & Engineering Conventions

### 6.1 TypeScript Standards
- **Strict Mode Enforced:** `tsconfig.json` enables `"strict": true`, `"isolatedModules": true`, `"noEmit": true`, and `@/*` path mapping to `./src/*`.
- **Zero Unsafe Escape Hatches:** Do **not** use `any`, `as any`, or `@ts-ignore`. Unknown payloads (such as parsed `sessionStorage` JSON or browser globals) must use `unknown`, runtime type guards (e.g., `(item): item is number => typeof item === 'number'`), or typed interfaces (`WindowWithWebkitAudio`).
- **Explicit Domain Interfaces:** Centralize cross-cutting types in `src/types/birthday.types.ts` and CMS contracts in `src/lib/cms/siteContentSchema.ts`.

### 6.2 Architecture & Modularity Standards
- **Feature-Sliced Structure:** Each interactive screen lives in `src/features/<feature-name>/` with clean internal separation:
  - `components/` — Presentation & interactive views
  - `constants/` — Default copy and configuration objects
  - `hooks/` & `utils/` — State machines, audio helpers, Three.js mesh/texture builders
  - `index.ts` — Barrel export exposing only the feature's public entry components
- **Single-Responsibility & Performance Guards:**
  - Interactive Canvas / Three.js animations must store per-frame state in `useRef`, cancel `requestAnimationFrame` loops, remove DOM event listeners, and dispose Three.js geometries/materials/textures on unmount.
  - Wrap heavy static presentation components (e.g., `StepMusicPlayer`) in `React.memo`.
  - All Next.js server components/APIs touching `data/site-content.json` must declare `export const dynamic = 'force-dynamic';`.
  - Use explicit `'use client';` directives only where hooks, Framer Motion, Web Audio, Canvas, or DOM APIs are needed.

### 6.3 UI, Asset & Formatting Conventions
- **Local Assets Only:** Store project media inside `public/` and reference root-relative paths (`/images/...`, `/uploads/...`).
- **Document Integrity & Concise JSDoc:** Public hooks, schemas, server helpers, and core orchestrators include concise JSDoc comments summarizing behavior without redundant inline noise.
- **Spellcheck Configuration:** `cspell.json` registers domain-specific identifiers (`mylove`, `playsinline`, `clsx`, `lucide`, `glassmorphism`, `confetti`) and ignores `.next/**`, `node_modules/**`, `pnpm-lock.yaml`, and `package.json`.

---

## 7. Security Architecture & Hardening Guidelines

### 7.1 Implemented Security Controls

| Control Area | Implementation Details | Location |
| --- | --- | --- |
| **Admin Passcode Stripping (SSR & Public API)** | Both `HomePage` SSR props and unauthenticated `GET /api/cms` responses explicitly overwrite `adminPasscode` with `""` (`maskPasscode()`), ensuring the admin secret is never serialized into public HTML or JSON responses. | `src/app/page.tsx`, `src/app/api/cms/route.ts` |
| **API Authorization Gate** | `PUT /api/cms`, `POST /api/cms` (`action: 'reset'`), and `POST /api/upload` require a matching `x-admin-passcode` header; missing or mismatched values immediately return `401 Unauthorized`. | `src/app/api/cms/route.ts`, `src/app/api/upload/route.ts` |
| **Schema Sanitization on Merge** | `mergeSiteContent()` filters `steps` against known `StepId` values, validates enum fields (`navigationMode`, `paginationMode`), and falls back safely to typed defaults so malformed JSON cannot break runtime invariants. | `src/lib/cms/siteContentSchema.ts` |
| **Upload Type & Size Enforcement** | Validates both file extension allowlists (`IMAGE_EXTENSIONS`, `VIDEO_EXTENSIONS`, `AUDIO_EXTENSIONS`) and MIME type prefixes, rejecting empty files or oversized uploads (`10 MB` image / `80 MB` video / `25 MB` audio). | `src/app/api/upload/route.ts` |
| **Filename Sanitization & Path Containment** | Strips special characters from uploaded filenames (`.toLowerCase().replace(/[^a-z0-9-_]+/g, '-').slice(0, 48)`), prefixes with `Date.now()`, and writes exclusively into `path.join(process.cwd(), 'public', 'uploads')`, preventing path traversal (`../`). | `src/app/api/upload/route.ts` |
| **Workspace / Git Hygiene** | `.gitignore` excludes `node_modules`, `.pnpm-store`, `.next/`, `.env*`, and build artifacts. | `.gitignore` |

### 7.2 Security Assumptions & Production Hardening Recommendations

Because this application is built primarily as a personal gift / local-hosted Node.js project, keep the following considerations in mind before deploying on a public domain:

1. **Change the Default Admin Passcode Immediately:**
   - `DEFAULT_SITE_CONTENT.adminPasscode` defaults to `'admin123'` when `data/site-content.json` does not override it. Always update `adminPasscode` via `/admin` (or `data/site-content.json`) before public hosting.
2. **Step 01 Passcodes Are Client-Side UX, Not Hard Authentication:**
   - `general.passwords` (used by `validateRomanticPassword()` on Step 01) are passed to the client in `SiteContentConfig` so users get instant validation and hints without server round-trips. Do **not** store sensitive secrets inside steps behind Step 01 assuming cryptographic access control.
3. **API Rate Limiting & Timing-Safe Auth (For Public Exposure):**
   - Admin verification currently uses direct string comparison (`===`) without brute-force rate limiting or HTTP-only signed session cookies. If exposed to untrusted internet traffic, add brute-force throttling / middleware rate limits and migrate `adminPasscode` verification to hashed (`scrypt`/`argon2`) + `crypto.timingSafeEqual` with signed `HttpOnly` session cookies.
4. **Deployment Filesystem Requirement:**
   - `cmsServer.ts` and `/api/upload` persist edits to local disk (`data/site-content.json` and `public/uploads/`). Deploy on a Node.js server with persistent writable disk (VPS, Docker volume, Railway/Render persistent disk) rather than ephemeral read-only serverless functions, or replace `cmsServer.ts` with a database + object storage adapter for serverless hosting.
5. **SVG Exclusion on Uploads:**
   - `.svg` is intentionally **not** in `IMAGE_EXTENSIONS` in `/api/upload` and `cmsServer.ts`, preventing stored XSS via inline `<script>` tags inside uploaded SVGs. Keep `.svg` excluded unless strictly sanitized.

---

## 8. Operations, Scripts & Verification Workflow

### 8.1 Core Commands

```powershell
# Install dependencies
pnpm install

# Start local development server (http://localhost:3000 & http://localhost:3000/admin)
pnpm dev

# Run TypeScript type check (zero errors required)
pnpm exec tsc --noEmit

# Run ESLint check
pnpm lint

# Build production bundle
pnpm build

# Start production server
pnpm start
```

### 8.2 Media Optimization Commands

```powershell
# Optimize all images and videos in public/ (updates changed .webp URLs in data/site-content.json)
node scripts/compress-media.mjs

# Optimize images only
node scripts/compress-media.mjs --images-only

# Optimize videos only (requires ffmpeg in PATH, FFMPEG_PATH env, or pnpm dlx ffmpeg-static cache)
node scripts/compress-media.mjs --videos-only

# Run with temporary ffmpeg-static via pnpm dlx if ffmpeg is not installed globally
pnpm dlx --package=ffmpeg-static node scripts/compress-media.mjs --videos-only
```

### 8.3 Pre-Release Verification Checklist

1. `pnpm exec tsc --noEmit` exits cleanly (`0` errors, no `any` / `@ts-ignore`).
2. `pnpm build` completes static & dynamic route compilation (`/`, `/admin`, `/api/cms`, `/api/upload`).
3. Every active media path in `data/site-content.json` resolves cleanly inside `public/`.
4. Step 01 unlocks cleanly, Step 03 3D cupcake + fallback render properly, Step 06 gift emergence plays smoothly, Step 07 memories lightbox pauses step background music cleanly, and `/admin` saves/uploads persist to `data/site-content.json` and `public/uploads/`.
