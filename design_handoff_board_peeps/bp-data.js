// Board Peeps seed data
(function () {
  const SESSIONS = [
    { id: "s1", label: "10:00 – 12:00", short: "10–12" },
    { id: "s2", label: "12:00 – 14:00", short: "12–2" },
    { id: "s3", label: "14:00 – 16:00", short: "2–4" },
    { id: "s4", label: "16:00 – 18:00", short: "4–6" },
    { id: "s5", label: "18:00 – 20:00", short: "6–8" },
    { id: "s6", label: "20:00 – 22:00", short: "8–10" },
  ];
  const TABLES = [
    { id: "t1", label: "Table 1", gm: "Aidiel" },
    { id: "t2", label: "Table 2", gm: "Raffiq" },
    { id: "t3", label: "Table 3", gm: "Aidiel" },
  ];
  // Heavy table (Table 4, GM Raffiq, RM40). Blocks span sessions.
  const HEAVY = {
    d17: [
      { id: "h-d17-hegemony", title: "Hegemony", start: 0, span: 2, window: "10:00 → 14:00", max: 4 },
      { id: "h-d17-eclipse", title: "Eclipse: Second Dawn", start: 2, span: 3, window: "14:00 → 20:00", max: 6 },
      { id: "h-d17-arnak", title: "Lost Ruins of Arnak", start: 5, span: 1, window: "20:00 → 22:00", max: 4 },
    ],
    d18: [
      { id: "h-d18-nemesis", title: "Nemesis: Retaliation", start: 0, span: 3, window: "10:00 → 16:00", max: 5 },
      { id: "h-d18-arnak", title: "Lost Ruins of Arnak", start: 3, span: 1, window: "16:00 → 18:00", max: 4 },
      { id: "h-d18-hegemony", title: "Hegemony", start: 4, span: 2, window: "18:00 → 22:00", max: 4 },
    ],
  };
  // booked seats per slot id (normal tables, cap 6)
  const BOOKED = {
    "d17-s1-t1": 0, "d17-s1-t2": 4, "d17-s1-t3": 6,
    "d17-s2-t1": 1, "d17-s2-t2": 3, "d17-s2-t3": 2,
    "d17-s3-t1": 4, "d17-s3-t2": 0, "d17-s3-t3": 5,
    "d17-s4-t1": 2, "d17-s4-t2": 6, "d17-s4-t3": 0,
    "d17-s5-t1": 0, "d17-s5-t2": 1, "d17-s5-t3": 5,
    "d17-s6-t1": 0, "d17-s6-t2": 0, "d17-s6-t3": 3,
    "d18-s1-t1": 2, "d18-s1-t2": 0, "d18-s1-t3": 1,
    "d18-s2-t1": 5, "d18-s2-t2": 2, "d18-s2-t3": 0,
    "d18-s3-t1": 0, "d18-s3-t2": 6, "d18-s3-t3": 2,
    "d18-s4-t1": 3, "d18-s4-t2": 1, "d18-s4-t3": 4,
    "d18-s5-t1": 6, "d18-s5-t2": 0, "d18-s5-t3": 0,
    "d18-s6-t1": 1, "d18-s6-t2": 2, "d18-s6-t3": 0,
    "h-d17-hegemony": 3, "h-d17-eclipse": 0, "h-d17-arnak": 4,
    "h-d18-nemesis": 2, "h-d18-arnak": 1, "h-d18-hegemony": 0,
  };

  // ---- Game library (~80). 4 real heavy titles + generic placeholders. ----
  const COMPLEXITIES = ["Casual", "Medium", "Heavy"];
  const TYPES = ["Strategy", "Party", "Co-op", "Cards", "Family", "Dexterity"];
  const OWNERS = ["Aidiel", "Raffiq"];
  const games = [
    { id: "g1", title: "Hegemony", complexity: "Heavy", type: "Strategy", owner: "Raffiq", players: "2–4", rating: 9.5, review: "Class warfare on a table. Our longest, meanest, most rewarding game — bring snacks and grudges.", hasImage: false },
    { id: "g2", title: "Eclipse: Second Dawn", complexity: "Heavy", type: "Strategy", owner: "Raffiq", players: "2–6", rating: 9, review: "A whole galaxy in one evening. The dice-tray moment never gets old.", hasImage: false },
    { id: "g3", title: "Lost Ruins of Arnak", complexity: "Heavy", type: "Strategy", owner: "Aidiel", players: "1–4", rating: 8.5, review: "Deckbuilding meets expedition. The gateway into our heavy table.", hasImage: false },
    { id: "g4", title: "Nemesis: Retaliation", complexity: "Heavy", type: "Co-op", owner: "Raffiq", players: "1–5", rating: 9, review: "Semi-co-op horror at its finest. Trust no one, especially your friends.", hasImage: false },
  ];
  let n = 5;
  for (let i = 1; i <= 76; i++) {
    const cx = COMPLEXITIES[i % 7 === 0 ? 2 : i % 3 === 0 ? 1 : 0];
    const rated = i % 4 !== 1;
    games.push({
      id: "g" + n++,
      title: "Library Game " + String(i).padStart(2, "0"),
      complexity: cx,
      type: TYPES[i % TYPES.length],
      owner: OWNERS[i % 2],
      players: ["2–4", "2–6", "3–8", "1–4", "2–5"][i % 5],
      rating: rated ? Math.round((5.5 + (i * 7) % 45 / 10) * 2) / 2 : null,
      review: rated ? "Placeholder review — the real writeup lands when the library is imported." : null,
      hasImage: false,
    });
  }

  // ---- Admin: seeded bookings ----
  const BOOKINGS = [
    { ref: "BP-1042", name: "Mei Lin", phone: "012-345 6789", status: "Pending", items: [{ slot: "d17-s1-t2", label: "Fri · T2 · 10–12", n: 3 }], total: 60, note: "First timers, be gentle!" },
    { ref: "BP-1041", name: "Haziq", phone: "017-882 1440", status: "Pending", items: [{ slot: "h-d17-hegemony", label: "Fri · Hegemony (HEAVY)", n: 2 }], total: 80, note: "", warn: true },
    { ref: "BP-1040", name: "Sarah K", phone: "019-220 8175", status: "Confirmed", items: [{ slot: "d17-s1-t3", label: "Fri · T3 · 10–12", n: 4 }, { slot: "d17-s3-t3", label: "Fri · T3 · 2–4", n: 4 }], total: 160, note: "" },
    { ref: "BP-1039", name: "Jon + Pris", phone: "011-5566 2210", status: "Confirmed", items: [{ slot: "h-d17-arnak", label: "Fri · Arnak (HEAVY)", n: 2 }], total: 80, note: "Played Arnak twice, want the full campaign feel." },
    { ref: "BP-1038", name: "Danish", phone: "013-904 5521", status: "Pending", items: [{ slot: "d18-s2-t1", label: "Sat · T1 · 12–2", n: 5 }], total: 100, note: "" },
    { ref: "BP-1037", name: "Aina", phone: "016-778 0034", status: "Rejected", items: [{ slot: "d17-s4-t2", label: "Fri · T2 · 4–6", n: 2 }], total: 40, note: "Asked to move to Saturday instead." },
    { ref: "BP-1036", name: "The Wongs", phone: "012-661 9902", status: "Confirmed", items: [{ slot: "d17-s1-t2", label: "Fri · T2 · 10–12", n: 4 }], total: 80, note: "" },
  ];
  const SLOT_NAMES = {
    "d17-s1-t2": ["The Wongs ×4", "Mei Lin ×3 (pending)"],
    "d17-s1-t3": ["Sarah K ×4", "walk-ins ×2"],
    "d17-s3-t3": ["Sarah K ×4", "Imran ×1"],
    "h-d17-hegemony": ["Faiz ×2", "Amir ×1", "Haziq ×2 (pending)"],
    "h-d17-arnak": ["Jon + Pris ×2", "Kavi ×2"],
    "d18-s2-t1": ["Danish ×5 (pending)"],
    "d18-s3-t2": ["Board & Brew crew ×6"],
    "d18-s5-t1": ["Nadia ×6"],
  };

  window.BP_DATA = { SESSIONS, TABLES, HEAVY, BOOKED, games, BOOKINGS, SLOT_NAMES, COMPLEXITIES, TYPES, OWNERS };
})();
