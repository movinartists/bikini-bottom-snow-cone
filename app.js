import {
  COLLECTIVE_CONFIG,
  ARTISTS,
  LABEL_ENGINE_PILLARS,
  MODEL_COMPARISON,
  RI_DIRECTORY,
} from "./data.js";

const root = document.getElementById("app-root");
const toastEl = document.getElementById("toast");

let leafletMap = null;
let markerMap = new Map();
let activeFilter = "All";
let activeCity = "All";
let searchQuery = "";
let selectedId = null;
let currentBookingArtist = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add("show");
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => toastEl.classList.remove("show"), 2600);
}

function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function getUniqueCities() {
  return Array.from(new Set(RI_DIRECTORY.map((d) => d.city))).sort();
}

function getPinColor(entry) {
  if (entry.primaryRole.includes("Beatmaker") || entry.primaryRole.includes("Producer")) return "#FFB81C";
  if (entry.primaryRole.includes("Mixing")) return "#9A2FB5";
  return "#E04322";
}

function getRoleBadgeClass(entry) {
  if (entry.primaryRole.includes("Beatmaker") || entry.primaryRole.includes("Producer")) return "role-producer";
  if (entry.primaryRole.includes("Mixing")) return "role-mixing";
  return "role-studio";
}

function boltDividerSvg() {
  return `
    <div class="bolt-divider" aria-hidden="true">
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
        <path d="M13 2L4 14h7l-1 8 9-12h-7l1-8z" fill="#FFB81C" stroke="#09080B" stroke-width="1"/>
      </svg>
    </div>
  `;
}

function heroPatchCrestSvg() {
  return `
    <svg class="crest-svg" viewBox="0 0 360 360" fill="none" role="img" aria-label="Bikini Bottom Snow Cone Stitched Patch Emblem">
      <defs>
        <path id="topArc" d="M 60,180 A 120,120 0 1,1 300,180" />
        <path id="botArc" d="M 44,184 A 136,136 0 0,0 316,184" />
        <radialGradient id="crimsonCore" cx="50%" cy="45%" r="55%">
          <stop offset="0%" stop-color="#F05128" />
          <stop offset="70%" stop-color="#D9381E" />
          <stop offset="100%" stop-color="#9A1F0E" />
        </radialGradient>
      </defs>
      <!-- Outer stitched cream border -->
      <circle cx="180" cy="180" r="172" fill="#09080B" stroke="#F2E4C8" stroke-width="5" />
      <circle cx="180" cy="180" r="163" fill="none" stroke="#F2E4C8" stroke-width="2" stroke-dasharray="6 5" opacity="0.85" />
      <!-- Royal purple embroidered trim ring -->
      <circle cx="180" cy="180" r="153" fill="#09080B" stroke="#9A2FB5" stroke-width="8" />
      <circle cx="180" cy="180" r="144" fill="none" stroke="#F2E4C8" stroke-width="1.5" opacity="0.5" />
      <!-- Black typography band -->
      <circle cx="180" cy="180" r="102" fill="url(#crimsonCore)" stroke="#FFB81C" stroke-width="4" />
      <circle cx="180" cy="180" r="95" fill="none" stroke="#09080B" stroke-width="2" stroke-dasharray="4 4" opacity="0.55" />

      <!-- Curved patch lettering -->
      <text fill="#F2E4C8" font-family="'Alfa Slab One', Georgia, serif" font-size="25" letter-spacing="2.4">
        <textPath href="#topArc" startOffset="50%" text-anchor="middle">BIKINI BOTTOM</textPath>
      </text>
      <text fill="#F2E4C8" font-family="'Alfa Slab One', Georgia, serif" font-size="26" letter-spacing="3.2">
        <textPath href="#botArc" startOffset="50%" text-anchor="middle">SNOW CONE</textPath>
      </text>

      <!-- Left & Right Golden Lightning Bolts -->
      <path d="M52 162 L40 183 H51 L45 201 L63 177 H52 L58 162 Z" fill="#FFB81C" stroke="#09080B" stroke-width="1.5"/>
      <path d="M308 162 L296 183 H307 L301 201 L319 177 H308 L314 162 Z" fill="#FFB81C" stroke="#09080B" stroke-width="1.5"/>

      <!-- Stylized Golden Pineapple / Snow Cone Crown Centerpiece -->
      <g transform="translate(180 180)">
        <!-- Crown spikes -->
        <path d="M-28 -26 L-36 -54 L-14 -36 L0 -64 L14 -36 L36 -54 L28 -26 Z" fill="#FFB81C" stroke="#09080B" stroke-width="3" stroke-linejoin="round"/>
        <!-- Snow cone / pineapple body -->
        <path d="M-44 -16 C-44 -40 44 -40 44 -16 C44 12 24 44 0 58 C-24 44 -44 12 -44 -16 Z" fill="#FFB81C" stroke="#09080B" stroke-width="3.5"/>
        <!-- Royal purple snow-cone syrup stripe -->
        <path d="M-41 -12 C-20 -26 20 -26 41 -12 C34 -2 18 -10 0 -2 C-18 -10 -34 -2 -41 -12 Z" fill="#9A2FB5" stroke="#09080B" stroke-width="2.5"/>
        <!-- Piercing teal/turquoise eyes -->
        <ellipse cx="-16" cy="8" rx="9" ry="7" fill="#09080B"/>
        <ellipse cx="16" cy="8" rx="9" ry="7" fill="#09080B"/>
        <circle cx="-16" cy="8" r="5" fill="#1FB6AA"/>
        <circle cx="16" cy="8" r="5" fill="#1FB6AA"/>
        <circle cx="-14.5" cy="6.5" r="1.6" fill="#F2E4C8"/>
        <circle cx="17.5" cy="6.5" r="1.6" fill="#F2E4C8"/>
        <!-- Grin / stitch line -->
        <path d="M-16 26 Q0 36 16 26" stroke="#09080B" stroke-width="3.5" stroke-linecap="round" fill="none"/>
      </g>

      <!-- Brushed silver/chrome rivets -->
      <circle cx="180" cy="18" r="4" fill="#A8AAB4" stroke="#09080B" stroke-width="1.5"/>
      <circle cx="180" cy="342" r="4" fill="#A8AAB4" stroke="#09080B" stroke-width="1.5"/>
    </svg>
  `;
}

// ============================================================================
// VIEWS
// ============================================================================
function renderHome() {
  const cities = getUniqueCities();
  const studioCount = RI_DIRECTORY.filter((d) => d.categories.includes("Recording Studios")).length;
  const producerCount = RI_DIRECTORY.filter((d) => d.categories.includes("Beatmakers & Producers")).length;

  root.innerHTML = `
    <section class="hero">
      <div class="container hero-grid">
        <div>
          <div class="hero-badge">
            <span class="dot"></span>
            <span>Rhode Island Independent Music Collective</span>
          </div>
          <h1>
            Your Own Brand.<br/>
            <span class="accent-gold">100% Masters.</span><br/>
            <span class="accent-crimson">Label Power.</span>
          </h1>
          <p class="hero-lead">
            <strong>Bikini Bottom Snow Cone</strong> works like a record label without owning you. Every artist stands as their own independent act — with their own standalone site, rollout power, and direct access to Rhode Island's real producers, beatmakers, and recording studios.
          </p>
          <div class="hero-actions">
            <a href="#/map" class="btn btn-gold">Explore RI Producers Map (${RI_DIRECTORY.length})</a>
            <a href="#/roster" class="btn btn-primary">View Independent Roster</a>
            <a href="#/engine" class="btn btn-ghost">How It Works</a>
          </div>
          <div class="hero-metrics">
            <div class="metric-box">
              <strong>100%</strong>
              <span>Masters Stay With Artists</span>
            </div>
            <div class="metric-box">
              <strong>${RI_DIRECTORY.length}</strong>
              <span>Verified RI Studios &amp; Producers</span>
            </div>
            <div class="metric-box">
              <strong>${cities.length}</strong>
              <span>Rhode Island Cities Mapped</span>
            </div>
          </div>
        </div>

        <div class="hero-crest-wrap">
          <div class="crest-stage">
            ${heroPatchCrestSvg()}
          </div>
          <div class="crest-caption">NO 360 DEALS · NO GATEKEEPING · RHODE ISLAND</div>
        </div>
      </div>
    </section>

    <div class="container">${boltDividerSvg()}</div>

    <section class="section-pad-sm">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">THE MANIFESTO</span>
            <h2>Built Like a Label. Owned Like an Indie.</h2>
          </div>
        </div>
        <div class="manifesto-grid">
          <div class="patch-frame rivet-corners manifesto-card">
            <span class="manifesto-num">01 // SOVEREIGNTY</span>
            <h3>You Never Look "Signed Away"</h3>
            <p>Each artist gets a dedicated standalone page styled to their own color, bio, releases, and direct booking — zero cookie-cutter label lock-in.</p>
          </div>
          <div class="patch-frame rivet-corners manifesto-card">
            <span class="manifesto-num">02 // INFRASTRUCTURE</span>
            <h3>Shared Rollout Muscle</h3>
            <p>Pool collective firepower for release drops, flyers, cross-promotion, press kits, and multi-artist Rhode Island live showcases.</p>
          </div>
          <div class="patch-frame rivet-corners manifesto-card">
            <span class="manifesto-num">03 // LOCAL ROOTS</span>
            <h3>Direct RI Studio &amp; Beat Network</h3>
            <p>Skip the middlemen. Use our live Rhode Island map to connect straight with real local beatmakers, engineers, and recording rooms.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="section-pad">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">INDEPENDENT ROSTER PREVIEW</span>
            <h2>Each Artist Runs Their Own World</h2>
            <p class="section-sub">Click any Example Artist below to open their standalone independent site &amp; EPK. Swap in real Rhode Island artists anytime in <code>data.js</code>.</p>
          </div>
          <a href="#/roster" class="btn btn-secondary btn-sm">All Roster Profiles &rarr;</a>
        </div>
        <div class="roster-grid">
          ${ARTISTS.map(renderArtistCard).join("")}
        </div>
      </div>
    </section>

    <section class="section-pad-sm">
      <div class="container">
        <div class="patch-frame rivet-corners map-teaser">
          <div>
            <span class="eyebrow">RHODE ISLAND RECORDING DIRECTORY</span>
            <h2 style="font-family:var(--font-display);font-weight:400;font-size:clamp(26px,3.2vw,38px);margin:8px 0 12px;line-height:1.12;">
              Every Real RI Producer, Beatmaker &amp; Studio — On One Live Map
            </h2>
            <p style="color:var(--muted);margin:0 0 22px;max-width:560px;">
              From Providence and Pawtucket mill studios to Cranston, Warwick, East Bay, Newport, and South County — filter by role, genre, or city and book directly.
            </p>
            <div style="display:flex;gap:12px;flex-wrap:wrap;">
              <a href="#/map" class="btn btn-gold">Open Interactive RI Map &rarr;</a>
              <button class="btn btn-ghost" data-open-submit>Submit a RI Producer / Studio</button>
            </div>
            <div class="city-chips">
              ${cities.map((c) => `<span class="city-chip">${escapeHtml(c)}</span>`).join("")}
            </div>
          </div>
          <div class="teaser-stat-grid">
            <div class="teaser-stat">
              <strong>${RI_DIRECTORY.length}</strong>
              <span>Verified RI Listings</span>
            </div>
            <div class="teaser-stat">
              <strong>${cities.length}</strong>
              <span>RI Cities &amp; Towns</span>
            </div>
            <div class="teaser-stat">
              <strong style="color:var(--gold);">${producerCount}</strong>
              <span>Producers &amp; Beatmakers</span>
            </div>
            <div class="teaser-stat">
              <strong style="color:var(--crimson-bright);">${studioCount}</strong>
              <span>Recording Studios</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  `;

  bindArtistCardClicks();
  bindSubmitTriggers();
}

function renderArtistCard(a) {
  return `
    <article class="artist-card" data-artist-slug="${escapeHtml(a.slug)}" style="--card-accent:${a.accent};--card-grad:${a.heroGradient};">
      <div class="artist-card-banner">
        <div class="artist-monogram">${escapeHtml(a.initials)}</div>
        <div class="badge-stack">
          ${a.isExample ? '<span class="badge badge-example">Example Artist</span>' : ''}
          <span class="badge badge-masters">100% Masters</span>
        </div>
      </div>
      <div class="artist-card-body">
        <div class="artist-meta">${escapeHtml(a.genre)} · ${escapeHtml(a.city)}</div>
        <h3>${escapeHtml(a.name)}</h3>
        <p>${escapeHtml(a.tagline)}</p>
        <div class="artist-card-foot">
          <span>Standalone Site / EPK</span>
          <span>Open Page &rarr;</span>
        </div>
      </div>
    </article>
  `;
}

function renderRoster() {
  root.innerHTML = `
    <section class="section-pad">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">INDEPENDENT ROSTER</span>
            <h2>Independent Brands, Zero Uniforms</h2>
            <p class="section-sub">Every artist below is labeled <strong>Example Artist</strong> to demonstrate how each musician gets their own standalone site (<code>#/artist/&lt;slug&gt;</code>) with custom colors, releases, credits, and direct booking.</p>
          </div>
          <a href="#/join" class="btn btn-primary btn-sm">Apply to Join &rarr;</a>
        </div>
        <div class="roster-grid">
          ${ARTISTS.map(renderArtistCard).join("")}
        </div>
      </div>
    </section>
  `;
  bindArtistCardClicks();
}

function renderArtistPage(slug) {
  const artist = ARTISTS.find((a) => a.slug === slug);
  if (!artist) {
    window.location.hash = "#/roster";
    return;
  }

  root.innerHTML = `
    <div style="--artist-accent:${artist.accent};--artist-grad:${artist.heroGradient};">
      <div class="artist-standalone-bar">
        <div class="container">
          <a href="#/roster">&larr; Back to Bikini Bottom Snow Cone</a>
          <span>Standalone Independent Artist Page · Artist Owns 100% of Masters</span>
        </div>
      </div>

      <section class="artist-hero">
        <div class="container artist-hero-grid">
          <div>
            <div style="display:flex;gap:8px;flex-wrap:wrap;">
              ${artist.isExample ? '<span class="badge badge-example">Example Artist</span>' : ''}
              <span class="badge badge-masters">100% Independent</span>
              <span class="badge">${escapeHtml(artist.city)}</span>
            </div>
            <h1>${escapeHtml(artist.name)}</h1>
            <p class="artist-tagline">${escapeHtml(artist.tagline)}</p>
            <div style="display:flex;gap:12px;flex-wrap:wrap;">
              <button class="btn artist-accent-btn" id="open-artist-booking">Book / Contact ${escapeHtml(artist.name)}</button>
              <a href="#/map" class="btn btn-ghost">Find RI Producers &amp; Studios</a>
            </div>
          </div>

          <div class="artist-epk-card">
            <div class="artist-epk-avatar">${escapeHtml(artist.initials)}</div>
            <div style="font-family:var(--font-ui);font-size:12px;letter-spacing:0.12em;text-transform:uppercase;color:var(--artist-accent);font-weight:700;">
              ${escapeHtml(artist.genre)}
            </div>
            <div style="font-size:14px;color:var(--muted);margin-top:4px;">
              ${escapeHtml(artist.neighborhood)}, ${escapeHtml(artist.city)}
            </div>
            <div class="artist-stats-row">
              ${artist.stats
                .map(
                  (s) => `
                  <div>
                    <strong>${escapeHtml(s.value)}</strong>
                    <span>${escapeHtml(s.label)}</span>
                  </div>`
                )
                .join("")}
            </div>
          </div>
        </div>
      </section>

      <section class="container artist-content-grid">
        <div>
          <span class="eyebrow" style="color:var(--artist-accent);">DISCOGRAPHY &amp; RELEASES</span>
          <h2 style="font-family:var(--font-display);font-weight:400;font-size:28px;margin:8px 0 18px;">Featured Releases</h2>
          <div class="release-list">
            ${artist.releases
              .map(
                (r) => `
                <div class="release-item">
                  <div>
                    <h4>${escapeHtml(r.title)}</h4>
                    <span>${escapeHtml(r.type)} · ${escapeHtml(r.year)}</span>
                  </div>
                  <span class="badge badge-masters">${escapeHtml(r.note)}</span>
                </div>`
              )
              .join("")}
          </div>

          <div style="margin-top:36px;">
            <span class="eyebrow" style="color:var(--artist-accent);">ABOUT THE ARTIST</span>
            <h2 style="font-family:var(--font-display);font-weight:400;font-size:26px;margin:8px 0 14px;">Independent Bio</h2>
            <p style="color:var(--muted);font-size:15.5px;margin:0;">${escapeHtml(artist.bio)}</p>
          </div>
        </div>

        <aside style="display:flex;flex-direction:column;gap:22px;">
          <div class="patch-frame" style="padding:24px;">
            <span class="eyebrow" style="color:var(--artist-accent);">STUDIO &amp; RIGHTS CREDITS</span>
            <h3 style="font-family:var(--font-ui);font-size:19px;margin:8px 0 14px;">Credits &amp; Ownership</h3>
            <ul class="credit-list">
              ${artist.credits.map((c) => `<li>${escapeHtml(c)}</li>`).join("")}
            </ul>
          </div>

          <div class="patch-frame" style="padding:24px;">
            <span class="eyebrow" style="color:var(--artist-accent);">LINKS &amp; CHANNELS</span>
            <h3 style="font-family:var(--font-ui);font-size:19px;margin:8px 0 14px;">Direct Socials</h3>
            <div style="display:flex;flex-direction:column;gap:10px;">
              ${artist.socials
                .map(
                  (s) => `<a href="${escapeHtml(s.url)}" class="btn btn-ghost" style="justify-content:space-between;"><span>${escapeHtml(s.label)}</span><span>&nearr;</span></a>`
                )
                .join("")}
            </div>
          </div>
        </aside>
      </section>
    </div>
  `;

  document.getElementById("open-artist-booking")?.addEventListener("click", () => openBookingModal(artist));
}

function renderEngine() {
  root.innerHTML = `
    <section class="section-pad">
      <div class="container">
        <div class="section-head">
          <div>
            <span class="eyebrow">THE LABEL ENGINE</span>
            <h2>Label Infrastructure. Zero Surrender.</h2>
            <p class="section-sub">How Bikini Bottom Snow Cone gives independent Rhode Island artists the reach, tools, and studio network of a record label without touching your masters.</p>
          </div>
          <a href="#/join" class="btn btn-gold btn-sm">Join the Collective &rarr;</a>
        </div>

        <div class="engine-grid">
          ${LABEL_ENGINE_PILLARS.map(
            (p) => `
            <div class="patch-frame rivet-corners engine-card">
              <span class="manifesto-num">${escapeHtml(p.number)}</span>
              <h3>${escapeHtml(p.title)}</h3>
              <p>${escapeHtml(p.desc)}</p>
              <div class="tag-row">
                ${p.tags.map((t) => `<span class="tag-pill">${escapeHtml(t)}</span>`).join("")}
              </div>
            </div>`
          ).join("")}
        </div>

        <div style="margin-top:64px;">
          <span class="eyebrow">SIDE-BY-SIDE</span>
          <h2 style="font-family:var(--font-display);font-weight:400;font-size:clamp(26px,3.2vw,36px);margin:8px 0 6px;">Traditional Label vs. Bikini Bottom Snow Cone</h2>
          <div class="patch-frame comparison-table-wrap">
            <table class="comparison-table">
              <thead>
                <tr>
                  <th>What Matters</th>
                  <th>Traditional Record Label</th>
                  <th>Bikini Bottom Snow Cone</th>
                </tr>
              </thead>
              <tbody>
                ${MODEL_COMPARISON.map(
                  (row) => `
                  <tr>
                    <td>${escapeHtml(row.feature)}</td>
                    <td>${escapeHtml(row.traditional)}</td>
                    <td>${escapeHtml(row.collective)}</td>
                  </tr>`
                ).join("")}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderJoin() {
  root.innerHTML = `
    <section class="section-pad">
      <div class="container join-grid">
        <div>
          <span class="eyebrow">JOIN THE COLLECTIVE</span>
          <h1 style="font-family:var(--font-display);font-weight:400;font-size:clamp(30px,4vw,46px);line-height:1.1;margin:8px 0 16px;">
            Stay 100% Independent.<br/><span style="color:var(--gold);">Build With Us.</span>
          </h1>
          <p style="color:var(--muted);margin:0 0 22px;">
            Whether you're a Rhode Island vocalist, rapper, band, beatmaker, or visual artist — pitch your project to get your own standalone artist page, plug into collective rollouts, and connect with RI recording rooms.
          </p>
          <div class="patch-frame" style="padding:22px;">
            <strong style="font-family:var(--font-ui);color:var(--teal);display:block;margin-bottom:8px;">What You Keep</strong>
            <ul class="credit-list">
              <li>100% of your masters &amp; publishing</li>
              <li>Full control over your release calendar &amp; creative direction</li>
              <li>Your own standalone artist page &amp; direct booking links</li>
              <li>Opt-in collective rollouts, flyers, showcases &amp; RI studio network</li>
            </ul>
          </div>
        </div>

        <div class="patch-frame rivet-corners join-form-card">
          <h3 style="font-family:var(--font-display);font-weight:400;font-size:24px;margin:0 0 6px;">Artist / Producer Pitch Card</h3>
          <p style="color:var(--muted);font-size:14px;margin:0 0 18px;">Generate a clean pitch summary to send directly to Bikini Bottom Snow Cone / Movin' Artists.</p>
          <form id="join-form" class="modal-form">
            <div class="form-row">
              <label>Artist / Band / Producer Name
                <input type="text" name="artistName" required placeholder="Your stage name" />
              </label>
              <label>City in RI (or New England)
                <input type="text" name="city" required placeholder="e.g. Providence, RI" />
              </label>
            </div>
            <div class="form-row">
              <label>Genre / Lane
                <input type="text" name="genre" required placeholder="e.g. Alt-R&amp;B, Boom-Bap, Indie" />
              </label>
              <label>What Do You Want From the Collective?
                <select name="need">
                  <option>Standalone Artist Page + Rollout</option>
                  <option>RI Studio / Producer Connections</option>
                  <option>Live Showcases &amp; Flyers</option>
                  <option>All of the Above</option>
                </select>
              </label>
            </div>
            <label>Music / Social Link (Spotify, SoundCloud, IG, Bandcamp)
              <input type="url" name="musicLink" required placeholder="https://..." />
            </label>
            <label>Upcoming Release or Vision
              <textarea name="vision" rows="3" required placeholder="Tell us what you're dropping next..."></textarea>
            </label>
            <button type="submit" class="btn btn-gold">Generate Collective Pitch</button>
          </form>
          <div class="submit-preview" id="join-preview" hidden>
            <div class="preview-head">
              <strong>Your Pitch Is Ready</strong>
              <button type="button" class="btn btn-xs btn-secondary" id="copy-join-btn">Copy Pitch</button>
            </div>
            <pre id="join-preview-text"></pre>
            <p class="preview-hint">DM this to <strong>@movinartistsmarket</strong> on Instagram or email <strong>${escapeHtml(COLLECTIVE_CONFIG.email)}</strong>.</p>
          </div>
        </div>
      </div>
    </section>
  `;

  const joinForm = document.getElementById("join-form");
  const joinPreview = document.getElementById("join-preview");
  const joinText = document.getElementById("join-preview-text");
  joinForm?.addEventListener("submit", (e) => {
    e.preventDefault();
    const fd = new FormData(joinForm);
    const summary = [
      "BIKINI BOTTOM SNOW CONE — COLLECTIVE PITCH",
      `Artist: ${fd.get("artistName")}`,
      `City: ${fd.get("city")}`,
      `Genre: ${fd.get("genre")}`,
      `Looking For: ${fd.get("need")}`,
      `Link: ${fd.get("musicLink")}`,
      `Vision: ${fd.get("vision")}`,
    ].join("\n");
    joinText.textContent = summary;
    joinPreview.hidden = false;
    showToast("Pitch generated — copy and send!");
  });

  document.getElementById("copy-join-btn")?.addEventListener("click", () => {
    navigator.clipboard?.writeText(joinText.textContent || "");
    showToast("Copied pitch to clipboard");
  });
}

// ============================================================================
// RHODE ISLAND PRODUCERS, BEATMAKERS & STUDIOS MAP VIEW (#/map)
// ============================================================================
const FILTER_OPTIONS = [
  "All",
  "Beatmakers & Producers",
  "Recording Studios",
  "Mixing & Mastering",
  "Hip-Hop / R&B",
  "Live & Indie",
];

function getFilteredDirectory() {
  const q = searchQuery.trim().toLowerCase();
  return RI_DIRECTORY.filter((item) => {
    const matchFilter = activeFilter === "All" || item.categories.includes(activeFilter);
    const matchCity = activeCity === "All" || item.city === activeCity;
    const matchQuery =
      !q ||
      item.name.toLowerCase().includes(q) ||
      item.city.toLowerCase().includes(q) ||
      item.primaryRole.toLowerCase().includes(q) ||
      item.summary.toLowerCase().includes(q) ||
      item.specialties.some((s) => s.toLowerCase().includes(q));
    return matchFilter && matchCity && matchQuery;
  });
}

function renderMapPage(initialFilter) {
  if (initialFilter && FILTER_OPTIONS.includes(initialFilter)) {
    activeFilter = initialFilter;
  }
  const cities = getUniqueCities();

  root.innerHTML = `
    <section class="map-page-head">
      <div class="container">
        <div class="map-page-head-row">
          <div>
            <span class="eyebrow">VERIFIED RHODE ISLAND NETWORK</span>
            <h1>RI Producers, Beatmakers &amp; Recording Studios</h1>
            <p class="section-sub" style="margin-top:4px;">
              <strong>${RI_DIRECTORY.length} real, verified</strong> Rhode Island producers, beatmakers, mixing engineers, and studios across <strong>${cities.length} RI cities &amp; towns</strong>. Click any pin or card to inspect and book directly.
            </p>
          </div>
          <button class="btn btn-primary btn-sm" data-open-submit>+ Submit a Producer / Studio</button>
        </div>
      </div>
    </section>

    <section class="container">
      <div class="patch-frame map-controls">
        <div class="map-search-row">
          <input
            type="search"
            id="map-search-input"
            class="input-box"
            placeholder="Search by name, city, genre (e.g. hip-hop, Pawtucket, mastering, trap)..."
            value="${escapeHtml(searchQuery)}"
          />
          <select id="map-city-select" class="select-box" aria-label="Filter by Rhode Island city">
            <option value="All">All RI Cities (${cities.length})</option>
            ${cities
              .map(
                (c) =>
                  `<option value="${escapeHtml(c)}" ${activeCity === c ? "selected" : ""}>${escapeHtml(c)}, RI</option>`
              )
              .join("")}
          </select>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-ghost btn-sm" id="fit-all-pins-btn">Fit All Pins</button>
            <button type="button" class="btn btn-ghost btn-sm" id="reset-map-filters-btn">Reset</button>
          </div>
        </div>

        <div class="filter-chips" id="map-filter-chips">
          ${FILTER_OPTIONS.map(
            (f) => `
            <button type="button" class="filter-chip ${activeFilter === f ? "active" : ""}" data-filter="${escapeHtml(f)}">
              ${escapeHtml(f)}${f === "All" ? ` (${RI_DIRECTORY.length})` : ""}
            </button>`
          ).join("")}
        </div>

        <div class="map-legend">
          <div class="legend-items">
            <span class="legend-item"><span class="legend-dot" style="background:#FFB81C;"></span> Beatmakers &amp; Producers</span>
            <span class="legend-item"><span class="legend-dot" style="background:#E04322;"></span> Recording Studios</span>
            <span class="legend-item"><span class="legend-dot" style="background:#9A2FB5;"></span> Mixing &amp; Mastering</span>
          </div>
          <span id="map-result-count" style="color:var(--ink);font-weight:700;"></span>
        </div>
      </div>

      <div class="map-workspace">
        <div class="map-canvas-shell">
          <div id="ri-map" aria-label="Interactive map of Rhode Island music producers, beatmakers, and recording studios"></div>
        </div>
        <div class="directory-list" id="directory-list"></div>
      </div>
    </section>
  `;

  bindSubmitTriggers();
  initLeafletMap();
  bindMapControls();
  updateMapAndList(true);
}

function initLeafletMap() {
  if (leafletMap) {
    leafletMap.remove();
    leafletMap = null;
  }
  markerMap.clear();

  leafletMap = L.map("ri-map", {
    center: [41.73, -71.43],
    zoom: 10,
    scrollWheelZoom: true,
  });

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    maxZoom: 18,
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  }).addTo(leafletMap);
}

function bindMapControls() {
  const searchInput = document.getElementById("map-search-input");
  const citySelect = document.getElementById("map-city-select");
  const chipsWrap = document.getElementById("map-filter-chips");

  searchInput?.addEventListener("input", (e) => {
    searchQuery = e.target.value;
    updateMapAndList(false);
  });

  citySelect?.addEventListener("change", (e) => {
    activeCity = e.target.value;
    updateMapAndList(true);
  });

  chipsWrap?.addEventListener("click", (e) => {
    const btn = e.target.closest("[data-filter]");
    if (!btn) return;
    activeFilter = btn.dataset.filter;
    chipsWrap.querySelectorAll(".filter-chip").forEach((b) => b.classList.toggle("active", b === btn));
    updateMapAndList(true);
  });

  document.getElementById("fit-all-pins-btn")?.addEventListener("click", () => {
    fitVisibleMarkers();
  });

  document.getElementById("reset-map-filters-btn")?.addEventListener("click", () => {
    activeFilter = "All";
    activeCity = "All";
    searchQuery = "";
    selectedId = null;
    if (searchInput) searchInput.value = "";
    if (citySelect) citySelect.value = "All";
    chipsWrap?.querySelectorAll(".filter-chip").forEach((b) => b.classList.toggle("active", b.dataset.filter === "All"));
    updateMapAndList(true);
  });
}

function fitVisibleMarkers() {
  if (!leafletMap || markerMap.size === 0) return;
  const latLngs = Array.from(markerMap.values()).map((m) => m.getLatLng());
  if (latLngs.length === 1) {
    leafletMap.setView(latLngs[0], 13);
  } else {
    leafletMap.fitBounds(L.latLngBounds(latLngs).pad(0.16));
  }
}

function updateMapAndList(shouldFit) {
  const listEl = document.getElementById("directory-list");
  const countEl = document.getElementById("map-result-count");
  if (!listEl || !leafletMap) return;

  const filtered = getFilteredDirectory();
  if (countEl) {
    countEl.textContent = `Showing ${filtered.length} of ${RI_DIRECTORY.length} verified RI listings`;
  }

  // Clear existing markers
  markerMap.forEach((m) => leafletMap.removeLayer(m));
  markerMap.clear();

  // Add markers for filtered results
  filtered.forEach((item) => {
    const color = getPinColor(item);
    const icon = L.divIcon({
      className: "",
      html: `<div class="custom-pin ${selectedId === item.id ? "pin-active" : ""}" style="background:${color};" data-pin-id="${item.id}"></div>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9],
      popupAnchor: [0, -10],
    });

    const popupHtml = `
      <div class="popup-box">
        <span class="popup-role">${escapeHtml(item.primaryRole)}</span>
        <h4>${escapeHtml(item.name)}</h4>
        <p style="color:#1FB6AA;margin-bottom:5px;">${escapeHtml(item.locationLabel)}</p>
        <p>${escapeHtml(item.summary.slice(0, 145))}${item.summary.length > 145 ? "..." : ""}</p>
        ${item.links
          .map(
            (l) =>
              `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(l.label)} &nearr;</a>`
          )
          .join(" &nbsp;·&nbsp; ")}
      </div>
    `;

    const marker = L.marker([item.lat, item.lng], { icon }).addTo(leafletMap);
    marker.bindPopup(popupHtml, { maxWidth: 270 });
    marker.on("click", () => selectDirectoryItem(item.id, false));
    markerMap.set(item.id, marker);
  });

  if (filtered.length === 0) {
    listEl.innerHTML = `
      <div class="patch-frame" style="padding:28px;text-align:center;">
        <h3 style="margin:0 0 8px;font-family:var(--font-ui);">No matching Rhode Island listings</h3>
        <p style="margin:0;color:var(--muted);font-size:14px;">Try clearing your search or switching back to All Cities.</p>
      </div>
    `;
    return;
  }

  listEl.innerHTML = filtered
    .map(
      (item) => `
      <article class="directory-card ${selectedId === item.id ? "selected" : ""}" data-dir-id="${escapeHtml(item.id)}">
        <div class="dir-card-top">
          <h3>${escapeHtml(item.name)}</h3>
          <span class="role-pill ${getRoleBadgeClass(item)}">${escapeHtml(item.primaryRole)}</span>
        </div>
        <div class="dir-location">${escapeHtml(item.locationLabel)}</div>
        <p class="dir-summary">${escapeHtml(item.summary)}</p>
        <div class="tag-row" style="margin-bottom:12px;">
          ${item.specialties.slice(0, 4).map((s) => `<span class="tag-pill">${escapeHtml(s)}</span>`).join("")}
        </div>
        <div class="dir-card-foot">
          <div class="dir-links">
            ${item.links
              .map(
                (l) =>
                  `<a class="dir-link" href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer" onclick="event.stopPropagation();">${escapeHtml(l.label)} &nearr;</a>`
              )
              .join("")}
          </div>
          <span style="font-family:var(--font-ui);font-size:12px;color:var(--muted);">Focus on map &rarr;</span>
        </div>
      </article>`
    )
    .join("");

  listEl.querySelectorAll("[data-dir-id]").forEach((card) => {
    card.addEventListener("click", () => selectDirectoryItem(card.dataset.dirId, true));
  });

  if (shouldFit) {
    fitVisibleMarkers();
  }
}

function selectDirectoryItem(id, flyToPin) {
  selectedId = id;
  document.querySelectorAll(".directory-card").forEach((c) => {
    const active = c.dataset.dirId === id;
    c.classList.toggle("selected", active);
    if (active && !flyToPin) {
      c.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
  });

  document.querySelectorAll(".custom-pin").forEach((p) => {
    p.classList.toggle("pin-active", p.dataset.pinId === id);
  });

  const marker = markerMap.get(id);
  if (marker && leafletMap) {
    if (flyToPin) {
      leafletMap.flyTo(marker.getLatLng(), Math.max(leafletMap.getZoom(), 12), { duration: 0.55 });
    }
    marker.openPopup();
  }
}

// ============================================================================
// MODALS, NAVIGATION & ROUTING
// ============================================================================
function bindArtistCardClicks() {
  document.querySelectorAll("[data-artist-slug]").forEach((el) => {
    el.addEventListener("click", () => {
      window.location.hash = `#/artist/${el.dataset.artistSlug}`;
    });
  });
}

function bindSubmitTriggers() {
  document.querySelectorAll("[data-open-submit]").forEach((btn) => {
    btn.addEventListener("click", openSubmitModal);
  });
}

const submitModal = document.getElementById("submit-modal");
const submitForm = document.getElementById("studio-submit-form");
const submitPreview = document.getElementById("submit-preview");
const submitPreviewText = document.getElementById("submit-preview-text");

function openSubmitModal() {
  submitModal.classList.add("open");
  submitModal.setAttribute("aria-hidden", "false");
}

function closeSubmitModal() {
  submitModal.classList.remove("open");
  submitModal.setAttribute("aria-hidden", "true");
}

document.getElementById("close-submit-modal")?.addEventListener("click", closeSubmitModal);
document.getElementById("footer-submit-studio")?.addEventListener("click", openSubmitModal);
submitModal?.addEventListener("click", (e) => {
  if (e.target === submitModal) closeSubmitModal();
});

submitForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(submitForm);
  const text = [
    "BIKINI BOTTOM SNOW CONE — RI MAP LISTING REQUEST",
    `Name / Studio: ${fd.get("name")}`,
    `City / Town: ${fd.get("city")}`,
    `Primary Role: ${fd.get("role")}`,
    `Genres / Specialties: ${fd.get("genres")}`,
    `Public Link: ${fd.get("link")}`,
    `Location Privacy: ${fd.get("privacy")}`,
  ].join("\n");
  submitPreviewText.textContent = text;
  submitPreview.hidden = false;
  showToast("Listing card generated!");
});

document.getElementById("copy-template-btn")?.addEventListener("click", () => {
  const blank = [
    "BIKINI BOTTOM SNOW CONE — RI MAP LISTING REQUEST",
    "Name / Studio: ",
    "City / Town (RI): ",
    "Role (Beatmaker / Producer / Studio / Mixing): ",
    "Genres / Specialties: ",
    "Public Website / IG / SoundBetter Link: ",
    "Show City Only or Street Address?: ",
  ].join("\n");
  navigator.clipboard?.writeText(blank);
  showToast("Blank template copied!");
});

document.getElementById("copy-generated-btn")?.addEventListener("click", () => {
  navigator.clipboard?.writeText(submitPreviewText.textContent || "");
  showToast("Listing details copied!");
});

// Booking Modal
const bookingModal = document.getElementById("booking-modal");
const bookingForm = document.getElementById("booking-form");
const bookingPreview = document.getElementById("booking-preview");
const bookingPreviewText = document.getElementById("booking-preview-text");

function openBookingModal(artist) {
  currentBookingArtist = artist;
  document.getElementById("booking-modal-title").textContent = `Book / Contact ${artist.name}`;
  document.getElementById("booking-modal-sub").textContent =
    `Direct inquiry for ${artist.name} (${artist.city}) — 100% independent artist.`;
  bookingPreview.hidden = true;
  bookingForm.reset();
  bookingModal.classList.add("open");
  bookingModal.setAttribute("aria-hidden", "false");
}

function closeBookingModal() {
  bookingModal.classList.remove("open");
  bookingModal.setAttribute("aria-hidden", "true");
}

document.getElementById("close-booking-modal")?.addEventListener("click", closeBookingModal);
bookingModal?.addEventListener("click", (e) => {
  if (e.target === bookingModal) closeBookingModal();
});

bookingForm?.addEventListener("submit", (e) => {
  e.preventDefault();
  const fd = new FormData(bookingForm);
  const text = [
    `DIRECT INQUIRY FOR: ${currentBookingArtist?.name || "Artist"}`,
    `From: ${fd.get("sender")}`,
    `Type: ${fd.get("kind")}`,
    `Details: ${fd.get("details")}`,
  ].join("\n");
  bookingPreviewText.textContent = text;
  bookingPreview.hidden = false;
  showToast("Direct pitch ready!");
});

document.getElementById("copy-booking-btn")?.addEventListener("click", () => {
  navigator.clipboard?.writeText(bookingPreviewText.textContent || "");
  showToast("Pitch copied!");
});

// Mobile Drawer
const mobileBtn = document.getElementById("mobile-menu-btn");
const mobileDrawer = document.getElementById("mobile-drawer");
const mobileClose = document.getElementById("mobile-drawer-close");

function toggleMobileDrawer(open) {
  mobileDrawer.classList.toggle("open", open);
  mobileDrawer.setAttribute("aria-hidden", String(!open));
  mobileBtn.setAttribute("aria-expanded", String(open));
}

mobileBtn?.addEventListener("click", () => toggleMobileDrawer(true));
mobileClose?.addEventListener("click", () => toggleMobileDrawer(false));
mobileDrawer?.addEventListener("click", (e) => {
  if (e.target === mobileDrawer) toggleMobileDrawer(false);
});
mobileDrawer?.querySelectorAll("a").forEach((a) => {
  a.addEventListener("click", () => toggleMobileDrawer(false));
});

// Hash Router
function updateActiveNav(route) {
  document.querySelectorAll("[data-route]").forEach((a) => {
    a.classList.toggle("active", a.dataset.route === route);
  });
}

function router() {
  const raw = window.location.hash || "#/";
  const [pathPart, queryPart] = raw.replace(/^#/, "").split("?");
  const params = new URLSearchParams(queryPart || "");
  const path = pathPart || "/";

  if (leafletMap && !path.startsWith("/map")) {
    leafletMap.remove();
    leafletMap = null;
    markerMap.clear();
  }

  if (path === "/" || path === "") {
    updateActiveNav("home");
    renderHome();
  } else if (path === "/roster") {
    updateActiveNav("roster");
    renderRoster();
  } else if (path.startsWith("/artist/")) {
    updateActiveNav("roster");
    const slug = path.replace("/artist/", "").split("/")[0];
    renderArtistPage(slug);
  } else if (path === "/engine") {
    updateActiveNav("engine");
    renderEngine();
  } else if (path === "/join") {
    updateActiveNav("join");
    renderJoin();
  } else if (path === "/map") {
    updateActiveNav("map");
    renderMapPage(params.get("filter"));
  } else {
    updateActiveNav("home");
    renderHome();
  }

  window.scrollTo({ top: 0, behavior: "instant" });
}

window.addEventListener("hashchange", router);
router();
