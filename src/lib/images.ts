/** ===========================================================
 * PALM PARADISE — IMAGE REGISTRY
 * ===========================================================
 * Every image on the public site and admin comes from this file.
 *
 * REAL CLIENT PHOTOGRAPHS (2026-10-05), in /public/images:
 *   pp-entrance-fountain.jpg  - fountain sign entrance (A)
 *   pp-lawn-dining.jpg        - pergola dining area   (B)
 *   pp-signboard-outdoor.jpg  - layout signage tower  (C)
 *   pp-open-garden-dusk.jpg   - evening walkway       (D)
 *   pp-sunset-teal-roof.jpg   - sunset exterior       (E)
 *   pp-interior-walkway.jpg   - glass roof walkway    (F)
 *
 * Only 6 photographs exist so far. Every slot below is assigned so
 * that each visible GROUP (a gallery category, the occasion row, the
 * home gallery preview, the heroes) never repeats a photo inside
 * itself. When the client delivers more photography, extend this file.
 *
 * Banquet hall photos are stored in the database and edited via the
 * admin dashboard (Banquet Halls → Images).
 */

export const IMAGES = {
  /** Cinematic page heroes — all six distinct */
  hero: {
    home: "/images/pp-entrance-fountain.jpg", // A
    banquets: "/images/pp-open-garden-dusk.jpg", // D
    gallery: "/images/pp-sunset-teal-roof.jpg", // E
    about: "/images/pp-interior-walkway.jpg", // F
    contact: "/images/pp-signboard-outdoor.jpg", // C
    book: "/images/pp-lawn-dining.jpg", // B
  },

  /** Hotel ambience — Gallery "Hotel" group uses pool…room3 (all distinct) */
  hotel: {
    room1: "/images/pp-interior-walkway.jpg", // F
    room2: "/images/pp-sunset-teal-roof.jpg", // E
    room3: "/images/pp-signboard-outdoor.jpg", // C
    room4: "/images/pp-interior-walkway.jpg", // F  (Ambience group — distinct there)
    resort1: "/images/pp-entrance-fountain.jpg", // A
    resort2: "/images/pp-open-garden-dusk.jpg", // D
    resort3: "/images/pp-signboard-outdoor.jpg", // C
    pool: "/images/pp-lawn-dining.jpg", // B
  },

  /** Banquet & event spaces — see group notes above each key */
  banquets: {
    reception1: "/images/pp-entrance-fountain.jpg", // A
    reception2: "/images/pp-signboard-outdoor.jpg", // C  (Banquets gallery + home preview)
    table1: "/images/pp-lawn-dining.jpg", // B
    table2: "/images/pp-sunset-teal-roof.jpg", // E  (Events gallery + home preview)
    table3: "/images/pp-lawn-dining.jpg", // B  (Ambience gallery)
    setting1: "/images/pp-sunset-teal-roof.jpg", // E
    setting2: "/images/pp-sunset-teal-roof.jpg", // E  (Ambience gallery)
    hall1: "/images/pp-interior-walkway.jpg", // F
    hall2: "/images/pp-open-garden-dusk.jpg", // D
    chandelier: "/images/pp-entrance-fountain.jpg", // A
    outdoor1: "/images/pp-open-garden-dusk.jpg", // D  (Banquets gallery + home preview)
    outdoor2: "/images/pp-signboard-outdoor.jpg", // C
    outdoor3: "/images/pp-open-garden-dusk.jpg", // D
    outdoor4: "/images/pp-interior-walkway.jpg", // F
    outdoor5: "/images/pp-entrance-fountain.jpg", // A
  },

  /** Occasions row on the home page — 6 distinct, repeat only at card 7 */
  occasions: {
    weddings: "/images/pp-lawn-dining.jpg", // B
    receptions: "/images/pp-open-garden-dusk.jpg", // D
    engagements: "/images/pp-sunset-teal-roof.jpg", // E
    birthdays: "/images/pp-signboard-outdoor.jpg", // C
    anniversaries: "/images/pp-interior-walkway.jpg", // F
    corporate: "/images/pp-entrance-fountain.jpg", // A
    celebrations: "/images/pp-lawn-dining.jpg", // B (same as weddings — cards 1 & 7 never adjacent)
  },

  /** Dining — Gallery "Dining" group: five distinct */
  dining: {
    restaurant1: "/images/pp-entrance-fountain.jpg", // A
    restaurant2: "/images/pp-lawn-dining.jpg", // B
    restaurant3: "/images/pp-signboard-outdoor.jpg", // C
    dinner: "/images/pp-open-garden-dusk.jpg", // D
    bar: "/images/pp-sunset-teal-roof.jpg", // E
  },
} as const;

/** The client's real logo (wide 3:1 lockup — render it wide, never in a square badge). */
export const LOGO = "/images/logo.png";
