// Stawki przykładowe oparte o publiczne taryfy OSD 2024/2025 (PLN netto).
// W realnej aplikacji ciągniemy je codziennie z taryf zatwierdzonych przez URE.
//
// SEGMENTACJA: taryfy G* są wyłącznie GOSPODARSTWA DOMOWE (B2C).
// Firmy (B2B) mogą korzystać tylko z taryf C* i B*. Engine MUSI to respektować.

export type OsdCode = "PGE" | "TAURON" | "ENEA" | "ENERGA" | "STOEN";

export const OSD_LIST: { code: OsdCode; name: string; region: string }[] = [
  { code: "PGE", name: "PGE Dystrybucja", region: "centrum / wschód / Łódź" },
  { code: "TAURON", name: "Tauron Dystrybucja", region: "południe / Dolny Śląsk" },
  { code: "ENEA", name: "Enea Operator", region: "zachód / Wielkopolska" },
  { code: "ENERGA", name: "Energa-Operator", region: "północ / Pomorze" },
  { code: "STOEN", name: "Stoen Operator", region: "Warszawa" },
];

// --- Kanoniczne (bazowe) kody taryf z policzalnymi stawkami ---
export type BaseTariffCode =
  | "C11" | "C12a" | "C12b" | "C12w"
  | "C21" | "C22a" | "C22b"
  | "G11" | "G12"
  | "B21" | "B22" | "B23";

// Wszystkie certyfikowane kody (warianty OSD), zaaliasowane do bazowych.
export type TariffCode =
  | BaseTariffCode
  // C-warianty
  | "C11em" | "C11f" | "C11o" | "C11s"
  | "C12n" | "C12o" | "C12eko"
  | "C21em"
  | "C22eko" | "C22w"
  | "C23" | "C23eko" | "C24"
  // B-warianty
  | "B11" | "B11em" | "B12"
  | "B21em"
  | "B22eko"
  | "B23eko" | "B24"
  // G-warianty (B2C)
  | "G11f"
  | "G12r" | "G12w" | "G12as" | "G12n" | "G12eko" | "G12sezON"
  | "G13active";

export type ZoneKey = "flat" | "peak" | "offpeak" | "day" | "night" | "weekend";

export type Segment = "residential" | "business";

export interface TariffRates {
  variable: Partial<Record<ZoneKey, number>>;
  netCapacity: number;       // PLN/kW/m-c
  abonament: number;         // PLN/m-c
  transition: number;        // PLN/m-c (uproszczone)
  requiresPower: boolean;
}

// Bazowe stawki (PLN netto, średnia URE 2025).
export const BASE_TARIFFS: Record<BaseTariffCode, TariffRates> = {
  C11:  { variable: { flat: 0.1880 }, netCapacity: 0, abonament: 3.20, transition: 0.18, requiresPower: false },
  C12a: { variable: { peak: 0.2820, offpeak: 0.1100 }, netCapacity: 0, abonament: 3.60, transition: 0.18, requiresPower: false },
  C12b: { variable: { day: 0.2230, night: 0.0900 }, netCapacity: 0, abonament: 3.60, transition: 0.18, requiresPower: false },
  C12w: { variable: { day: 0.2410, weekend: 0.0950 }, netCapacity: 0, abonament: 3.80, transition: 0.18, requiresPower: false },
  C21:  { variable: { flat: 0.1450 }, netCapacity: 12.40, abonament: 28.00, transition: 1.20, requiresPower: true },
  C22a: { variable: { peak: 0.2150, offpeak: 0.0850 }, netCapacity: 11.90, abonament: 28.00, transition: 1.20, requiresPower: true },
  C22b: { variable: { day: 0.1820, night: 0.0780 }, netCapacity: 11.50, abonament: 28.00, transition: 1.20, requiresPower: true },
  // Taryfy G — wyłącznie gospodarstwa domowe (B2C)
  G11:  { variable: { flat: 0.0980 }, netCapacity: 0, abonament: 5.50, transition: 0.30, requiresPower: false },
  G12:  { variable: { day: 0.1450, night: 0.0580 }, netCapacity: 0, abonament: 6.20, transition: 0.30, requiresPower: false },
  // Taryfy B — duże firmy (B2B, SN/WN)
  B21:  { variable: { flat: 0.0720 }, netCapacity: 6.80, abonament: 85.00, transition: 4.00, requiresPower: true },
  B22:  { variable: { peak: 0.1080, offpeak: 0.0420 }, netCapacity: 6.50, abonament: 85.00, transition: 4.00, requiresPower: true },
  B23:  { variable: { day: 0.0890, night: 0.0380 }, netCapacity: 6.30, abonament: 85.00, transition: 4.00, requiresPower: true },
};

// Mapowanie wariantów OSD na kod bazowy (do liczenia rat).
export const TARIFF_BASE: Record<TariffCode, BaseTariffCode> = {
  // C — gospodarcze nN ≤ 40 kW
  C11: "C11", C11em: "C11", C11f: "C11", C11o: "C11", C11s: "C11",
  C12a: "C12a",
  C12b: "C12b", C12n: "C12b", C12o: "C12b", C12eko: "C12b",
  C12w: "C12w",
  // C — gospodarcze nN > 40 kW
  C21: "C21", C21em: "C21",
  C22a: "C22a", C22w: "C22a",
  C22b: "C22b", C22eko: "C22b",
  C23: "C22b", C23eko: "C22b", C24: "C22b",
  // B — SN / WN
  B11: "B21", B11em: "B21", B12: "B22",
  B21: "B21", B21em: "B21",
  B22: "B22", B22eko: "B22",
  B23: "B23", B23eko: "B23", B24: "B23",
  // G — gospodarstwa domowe (B2C)
  G11: "G11", G11f: "G11",
  G12: "G12", G12r: "G12", G12w: "G12", G12as: "G12",
  G12n: "G12", G12eko: "G12", G12sezON: "G12",
  G13active: "G12",
};

// Segment regulacyjny — twardy podział B2C ↔ B2B (G* nigdy nie dla firmy).
export const TARIFF_SEGMENT: Record<TariffCode, Segment> = Object.fromEntries(
  (Object.keys(TARIFF_BASE) as TariffCode[]).map((c) => [
    c,
    c.startsWith("G") ? "residential" : "business",
  ]),
) as Record<TariffCode, Segment>;

export function isResidentialTariff(c: TariffCode): boolean { return TARIFF_SEGMENT[c] === "residential"; }
export function isBusinessTariff(c: TariffCode): boolean { return TARIFF_SEGMENT[c] === "business"; }

// Twarda macierz dostępności taryf per OSD (URE 2025, oficjalne katalogi).
export const OSD_TARIFFS: Record<OsdCode, Record<Segment, TariffCode[]>> = {
  STOEN: {
    residential: ["G11", "G12", "G12w", "G12as", "G12eko"],
    business: [
      "C11", "C11em", "C11s", "C12a", "C12b", "C12eko",
      "C21", "C21em", "C22a", "C22b", "C22eko", "C23", "C23eko",
      "B21", "B21em", "B22", "B22eko", "B23", "B23eko",
    ],
  },
  ENERGA: {
    residential: ["G11", "G11f", "G12", "G12r", "G12w", "G12as"],
    business: [
      "C11", "C11f", "C11em", "C11o", "C11s", "C12a", "C12b", "C12w", "C12o",
      "C21", "C21em", "C22a", "C22b", "C23",
      "B11", "B11em", "B21", "B21em", "B22", "B23",
    ],
  },
  ENEA: {
    residential: ["G11", "G12", "G12w", "G12sezON", "G13active"],
    business: [
      "C11", "C11em", "C11o", "C11s", "C12a", "C12b",
      "C21", "C21em", "C22a", "C22b", "C22w",
      "B11", "B11em", "B12", "B21", "B21em", "B22", "B23",
    ],
  },
  TAURON: {
    residential: ["G11", "G12", "G12w", "G12as"],
    business: [
      "C11", "C11em", "C12a", "C12b",
      "C21", "C21em", "C22a", "C22b", "C23",
      "B11", "B11em", "B21", "B21em", "B22", "B23",
    ],
  },
  PGE: {
    residential: ["G11", "G12", "G12as", "G12n", "G12w"],
    business: [
      "C11", "C11em", "C11o", "C12a", "C12b", "C12n", "C12w", "C12o",
      "C21", "C21em", "C22a", "C22b", "C23", "C24",
      "B11", "B11em", "B21", "B21em", "B22", "B23", "B24",
    ],
  },
};

export function getAvailableTariffs(osd: OsdCode, segment: Segment): TariffCode[] {
  return OSD_TARIFFS[osd]?.[segment] ?? [];
}

export function isAllowedTariff(osd: OsdCode, segment: Segment, code: TariffCode): boolean {
  return getAvailableTariffs(osd, segment).includes(code);
}

/** Bezpieczny wybór taryfy w obrębie segmentu — jeśli aktualna nie pasuje, zwraca pierwszą dozwoloną. */
export function ensureAllowedTariff(osd: OsdCode, segment: Segment, code: TariffCode): TariffCode {
  const list = getAvailableTariffs(osd, segment);
  return list.includes(code) ? code : (list[0] ?? (segment === "residential" ? "G11" : "C11"));
}

// OSD multiplier vs base (uproszczone realistyczne różnice)
export const OSD_FACTOR: Record<OsdCode, number> = {
  PGE: 1.00,
  TAURON: 1.04,
  ENEA: 0.97,
  ENERGA: 1.06,
  STOEN: 1.02,
};

export function getRates(osd: OsdCode, code: TariffCode): TariffRates {
  const f = OSD_FACTOR[osd];
  const base = BASE_TARIFFS[TARIFF_BASE[code]];
  const variable: TariffRates["variable"] = {};
  for (const [k, v] of Object.entries(base.variable)) variable[k as ZoneKey] = +(v! * f).toFixed(4);
  return {
    variable,
    netCapacity: +(base.netCapacity * f).toFixed(2),
    abonament: +(base.abonament * (0.6 + 0.4 * f)).toFixed(2),
    transition: base.transition,
    requiresPower: base.requiresPower,
  };
}

// Wspólne opłaty doliczane do każdej kWh (PLN/kWh netto, przybliżenie 2025)
export const COMMON_FEES = {
  jakosciowa: 0.0146,
  oze: 0.0035,
  kogeneracyjna: 0.00496,
  mocowa_kwh: 0.0269, // średnio, dla godzin szczytowych biznes
};

// Krótkie opisy / etykiety. Dla wariantów dziedziczymy strefy po bazie.
const VARIANT_SUFFIX_DESC: Record<string, string> = {
  em: "z licznikiem elektronicznym",
  f: "rolniczy",
  o: "oświetlenie uliczne",
  s: "socjalny / specjalny",
  n: "wariant N (dobowy)",
  w: "z taryfą weekendową",
  r: "rolniczy",
  as: "antysmogowy",
  eko: "ekologiczny / pompa ciepła",
  sezON: "sezonowy (Enea SezON)",
  active: "G13 active – dynamiczny",
};

function describeVariant(code: TariffCode): string {
  const base = TARIFF_BASE[code];
  if (code === base) return "";
  const suffix = code.replace(/^[GCB]\d+[a-z]?/i, "");
  return VARIANT_SUFFIX_DESC[suffix] || `wariant ${suffix}`;
}

type TariffInfoEntry = { label: string; desc: string; zones: { key: ZoneKey; label: string; hours: string }[] };

const BASE_INFO: Record<BaseTariffCode, TariffInfoEntry> = {
  C11:  { label: "C11",  desc: "Firma, jednostrefowa, moc ≤ 40 kW", zones: [{ key: "flat", label: "Całodobowa", hours: "24/7" }] },
  C12a: { label: "C12a", desc: "Firma, szczyt/pozaszczyt, moc ≤ 40 kW", zones: [
    { key: "peak", label: "Szczyt", hours: "7–13 i 19–22" },
    { key: "offpeak", label: "Pozaszczyt", hours: "pozostałe" },
  ]},
  C12b: { label: "C12b", desc: "Firma, dzień/noc, moc ≤ 40 kW", zones: [
    { key: "day", label: "Dzień", hours: "6:00–22:00" },
    { key: "night", label: "Noc", hours: "22:00–6:00" },
  ]},
  C12w: { label: "C12w", desc: "Firma, weekendowa, moc ≤ 40 kW", zones: [
    { key: "day", label: "Pn–Pt 6–22", hours: "robocze dnie" },
    { key: "weekend", label: "Weekend + noc", hours: "Sb/Nd + 22–6" },
  ]},
  C21:  { label: "C21",  desc: "Firma, jednostrefowa, moc > 40 kW", zones: [{ key: "flat", label: "Całodobowa", hours: "24/7" }] },
  C22a: { label: "C22a", desc: "Firma, szczyt/pozaszczyt, moc > 40 kW", zones: [
    { key: "peak", label: "Szczyt", hours: "7–13 i 19–22" },
    { key: "offpeak", label: "Pozaszczyt", hours: "pozostałe" },
  ]},
  C22b: { label: "C22b", desc: "Firma, dzień/noc, moc > 40 kW", zones: [
    { key: "day", label: "Dzień", hours: "6:00–22:00" },
    { key: "night", label: "Noc", hours: "22:00–6:00" },
  ]},
  G11:  { label: "G11",  desc: "Gospodarstwo domowe, jednostrefowa", zones: [{ key: "flat", label: "Całodobowa", hours: "24/7" }] },
  G12:  { label: "G12",  desc: "Gospodarstwo domowe, dzień/noc", zones: [
    { key: "day", label: "Dzień", hours: "6:00–13:00 i 15:00–22:00" },
    { key: "night", label: "Noc", hours: "22:00–6:00 i 13:00–15:00" },
  ]},
  B21:  { label: "B21",  desc: "Firma SN, jednostrefowa", zones: [{ key: "flat", label: "Całodobowa", hours: "24/7" }] },
  B22:  { label: "B22",  desc: "Firma SN, szczyt/pozaszczyt", zones: [
    { key: "peak", label: "Szczyt", hours: "7–13 i 19–22" },
    { key: "offpeak", label: "Pozaszczyt", hours: "pozostałe" },
  ]},
  B23:  { label: "B23",  desc: "Firma SN, dzień/noc", zones: [
    { key: "day", label: "Dzień", hours: "6:00–22:00" },
    { key: "night", label: "Noc", hours: "22:00–6:00" },
  ]},
};

export const TARIFF_INFO: Record<TariffCode, TariffInfoEntry> = Object.fromEntries(
  (Object.keys(TARIFF_BASE) as TariffCode[]).map((code) => {
    const base = BASE_INFO[TARIFF_BASE[code]];
    const variant = describeVariant(code);
    return [code, {
      label: code,
      desc: variant ? `${base.desc} — ${variant}` : base.desc,
      zones: base.zones,
    }];
  }),
) as Record<TariffCode, TariffInfoEntry>;
