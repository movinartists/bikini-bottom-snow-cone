import {
  COLLECTIVE_CONFIG,
  ARTISTS,
  LABEL_ENGINE_PILLARS,
  MODEL_COMPARISON,
  RI_DIRECTORY
} from "./data.js";
import { BEAT_TRACKS, beatEngine } from "./audio.js";

const appRoot = document.getElementById("app-root");

// Global interactive state
let activeDropIndex = 0;
let activeArtistSlug = ARTISTS[0].slug;
let activeHudIndex = 0;
let sculptureRaf = null;
let visualizerRaf = null;
let riMapInstance = null;
let mapState = {
  category: "All",
  city: "All",
  query: "",
  selectedId: null
};

// Wireframe HUD Callouts mapped to the 5 Label Engine Pillars
const HUD_CALLOUTS = [
  {
    code: "[100% MASTERS]",
    short: "Artist-Owned Catalog",
    pillarIndex: 4,
    telemetry: "OWNERSHIP: 100% · RECOUPMENT: $0"
  },
  {
    code: "[NO 360 DEALS]",
    short: "Zero Lock-In Terms",
    pillarIndex: 4,
    telemetry: "CONTRACT: OPT-IN PER PROJECT"
  },
  {
    code: "[21 RI STUDIOS]",
    short: "Verified Local Rooms",
    pillarIndex: 1,
    telemetry: "COVERAGE: 12 RI CITIES & TOWNS"
  },
  {
    code: "[SHARED ROLLOUT]",
    short: "Collective Signal Boost",
    pillarIndex: 0,
    telemetry: "DROP SYNC + SHOWCASE BILLS"
  },
  {
    code: "[STANDALONE EPK]",
    short: "Your Own Artist Site",
    pillarIndex: 2,
    telemetry: "CUSTOM THEME · DIRECT BOOKING"
  }
];

// Character-select stat bars per example artist
const ARTIST_STATS_MAP = {
  "soraia-vance": { tracks: 14, tracksPct: 78, sessions: 19, sessionsPct: 86, code: "PVD-01" },
  "kilo-401": { tracks: 22, tracksPct: 92, sessions: 26, sessionsPct: 95, code: "PAW-02" },
  "the-glass-harbor": { tracks: 11, tracksPct: 68, sessions: 15, sessionsPct: 74, code: "NPT-03" },
  "miel-and-static": { tracks: 17, tracksPct: 84, sessions: 21, sessionsPct: 88, code: "CRN-04" },
  "dante-marrow": { tracks: 19, tracksPct: 88, sessions: 24, sessionsPct: 91, code: "PVD-05" }
};

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${m}:${String(r).padStart(2, "0")}`;
}

function getPatchCrestSvg() {
  return `
    <svg viewBox="0 0 360 360" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <defs>
        <path id="topArcV2" d="M 58,180 A 122,122 0 0,1 302,180" />
        <path id="botArcV2" d="M 302,180 A 122,122 0 0,1 58,180" />
      </defs>
      <circle cx="180" cy="180" r="170" fill="#09080B" stroke="#F2E4C8" stroke-width="6" stroke-dasharray="10 6"/>
      <circle cx="180" cy="180" r="154" fill="#09080B" stroke="#9A2FB5" stroke-width="8"/>
      <circle cx="180" cy="180" r="102" fill="#D9381E" stroke="#F2E4C8" stroke-width="3"/>
      <text fill="#F2E4C8" font-family="'Alfa Slab One', serif" font-size="25" letter-spacing="3">
        <textPath href="#topArcV2" startOffset="50%" text-anchor="middle">BIKINI BOTTOM</textPath>
      </text>
      <text fill="#FFB81C" font-family="'Alfa Slab One', serif" font-size="25" letter-spacing="4">
        <textPath href="#botArcV2" startOffset="50%" text-anchor="middle">SNOW CONE</textPath>
      </text>
      <path d="M52 162 L40 183 H51 L45 201 L63 177 H52 L58 162 Z" fill="#FFB81C" stroke="#09080B" stroke-width="1.5"/>
      <path d="M308 162 L296 183 H307 L301 201 L319 177 H308 L314 162 Z" fill="#FFB81C" stroke="#09080B" stroke-width="1.5"/>
      <g transform="translate(180 180)">
        <path d="M-28 -26 L-36 -54 L-14 -36 L0 -64 L14 -36 L36 -54 L28 -26 Z" fill="#FFB81C" stroke="#09080B" stroke-width="3" stroke-linejoin="round"/>
        <path d="M-44 -16 C-44 -40 44 -40 44 -16 C44 12 24 44 0 58 C-24 44 -44 12 -44 -16 Z" fill="#FFB81C" stroke="#09080B" stroke-width="3.5"/>
        <path d="M-41 -12 C-20 -26 20 -26 41 -12 C34 -2 18 -10 0 -2 C-18 -10 -34 -2 -41 -12 Z" fill="#9A2FB5" stroke="#09080B" stroke-width="2.5"/>
        <ellipse cx="-16" cy="8" rx="9" ry="7" fill="#09080B"/>
        <ellipse cx="16" cy="8" rx="9" ry="7" fill="#09080B"/>
        <circle cx="-16" cy="8" r="5" fill="#1FB6AA"/>
        <circle cx="16" cy="8" r="5" fill="#1FB6AA"/>
        <circle cx="-14.5" cy="6.5" r="1.6" fill="#F2E4C8"/>
        <circle cx="17.5" cy="6.5" r="1.6" fill="#F2E4C8"/>
        <path d="M-16 26 Q0 36 16 26" stroke="#09080B" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      </g>
    </svg>
  `;
}

function getCoverArtSvg(track) {
  const c1 = track.accent;
  const c2 = track.accentAlt;
  if (track.coverPattern === "rings") {
    return `<svg viewBox="0 0 260 190" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="260" height="190" fill="#110c14"/>
      <circle cx="130" cy="95" r="88" stroke="${c1}" stroke-width="18" opacity="0.28"/>
      <circle cx="130" cy="95" r="62" stroke="${c2}" stroke-width="6"/>
      <circle cx="130" cy="95" r="36" fill="${c1}"/>
      <path d="M-10 150 L270 38" stroke="#F2E4C8" stroke-width="4" stroke-dasharray="10 8" opacity="0.65"/>
      <circle cx="130" cy="95" r="10" fill="#09080B"/>
    </svg>`;
  }
  if (track.coverPattern === "slash") {
    return `<svg viewBox="0 0 260 190" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="260" height="190" fill="#120f0b"/>
      <polygon points="0,145 260,30 260,72 0,185" fill="${c1}"/>
      <polygon points="0,108 260,0 260,18 0,126" fill="${c2}" opacity="0.85"/>
      <circle cx="186" cy="128" r="44" fill="#09080B" stroke="#F2E4C8" stroke-width="3" stroke-dasharray="6 4"/>
      <text x="186" y="135" text-anchor="middle" fill="#F2E4C8" font-family="Space Grotesk, sans-serif" font-weight="700" font-size="22">401</text>
    </svg>`;
  }
  if (track.coverPattern === "grid") {
    return `<svg viewBox="0 0 260 190" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="260" height="190" fill="#0b1214"/>
      <path d="M0 120 L260 120 M0 144 L260 144 M0 168 L260 168" stroke="${c1}" stroke-width="1.5" opacity="0.5"/>
      <path d="M130 95 L20 190 M130 95 L90 190 M130 95 L170 190 M130 95 L240 190" stroke="${c1}" stroke-width="1.5" opacity="0.45"/>
      <circle cx="130" cy="76" r="44" fill="${c1}" opacity="0.88"/>
      <circle cx="152" cy="76" r="44" fill="${c2}" opacity="0.55"/>
    </svg>`;
  }
  if (track.coverPattern === "waves") {
    return `<svg viewBox="0 0 260 190" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="260" height="190" fill="#14100b"/>
      <path d="M-10 70 Q55 20 120 70 T270 70" stroke="${c1}" stroke-width="16" fill="none"/>
      <path d="M-10 112 Q55 62 120 112 T270 112" stroke="${c2}" stroke-width="12" fill="none" opacity="0.85"/>
      <path d="M-10 154 Q55 104 120 154 T270 154" stroke="#F2E4C8" stroke-width="6" fill="none" opacity="0.55"/>
    </svg>`;
  }
  return `<svg viewBox="0 0 260 190" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="260" height="190" fill="#0d0914"/>
    <polygon points="130,18 214,162 46,162" fill="none" stroke="${c1}" stroke-width="5"/>
    <polygon points="130,48 184,148 76,148" fill="${c2}" opacity="0.72"/>
    <line x1="18" y1="95" x2="242" y2="95" stroke="#FFB81C" stroke-width="3"/>
    <circle cx="130" cy="95" r="14" fill="#F2E4C8"/>
  </svg>`;
}

// ============================================================================
// HOME VIEW (Hero + 3D Cover-Flow + Character-Select Roster + 3D Sculpture HUD)
// ============================================================================
function renderHome(scrollTarget = null) {
  cleanupLoopResources();
  const activeArtist = ARTISTS.find(a => a.slug === activeArtistSlug) || ARTISTS[0];
  const activeHud = HUD_CALLOUTS[activeHudIndex] || HUD_CALLOUTS[0];
  const activePillar = LABEL_ENGINE_PILLARS[activeHud.pillarIndex];
  const activeTrack = BEAT_TRACKS[activeDropIndex];

  appRoot.innerHTML = `
    <!-- 1. OVERLAPPING-CIRCLE KINETIC HERO + SPLIT-CIRCLE CARDS -->
    <section class="hero-kinetic" id="home-hero">
      <div class="hero-ghost-wrap" aria-hidden="true">
        <div class="hero-ghost-line">BBSC · 401</div>
        <div class="hero-ghost-line ghost-sub">SNOW CONE</div>
      </div>

      <div class="container">
        <div class="hero-topbar">
          <span class="hero-kicker"><span class="live-dot"></span> RHODE ISLAND INDEPENDENT LABEL COLLECTIVE</span>
          <span class="hero-kicker">100% ARTIST MASTERS · 21 VERIFIED RI STUDIOS &amp; PRODUCERS</span>
        </div>

        <div class="hero-discs">
          <!-- Left Disc: Amber-Gold Manifesto -->
          <a href="#/engine" class="hero-disc disc-left" aria-label="Learn how the independent label engine works">
            <span class="disc-arrow-badge" aria-hidden="true">↗</span>
            <span class="disc-tag">OWNERSHIP FIRST</span>
            <h2>Independent by ownership. Label by reach.</h2>
            <p>Keep 100% of your masters and your own standalone artist site while sharing collective rollout muscle.</p>
          </a>

          <!-- Center Disc: Halftone + Stitched Patch Crest + Acid-Gold Paint Slash -->
          <div class="hero-disc disc-center">
            <div class="disc-paint-slash" aria-hidden="true"></div>
            <div class="disc-center-crest">${getPatchCrestSvg()}</div>
            <h1>BIKINI BOTTOM<br/>SNOW CONE</h1>
            <span class="disc-center-sub">NO 360 DEALS · PROVIDENCE RI</span>
          </div>

          <!-- Right Disc: Crimson/Purple RI Map Telemetry + Floating Pill CTA -->
          <div class="hero-disc disc-right">
            <span class="disc-right-num">21</span>
            <div class="disc-right-label">Verified RI Producers, Beatmakers &amp; Recording Studios</div>
            <a href="#/map" class="disc-float-pill">Explore RI Map <span aria-hidden="true">↗</span></a>
          </div>
        </div>

        <!-- 3 Dark Split-Circle Feature Cards (Reluxe bottom row) -->
        <div class="split-cards-grid">
          <a href="#/roster" class="split-card" style="--card-accent: #D9381E;">
            <span class="split-card-arrow" aria-hidden="true">↗</span>
            <div class="split-card-info">
              <div class="split-card-meta">01 · CHARACTER SELECT</div>
              <h3>Independent Roster</h3>
              <p>5 example standalone artist EPKs with custom themes &amp; live stat stages.</p>
            </div>
            <div class="split-circle-art" aria-hidden="true">
              <div class="split-half-a"></div>
              <div class="split-half-b"></div>
            </div>
          </a>

          <a href="#/map" class="split-card" style="--card-accent: #FFB81C;">
            <span class="split-card-arrow" aria-hidden="true">↗</span>
            <div class="split-card-info">
              <div class="split-card-meta">02 · 12 RI CITIES</div>
              <h3>RI Producers Map (21)</h3>
              <p>Real, verified beatmakers, engineers, and recording rooms across Rhode Island.</p>
            </div>
            <div class="split-circle-art" aria-hidden="true">
              <div class="split-half-a"></div>
              <div class="split-half-b"></div>
            </div>
          </a>

          <a href="#/engine" class="split-card" style="--card-accent: #9A2FB5;">
            <span class="split-card-arrow" aria-hidden="true">↗</span>
            <div class="split-card-info">
              <div class="split-card-meta">03 · 3D HUD SYSTEM</div>
              <h3>The Label Engine</h3>
              <p>Rollouts, visuals, showcases, and split-sheet power with zero lock-in.</p>
            </div>
            <div class="split-circle-art" aria-hidden="true">
              <div class="split-half-a"></div>
              <div class="split-half-b"></div>
            </div>
          </a>
        </div>
      </div>
    </section>

    <!-- 2. INTERACTIVE 3D COVER-FLOW CAROUSEL + FROSTED-GLASS AUDIO PLAYER -->
    <section class="section-block drops-section" id="drops">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="hud-tag">[ 3D AUDIO DECK · WEB AUDIO SYNTH ENGINE ]</span>
            <h2 class="section-title">3D Cover-Flow Drops &amp; Live Beat Preview</h2>
            <p class="section-sub">Click any tilted release card, use the arrows, or press ← / → keys. Hit Play on the frosted-glass deck to audition 5 live-synthesized demo loops.</p>
          </div>
          <div class="cf-nav-arrows">
            <button type="button" class="cf-icon-btn" id="cf-prev" aria-label="Previous release">←</button>
            <button type="button" class="cf-icon-btn" id="cf-next" aria-label="Next release">→</button>
          </div>
        </div>

        <div class="coverflow-stage" id="coverflow-stage" aria-label="3D Release Carousel">
          <div class="coverflow-track" id="coverflow-track">
            ${BEAT_TRACKS.map((tr, idx) => `
              <article class="cf-card ${idx === activeDropIndex ? "is-center" : ""}" data-cf-index="${idx}" style="--cf-accent: ${tr.accent};" tabindex="0" role="button" aria-label="Select ${escapeHtml(tr.title)} by ${escapeHtml(tr.artistName)}">
                <div class="cf-art">
                  ${getCoverArtSvg(tr)}
                  <span class="cf-badge">${escapeHtml(tr.badge)}</span>
                  <span class="cf-bpm">${tr.bpm} BPM</span>
                </div>
                <div class="cf-meta">
                  <h3>${escapeHtml(tr.title)}</h3>
                  <p>${escapeHtml(tr.artistName)} · ${escapeHtml(tr.city)}</p>
                  <span class="cf-style-tag">${escapeHtml(tr.style)}</span>
                </div>
              </article>
            `).join("")}
          </div>
        </div>

        <!-- Frosted-Glass Pill Audio Player Bar -->
        <div class="glass-player-bar" id="glass-player">
          <div class="player-controls">
            <button type="button" class="player-btn" id="player-prev" aria-label="Previous track">⏮</button>
            <button type="button" class="player-btn player-btn-play" id="player-play" aria-label="Play or pause beat preview">▶</button>
            <button type="button" class="player-btn" id="player-next" aria-label="Next track">⏭</button>
          </div>

          <div class="player-track-info">
            <div class="player-mini-cover" id="player-mini-cover" style="background: ${activeTrack.accent};">0${activeDropIndex + 1}</div>
            <div class="player-track-text">
              <strong id="player-title">${escapeHtml(activeTrack.title)}</strong>
              <span id="player-artist">${escapeHtml(activeTrack.artistName)} · ${escapeHtml(activeTrack.style)} · ${activeTrack.bpm} BPM</span>
            </div>
          </div>

          <div class="player-wave-scrub">
            <div class="waveform-bars" id="waveform-bars" aria-hidden="true">
              ${Array.from({ length: 24 }).map(() => '<span class="wave-bar"></span>').join("")}
            </div>
            <div class="scrub-row">
              <span class="scrub-time" id="player-time-now">0:00</span>
              <div class="scrub-track" id="player-scrub" role="slider" aria-label="Seek audio position" aria-valuemin="0" aria-valuemax="100" aria-valuenow="0" tabindex="0">
                <div class="scrub-fill" id="player-scrub-fill"></div>
              </div>
              <span class="scrub-time" id="player-time-dur">0:${activeTrack.durationSec}</span>
            </div>
          </div>

          <div class="player-right-tools">
            <span class="synth-pill" id="player-status-pill">SYNTH READY</span>
            <button type="button" class="player-btn" id="player-mute" aria-label="Toggle mute">🔊</button>
          </div>
        </div>
      </div>
    </section>

    <!-- 3. CHARACTER-SELECT INDEPENDENT ARTIST STAGE -->
    <section class="section-block" id="roster">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="hud-tag">[ CHARACTER SELECT · EXAMPLE ARTIST ROSTER ]</span>
            <h2 class="section-title">Independent Roster Stage</h2>
            <p class="section-sub">Every artist operates like their own independent brand. Select any Example Artist below to inspect their stats, preview their beat, or open their standalone EPK site.</p>
          </div>
          <button type="button" class="btn-outline-cream" data-open-join>Claim Your Roster Slot ↗</button>
        </div>

        <div class="roster-stage-wrap">
          <div class="char-select-list" id="char-select-list" role="listbox" aria-label="Select an example artist">
            ${ARTISTS.map((art, i) => `
              <button type="button" class="char-select-btn ${art.slug === activeArtist.slug ? "is-selected" : ""}" data-artist-slug="${art.slug}" style="--sel-accent: ${art.accent};" role="option" aria-selected="${art.slug === activeArtist.slug}">
                <span class="char-left">
                  <span class="char-index">0${i + 1}</span>
                  <span class="char-info">
                    <strong>${escapeHtml(art.name)}</strong>
                    <small>${escapeHtml(art.genre)} · ${escapeHtml(art.city)}</small>
                  </span>
                </span>
                <span class="char-dot" aria-hidden="true"></span>
              </button>
            `).join("")}
          </div>

          <div id="char-stage-slot">
            ${renderCharStageHtml(activeArtist)}
          </div>
        </div>
      </div>
    </section>

    <!-- 4. INTERACTIVE 3D CANVAS SCULPTURE + WIREFRAME HUD CALLOUTS (THE LABEL ENGINE) -->
    <section class="section-block engine-hud-section" id="engine">
      <div class="container">
        <div class="section-header">
          <div>
            <span class="hud-tag">[ MONOCHROME HUD · COLLECTIVE INFRASTRUCTURE ]</span>
            <h2 class="section-title">The Label Engine</h2>
            <p class="section-sub">Move your pointer across the 3D faceted sculpture and hover or click any wireframe HUD callout to inspect how Bikini Bottom Snow Cone powers independent artists.</p>
          </div>
        </div>

        <div class="hud-exhibition-frame">
          <div class="hud-meta-strip">
            <span>FIG. 04 // COLLECTIVE ENGINE ARCHITECTURE</span>
            <span>INTERACTIVE 3D OBJECT · DRAG OR HOVER</span>
            <span>STATUS: ZERO LOCK-IN ACTIVE</span>
          </div>

          <div class="hud-stage-grid">
            <div class="hud-col">
              ${HUD_CALLOUTS.slice(0, 3).map((h, idx) => `
                <button type="button" class="hud-callout-box ${idx === activeHudIndex ? "is-active" : ""}" data-hud-index="${idx}">
                  <span class="hud-callout-code">${escapeHtml(h.code)}</span>
                  <span class="hud-callout-label">${escapeHtml(h.short)}</span>
                </button>
              `).join("")}
            </div>

            <div class="sculpture-canvas-wrap">
              <canvas id="sculpture-canvas" width="520" height="340" aria-label="Interactive 3D monochrome faceted sculpture"></canvas>
              <div class="sculpture-floor-glow" aria-hidden="true"></div>
            </div>

            <div class="hud-col">
              ${HUD_CALLOUTS.slice(3).map((h, offset) => {
                const idx = offset + 3;
                return `
                  <button type="button" class="hud-callout-box ${idx === activeHudIndex ? "is-active" : ""}" data-hud-index="${idx}">
                    <span class="hud-callout-code">${escapeHtml(h.code)}</span>
                    <span class="hud-callout-label">${escapeHtml(h.short)}</span>
                  </button>
                `;
              }).join("")}
            </div>
          </div>

          <div class="hud-detail-panel" id="hud-detail-panel">
            ${renderHudDetailHtml(activeHud, activePillar)}
          </div>
        </div>

        <div class="engine-lower-grid">
          <div class="compare-card">
            <span class="hud-tag">[ MODEL COMPARISON ]</span>
            <h3 style="margin:0 0 6px; font-family: var(--font-head); font-size: 22px;">Traditional Label vs. BBSC Collective</h3>
            <table class="compare-table">
              <thead>
                <tr>
                  <th>What Matters</th>
                  <th>Traditional Label</th>
                  <th>Bikini Bottom Snow Cone</th>
                </tr>
              </thead>
              <tbody>
                ${MODEL_COMPARISON.map(row => `
                  <tr>
                    <td>${escapeHtml(row.feature)}</td>
                    <td>${escapeHtml(row.traditional)}</td>
                    <td>${escapeHtml(row.collective)}</td>
                  </tr>
                `).join("")}
              </tbody>
            </table>
          </div>

          <div class="pitch-card">
            <div>
              <span class="hud-tag">[ OPEN TO RHODE ISLAND ARTISTS ]</span>
              <h3>Keep your name. Keep your masters. Plug into the machine.</h3>
              <p>Whether you're dropping your first single in Pawtucket or booking a full live band in Providence, you get your own site and the collective behind your rollout.</p>
              <ul class="pitch-bullets">
                <li>✦ Standalone artist EPK page with your own colors</li>
                <li>✦ Direct introductions to 21 verified RI rooms &amp; beatmakers</li>
                <li>✦ Shared flyer, video, and showcase momentum</li>
              </ul>
            </div>
            <div style="display:flex; flex-wrap:wrap; gap:10px;">
              <button type="button" class="btn-solid-gold" data-open-join>Join the Collective ↗</button>
              <a href="#/map" class="btn-outline-cream">Open RI Map (21)</a>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  wireHomeInteractions();
  if (scrollTarget) {
    requestAnimationFrame(() => {
      const el = document.getElementById(scrollTarget);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }
}

function renderCharStageHtml(artist) {
  const st = ARTIST_STATS_MAP[artist.slug] || { tracks: 12, tracksPct: 75, sessions: 16, sessionsPct: 80, code: "RI-01" };
  const trackIdx = BEAT_TRACKS.findIndex(t => t.artistSlug === artist.slug);
  const trackTitle = trackIdx >= 0 ? BEAT_TRACKS[trackIdx].title : artist.releases[0]?.title || "Demo Beat";

  return `
    <div class="char-stage-panel" style="--stage-accent: ${artist.accent};">
      <div class="stage-diagonal-slash" aria-hidden="true"></div>
      <div class="stage-top-row">
        <div class="stage-badges">
          <span class="example-pill">EXAMPLE ARTIST · ${st.code}</span>
          <span class="city-pill">${escapeHtml(artist.city)} · ${escapeHtml(artist.neighborhood)}</span>
          <span class="city-pill">${escapeHtml(artist.genre)}</span>
        </div>
        <div class="stage-initials-emblem">${escapeHtml(artist.initials)}</div>
      </div>

      <div class="stage-identity">
        <h3>${escapeHtml(artist.name)}</h3>
        <p class="stage-tagline">${escapeHtml(artist.tagline)}</p>
      </div>

      <div class="stat-bars-grid">
        <div class="stat-bar-item">
          <div class="stat-bar-head"><span>MASTERS OWNED</span><strong>100%</strong></div>
          <div class="stat-track"><div class="stat-fill" style="--stat-pct: 100%;"></div></div>
        </div>
        <div class="stat-bar-item">
          <div class="stat-bar-head"><span>INDEPENDENCE</span><strong>LVL 999</strong></div>
          <div class="stat-track"><div class="stat-fill" style="--stat-pct: 99%;"></div></div>
        </div>
        <div class="stat-bar-item">
          <div class="stat-bar-head"><span>TRACKS IN VAULT</span><strong>${st.tracks} TRACKS</strong></div>
          <div class="stat-track"><div class="stat-fill" style="--stat-pct: ${st.tracksPct}%;"></div></div>
        </div>
        <div class="stat-bar-item">
          <div class="stat-bar-head"><span>RI SESSIONS</span><strong>${st.sessions} ROOMS</strong></div>
          <div class="stat-track"><div class="stat-fill" style="--stat-pct: ${st.sessionsPct}%;"></div></div>
        </div>
      </div>

      <div class="stage-actions">
        <button type="button" class="btn-solid-gold" data-play-track="${trackIdx >= 0 ? trackIdx : 0}">▶ Play Track Preview: ${escapeHtml(trackTitle)}</button>
        <a href="#/artist/${artist.slug}" class="btn-outline-cream">Open Standalone Artist Page ↗</a>
      </div>
    </div>
  `;
}

function renderHudDetailHtml(hud, pillar) {
  return `
    <div>
      <span class="hud-tag">${escapeHtml(hud.code)} // ${escapeHtml(hud.telemetry)}</span>
      <h3>${escapeHtml(pillar.title)}</h3>
      <p>${escapeHtml(pillar.desc)}</p>
    </div>
    <div class="hud-detail-tags">
      ${pillar.tags.map(t => `<span class="hud-detail-tag">${escapeHtml(t)}</span>`).join("")}
    </div>
  `;
}

function updateCoverFlowLayout() {
  const cards = document.querySelectorAll(".cf-card");
  const total = BEAT_TRACKS.length;
  cards.forEach((card, idx) => {
    let diff = idx - activeDropIndex;
    // Wrap around for circular cover-flow feel
    if (diff > Math.floor(total / 2)) diff -= total;
    if (diff < -Math.floor(total / 2)) diff += total;

    const abs = Math.abs(diff);
    const tx = diff * 252;
    const tz = abs === 0 ? 120 : Math.max(0, 60 - abs * 30);
    const ry = diff * -28;
    const sc = abs === 0 ? 1.04 : Math.max(0.76, 1 - abs * 0.12);
    const op = abs > 2 ? 0 : Math.max(0.45, 1 - abs * 0.24);
    const zi = 20 - abs;

    card.style.transform = `translate3d(${tx}px, 0px, ${tz}px) rotateY(${ry}deg) scale(${sc})`;
    card.style.opacity = String(op);
    card.style.zIndex = String(zi);
    card.classList.toggle("is-center", diff === 0);
  });
}

function syncPlayerUI() {
  const st = beatEngine.getState();
  const titleEl = document.getElementById("player-title");
  const artistEl = document.getElementById("player-artist");
  const coverEl = document.getElementById("player-mini-cover");
  const playBtn = document.getElementById("player-play");
  const muteBtn = document.getElementById("player-mute");
  const statusPill = document.getElementById("player-status-pill");
  const timeNow = document.getElementById("player-time-now");
  const timeDur = document.getElementById("player-time-dur");
  const scrubFill = document.getElementById("player-scrub-fill");

  if (!titleEl) return;
  titleEl.textContent = st.track.title;
  artistEl.textContent = `${st.track.artistName} · ${st.track.style} · ${st.track.bpm} BPM`;
  coverEl.style.background = st.track.accent;
  coverEl.textContent = `0${st.trackIndex + 1}`;
  playBtn.textContent = st.isPlaying ? "⏸" : "▶";
  muteBtn.textContent = st.isMuted ? "🔇" : "🔊";
  statusPill.textContent = st.isPlaying ? "LIVE SYNTH · PLAYING" : "SYNTH READY";
  timeNow.textContent = formatTime(st.elapsedSec);
  timeDur.textContent = formatTime(st.durationSec);
  scrubFill.style.width = `${(st.progress * 100).toFixed(1)}%`;

  if (activeDropIndex !== st.trackIndex) {
    activeDropIndex = st.trackIndex;
    updateCoverFlowLayout();
  }
}

function startVisualizerLoop() {
  const bars = Array.from(document.querySelectorAll("#waveform-bars .wave-bar"));
  if (!bars.length) return;
  const tick = () => {
    const levels = beatEngine.getVisualizerBars(bars.length);
    for (let i = 0; i < bars.length; i++) {
      bars[i].style.height = `${Math.round(levels[i] * 100)}%`;
    }
    const st = beatEngine.getState();
    const timeNow = document.getElementById("player-time-now");
    const scrubFill = document.getElementById("player-scrub-fill");
    if (timeNow && st.isPlaying) {
      timeNow.textContent = formatTime(st.elapsedSec);
      if (scrubFill) scrubFill.style.width = `${(st.progress * 100).toFixed(1)}%`;
    }
    visualizerRaf = requestAnimationFrame(tick);
  };
  visualizerRaf = requestAnimationFrame(tick);
}

// Interactive 3D Monochrome Faceted Crystalline Sculpture (HTML5 Canvas)
function startSculptureCanvas() {
  const canvas = document.getElementById("sculpture-canvas");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");

  // Build an icosahedron-based faceted crystalline cluster
  const phi = (1 + Math.sqrt(5)) / 2;
  const baseVerts = [
    [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
    [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
    [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1]
  ].map(([x, y, z], i) => {
    const len = Math.hypot(x, y, z);
    const spike = i % 3 === 0 ? 1.24 : 0.96;
    return [(x / len) * spike, (y / len) * spike, (z / len) * spike];
  });

  const faces = [
    [0,11,5],[0,5,1],[0,1,7],[0,7,10],[0,10,11],
    [1,5,9],[5,11,4],[11,10,2],[10,7,6],[7,1,8],
    [3,9,4],[3,4,2],[3,2,6],[3,6,8],[3,8,9],
    [4,9,5],[2,4,11],[6,2,10],[8,6,7],[9,8,1]
  ];

  let rotX = 0.4;
  let rotY = 0.2;
  let targetTiltX = 0;
  let targetTiltY = 0;

  const onMove = (e) => {
    const rect = canvas.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
    targetTiltY = nx * 0.85;
    targetTiltX = ny * 0.65;
  };
  canvas.addEventListener("pointermove", onMove);

  const renderFrame = (time) => {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = canvas.clientWidth || 480;
    const h = canvas.clientHeight || 340;
    if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);

    rotY += 0.0085;
    rotX += 0.0038;
    const rx = rotX + targetTiltX * 0.35;
    const ry = rotY + targetTiltY * 0.35;
    const bob = Math.sin(time * 0.0018) * 8;
    const cx = w / 2;
    const cy = h / 2 - 12 + bob;
    const scale = Math.min(w, h) * 0.33;

    const cosX = Math.cos(rx), sinX = Math.sin(rx);
    const cosY = Math.cos(ry), sinY = Math.sin(ry);

    const projected = baseVerts.map(([x, y, z]) => {
      // Rotate Y
      let x1 = x * cosY - z * sinY;
      let z1 = x * sinY + z * cosY;
      // Rotate X
      let y2 = y * cosX - z1 * sinX;
      let z2 = y * sinX + z1 * cosX;
      const persp = 3.6 / (3.6 - z2);
      return {
        x: cx + x1 * scale * persp,
        y: cy + y2 * scale * persp,
        z: z2,
        vx: x1, vy: y2, vz: z2
      };
    });

    // Subtle orbiting wireframe halo ring
    ctx.save();
    ctx.strokeStyle = "rgba(242, 228, 200, 0.22)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.ellipse(cx, cy + 4, scale * 1.48, scale * 0.42, -0.22 + targetTiltY * 0.12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Sort faces back-to-front (painter's algorithm)
    const sorted = faces.map(f => {
      const a = projected[f[0]], b = projected[f[1]], c = projected[f[2]];
      const avgZ = (a.z + b.z + c.z) / 3;
      // Compute surface normal for chrome/monochrome specular shading
      const ux = b.vx - a.vx, uy = b.vy - a.vy, uz = b.vz - a.vz;
      const vx = c.vx - a.vx, vy = c.vy - a.vy, vz = c.vz - a.vz;
      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      // Light from top-left-front
      const light = Math.max(0, nx * -0.4 + ny * -0.65 + nz * 0.65);
      return { a, b, c, avgZ, light };
    }).sort((p, q) => p.avgZ - q.avgZ);

    for (const f of sorted) {
      const lum = Math.round(28 + f.light * 212);
      const spec = f.light > 0.78 ? 1 : 0;
      ctx.beginPath();
      ctx.moveTo(f.a.x, f.a.y);
      ctx.lineTo(f.b.x, f.b.y);
      ctx.lineTo(f.c.x, f.c.y);
      ctx.closePath();
      ctx.fillStyle = spec
        ? `rgb(${Math.min(255, lum + 18)}, ${Math.min(248, lum + 12)}, ${Math.min(238, lum)})`
        : `rgb(${lum}, ${lum}, ${Math.min(255, lum + 6)})`;
      ctx.fill();
      ctx.strokeStyle = "rgba(242, 228, 200, 0.34)";
      ctx.lineWidth = 0.85;
      ctx.stroke();
    }

    sculptureRaf = requestAnimationFrame(renderFrame);
  };

  sculptureRaf = requestAnimationFrame(renderFrame);
}

function wireHomeInteractions() {
  // Hero subtle mouse parallax
  const hero = document.getElementById("home-hero");
  if (hero) {
    hero.addEventListener("pointermove", (e) => {
      const rect = hero.getBoundingClientRect();
      const dx = ((e.clientX - rect.left) / rect.width - 0.5) * 28;
      const dy = ((e.clientY - rect.top) / rect.height - 0.5) * 20;
      hero.style.setProperty("--mx", `${dx.toFixed(1)}px`);
      hero.style.setProperty("--my", `${dy.toFixed(1)}px`);
    });
  }

  // 3D Cover-Flow initial layout & interactions
  updateCoverFlowLayout();
  syncPlayerUI();
  startVisualizerLoop();

  document.querySelectorAll(".cf-card").forEach(card => {
    card.addEventListener("click", () => {
      const idx = Number(card.dataset.cfIndex);
      if (idx === activeDropIndex) {
        beatEngine.toggle();
      } else {
        activeDropIndex = idx;
        beatEngine.setTrack(idx, beatEngine.isPlaying);
        updateCoverFlowLayout();
      }
    });
  });

  const prevCf = document.getElementById("cf-prev");
  const nextCf = document.getElementById("cf-next");
  prevCf?.addEventListener("click", () => {
    activeDropIndex = (activeDropIndex - 1 + BEAT_TRACKS.length) % BEAT_TRACKS.length;
    beatEngine.setTrack(activeDropIndex, beatEngine.isPlaying);
    updateCoverFlowLayout();
  });
  nextCf?.addEventListener("click", () => {
    activeDropIndex = (activeDropIndex + 1) % BEAT_TRACKS.length;
    beatEngine.setTrack(activeDropIndex, beatEngine.isPlaying);
    updateCoverFlowLayout();
  });

  // Audio player controls
  document.getElementById("player-play")?.addEventListener("click", () => beatEngine.toggle());
  document.getElementById("player-prev")?.addEventListener("click", () => beatEngine.prev());
  document.getElementById("player-next")?.addEventListener("click", () => beatEngine.next());
  document.getElementById("player-mute")?.addEventListener("click", () => beatEngine.toggleMute());

  const scrub = document.getElementById("player-scrub");
  scrub?.addEventListener("click", (e) => {
    const rect = scrub.getBoundingClientRect();
    const ratio = (e.clientX - rect.left) / rect.width;
    beatEngine.seek(ratio);
  });

  // Character-select artist switching
  document.querySelectorAll("#char-select-list .char-select-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      activeArtistSlug = btn.dataset.artistSlug;
      document.querySelectorAll("#char-select-list .char-select-btn").forEach(b => {
        const isSel = b.dataset.artistSlug === activeArtistSlug;
        b.classList.toggle("is-selected", isSel);
        b.setAttribute("aria-selected", String(isSel));
      });
      const art = ARTISTS.find(a => a.slug === activeArtistSlug) || ARTISTS[0];
      const slot = document.getElementById("char-stage-slot");
      if (slot) {
        slot.innerHTML = renderCharStageHtml(art);
        wireStagePlayButtons();
      }
    });
  });
  wireStagePlayButtons();

  // HUD callout boxes (hover + click)
  document.querySelectorAll(".hud-callout-box").forEach(box => {
    const activate = () => {
      activeHudIndex = Number(box.dataset.hudIndex);
      document.querySelectorAll(".hud-callout-box").forEach(b => {
        b.classList.toggle("is-active", Number(b.dataset.hudIndex) === activeHudIndex);
      });
      const hud = HUD_CALLOUTS[activeHudIndex];
      const pillar = LABEL_ENGINE_PILLARS[hud.pillarIndex];
      const detail = document.getElementById("hud-detail-panel");
      if (detail) detail.innerHTML = renderHudDetailHtml(hud, pillar);
    };
    box.addEventListener("click", activate);
    box.addEventListener("mouseenter", activate);
  });

  startSculptureCanvas();
}

function wireStagePlayButtons() {
  document.querySelectorAll("[data-play-track]").forEach(btn => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.dataset.playTrack);
      activeDropIndex = idx;
      beatEngine.play(idx);
      updateCoverFlowLayout();
      syncPlayerUI();
    });
  });
}

// ============================================================================
// STANDALONE ARTIST EPK VIEW (#/artist/<slug>)
// ============================================================================
function renderArtistPage(slug) {
  cleanupLoopResources();
  const artist = ARTISTS.find(a => a.slug === slug) || ARTISTS[0];
  const trackIdx = BEAT_TRACKS.findIndex(t => t.artistSlug === artist.slug);

  appRoot.innerHTML = `
    <section class="artist-epk-hero" style="background: ${artist.heroGradient}; --stage-accent: ${artist.accent};">
      <div class="container">
        <div style="display:flex; align-items:center; justify-content:space-between; gap:12px; flex-wrap:wrap; margin-bottom:22px;">
          <a href="#/roster" class="btn-outline-cream" style="padding:8px 14px; font-size:12px;">← Back to Roster</a>
          <span class="example-pill">EXAMPLE ARTIST · STANDALONE EPK TEMPLATE</span>
        </div>

        <div class="epk-grid">
          <div>
            <span class="hud-tag" style="color: ${artist.accent};">[ ${escapeHtml(artist.city)} · ${escapeHtml(artist.neighborhood)} ]</span>
            <h1 style="margin:0; font-family: var(--font-display); font-size: clamp(38px, 6vw, 66px); line-height: 0.98; color: var(--cream);">${escapeHtml(artist.name)}</h1>
            <p style="margin:12px 0 18px; font-size:18px; color: var(--cream-dim); max-width:560px;">${escapeHtml(artist.tagline)}</p>
            <p style="margin:0 0 24px; font-size:14.5px; color: var(--cream-dim); max-width:600px;">${escapeHtml(artist.bio)}</p>
            <div style="display:flex; flex-wrap:wrap; gap:12px;">
              <button type="button" class="btn-solid-gold" id="epk-play-btn" style="background: ${artist.accent}; border-color: ${artist.accent}; color: #09080B;">▶ Preview Demo Beat</button>
              <button type="button" class="btn-outline-cream" id="epk-book-btn">Book ${escapeHtml(artist.name)} Directly ↗</button>
            </div>
          </div>

          <div class="epk-card" style="border-color: color-mix(in srgb, ${artist.accent} 55%, rgba(242,228,200,0.18));">
            <span class="hud-tag" style="color: ${artist.accent};">[ INDEPENDENT TELEMETRY ]</span>
            <div style="display:grid; grid-template-columns: repeat(3, 1fr); gap:10px; margin: 12px 0 18px;">
              ${artist.stats.map(s => `
                <div style="padding:12px; border-radius:12px; background: rgba(9,8,11,0.7); border: 1px solid var(--border-subtle);">
                  <div style="font-family:var(--font-mono); font-size:10px; color:var(--cream-muted);">${escapeHtml(s.label)}</div>
                  <div style="font-family:var(--font-head); font-size:16px; font-weight:700; color:var(--cream); margin-top:4px;">${escapeHtml(s.value)}</div>
                </div>
              `).join("")}
            </div>
            <h4 style="margin:0 0 8px; font-family:var(--font-mono); font-size:11px; color:var(--cream-muted); text-transform:uppercase;">Credits &amp; Ownership</h4>
            <ul style="margin:0 0 18px; padding-left:18px; font-size:13px; color:var(--cream-dim); display:flex; flex-direction:column; gap:6px;">
              ${artist.credits.map(c => `<li>${escapeHtml(c)}</li>`).join("")}
            </ul>
            <div style="display:flex; flex-wrap:wrap; gap:8px;">
              ${artist.socials.map(s => `<a href="${s.url}" class="ri-link-btn">${escapeHtml(s.label)}</a>`).join("")}
            </div>
          </div>
        </div>

        <div style="margin-top:42px;">
          <span class="hud-tag" style="color: ${artist.accent};">[ SELECTED DISCOGRAPHY · 100% ARTIST-OWNED ]</span>
          <div class="epk-releases">
            ${artist.releases.map(rel => `
              <div class="epk-release-card">
                <span class="city-pill">${escapeHtml(rel.year)} · ${escapeHtml(rel.type)}</span>
                <h4>${escapeHtml(rel.title)}</h4>
                <p style="margin:0; font-size:12.5px; color:var(--cream-dim);">${escapeHtml(rel.note)}</p>
              </div>
            `).join("")}
          </div>
        </div>
      </div>
    </section>
  `;

  document.getElementById("epk-play-btn")?.addEventListener("click", () => {
    const idx = trackIdx >= 0 ? trackIdx : 0;
    if (beatEngine.isPlaying && beatEngine.trackIndex === idx) {
      beatEngine.pause();
    } else {
      beatEngine.play(idx);
    }
  });

  document.getElementById("epk-book-btn")?.addEventListener("click", () => {
    openBookingModal(artist.name);
  });
}

// ============================================================================
// INTERACTIVE RI PRODUCERS, BEATMAKERS & STUDIOS MAP (#/map)
// ============================================================================
function getPinColor(entry) {
  if (entry.primaryRole === "Beatmaker / Producer") return "#FFB81C"; // Gold
  if (entry.primaryRole === "Recording Studio") return "#D9381E"; // Crimson
  return "#9A2FB5"; // Purple for Mixing & Mastering
}

function renderMapPage() {
  cleanupLoopResources();
  const cities = Array.from(new Set(RI_DIRECTORY.map(r => r.city))).sort();
  const categories = [
    "All",
    "Beatmakers & Producers",
    "Recording Studios",
    "Mixing & Mastering",
    "Hip-Hop / R&B",
    "Live & Indie"
  ];

  appRoot.innerHTML = `
    <section class="map-page-section">
      <div class="container">
        <div class="section-header" style="margin-bottom:22px;">
          <div>
            <span class="hud-tag">[ VERIFIED RHODE ISLAND DIRECTORY · ${RI_DIRECTORY.length} SPOTS · ${cities.length} CITIES ]</span>
            <h1 class="section-title">RI Producers, Beatmakers &amp; Studios Map</h1>
            <p class="section-sub">Every pin below is a real, verified Rhode Island producer, beatmaker, engineer, or recording studio. Filter by role, search by sound or city, and click any pin or card to sync.</p>
          </div>
          <button type="button" class="btn-solid-gold" data-open-submit>+ Add a Producer / Studio</button>
        </div>

        <div class="map-hud-controls">
          <div class="map-search-row">
            <input type="search" id="map-search-input" class="hud-input" placeholder="Search producer, studio, genre (e.g. Hip-Hop, Pawtucket, mixing)..." value="${escapeHtml(mapState.query)}" />
            <select id="map-city-select" class="hud-select" aria-label="Filter by Rhode Island city">
              <option value="All">All RI Cities (${cities.length})</option>
              ${cities.map(c => `<option value="${escapeHtml(c)}" ${mapState.city === c ? "selected" : ""}>${escapeHtml(c)}</option>`).join("")}
            </select>
            <span class="hud-tag" id="map-result-count" style="margin:0; text-align:right;">SHOWING ${RI_DIRECTORY.length} / ${RI_DIRECTORY.length}</span>
          </div>

          <div class="map-filter-pills" id="map-filter-pills">
            ${categories.map(cat => `
              <button type="button" class="filter-pill ${mapState.category === cat ? "is-active" : ""}" data-map-cat="${escapeHtml(cat)}">
                ${cat === "All" ? `All (${RI_DIRECTORY.length})` : escapeHtml(cat)}
              </button>
            `).join("")}
          </div>
        </div>

        <div class="map-workspace">
          <div class="map-canvas-shell">
            <div id="ri-map" aria-label="Interactive map of Rhode Island producers, beatmakers, and recording studios"></div>
            <div class="map-legend-float">
              <span class="legend-item"><span class="legend-dot" style="background:#FFB81C;"></span> Beatmakers &amp; Producers</span>
              <span class="legend-item"><span class="legend-dot" style="background:#D9381E;"></span> Recording Studios</span>
              <span class="legend-item"><span class="legend-dot" style="background:#9A2FB5;"></span> Mixing &amp; Mastering</span>
            </div>
          </div>

          <div class="map-list-panel" id="map-list-panel"></div>
        </div>
      </div>
    </section>
  `;

  initRiMap();
}

function initRiMap() {
  const mapEl = document.getElementById("ri-map");
  if (!mapEl || typeof L === "undefined") return;

  if (riMapInstance) {
    riMapInstance.remove();
    riMapInstance = null;
  }

  riMapInstance = L.map("ri-map", {
    center: [41.72, -71.43],
    zoom: 10,
    scrollWheelZoom: true
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: "&copy; OpenStreetMap contributors"
  }).addTo(riMapInstance);

  const markerLayer = L.layerGroup().addTo(riMapInstance);
  const markerById = new Map();

  function getFiltered() {
    const q = mapState.query.trim().toLowerCase();
    return RI_DIRECTORY.filter(item => {
      if (mapState.category !== "All" && !(item.categories || []).includes(mapState.category)) {
        return false;
      }
      if (mapState.city !== "All" && item.city !== mapState.city) {
        return false;
      }
      if (q) {
        const hay = [
          item.name,
          item.primaryRole,
          item.city,
          item.locationLabel,
          item.summary,
          ...(item.specialties || []),
          ...(item.categories || [])
        ].join(" ").toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  function renderFiltered() {
    const list = getFiltered();
    markerLayer.clearLayers();
    markerById.clear();

    const countEl = document.getElementById("map-result-count");
    if (countEl) countEl.textContent = `SHOWING ${list.length} / ${RI_DIRECTORY.length}`;

    list.forEach(item => {
      const color = getPinColor(item);
      const icon = L.divIcon({
        className: "bbsc-leaflet-icon",
        html: `<div class="bbsc-pin-wrap" style="--pin-color: ${color};"><span class="bbsc-pin-ring"></span><span class="bbsc-pin-core"></span></div>`,
        iconSize: [24, 24],
        iconAnchor: [12, 12]
      });

      const marker = L.marker([item.lat, item.lng], { icon }).addTo(markerLayer);
      const popupLinks = (item.links || []).map(l => `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer" style="color:#FFB81C; font-weight:700; margin-right:10px;">${escapeHtml(l.label)} ↗</a>`).join("");
      marker.bindPopup(`
        <div style="min-width:210px;">
          <div style="font-family:JetBrains Mono,monospace; font-size:10px; color:${color}; text-transform:uppercase; margin-bottom:4px;">${escapeHtml(item.primaryRole)} · ${escapeHtml(item.city)}</div>
          <strong style="font-size:15px; display:block; margin-bottom:6px;">${escapeHtml(item.name)}</strong>
          <div style="font-size:12px; color:#d8cbb2; margin-bottom:8px;">${escapeHtml(item.summary)}</div>
          <div>${popupLinks}</div>
        </div>
      `);

      marker.on("click", () => {
        mapState.selectedId = item.id;
        highlightCard(item.id);
      });

      markerById.set(item.id, marker);
    });

    const panel = document.getElementById("map-list-panel");
    if (!panel) return;
    if (!list.length) {
      panel.innerHTML = `<div class="ri-card"><h3>No matching Rhode Island entries</h3><p>Try clearing your search or switching back to All (${RI_DIRECTORY.length}).</p></div>`;
      return;
    }

    panel.innerHTML = list.map(item => {
      const color = getPinColor(item);
      return `
        <article class="ri-card ${mapState.selectedId === item.id ? "is-active" : ""}" data-ri-id="${escapeHtml(item.id)}" style="--pin-color: ${color};">
          <div class="ri-card-top">
            <span class="ri-role-badge">${escapeHtml(item.primaryRole)}</span>
            <span class="ri-city-tag">${escapeHtml(item.locationLabel || item.city)}</span>
          </div>
          <h3>${escapeHtml(item.name)}</h3>
          <p>${escapeHtml(item.summary)}</p>
          <div class="ri-tags">
            ${(item.specialties || []).map(sp => `<span class="ri-tag">${escapeHtml(sp)}</span>`).join("")}
          </div>
          <div class="ri-links">
            ${(item.links || []).map(l => `<a class="ri-link-btn" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation()">${escapeHtml(l.label)} ↗</a>`).join("")}
          </div>
        </article>
      `;
    }).join("");

    panel.querySelectorAll(".ri-card[data-ri-id]").forEach(card => {
      card.addEventListener("click", () => {
        const id = card.dataset.riId;
        mapState.selectedId = id;
        highlightCard(id);
        const marker = markerById.get(id);
        const entry = RI_DIRECTORY.find(r => r.id === id);
        if (marker && entry && riMapInstance) {
          riMapInstance.setView([entry.lat, entry.lng], 13, { animate: true });
          marker.openPopup();
        }
      });
    });
  }

  function highlightCard(id) {
    document.querySelectorAll("#map-list-panel .ri-card").forEach(c => {
      const active = c.dataset.riId === id;
      c.classList.toggle("is-active", active);
      if (active) c.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  document.getElementById("map-search-input")?.addEventListener("input", (e) => {
    mapState.query = e.target.value;
    renderFiltered();
  });

  document.getElementById("map-city-select")?.addEventListener("change", (e) => {
    mapState.city = e.target.value;
    renderFiltered();
  });

  document.querySelectorAll("#map-filter-pills .filter-pill").forEach(pill => {
    pill.addEventListener("click", () => {
      mapState.category = pill.dataset.mapCat;
      document.querySelectorAll("#map-filter-pills .filter-pill").forEach(p => {
        p.classList.toggle("is-active", p.dataset.mapCat === mapState.category);
      });
      renderFiltered();
    });
  });

  renderFiltered();
}

// ============================================================================
// ROUTER, MODALS, KEYBOARD CONTROLS & LIFECYCLE
// ============================================================================
function cleanupLoopResources() {
  if (sculptureRaf) { cancelAnimationFrame(sculptureRaf); sculptureRaf = null; }
  if (visualizerRaf) { cancelAnimationFrame(visualizerRaf); visualizerRaf = null; }
  if (riMapInstance) { riMapInstance.remove(); riMapInstance = null; }
}

function setActiveNav(key) {
  document.querySelectorAll("[data-nav]").forEach(el => {
    el.classList.toggle("is-active", el.dataset.nav === key);
  });
}

function handleRoute() {
  const hash = window.location.hash || "#/";
  const drawer = document.getElementById("mobile-drawer");
  const menuBtn = document.getElementById("mobile-menu-btn");
  if (drawer) drawer.hidden = true;
  if (menuBtn) menuBtn.setAttribute("aria-expanded", "false");

  if (hash === "#/map") {
    setActiveNav("map");
    renderMapPage();
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }

  if (hash.startsWith("#/artist/")) {
    setActiveNav("roster");
    const slug = hash.replace("#/artist/", "").trim();
    renderArtistPage(slug);
    window.scrollTo({ top: 0, behavior: "instant" });
    return;
  }

  if (hash === "#/drops") {
    setActiveNav("drops");
    if (!document.getElementById("drops")) renderHome("drops");
    else document.getElementById("drops")?.scrollIntoView({ behavior: "smooth" });
    return;
  }

  if (hash === "#/roster") {
    setActiveNav("roster");
    if (!document.getElementById("roster")) renderHome("roster");
    else document.getElementById("roster")?.scrollIntoView({ behavior: "smooth" });
    return;
  }

  if (hash === "#/engine") {
    setActiveNav("engine");
    if (!document.getElementById("engine")) renderHome("engine");
    else document.getElementById("engine")?.scrollIntoView({ behavior: "smooth" });
    return;
  }

  setActiveNav("home");
  renderHome(null);
  window.scrollTo({ top: 0, behavior: "instant" });
}

// Modals
function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.hidden = false;
}

function closeAllModals() {
  document.querySelectorAll(".modal-backdrop").forEach(m => { m.hidden = true; });
}

function openBookingModal(artistName) {
  const title = document.getElementById("booking-modal-title");
  const sub = document.getElementById("booking-modal-sub");
  if (title) title.textContent = `Book ${artistName}`;
  if (sub) sub.textContent = `Direct independent inquiry for ${artistName} (Example Artist template) — zero label middleman.`;
  openModal("booking-modal");
}

function initGlobalEvents() {
  window.addEventListener("hashchange", handleRoute);
  beatEngine.subscribe(() => syncPlayerUI());

  // Left/Right arrow keys rotate the 3D cover-flow carousel when on Home
  window.addEventListener("keydown", (e) => {
    if (e.key === "Escape") closeAllModals();
    if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement?.tagName)) return;
    if (!document.getElementById("coverflow-stage")) return;
    if (e.key === "ArrowRight") {
      activeDropIndex = (activeDropIndex + 1) % BEAT_TRACKS.length;
      beatEngine.setTrack(activeDropIndex, beatEngine.isPlaying);
      updateCoverFlowLayout();
    } else if (e.key === "ArrowLeft") {
      activeDropIndex = (activeDropIndex - 1 + BEAT_TRACKS.length) % BEAT_TRACKS.length;
      beatEngine.setTrack(activeDropIndex, beatEngine.isPlaying);
      updateCoverFlowLayout();
    }
  });

  // Mobile menu toggle
  const menuBtn = document.getElementById("mobile-menu-btn");
  const drawer = document.getElementById("mobile-drawer");
  menuBtn?.addEventListener("click", () => {
    const isOpen = !drawer.hidden;
    drawer.hidden = isOpen;
    menuBtn.setAttribute("aria-expanded", String(!isOpen));
  });

  // Global delegated modal triggers
  document.addEventListener("click", (e) => {
    if (e.target.closest("#open-join-btn, #mobile-join-btn, [data-open-join]")) {
      openModal("join-modal");
    }
    if (e.target.closest("[data-open-submit]")) {
      openModal("submit-modal");
    }
    if (e.target.closest("[data-close-modal]") || e.target.classList.contains("modal-backdrop")) {
      closeAllModals();
    }
  });

  // Form submissions (static client-side preview feedback)
  document.getElementById("join-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fb = document.getElementById("join-feedback");
    if (fb) {
      fb.hidden = false;
      fb.textContent = `Pitch drafted for ${fd.get("artistName")} (${fd.get("city")}). Send this directly to @movinartistsmarket to claim your standalone EPK page.`;
    }
  });

  document.getElementById("submit-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fb = document.getElementById("submit-feedback");
    if (fb) {
      fb.hidden = false;
      fb.textContent = `Queued ${fd.get("name")} (${fd.get("role")} · ${fd.get("city")}) for verification on the Rhode Island map.`;
    }
  });

  document.getElementById("booking-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const fb = document.getElementById("booking-feedback");
    if (fb) {
      fb.hidden = false;
      fb.textContent = `Direct booking draft ready from ${fd.get("sender")}. Connect a real artist email or DM link here when swapping in a live artist.`;
    }
  });
}

initGlobalEvents();
handleRoute();
