// ============================================================================
// BIKINI BOTTOM SNOW CONE — Easy-to-Edit Site Configuration, Roster & RI Directory
// Rename the collective, swap artists, or add new RI producers right here.
// ============================================================================

export const COLLECTIVE_CONFIG = {
  name: "BIKINI BOTTOM SNOW CONE",
  shortName: "INDEPENDENT · RI",
  parentInitiative: "Independent Collective · Providence, RI",
  tagline: "100% Independent Ownership. Shared Label Power.",
  subtagline:
    "Every artist stands as their own brand, owns their masters, and runs their own lane — while tapping into collective rollout, Rhode Island studio access, cross-promotion, and live showcases.",
  instagramHandle: "@movinartistsmarket",
  email: "booking@bikinibottomsnowcone.com",
};

// Clearly labeled EXAMPLE independent artists so Kim can preview how each
// artist gets their own standalone site/EPK (#/artist/<slug>) without looking
// like a cookie-cutter label signee.
export const ARTISTS = [
  {
    slug: "soraia-vance",
    isExample: true,
    name: "Soraia Vance",
    city: "Providence, RI",
    neighborhood: "West End",
    genre: "Alt-R&B / Neo-Soul",
    tagline: "Velvet midnight vocals over dusty analog basslines.",
    accent: "#E04322",
    accentSoft: "rgba(255, 94, 126, 0.16)",
    heroGradient: "linear-gradient(135deg, #2a1019 0%, #110c14 55%, #0a0a0d 100%)",
    initials: "SV",
    bio: "Born and raised on the West Side of Providence, Soraia Vance blends late-90s neo-soul warmth with left-field electronic textures. Operating completely independently, she writes, arranges, and releases on her own schedule while collaborating with Rhode Island producers and visual directors.",
    stats: [
      { label: "Masters Owned", value: "100%" },
      { label: "Home Base", value: "PVD, RI" },
      { label: "Live Format", value: "Solo / 4-Piece" },
    ],
    releases: [
      { title: "Sodium Streetlights", year: "2026", type: "EP · 5 Tracks", note: "100% Artist-Owned" },
      { title: "Velvet Static (feat. Lingo)", year: "2025", type: "Single", note: "Tracked in Pawtucket" },
      { title: "After the Rain on Broadway", year: "2025", type: "Live Session", note: "Independent Release" },
    ],
    credits: [
      "Vocal Tracking & Mix: Providence / Pawtucket RI Sessions",
      "Creative Direction: Independent / Movin' Artists Visuals",
      "Publishing: 100% Soraia Vance",
    ],
    socials: [
      { label: "Instagram (Example)", url: "#/" },
      { label: "Spotify (Example)", url: "#/" },
      { label: "Bandcamp (Example)", url: "#/" },
    ],
  },
  {
    slug: "kilo-401",
    isExample: true,
    name: "Kilo 401",
    city: "Pawtucket, RI",
    neighborhood: "Woodlawn",
    genre: "Boom-Bap / Street Rap",
    tagline: "Gritty mill-city storytelling with razor-sharp sample flips.",
    accent: "#FFB81C",
    accentSoft: "rgba(232, 185, 49, 0.16)",
    heroGradient: "linear-gradient(135deg, #271f09 0%, #14120c 55%, #0a0a0d 100%)",
    initials: "K4",
    bio: "Kilo 401 brings raw Rhode Island lyricism built on chopped soul loops, heavy drums, and zero industry filters. Instead of chasing a restrictive deal, he runs his own merch, vinyl drops, and cyphers while linking with local beatmakers and collective rollout support.",
    stats: [
      { label: "Masters Owned", value: "100%" },
      { label: "Home Base", value: "Pawtucket, RI" },
      { label: "Live Format", value: "DJ + Mic" },
    ],
    releases: [
      { title: "Blackstone Concrete", year: "2026", type: "LP · 11 Tracks", note: "100% Artist-Owned" },
      { title: "Exit 27 Freestyle", year: "2026", type: "Single", note: "Direct-to-Fan Drop" },
      { title: "Mill Town Tapes Vol. 2", year: "2025", type: "Beat Tape & Verses", note: "Independent Release" },
    ],
    credits: [
      "Production: Rhode Island Beatmakers Network",
      "Mastering: Independent Stereo Master",
      "Publishing: 100% Kilo 401",
    ],
    socials: [
      { label: "Instagram (Example)", url: "#/" },
      { label: "YouTube (Example)", url: "#/" },
      { label: "Apple Music (Example)", url: "#/" },
    ],
  },
  {
    slug: "the-glass-harbor",
    isExample: true,
    name: "The Glass Harbor",
    city: "Newport, RI",
    neighborhood: "Fifth Ward",
    genre: "Indie Psych / Shoegaze",
    tagline: "Salt-air reverb, tape-saturated guitars, and coastal hooks.",
    accent: "#1FB6AA",
    accentSoft: "rgba(56, 225, 200, 0.15)",
    heroGradient: "linear-gradient(135deg, #0b2624 0%, #0d1517 55%, #0a0a0d 100%)",
    initials: "GH",
    bio: "A three-piece coastal indie outfit recording live-to-tape across Rhode Island's mill rooms and East Bay studios. The Glass Harbor handles their own bandcamp pressings and New England club runs, plugging into the collective strictly for shared press, flyers, and showcase bills.",
    stats: [
      { label: "Masters Owned", value: "100%" },
      { label: "Home Base", value: "Newport, RI" },
      { label: "Live Format", value: "3-Piece Band" },
    ],
    releases: [
      { title: "Low Tide Telemetry", year: "2026", type: "Album · 9 Tracks", note: "100% Band-Owned" },
      { title: "Foghorn Choir", year: "2025", type: "Single", note: "Analog Tape Session" },
      { title: "Live at the Armory", year: "2025", type: "Live EP", note: "Independent Release" },
    ],
    credits: [
      "Tracked Live in Rhode Island",
      "Artwork & Risograph Posters: Local RI Printmakers",
      "Publishing: 100% The Glass Harbor",
    ],
    socials: [
      { label: "Instagram (Example)", url: "#/" },
      { label: "Bandcamp (Example)", url: "#/" },
      { label: "Spotify (Example)", url: "#/" },
    ],
  },
  {
    slug: "miel-and-static",
    isExample: true,
    name: "Miel & Static",
    city: "Cranston, RI",
    neighborhood: "Edgewood",
    genre: "Afrobeats / Latin Fusion",
    tagline: "Percussive club heaters made for late-night Providence floors.",
    accent: "#F5A623",
    accentSoft: "rgba(255, 107, 43, 0.16)",
    heroGradient: "linear-gradient(135deg, #2b1409 0%, #160e0b 55%, #0a0a0d 100%)",
    initials: "MS",
    bio: "Vocalist-producer duo blending reggaeton bounce, afrobeats percussion, and bilingual hooks. Miel & Static operates like a boutique creative house — owning every stem and sync right while tapping the collective for studio booking, pop-up shows, and cross-audience drops.",
    stats: [
      { label: "Masters Owned", value: "100%" },
      { label: "Home Base", value: "Cranston, RI" },
      { label: "Live Format", value: "Duo + Percussion" },
    ],
    releases: [
      { title: "Calor 401", year: "2026", type: "EP · 4 Tracks", note: "100% Artist-Owned" },
      { title: "Nocturno Bounce", year: "2025", type: "Single", note: "Club & Radio Mix" },
      { title: "Sunroom Riddims", year: "2025", type: "Instrumental Pack", note: "Independent Release" },
    ],
    credits: [
      "Production & Vocal Arrangement: Miel & Static",
      "Visual Rollout: Collective Flyer & Reel Team",
      "Publishing: 100% Miel & Static",
    ],
    socials: [
      { label: "Instagram (Example)", url: "#/" },
      { label: "TikTok (Example)", url: "#/" },
      { label: "SoundCloud (Example)", url: "#/" },
    ],
  },
  {
    slug: "dante-marrow",
    isExample: true,
    name: "Dante Marrow",
    city: "Providence, RI",
    neighborhood: "Olneyville",
    genre: "Dark Electronic / Trip-Hop",
    tagline: "Modular synths, industrial percussion, and cinematic dread.",
    accent: "#9A2FB5",
    accentSoft: "rgba(167, 139, 250, 0.16)",
    heroGradient: "linear-gradient(135deg, #1d1433 0%, #100d1a 55%, #0a0a0d 100%)",
    initials: "DM",
    bio: "Operating out of a converted mill loft in Olneyville, Dante Marrow scores underground short films and drops nocturnal trip-hop EPs. He uses the collective's infrastructure for press kits, RI studio collaborations, and cross-disciplinary gallery shows — with zero label ownership.",
    stats: [
      { label: "Masters Owned", value: "100%" },
      { label: "Home Base", value: "Olneyville, PVD" },
      { label: "Live Format", value: "Hardware Synth Set" },
    ],
    releases: [
      { title: "Substation 09", year: "2026", type: "EP · 6 Tracks", note: "100% Artist-Owned" },
      { title: "Glass Elevator", year: "2025", type: "Single", note: "Sync-Cleared Master" },
      { title: "Valley St. Nocturnes", year: "2025", type: "Ambient Tape", note: "Independent Release" },
    ],
    credits: [
      "Hardware Production & Sound Design: Dante Marrow",
      "Mastering: Rhode Island Independent Engineer",
      "Publishing: 100% Dante Marrow",
    ],
    socials: [
      { label: "Instagram (Example)", url: "#/" },
      { label: "Bandcamp (Example)", url: "#/" },
      { label: "YouTube (Example)", url: "#/" },
    ],
  },
];

export const LABEL_ENGINE_PILLARS = [
  {
    number: "01",
    title: "Release Rollouts & Cross-Promo",
    desc: "Coordinate drop dates, teaser clips, pre-save links, and collective signal-boosting so your release hits with label-sized momentum — under your own name.",
    tags: ["Drop Calendars", "Shared Audience", "Press Angles"],
  },
  {
    number: "02",
    title: "RI Producer & Studio Network",
    desc: "Direct access to our verified Rhode Island map of beatmakers, producers, mixing engineers, and recording rooms from Pawtucket to Newport.",
    tags: ["21 Verified RI Rooms", "No Gatekeepers", "Direct Booking"],
  },
  {
    number: "03",
    title: "Standalone Artist Pages & EPKs",
    desc: "Your page looks like YOUR site — custom color, discography, credits, and direct booking — not a uniform label template with our logo slapped on your art.",
    tags: ["Custom Accent", "Direct Booking", "Press-Ready Bio"],
  },
  {
    number: "04",
    title: "Visuals, Flyers & Showcases",
    desc: "Tap into Movin' Artists' local visual ecosystem: show flyers, cover-art direction, live-painting pop-ups, and multi-artist Rhode Island showcase bills.",
    tags: ["Show Flyers", "Live Showcases", "Local Venues"],
  },
  {
    number: "05",
    title: "Distribution & Split-Sheet Guidance",
    desc: "Practical templates for producer split sheets, PRO registration, and direct-to-fan drops so every collaborator gets credited and paid cleanly.",
    tags: ["100% Masters", "Split Sheets", "No 360 Deals"],
  },
];

export const MODEL_COMPARISON = [
  { feature: "Who owns your masters?", traditional: "The Label (often 80–100%)", collective: "You — 100% Artist-Owned" },
  { feature: "Your brand & website feel", traditional: "Uniform label roster look", collective: "Your own standalone artist page" },
  { feature: "Release schedule", traditional: "Shelved until they approve", collective: "You drop when you're ready" },
  { feature: "Studio & producer access", traditional: "Recoupable debt budgets", collective: "Direct RI producer & studio map" },
  { feature: "Cross-promotion & shows", traditional: "Reserved for top priority acts", collective: "Shared local rollout & showcases" },
  { feature: "Long-term lock-in", traditional: "Multi-album / 360 contracts", collective: "Zero lock-in · Opt-in per project" },
];

// ============================================================================
// VERIFIED RHODE ISLAND PRODUCERS, BEATMAKERS & RECORDING STUDIOS (21 ENTRIES)
// Every entry below is a real, publicly verified Rhode Island studio, producer,
// beatmaker, or mixing engineer. Street addresses are included ONLY where
// publicly listed; appointment-based studios/producers are pinned to their RI
// city/neighborhood and labeled "(by appointment)".
// ============================================================================
export const RI_DIRECTORY = [
  {
    id: "boiler-room-studio",
    name: "The Boiler Room Studio (Merc)",
    primaryRole: "Recording Studio",
    categories: ["Recording Studios", "Mixing & Mastering", "Hip-Hop / R&B"],
    city: "Providence",
    locationLabel: "Providence, RI (by appointment)",
    lat: 41.8240,
    lng: -71.4128,
    specialties: ["Hip-Hop", "R&B", "Pop", "Reggaeton", "Mixing & Mastering", "Podcast"],
    summary:
      "Full-service Providence recording, mixing, and mastering studio run by engineer/producer Merc (whose mix credits include a Billboard #3 R&B charting album). In-studio and remote sessions.",
    links: [
      { label: "Website", url: "https://theboilerroomstudio.com/" },
      { label: "SoundBetter", url: "https://www.soundbetter.com/profiles/200356-(merc)-the-boiler-room-studio" },
    ],
  },
  {
    id: "lingo-grind-mode",
    name: "Lingo (Grind Mode Cypher)",
    primaryRole: "Beatmaker / Producer",
    categories: ["Beatmakers & Producers", "Mixing & Mastering", "Hip-Hop / R&B"],
    city: "Pawtucket",
    locationLabel: "Pawtucket, RI (by appointment)",
    lat: 41.8818,
    lng: -71.3770,
    specialties: ["Hip-Hop", "R&B", "Beatmaking", "Mixing & Mastering", "TV Sync"],
    summary:
      "Pawtucket-based hip-hop & R&B producer, beatmaker, emcee, and audio engineer. Creator of The Grind Mode Cypher (est. 2006) with credits alongside LL Cool J, Styles P, Masta Ace, Token, Apathy, and Slaine.",
    links: [
      { label: "SoundBetter", url: "https://www.soundbetter.com/profiles/231248-lingo" },
    ],
  },
  {
    id: "oag-productions",
    name: "O.A.G Productions",
    primaryRole: "Beatmaker / Producer",
    categories: ["Beatmakers & Producers", "Hip-Hop / R&B"],
    city: "Newport",
    locationLabel: "Newport, RI (by appointment)",
    lat: 41.4901,
    lng: -71.3128,
    specialties: ["Rap", "Trap", "Lo-Fi", "R&B", "Custom Beats", "Sample Instrumentals"],
    summary:
      "Newport-based Rap, Trap, Lo-Fi, and R&B beatmaker and producer crafting dynamic, sample-driven instrumentals and custom beats tailored to vocalists and rappers.",
    links: [
      { label: "SoundBetter", url: "https://soundbetter.com/profiles/216209-oag-productions" },
    ],
  },
  {
    id: "nick-sarazen-belcourt",
    name: "Nick Sarazen (Belcourt of Newport Studio)",
    primaryRole: "Beatmaker / Producer",
    categories: ["Beatmakers & Producers", "Recording Studios"],
    city: "Newport",
    locationLabel: "Newport, RI (by appointment)",
    lat: 41.4716,
    lng: -71.3075,
    specialties: ["Pop", "Dance", "Hip-Hop", "Songwriting", "Full Production"],
    summary:
      "Grammy-nominated Rhode Island music producer and songwriter (credits include Justin Bieber, Ariana Grande, Snoop Dogg, and Tiësto) operating a private recording studio inside historic Belcourt of Newport.",
    links: [
      { label: "WPRI Feature", url: "https://www.wpri.com/news/local-news/east-bay/recording-studio-inside-newport-mansion-attracts-global-talent/" },
    ],
  },
  {
    id: "machines-with-magnets",
    name: "Machines with Magnets",
    primaryRole: "Recording Studio",
    categories: ["Recording Studios", "Mixing & Mastering", "Live & Indie"],
    city: "Pawtucket",
    locationLabel: "400 Main St, Pawtucket, RI",
    lat: 41.8768,
    lng: -71.3863,
    specialties: ["Analog & Digital Tracking", "Indie", "Experimental", "Rock", "Mixing"],
    summary:
      "Internationally recognized Pawtucket recording studio led by producers/engineers Seth Manchester and Keith Souza, paired with an independent performance venue and art gallery.",
    links: [
      { label: "Website", url: "https://machineswithmagnets.com/" },
    ],
  },
  {
    id: "the-proving-ground",
    name: "The Proving Ground (Dylan Titus)",
    primaryRole: "Recording Studio",
    categories: ["Recording Studios", "Beatmakers & Producers", "Live & Indie"],
    city: "Pawtucket",
    locationLabel: "Pawtucket Armory, Pawtucket, RI",
    lat: 41.8753,
    lng: -71.3792,
    specialties: ["Digital Recording", "Production", "Artist Development", "Local Showcases"],
    summary:
      "Digital recording studio and artist hub housed inside the historic Pawtucket Armory, run by owner and producer Dylan Titus ('a studio with room to grow').",
    links: [
      { label: "Linktree", url: "https://linktr.ee/TheProvingGround" },
      { label: "Motif RI Feature", url: "https://motifri.com/proving-day-2026-recording-studio-celebrates-talent-and-builds-connection/" },
    ],
  },
  {
    id: "big-nice-studio",
    name: "Big Nice Studio (Bradford Krieger)",
    primaryRole: "Recording Studio",
    categories: ["Recording Studios", "Mixing & Mastering", "Live & Indie"],
    city: "Lincoln",
    locationLabel: "Lincoln, RI (Blackstone River Mill, by appointment)",
    lat: 41.9112,
    lng: -71.4316,
    specialties: ["Full-Band Tracking", "Indie", "Alt-Rock", "Mixing & Mastering", "ADR"],
    summary:
      "8,000+ sq ft recording facility in an 1840s textile mill on the Blackstone River, 10 minutes from Providence. Features a 32-foot live chamber, B-room ('Little Nice'), and indie mix/master engineer Bradford Krieger.",
    links: [
      { label: "Website", url: "https://www.bignicestudio.com/" },
      { label: "SoundBetter", url: "https://www.soundbetter.com/profiles/134209-bradford-k-at-big-nice-studio" },
    ],
  },
  {
    id: "triad-recording",
    name: "TRIAD Recording (formerly Normandy Sound)",
    primaryRole: "Recording Studio",
    categories: ["Recording Studios", "Mixing & Mastering", "Live & Indie"],
    city: "Warren",
    locationLabel: "25 Market St, Warren, RI",
    lat: 41.7304,
    lng: -71.2816,
    specialties: ["Multi-Genre Tracking", "Mixing & Mastering", "Live Bands", "Vocals"],
    summary:
      "Historic East Bay recording studio in Warren (originally Normandy Sound since the late 1970s), owned by Tony Ricci with multi-platinum, Grammy-winning engineer/producer Phil Greene still involved.",
    links: [
      { label: "Website", url: "https://www.triadrecording.com/" },
    ],
  },
  {
    id: "the-treecave",
    name: "The TreeCave (Justin Marra)",
    primaryRole: "Recording Studio",
    categories: ["Recording Studios", "Mixing & Mastering", "Live & Indie"],
    city: "East Providence",
    locationLabel: "Rumford, East Providence, RI (by appointment)",
    lat: 41.8439,
    lng: -71.3562,
    specialties: ["Recording", "Music Mastering", "Rock / Punk", "Voice Over", "Audiobooks"],
    summary:
      "Full-service recording, mastering, and audio production studio retreat run by Justin Marra in the Rumford section of East Providence, minutes from downtown PVD.",
    links: [
      { label: "Website", url: "https://www.treecave.com/" },
    ],
  },
  {
    id: "you-rock-studios-ri",
    name: "You Rock Studios RI",
    primaryRole: "Recording Studio",
    categories: ["Recording Studios", "Live & Indie"],
    city: "Cranston",
    locationLabel: "Cranston, RI (by appointment)",
    lat: 41.7798,
    lng: -71.4373,
    specialties: ["Recording Packages", "Band Rehearsal", "Artist Development", "Podcasting"],
    summary:
      "Cranston recording studio and backline-equipped band rehearsal space offering producer-assisted recording packages, artist development, and podcast hosting near Providence and Warwick.",
    links: [
      { label: "Website", url: "https://yourockstudiosri.com/" },
    ],
  },
  {
    id: "the-music-complex-ri",
    name: "The Music Complex RI",
    primaryRole: "Recording Studio",
    categories: ["Recording Studios", "Live & Indie"],
    city: "Pawtucket",
    locationLabel: "66 Montgomery St, Pawtucket, RI",
    lat: 41.8806,
    lng: -71.3849,
    specialties: ["Digital Recording", "Album Releases", "Pre-Production", "Demos"],
    summary:
      "Full-service Pawtucket music facility offering digital recording for all musical styles with 20+ years of producer and engineering experience.",
    links: [
      { label: "Website", url: "https://www.themusiccomplexri.com/recording-studio" },
    ],
  },
  {
    id: "mobile-mic-studios",
    name: "Mobile Mic Studios",
    primaryRole: "Recording Studio",
    categories: ["Recording Studios", "Mixing & Mastering"],
    city: "North Providence",
    locationLabel: "180 Waterman Ave, North Providence, RI",
    lat: 41.8559,
    lng: -71.4648,
    specialties: ["Audio Recording", "Mixing", "Audio Restoration", "Vocals"],
    summary:
      "North Providence recording studio specializing in vocal & instrument tracking, production balancing, mixing, and audio restoration.",
    links: [
      { label: "Website", url: "https://www.mobilemicstudios.com/" },
    ],
  },
  {
    id: "lakewest-recording",
    name: "Lakewest Recording (Jack Gauthier)",
    primaryRole: "Recording Studio",
    categories: ["Recording Studios", "Beatmakers & Producers", "Live & Indie"],
    city: "West Greenwich",
    locationLabel: "West Greenwich, RI (by appointment)",
    lat: 41.6376,
    lng: -71.6537,
    specialties: ["Analog & Pro Tools", "Blues & Roots", "Rock", "Indie", "Production"],
    summary:
      "Idyllic lakeside analog and Pro Tools studio operating for 35+ years in West Greenwich, led by 2x Grammy-nominated producer and engineer Jack Gauthier.",
    links: [
      { label: "Website", url: "https://lakewestrecording.com/home" },
    ],
  },
  {
    id: "newcastle-sound",
    name: "Newcastle Sound",
    primaryRole: "Recording Studio",
    categories: ["Recording Studios", "Mixing & Mastering", "Live & Indie"],
    city: "Bristol",
    locationLabel: "Bristol / East Bay, RI (by appointment)",
    lat: 41.6771,
    lng: -71.2662,
    specialties: ["48-Track Digital", "Floating Drum Room", "Mastering", "Audio Restoration"],
    summary:
      "1,100 sq ft East Bay recording facility (operating since 1992) featuring hardwood live rooms, a floating drum room, 48-track digital recording, mastering, and restoration.",
    links: [
      { label: "Website", url: "https://www.newcastlesound.com/studio" },
    ],
  },
  {
    id: "cooper-recording-studio",
    name: "Cooper Recording Studio",
    primaryRole: "Recording Studio",
    categories: ["Recording Studios", "Live & Indie"],
    city: "Warwick",
    locationLabel: "Warwick, RI (Boys & Girls Clubs of Warwick)",
    lat: 41.7001,
    lng: -71.4162,
    specialties: ["Accessible Studio Rates", "Vocal & Band Tracking", "Community Studio"],
    summary:
      "Non-profit recording studio based at the Boys & Girls Clubs of Warwick offering fair, flexible session rates — with fees going directly back to support local youth music & art education.",
    links: [
      { label: "Website", url: "https://www.wbgclubs.org/Studio-rental-space" },
    ],
  },
  {
    id: "matt-lombardi",
    name: "Matt Lombardi",
    primaryRole: "Beatmaker / Producer",
    categories: ["Beatmakers & Producers", "Mixing & Mastering", "Live & Indie"],
    city: "Wakefield",
    locationLabel: "Wakefield / Providence, RI (by appointment)",
    lat: 41.4484,
    lng: -71.4987,
    specialties: ["Music Production", "Audio Engineering", "Mixing", "Indie", "Pop", "Country"],
    summary:
      "Wakefield-raised, Berklee College of Music Music Production & Engineering graduate offering full music production and mixing across indie, pop, rock, and country.",
    links: [
      { label: "SoundBetter", url: "https://www.soundbetter.com/profiles/21400-matt-lombardi" },
    ],
  },
  {
    id: "joseph-productions",
    name: "Joseph Productions",
    primaryRole: "Beatmaker / Producer",
    categories: ["Beatmakers & Producers", "Mixing & Mastering", "Hip-Hop / R&B"],
    city: "Providence",
    locationLabel: "Providence, RI (by appointment)",
    lat: 41.8322,
    lng: -71.4255,
    specialties: ["Music Production", "Keyboardist", "Mixing", "Mastering"],
    summary:
      "Providence-based mixing and mastering music producer and keyboard player focused on punchy, speaker-ready productions for independent artists.",
    links: [
      { label: "SoundBetter", url: "https://www.soundbetter.com/profiles/95641-joseph-productions" },
    ],
  },
  {
    id: "kenzie-richey",
    name: "Kenzie Richey",
    primaryRole: "Mixing & Mastering",
    categories: ["Mixing & Mastering", "Beatmakers & Producers"],
    city: "Providence",
    locationLabel: "Providence, RI (by appointment)",
    lat: 41.8165,
    lng: -71.4045,
    specialties: ["Mixing", "Mastering", "MIDI & Synthesis", "DAW Production"],
    summary:
      "Providence audio engineer with a degree in Commercial Music & Audio Production, offering mixing, mastering, and synth/MIDI production across genres.",
    links: [
      { label: "SoundBetter", url: "https://www.soundbetter.com/profiles/489246-kenzie-richey" },
    ],
  },
  {
    id: "motion-state-records",
    name: "Motion State Records",
    primaryRole: "Beatmaker / Producer",
    categories: ["Beatmakers & Producers", "Hip-Hop / R&B"],
    city: "Providence",
    locationLabel: "Providence, RI (by appointment)",
    lat: 41.8195,
    lng: -71.4290,
    specialties: ["Hip-Hop", "R&B", "Independent Production", "Artist Projects"],
    summary:
      "Boutique Rhode Island independent record label and production house specializing in Hip-Hop and R&B.",
    links: [
      { label: "Website", url: "https://motionstaterecords.com/" },
    ],
  },
  {
    id: "rawhsounds",
    name: "RawhSounds",
    primaryRole: "Mixing & Mastering",
    categories: ["Recording Studios", "Mixing & Mastering", "Hip-Hop / R&B"],
    city: "Providence",
    locationLabel: "Providence Metro, RI (by appointment)",
    lat: 41.8415,
    lng: -71.4015,
    specialties: ["Gospel", "Christian Rap", "Vocal Recording", "Mixing & Mastering"],
    summary:
      "Rhode Island recording, mixing, and mastering engineer welcoming emerging artists and specializing in uplifting music, Christian Rap, Gospel bands, and choirs.",
    links: [
      { label: "SoundBetter", url: "https://soundbetter.com/profiles/23612-rawhsounds" },
    ],
  },
  {
    id: "reel-to-real-cranston",
    name: "Reel To Real Recording Studio",
    primaryRole: "Recording Studio",
    categories: ["Recording Studios", "Live & Indie"],
    city: "Cranston",
    locationLabel: "90 Connecticut St, Cranston, RI",
    lat: 41.7875,
    lng: -71.4302,
    specialties: ["Recording", "Rehearsal Space", "Vocals & Bands"],
    summary:
      "Established Cranston recording and rehearsal studio serving Rhode Island solo artists, vocalists, and bands.",
    links: [
      { label: "Yelp Listing", url: "https://www.yelp.com/biz/reel-to-real-recording-studio-cranston" },
    ],
  },
];
