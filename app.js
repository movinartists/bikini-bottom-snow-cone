import { BEAT_TRACKS, beatEngine } from "./audio.js";
import { COLLECTIVE_CONFIG, ARTISTS, RI_DIRECTORY } from "./data.js";

const DATA = { config: COLLECTIVE_CONFIG, artists: ARTISTS, producers: RI_DIRECTORY };
const appRoot = document.getElementById("app-root");

const ARTIST_IMAGES = {
  "soraia-vance": "assets/artist-1.svg",
  "kilo-401": "assets/artist-2.svg",
  "the-glass-harbor": "assets/artist-3.svg",
  "miel-and-static": "assets/artist-4.svg",
  "dante-marrow": "assets/artist-5.svg",
};

const NEON_THEMES = ["magenta", "cyan", "yellow", "acid", "purple"];

let activeTrackIndex = 0;
let mapInstance = null;
let mapMarkers = [];
let scrollRafId = null;
let vizRafId = null;
let cleanupScrollFns = [];

function escapeHtml(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getArtistImg(slug) {
  return ARTIST_IMAGES[slug] || "assets/artist-1.svg";
}

function tornEdgeSvg(fillTop, fillBottom, flip = false) {
  const d = flip
    ? "M0,44 L0,20 L48,26 L92,14 L145,28 L210,10 L275,24 L340,12 L410,27 L485,15 L560,29 L635,11 L710,25 L790,14 L865,28 L940,12 L1020,26 L1100,13 L1180,27 L1260,15 L1340,25 L1440,16 L1440,44 Z"
    : "M0,0 L1440,0 L1440,24 L1360,14 L1280,28 L1200,12 L1120,26 L1040,15 L960,30 L880,14 L800,27 L720,11 L640,26 L560,13 L480,29 L400,15 L320,27 L240,12 L160,26 L80,14 L0,25 Z";
  return `
    <div class="torn-edge" style="background:${fillTop};" aria-hidden="true">
      <svg viewBox="0 0 1440 44" preserveAspectRatio="none">
        <path d="${d}" fill="${fillBottom}" />
      </svg>
    </div>
  `;
}

function chromeBlobSvg(id, size = 86) {
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="chr-${id}" cx="35%" cy="30%" r="68%">
          <stop offset="0%" stop-color="#ffffff"/>
          <stop offset="28%" stop-color="#cfd5e2"/>
          <stop offset="56%" stop-color="#2a2d36"/>
          <stop offset="82%" stop-color="#e8edf7"/>
          <stop offset="100%" stop-color="#111218"/>
        </radialGradient>
      </defs>
      <path d="M36 22C58 8 92 18 102 44C112 70 96 102 68 106C40 110 14 90 12 62C10 34 14 36 36 22Z" fill="url(#chr-${id})" stroke="rgba(255,255,255,0.65)" stroke-width="1.5"/>
      <ellipse cx="44" cy="40" rx="14" ry="7" transform="rotate(-24 44 40)" fill="rgba(255,255,255,0.82)"/>
    </svg>
  `;
}

/* ==========================================================================
   HOME VIEW (ALL 6 SECTIONS FUSED)
   ========================================================================== */
function renderHome() {
  const artists = DATA.artists;
  const featured = artists[0];
  const stackArtists = [artists[1], artists[2]];
  const producers = DATA.producers;

  appRoot.innerHTML = `
    <!-- 01 / 3D GALLERY SCULPTURAL PATCH HERO -->
    <section class="hero-gallery" id="sec-cover">
      <div class="hero-ghost-layer">
        <div class="hero-ghost-word" id="hero-ghost-word">INDEPENDENT</div>
      </div>

      <div class="hero-guide-v left"></div>
      <div class="hero-guide-v right"></div>
      <div class="hero-guide-h"></div>

      <div class="hero-sculpture-stage">
        <div class="hero-3d-frame" id="hero-3d-frame">
          <img
            src="assets/hero-3d-patch.svg"
            alt="Bikini Bottom Snow Cone 3D Floating Gallery Patch Emblem"
            class="hero-3d-img"
          />

          <button class="hud-box hud-tl" data-scroll-target="#sec-engine" type="button">
            <strong>[100% MASTERS]</strong>
            Artists own every recording &amp; identity
          </button>
          <button class="hud-box hud-tr" data-scroll-target="#sec-map" type="button">
            <strong>[21 RI STUDIOS]</strong>
            Verified producers &amp; beatmakers map
          </button>
          <button class="hud-box hud-ml" data-scroll-target="#sec-zine" type="button">
            <strong>[STANDALONE EPKS]</strong>
            Every artist gets their own site
          </button>
          <button class="hud-box hud-mr" data-scroll-target="#sec-deck" type="button">
            <strong>[3D BEAT DECK]</strong>
            Live 5-track preview player
          </button>
          <button class="hud-box hud-bl" data-scroll-target="#sec-roster" type="button">
            <strong>[PROVIDENCE · 401]</strong>
            Rhode Island creative engine
          </button>
          <button class="hud-box hud-br" data-scroll-target="#sec-engine" type="button">
            <strong>[NO 360 DEALS]</strong>
            Collective rollout, zero sign-aways
          </button>
        </div>
      </div>

      <div class="hero-exhibition-bar">
        <div>
          <div class="hero-kicker-row">
            <span class="hero-issue-tag">ISSUE 01 // PROVIDENCE · RI</span>
            <span class="hero-coords">41.8240° N, 71.4128° W · PROVIDENCE, RI</span>
          </div>
          <h1 class="hero-title">
            INDEPENDENT ARTISTS.
            <span class="brush-accent">LABEL POWER.</span>
          </h1>
        </div>
        <div class="hero-meta-col">
          <div class="hero-exhibition-specs">
            (WHAT YOU GET) <span>FREE STANDALONE ARTIST PAGE &bull; DIRECT BOOKING (0% CUT) &bull; 21 VERIFIED RI STUDIOS</span><br />
            (DEAL) <span>YOU KEEP 100% OF YOUR MASTERS &amp; STAY INDEPENDENT</span>
          </div>
          <div class="hero-cta-row">
            <button type="button" class="cta-signal-btn solid" data-open-join>JOIN AS AN ARTIST &rarr;</button>
            <button type="button" class="cta-signal-btn" data-open-book>BOOK AN ARTIST &rarr;</button>
            <a href="#/map" class="btn-ghost">RI PRODUCER MAP (21) &rarr;</a>
            <button type="button" class="btn-ghost" data-scroll-target="#sec-deck">&#9654; 3D BEAT DECK</button>
          </div>
        </div>
      </div>
    </section>

    <!-- SCROLL-DRIVEN KINETIC MARQUEE RIBBONS -->
    <div class="kinetic-ribbons" aria-hidden="true">
      <div class="ribbon-acid">
        <div class="ribbon-track" id="ribbon-left">
          <span class="ribbon-text">BIKINI BOTTOM SNOW CONE <span class="star">&#9733;</span> 100% MASTERS <span class="star">&#9733;</span> INDEPENDENT ARTISTS <span class="star">&#9733;</span> RHODE ISLAND <span class="star">&#9733;</span> 21 VERIFIED STUDIOS <span class="star">&#9733;</span></span>
          <span class="ribbon-text">BIKINI BOTTOM SNOW CONE <span class="star">&#9733;</span> 100% MASTERS <span class="star">&#9733;</span> INDEPENDENT ARTISTS <span class="star">&#9733;</span> RHODE ISLAND <span class="star">&#9733;</span> 21 VERIFIED STUDIOS <span class="star">&#9733;</span></span>
        </div>
      </div>
      <div class="ribbon-paper">
        <div class="ribbon-track" id="ribbon-right">
          <span class="ribbon-text">01 / SORAIA VANCE &bull; 02 / KILO 401 &bull; 03 / THE GLASS HARBOR &bull; 04 / MIEL &amp; STATIC &bull; 05 / DANTE MARROW &bull; PROVIDENCE &bull; PAWTUCKET &bull; NEWPORT &bull;</span>
          <span class="ribbon-text">01 / SORAIA VANCE &bull; 02 / KILO 401 &bull; 03 / THE GLASS HARBOR &bull; 04 / MIEL &amp; STATIC &bull; 05 / DANTE MARROW &bull; PROVIDENCE &bull; PAWTUCKET &bull; NEWPORT &bull;</span>
        </div>
      </div>
    </div>

    <!-- TORN PAPER EDGE INTO SIGNAL/VOID COLLAGE -->
    ${tornEdgeSvg("#050507", "#eae8e2", true)}

    <!-- 02 / SIGNAL/VOID TORN-PAPER COLLAGE + ACID-GREEN GRAFFITI LAYERING -->
    <section class="zine-collage-section" id="sec-zine">
      <div class="zine-inner">
        <div class="zine-header reveal-up">
          <div>
            <span class="zine-tag">02 / SIGNAL FEED &mdash; EXAMPLE TRANSMISSIONS</span>
            <h2 class="zine-title">THE SCENE HAS A<br />SECOND SKIN.</h2>
            <svg class="zine-underline" viewBox="0 0 240 14" fill="none">
              <path d="M3 10C65 4 150 3 237 8" stroke="#ff1e8e" stroke-width="5" stroke-linecap="round"/>
            </svg>
          </div>
          <div class="halftone-bars" aria-hidden="true">
            <div class="ht-bar"></div>
            <div class="ht-bar"></div>
            <div class="ht-bar"></div>
            <div class="ht-bar"></div>
            <div class="ht-bar"></div>
          </div>
        </div>

        <div class="zine-grid">
          <!-- Neon Lime Curved Connector SVG -->
          <svg class="zine-connectors" viewBox="0 0 1200 540" preserveAspectRatio="none" aria-hidden="true">
            <path d="M 560 230 C 640 230, 640 115, 700 115" stroke="#9dff00" stroke-width="3.5" fill="none" />
            <circle cx="700" cy="115" r="6" fill="#9dff00" />
            <path d="M 560 290 C 640 290, 640 395, 700 395" stroke="#9dff00" stroke-width="3.5" fill="none" />
            <circle cx="700" cy="395" r="6" fill="#9dff00" />
          </svg>

          <!-- Left Featured Cutout Card -->
          <article class="zine-feature-card reveal-up">
            <div class="zine-photo-wrap">
              <img src="${getArtistImg(featured.slug)}" alt="${escapeHtml(featured.name)} editorial portrait" />
              <div class="graffiti-slash" aria-hidden="true"></div>
              <span class="graffiti-tag-overlay">401 LIVE!</span>
              <div class="cyan-crosshair" aria-hidden="true"></div>
            </div>
            <div class="zine-label-bar">
              <div>
                <span class="zine-card-num">01 / EXAMPLE ARTIST &bull; ${escapeHtml(featured.city)}</span>
                <h3 class="zine-card-title">${escapeHtml(featured.name)}</h3>
                <div class="zine-card-sub">${escapeHtml(featured.genre)}</div>
              </div>
              <a href="#/artist/${featured.slug}" class="zine-arrow-btn" aria-label="Open ${escapeHtml(featured.name)} standalone page">&rarr;</a>
            </div>
          </article>

          <!-- Right Stacked Transmission Cards -->
          <div class="zine-stack">
            ${stackArtists.map((art, i) => `
              <article class="zine-stack-card ${i === 0 ? "cyan-edge" : "magenta-edge"} reveal-up">
                <div class="zine-stack-media">
                  <img class="zine-stack-img" src="${getArtistImg(art.slug)}" alt="${escapeHtml(art.name)} portrait" />
                </div>
                <div class="zine-stack-body">
                  <div>
                    <span class="zine-card-num">0${i + 2} / EXAMPLE ARTIST &bull; ${escapeHtml(art.city)}</span>
                    <h3 class="zine-card-title">${escapeHtml(art.name)}</h3>
                    <div class="zine-card-sub">${escapeHtml(art.genre)}</div>
                  </div>
                  <div class="zine-stack-actions">
                    <button type="button" class="mini-play-btn" data-play-slug="${art.slug}">&#9654; PLAY BEAT</button>
                    <a href="#/artist/${art.slug}" class="mini-epk-link">OPEN SITE &rarr;</a>
                  </div>
                </div>
              </article>
            `).join("")}

            <div style="display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap;padding-top:6px;">
              <span style="font-family:var(--font-mono);font-size:0.75rem;color:#222;letter-spacing:0.06em;">
                EVERY ARTIST LOOKS &amp; RUNS 100% INDEPENDENT
              </span>
              <button type="button" class="cta-signal-btn dark-ink" data-scroll-target="#sec-roster">VIEW ALL 5 ARTISTS &rarr;</button>
            </div>
          </div>
        </div>
      </div>

      <div class="chrome-blob" style="top:34px;right:4%;" data-parallax-speed="0.14">${chromeBlobSvg("a", 84)}</div>
      <div class="chrome-blob" style="bottom:28px;left:3%;" data-parallax-speed="-0.12">${chromeBlobSvg("b", 72)}</div>
    </section>

    <!-- TORN PAPER EDGE BACK TO PITCH BLACK -->
    ${tornEdgeSvg("#050507", "#eae8e2", false)}

    <!-- 03 / VOICES IN THE STATIC + 3D PERSPECTIVE GALLERY -->
    <section class="voices-section" id="sec-roster">
      <div class="voices-inner">
        <div class="voices-top reveal-up">
          <div>
            <span class="section-kicker">03 / INDEPENDENT ROSTER</span>
            <h2 class="voices-heading">VOICES IN THE STATIC.</h2>
          </div>
          <p class="voices-sub">
            Five example Rhode Island artists. Click any card to launch their standalone independent artist site &amp; EPK with zero shared label clutter — or hit play to preview their track on the 3D Beat Deck.
          </p>
        </div>

        <div class="gallery-3d-stage">
          <div class="gallery-3d-wall" id="gallery-3d-wall">
            ${artists.map((art, idx) => `
              <article class="voice-cutout-card reveal-up" data-neon="${NEON_THEMES[idx % NEON_THEMES.length]}">
                <div class="voice-img-wrap">
                  <img src="${getArtistImg(art.slug)}" alt="${escapeHtml(art.name)} album portrait" />
                  <span class="example-pill">EXAMPLE ARTIST</span>
                </div>
                <div class="voice-meta">
                  <span class="voice-num">0${idx + 1} / ${escapeHtml(art.city)}</span>
                  <h3 class="voice-name">${escapeHtml(art.name)}</h3>
                  <div class="voice-role">${escapeHtml(art.genre)}</div>
                  <div class="voice-card-footer">
                    <a href="#/artist/${art.slug}" class="voice-epk-btn">STANDALONE SITE &rarr;</a>
                    <button type="button" class="voice-play-dot" data-play-slug="${art.slug}" aria-label="Preview ${escapeHtml(art.name)}">&#9654;</button>
                  </div>
                </div>
              </article>
            `).join("")}
          </div>
        </div>
      </div>
    </section>

    <!-- 04 / SPOTIFY-STYLE 3D ALBUM COVER-FLOW & WORKING BEAT PLAYER -->
    <section class="spotify-deck-section" id="sec-deck">
      <div class="spotify-inner">
        <div class="spotify-badge-row">
          <span>&#9679;</span>
          <span>04 / 3D ALBUM DECK &mdash; LIVE WEB AUDIO PREVIEW</span>
        </div>
        <h2 class="spotify-heading">SPIN THE ROSTER IN 3D</h2>
        <p class="spotify-sub">
          Click any tilted album sleeve, drag, or use your arrow keys to spin releases to center stage. Hit Play on the glass bar for live synthesized beat loops.
        </p>

        <div class="coverflow-stage" id="coverflow-stage" tabindex="0" aria-label="3D Album Cover Flow">
          ${BEAT_TRACKS.map((tr, idx) => `
            <div class="cf-card" data-cf-index="${idx}">
              <div class="cf-art-wrap">
                <img src="${getArtistImg(tr.artistSlug)}" alt="${escapeHtml(tr.artistName)} - ${escapeHtml(tr.title)}" />
                <span class="cf-art-badge">${tr.bpm} BPM &bull; ${escapeHtml(tr.style)}</span>
              </div>
              <div class="cf-artist-name">${escapeHtml(tr.artistName)}</div>
              <div class="cf-track-title">${escapeHtml(tr.title)}</div>
            </div>
          `).join("")}
        </div>

        <p class="cf-caption" id="cf-caption"></p>

        <div class="glass-player" role="region" aria-label="Beat preview player">
          <div class="player-controls">
            <button type="button" class="p-btn" id="btn-prev" aria-label="Previous release">&#9198;</button>
            <button type="button" class="p-btn play-main" id="btn-play" aria-label="Play or pause beat">&#9654;</button>
            <button type="button" class="p-btn" id="btn-next" aria-label="Next release">&#9197;</button>
          </div>

          <div class="player-now">
            <img id="player-thumb" class="player-thumb" src="${getArtistImg(BEAT_TRACKS[0].artistSlug)}" alt="Active album cover" />
            <div class="player-meta">
              <div class="player-artist" id="player-artist">${escapeHtml(BEAT_TRACKS[0].artistName)}</div>
              <div class="player-track" id="player-track">${escapeHtml(BEAT_TRACKS[0].title)} &bull; ${BEAT_TRACKS[0].bpm} BPM</div>
              <div class="player-progress-track">
                <div class="player-progress-fill" id="player-progress"></div>
              </div>
            </div>
          </div>

          <div class="player-right">
            <div class="waveform-bars" id="waveform-bars" aria-hidden="true">
              <span></span><span></span><span></span><span></span><span></span><span></span><span></span>
            </div>
            <a href="#/artist/${BEAT_TRACKS[0].artistSlug}" class="player-epk-pill" id="player-epk-link">OPEN EPK &rarr;</a>
          </div>
        </div>
      </div>
    </section>

    <!-- TORN PAPER EDGE INTO LABEL ENGINE -->
    ${tornEdgeSvg("#0b0918", "#eae8e2", true)}

    <!-- 05 / THE LABEL ENGINE -->
    <section class="engine-band" id="sec-engine">
      <div class="engine-inner">
        <div class="engine-top reveal-up">
          <div>
            <span class="zine-tag">05 / HOW BIKINI BOTTOM SNOW CONE WORKS</span>
            <h2 class="zine-title">GET THE NEXT SIGNAL.</h2>
          </div>
          <button type="button" class="cta-signal-btn dark-ink" data-scroll-target="#sec-map">EXPLORE 21 RI STUDIOS &rarr;</button>
        </div>

        <div class="engine-grid">
          <div class="engine-card reveal-up">
            <span class="engine-num">01 // OWNERSHIP</span>
            <h3>100% MASTERS</h3>
            <p>Every artist stays legally independent, keeps 100% of their masters and publishing, and runs their own standalone EPK site.</p>
          </div>
          <div class="engine-card reveal-up">
            <span class="engine-num">02 // ROLLOUT</span>
            <h3>SHARED CAMPAIGNS</h3>
            <p>Plug into collective release calendars, playlist pitching, press blasts, and Providence street-team promo whenever you drop.</p>
          </div>
          <div class="engine-card reveal-up">
            <span class="engine-num">03 // VISUALS</span>
            <h3>SHOWCASES &amp; MERCH</h3>
            <p>Pool resources for live sets, pop-up merch drops, editorial shoots, and independent live showcases across Rhode Island.</p>
          </div>
          <div class="engine-card reveal-up">
            <span class="engine-num">04 // NETWORK</span>
            <h3>401 STUDIO MAP</h3>
            <p>Direct access to 21 verified Rhode Island producers, beatmakers, engineers, and recording rooms — no gatekeepers.</p>
          </div>
        </div>
      </div>
    </section>

    <!-- TORN PAPER EDGE BACK TO DARK FOR RI MAP -->
    ${tornEdgeSvg("#050507", "#eae8e2", false)}

    <!-- 06 / INTERACTIVE RHODE ISLAND PRODUCERS, BEATMAKERS & STUDIOS MAP -->
    ${renderMapSectionMarkup(producers, false)}
  `;

  wireHomeInteractions();
  initRiMap(producers);
}

/* ==========================================================================
   MAP SECTION MARKUP & INTERACTIVE LEAFLET MAP (ALL 21 VERIFIED RI SPOTS)
   ========================================================================== */
function renderMapSectionMarkup(producers, standalone) {
  const cities = [...new Set(producers.map(p => p.city))];
  return `
    <section class="ri-map-section ${standalone ? "standalone-view" : ""}" id="sec-map">
      <div class="ri-map-inner">
        <div class="map-header-row">
          <div>
            <span class="section-kicker">06 / RHODE ISLAND RECORDING DIRECTORY &bull; ${producers.length} VERIFIED SPOTS ACROSS ${cities.length} CITIES</span>
            <h2 class="map-title">RI PRODUCERS, BEATMAKERS &amp; STUDIOS MAP</h2>
          </div>
          <button type="button" class="cta-signal-btn" id="map-submit-trigger">+ SUBMIT RI PRODUCER</button>
        </div>

        <div class="map-controls">
          <input type="search" id="map-search-input" class="map-search" placeholder="Search by studio, producer, city (Providence, Newport, Pawtucket...) or genre..." aria-label="Search Rhode Island producers and studios" />
          <div class="filter-pills" id="map-role-pills">
            <button type="button" class="filter-pill active" data-role="ALL">ALL (${producers.length})</button>
            <button type="button" class="filter-pill" data-role="Studio">RECORDING STUDIOS</button>
            <button type="button" class="filter-pill" data-role="Producer">PRODUCERS / BEATMAKERS</button>
            <button type="button" class="filter-pill" data-role="Engineer">MIXING / MASTERING</button>
          </div>
        </div>

        <div class="map-workspace">
          <div class="map-canvas-shell">
            <div id="ri-leaflet-map" aria-label="Interactive map of Rhode Island producers and studios"></div>
          </div>
          <div class="map-list-panel" id="map-list-panel"></div>
        </div>
      </div>
    </section>
  `;
}

function getPinColor(role) {
  const r = String(role || "").toLowerCase();
  if (r.includes("producer") || r.includes("beat")) return "#d4ff00";
  if (r.includes("mix") || r.includes("master") || r.includes("engineer")) return "#00f0ff";
  return "#ff1e8e";
}

function initRiMap(producers) {
  const mapEl = document.getElementById("ri-leaflet-map");
  const listEl = document.getElementById("map-list-panel");
  const searchEl = document.getElementById("map-search-input");
  const pillsEl = document.getElementById("map-role-pills");
  if (!mapEl || !listEl || typeof window.L === "undefined") return;

  if (mapInstance) {
    mapInstance.remove();
    mapInstance = null;
  }

  mapInstance = window.L.map(mapEl, {
    center: [41.70, -71.44],
    zoom: 10,
    scrollWheelZoom: false,
  });

  window.L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: "&copy; OpenStreetMap contributors",
  }).addTo(mapInstance);

  let activeRole = "ALL";
  let activeId = null;

  function filterItems() {
    const q = (searchEl?.value || "").trim().toLowerCase();
    return producers.filter(p => {
      const roleStr = [p.primaryRole, ...(p.categories || [])].join(" ").toLowerCase();
      const roleMatch =
        activeRole === "ALL" ||
        (activeRole === "Studio" && roleStr.includes("studio")) ||
        (activeRole === "Producer" && (roleStr.includes("producer") || roleStr.includes("beat"))) ||
        (activeRole === "Engineer" && (roleStr.includes("mix") || roleStr.includes("master") || roleStr.includes("engineer")));
      if (!roleMatch) return false;
      if (!q) return true;
      const hay = [p.name, p.city, p.locationLabel, p.primaryRole, p.summary, ...(p.categories || []), ...(p.specialties || [])].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }

  function renderMapAndList() {
    mapMarkers.forEach(m => m.marker.remove());
    mapMarkers = [];
    const items = filterItems();

    items.forEach(p => {
      const color = getPinColor(p.primaryRole);
      const icon = window.L.divIcon({
        className: "bbsc-pin-wrap",
        html: `<div class="custom-ri-pin" style="background:${color};color:${color};"></div>`,
        iconSize: [16, 16],
        iconAnchor: [8, 8],
      });

      const marker = window.L.marker([p.lat, p.lng], { icon }).addTo(mapInstance);
      marker.bindPopup(`
        <div style="font-family:Inter,sans-serif;min-width:190px;">
          <strong style="font-size:0.95rem;color:#d4ff00;">${escapeHtml(p.name)}</strong><br/>
          <span style="font-size:0.75rem;color:#00f0ff;">${escapeHtml(p.primaryRole)} &bull; ${escapeHtml(p.locationLabel || p.city + ", RI")}</span>
          <p style="margin:6px 0 0;font-size:0.78rem;color:#eee;">${escapeHtml(p.summary || "")}</p>
        </div>
      `);

      marker.on("click", () => {
        activeId = p.id || p.name;
        highlightCard(activeId);
      });

      mapMarkers.push({ id: p.id || p.name, item: p, marker });
    });

    if (!items.length) {
      listEl.innerHTML = `<div class="producer-card"><p class="producer-desc">No Rhode Island studios match that filter. Clear search to see all ${producers.length} verified spots.</p></div>`;
      return;
    }

    listEl.innerHTML = items.map(p => {
      const pid = p.id || p.name;
      return `
        <article class="producer-card ${activeId === pid ? "active" : ""}" data-pid="${escapeHtml(pid)}">
          <div class="producer-top">
            <h3 class="producer-name">${escapeHtml(p.name)}</h3>
            <span class="producer-role-tag">${escapeHtml(p.primaryRole || "Studio")}</span>
          </div>
          <div class="producer-city">${escapeHtml(p.locationLabel || (p.city + ", RI"))}</div>
          <p class="producer-desc">${escapeHtml(p.summary || "")}</p>
          <div class="producer-genres">
            ${(p.specialties || []).map(g => `<span class="genre-chip">${escapeHtml(g)}</span>`).join("")}
          </div>
          <div class="producer-links">
            ${(p.links || []).map(l => `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.label).toUpperCase()} &nearr;</a>`).join("")}
          </div>
        </article>
      `;
    }).join("");

    listEl.querySelectorAll(".producer-card").forEach(card => {
      card.addEventListener("click", (e) => {
        if (e.target.closest("a")) return;
        const pid = card.getAttribute("data-pid");
        activeId = pid;
        highlightCard(pid);
        const found = mapMarkers.find(m => m.id === pid);
        if (found) {
          mapInstance.flyTo([found.item.lat, found.item.lng], 13, { duration: 0.6 });
          found.marker.openPopup();
        }
      });
    });
  }

  function highlightCard(pid) {
    listEl.querySelectorAll(".producer-card").forEach(c => {
      const isMatch = c.getAttribute("data-pid") === pid;
      c.classList.toggle("active", isMatch);
      if (isMatch) c.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  searchEl?.addEventListener("input", renderMapAndList);
  pillsEl?.querySelectorAll(".filter-pill").forEach(btn => {
    btn.addEventListener("click", () => {
      pillsEl.querySelectorAll(".filter-pill").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      activeRole = btn.getAttribute("data-role") || "ALL";
      renderMapAndList();
    });
  });

  document.getElementById("map-submit-trigger")?.addEventListener("click", () => openModal("submit-modal"));
  renderMapAndList();
  setTimeout(() => mapInstance?.invalidateSize(), 250);
}

/* ==========================================================================
   3D COVER-FLOW & BEAT PLAYER INTERACTIONS
   ========================================================================== */
function updateCoverFlow() {
  const cards = document.querySelectorAll(".cf-card");
  if (!cards.length) return;
  const total = cards.length;

  cards.forEach((card, i) => {
    let offset = i - activeTrackIndex;
    if (offset > total / 2) offset -= total;
    if (offset < -total / 2) offset += total;

    const abs = Math.abs(offset);
    const tx = offset * 175;
    const tz = -abs * 130;
    const ry = offset * -24;
    const scale = Math.max(0.72, 1 - abs * 0.13);
    const opacity = abs > 2 ? 0 : 1 - abs * 0.22;

    card.style.transform = `translateX(${tx}px) translateZ(${tz}px) rotateY(${ry}deg) scale(${scale})`;
    card.style.zIndex = String(20 - abs);
    card.style.opacity = String(opacity);
    card.style.filter = abs === 0 ? "none" : `brightness(${Math.max(0.55, 1 - abs * 0.2)})`;
    card.classList.toggle("is-center", abs === 0);
  });

  const tr = BEAT_TRACKS[activeTrackIndex];
  const caption = document.getElementById("cf-caption");
  const thumb = document.getElementById("player-thumb");
  const artistEl = document.getElementById("player-artist");
  const trackEl = document.getElementById("player-track");
  const epkLink = document.getElementById("player-epk-link");

  if (caption) caption.textContent = `${tr.badge} — ${tr.description}`;
  if (thumb) thumb.src = getArtistImg(tr.artistSlug);
  if (artistEl) artistEl.textContent = tr.artistName;
  if (trackEl) trackEl.textContent = `${tr.title} • ${tr.bpm} BPM • ${tr.style}`;
  if (epkLink) epkLink.setAttribute("href", `#/artist/${tr.artistSlug}`);
}

function syncPlayButton() {
  const btn = document.getElementById("btn-play");
  if (!btn) return;
  btn.innerHTML = beatEngine.getState().isPlaying ? "&#10074;&#10074;" : "&#9654;";
}

function startVizLoop() {
  if (vizRafId) cancelAnimationFrame(vizRafId);
  const bars = () => document.querySelectorAll("#waveform-bars span");
  const prog = () => document.getElementById("player-progress");

  function tick() {
    const bList = bars();
    const pEl = prog();
    if (beatEngine.getState().isPlaying) {
      const levels = beatEngine.getVisualizerBars(bList.length);
      bList.forEach((b, i) => {
        const h = levels[i] ? Math.max(5, Math.min(24, levels[i] * 24)) : (6 + Math.sin(performance.now() * 0.012 + i * 1.1) * 9 + 9);
        b.style.height = `${h}px`;
      });
      if (pEl && true) {
        pEl.style.width = `${Math.min(100, (beatEngine.getState().progress * 100))}%`;
      }
    } else {
      bList.forEach((b, i) => {
        b.style.height = `${5 + (i % 3) * 3}px`;
      });
    }
    vizRafId = requestAnimationFrame(tick);
  }
  vizRafId = requestAnimationFrame(tick);
}

/* ==========================================================================
   SCROLL-DRIVEN 3D PARALLAX, KINETIC RIBBONS & REVEALS
   ========================================================================== */
function wireHomeInteractions() {
  cleanupLoopResources();

  // 3D Cover-flow setup
  updateCoverFlow();
  syncPlayButton();
  startVizLoop();

  document.querySelectorAll(".cf-card").forEach(card => {
    card.addEventListener("click", () => {
      const idx = Number(card.getAttribute("data-cf-index"));
      if (idx === activeTrackIndex) {
        (beatEngine.getState().isPlaying && beatEngine.getState().trackIndex === activeTrackIndex ? beatEngine.pause() : beatEngine.play(activeTrackIndex));
        syncPlayButton();
      } else {
        activeTrackIndex = idx;
        updateCoverFlow();
        if (beatEngine.getState().isPlaying) {
          beatEngine.play(activeTrackIndex);
        }
      }
    });
  });

  document.getElementById("btn-play")?.addEventListener("click", () => {
    (beatEngine.getState().isPlaying && beatEngine.getState().trackIndex === activeTrackIndex ? beatEngine.pause() : beatEngine.play(activeTrackIndex));
    syncPlayButton();
  });

  document.getElementById("btn-prev")?.addEventListener("click", () => {
    activeTrackIndex = (activeTrackIndex - 1 + BEAT_TRACKS.length) % BEAT_TRACKS.length;
    updateCoverFlow();
    if (beatEngine.getState().isPlaying) beatEngine.play(activeTrackIndex);
  });

  document.getElementById("btn-next")?.addEventListener("click", () => {
    activeTrackIndex = (activeTrackIndex + 1) % BEAT_TRACKS.length;
    updateCoverFlow();
    if (beatEngine.getState().isPlaying) beatEngine.play(activeTrackIndex);
  });

  const stage = document.getElementById("coverflow-stage");
  stage?.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") document.getElementById("btn-prev")?.click();
    if (e.key === "ArrowRight") document.getElementById("btn-next")?.click();
    if (e.key === " ") { e.preventDefault(); document.getElementById("btn-play")?.click(); }
  });

  // Play buttons on Zine & Roster cards
  document.querySelectorAll("[data-play-slug]").forEach(btn => {
    btn.addEventListener("click", () => {
      const slug = btn.getAttribute("data-play-slug");
      const idx = BEAT_TRACKS.findIndex(t => t.artistSlug === slug);
      if (idx >= 0) {
        activeTrackIndex = idx;
        updateCoverFlow();
        beatEngine.play(activeTrackIndex);
        syncPlayButton();
        document.getElementById("sec-deck")?.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    });
  });

  // Smooth scroll targets (HUD boxes & CTAs)
  document.querySelectorAll("[data-scroll-target]").forEach(el => {
    el.addEventListener("click", () => {
      const sel = el.getAttribute("data-scroll-target");
      document.querySelector(sel)?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });

  // Mouse-driven 3D tilt on Hero Patch Sculpture
  const heroFrame = document.getElementById("hero-3d-frame");
  let mouseRx = 0, mouseRy = 0;
  const onMouseMove = (e) => {
    if (!heroFrame || window.innerWidth < 768) return;
    const nx = (e.clientX / window.innerWidth - 0.5) * 2;
    const ny = (e.clientY / window.innerHeight - 0.5) * 2;
    mouseRy = nx * 7;
    mouseRx = -ny * 5;
  };
  window.addEventListener("mousemove", onMouseMove, { passive: true });
  cleanupScrollFns.push(() => window.removeEventListener("mousemove", onMouseMove));

  // Scroll-driven kinetic loop (Pin 1 parallax + Pin 2 3D perspective wall + kinetic ribbons)
  const ghostWord = document.getElementById("hero-ghost-word");
  const ribL = document.getElementById("ribbon-left");
  const ribR = document.getElementById("ribbon-right");
  const wall3d = document.getElementById("gallery-3d-wall");
  const blobs = [...document.querySelectorAll("[data-parallax-speed]")];
  const progressBar = document.getElementById("scroll-progress");

  function scrollTick() {
    const sy = window.scrollY || 0;
    const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    if (progressBar) {
      progressBar.style.width = `${(sy / maxScroll) * 100}%`;
    }

    if (ghostWord) {
      ghostWord.style.transform = `translate3d(${-sy * 0.25}px, ${sy * 0.14}px, 0) scale(${1 + sy * 0.00025})`;
    }

    if (heroFrame) {
      const heroScale = Math.max(0.88, 1 - sy * 0.00018);
      heroFrame.style.transform = `rotateX(${mouseRx}deg) rotateY(${mouseRy}deg) translateY(${sy * 0.08}px) scale(${heroScale})`;
    }

    if (ribL) ribL.style.transform = `translate3d(${-(sy * 0.28) % 600}px, 0, 0)`;
    if (ribR) ribR.style.transform = `translate3d(${-300 + ((sy * 0.24) % 600)}px, 0, 0)`;

    if (wall3d && window.innerWidth > 900) {
      const rect = wall3d.getBoundingClientRect();
      const centerDelta = (rect.top + rect.height / 2 - window.innerHeight / 2) / window.innerHeight;
      const tiltY = Math.max(-7, Math.min(7, centerDelta * 8));
      wall3d.style.transform = `rotateY(${tiltY}deg)`;
    }

    blobs.forEach(b => {
      const spd = Number(b.getAttribute("data-parallax-speed") || 0.1);
      b.style.transform = `translate3d(0, ${(sy * spd) % 90}px, 0)`;
    });

    scrollRafId = requestAnimationFrame(scrollTick);
  }
  scrollRafId = requestAnimationFrame(scrollTick);

  // IntersectionObserver for staggered reveals
  const io = new IntersectionObserver((entries) => {
    entries.forEach(en => {
      if (en.isIntersecting) {
        en.target.classList.add("in-view");
        io.unobserve(en.target);
      }
    });
  }, { threshold: 0.12 });

  document.querySelectorAll(".reveal-up").forEach(el => io.observe(el));
  cleanupScrollFns.push(() => io.disconnect());
}

/* ==========================================================================
   STANDALONE INDEPENDENT ARTIST EPK PAGE
   ========================================================================== */
function renderArtistPage(slug) {
  cleanupLoopResources();
  const art = DATA.artists.find(a => a.slug === slug) || DATA.artists[0];
  const trackIdx = Math.max(0, BEAT_TRACKS.findIndex(t => t.artistSlug === art.slug));

  appRoot.innerHTML = `
    <section class="epk-page" style="--epk-accent:${art.theme?.accent || "#d4ff00"};">
      <div class="epk-inner">
        <a href="#/" class="epk-back">&larr; BACK TO BIKINI BOTTOM SNOW CONE</a>

        <div class="epk-hero">
          <div class="epk-portrait-frame">
            <img src="${getArtistImg(art.slug)}" alt="${escapeHtml(art.name)} standalone portrait" />
            <span class="example-pill">EXAMPLE ARTIST EPK</span>
          </div>

          <div>
            <span class="section-kicker">STANDALONE INDEPENDENT SITE &bull; ${escapeHtml(art.city)} &bull; ${escapeHtml(art.genre)}</span>
            <h1 class="epk-name">${escapeHtml(art.name)}</h1>
            <p class="epk-bio">${escapeHtml(art.bio || art.tagline || "Independent Rhode Island artist keeping 100% of their masters while plugging into the Bikini Bottom Snow Cone creative engine.")}</p>
            <div class="epk-actions">
              <button type="button" class="cta-signal-btn solid" id="epk-play-btn">&#9654; PREVIEW BEAT</button>
              <button type="button" class="cta-signal-btn" id="epk-book-btn">DIRECT BOOKING (0% CUT) &rarr;</button>
              <a href="#/map" class="btn-ghost">RI STUDIO NETWORK &rarr;</a>
            </div>
          </div>
        </div>

        <div class="epk-grid">
          <div class="epk-panel">
            <h3>DISCOGRAPHY &amp; DROPS</h3>
            ${(art.releases || []).map(r => `
              <div class="epk-release-item">
                <span><strong>${escapeHtml(r.title)}</strong> &bull; ${escapeHtml(r.type || "Single")}</span>
                <span style="font-family:var(--font-mono);color:var(--neon-cyan);">${escapeHtml(r.year || "2026")}</span>
              </div>
            `).join("") || `<p class="producer-desc">Example release catalog ready to swap with real tracks.</p>`}
          </div>

          <div class="epk-panel">
            <h3>INDEPENDENT CREDITS &amp; SPECS</h3>
            <div class="epk-release-item"><span>Master Ownership</span><strong style="color:var(--acid);">100% Artist Owned</strong></div>
            <div class="epk-release-item"><span>Home Base</span><span>${escapeHtml(art.city)}</span></div>
            <div class="epk-release-item"><span>Primary Sound</span><span>${escapeHtml(art.genre)}</span></div>
            <div class="epk-release-item"><span>Booking Channel</span><span>Direct to Artist</span></div>
          </div>
        </div>
      </div>
    </section>
  `;

  document.getElementById("epk-play-btn")?.addEventListener("click", (e) => {
    activeTrackIndex = trackIdx;
    (beatEngine.getState().isPlaying && beatEngine.getState().trackIndex === activeTrackIndex ? beatEngine.pause() : beatEngine.play(activeTrackIndex));
    e.currentTarget.innerHTML = beatEngine.getState().isPlaying ? "&#10074;&#10074; PAUSE PREVIEW" : "&#9654; PREVIEW BEAT";
  });

  document.getElementById("epk-book-btn")?.addEventListener("click", () => {
    document.getElementById("booking-artist-input").value = art.name;
    document.getElementById("booking-modal-title").textContent = `BOOK ${art.name.toUpperCase()}`;
    openModal("booking-modal");
  });
}

/* ==========================================================================
   STANDALONE RI MAP PAGE (#/map)
   ========================================================================== */
function renderMapPage() {
  cleanupLoopResources();
  appRoot.innerHTML = renderMapSectionMarkup(DATA.producers, true);
  initRiMap(DATA.producers);
}

/* ==========================================================================
   ROUTING, MODALS & CLEANUP
   ========================================================================== */
function cleanupLoopResources() {
  if (scrollRafId) { cancelAnimationFrame(scrollRafId); scrollRafId = null; }
  if (vizRafId) { cancelAnimationFrame(vizRafId); vizRafId = null; }
  cleanupScrollFns.forEach(fn => fn());
  cleanupScrollFns = [];
}

function setActiveNav(key) {
  document.querySelectorAll("[data-nav]").forEach(el => {
    el.classList.toggle("active", el.getAttribute("data-nav") === key);
  });
}

function handleRoute() {
  const hash = window.location.hash || "#/";
  const drawer = document.getElementById("mobile-drawer");
  if (drawer) drawer.hidden = true;

  if (hash.startsWith("#/artist/")) {
    const slug = hash.replace("#/artist/", "").split("?")[0];
    setActiveNav("roster");
    renderArtistPage(slug);
    window.scrollTo({ top: 0 });
    return;
  }

  if (hash === "#/map") {
    setActiveNav("map");
    renderMapPage();
    window.scrollTo({ top: 0 });
    return;
  }

  // Home + anchor sections
  renderHome();
  if (hash === "#/roster" || hash === "#/artists") {
    setActiveNav("roster");
    setTimeout(() => document.getElementById("sec-roster")?.scrollIntoView({ behavior: "smooth" }), 80);
  } else if (hash === "#/deck") {
    setActiveNav("deck");
    setTimeout(() => document.getElementById("sec-deck")?.scrollIntoView({ behavior: "smooth" }), 80);
  } else if (hash === "#/engine") {
    setActiveNav("engine");
    setTimeout(() => document.getElementById("sec-engine")?.scrollIntoView({ behavior: "smooth" }), 80);
  } else {
    setActiveNav("home");
    window.scrollTo({ top: 0 });
  }
}

function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.hidden = false;
}

function closeAllModals() {
  document.querySelectorAll(".modal-backdrop").forEach(m => { m.hidden = true; });
}

const FORMSUBMIT_ENDPOINT = "https://formsubmit.co/ajax/Paranigmah@gmail.com";

async function postFormToInbox(formEl, feedbackEl, subject, successMessage) {
  const submitBtn = formEl.querySelector('button[type="submit"]');
  const originalLabel = submitBtn ? submitBtn.textContent : "";
  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.textContent = "SENDING...";
  }
  if (feedbackEl) {
    feedbackEl.hidden = false;
    feedbackEl.textContent = "Sending your info...";
  }

  const fd = new FormData(formEl);
  const payload = {
    _subject: subject,
    _template: "table",
    _captcha: "false",
  };
  for (const [k, v] of fd.entries()) {
    payload[k] = String(v).trim();
  }

  try {
    const res = await fetch(FORMSUBMIT_ENDPOINT, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    if (feedbackEl) {
      feedbackEl.hidden = false;
      feedbackEl.textContent = successMessage;
    }
    formEl.reset();
  } catch (err) {
    if (feedbackEl) {
      feedbackEl.hidden = false;
      feedbackEl.textContent = "Could not send right now—please try again in a moment or email Paranigmah@gmail.com directly.";
    }
  } finally {
    if (submitBtn) {
      submitBtn.disabled = false;
      submitBtn.textContent = originalLabel;
    }
  }
}

function initGlobalEvents() {
  const openGeneralBooking = () => {
    const inp = document.getElementById("booking-artist-input");
    const title = document.getElementById("booking-modal-title");
    if (inp) inp.value = "";
    if (title) title.textContent = "BOOK AN ARTIST";
    openModal("booking-modal");
  };

  document.getElementById("open-join-btn")?.addEventListener("click", () => openModal("join-modal"));
  document.getElementById("mobile-join-btn")?.addEventListener("click", () => {
    const drawer = document.getElementById("mobile-drawer");
    if (drawer) drawer.hidden = true;
    openModal("join-modal");
  });
  document.getElementById("open-book-btn")?.addEventListener("click", openGeneralBooking);
  document.getElementById("mobile-book-btn")?.addEventListener("click", () => {
    const drawer = document.getElementById("mobile-drawer");
    if (drawer) drawer.hidden = true;
    openGeneralBooking();
  });
  document.addEventListener("click", (e) => {
    if (e.target.closest("[data-open-join]")) openModal("join-modal");
    if (e.target.closest("[data-open-book]")) openGeneralBooking();
  });
  document.getElementById("open-submit-btn")?.addEventListener("click", () => openModal("submit-modal"));
  document.getElementById("mobile-submit-btn")?.addEventListener("click", () => {
    const drawer = document.getElementById("mobile-drawer");
    if (drawer) drawer.hidden = true;
    openModal("submit-modal");
  });

  document.getElementById("mobile-menu-btn")?.addEventListener("click", () => {
    const drawer = document.getElementById("mobile-drawer");
    if (drawer) drawer.hidden = !drawer.hidden;
  });

  document.querySelectorAll("[data-close-modal]").forEach(btn => {
    btn.addEventListener("click", closeAllModals);
  });

  document.querySelectorAll(".modal-backdrop").forEach(backdrop => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeAllModals();
    });
  });

  document.getElementById("join-collective-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    postFormToInbox(
      e.target,
      document.getElementById("join-feedback"),
      "[Bikini Bottom Snow Cone] New Artist Signup",
      "Sent! We received your signup and will reach out soon."
    );
  });

  document.getElementById("submit-producer-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    postFormToInbox(
      e.target,
      document.getElementById("submit-feedback"),
      "[Bikini Bottom Snow Cone] New RI Producer / Studio Submission",
      "Sent! Your Rhode Island producer/studio info was delivered for review on the 401 Map."
    );
  });

  document.getElementById("booking-form")?.addEventListener("submit", (e) => {
    e.preventDefault();
    postFormToInbox(
      e.target,
      document.getElementById("booking-feedback"),
      "[Bikini Bottom Snow Cone] New Artist Booking Inquiry",
      "Sent! Your booking inquiry was delivered directly."
    );
  });

  window.addEventListener("hashchange", handleRoute);
}

initGlobalEvents();
handleRoute();
