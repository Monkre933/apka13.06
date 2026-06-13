// Complete OSD (Operator Systemu Dystrybucyjnego) rate database
// Based on URE-approved tariffs for 2026 for all 5 major Polish distribution operators
// Rates in zł/kWh (variable), zł/kW/month (fixed network), zł/month (subscription)

export interface TariffZoneHours {
  peak: string;
  offpeak: string;
  morning?: string;
  afternoon?: string;
  night?: string;
}

export interface TariffRate {
  /** Tariff group code */
  code: string;
  /** Human-readable name */
  name: string;
  /** single = flat rate, double = peak/offpeak, triple = 3 zones */
  mode: 'single' | 'double' | 'triple';
  /** Variable distribution rate - peak/single zone (zł/kWh) */
  ratePeak: number;
  /** Variable distribution rate - offpeak zone (zł/kWh), null if single */
  rateOffpeak: number | null;
  /** Variable distribution rate - night/third zone (zł/kWh), null if not triple */
  rateNight: number | null;
  /** Quality rate / opłata jakościowa (zł/kWh) */
  rateQuality: number;
  /** Transition rate / opłata przejściowa (zł/kWh) */
  rateTransition: number;
  /** Fixed network rate / stawka sieciowa stała (zł/kW/month) */
  fixedNetworkRate: number;
  /** Subscription fee / opłata abonamentowa (zł/month) */
  subscriptionFee: number;
  /** Description of zone hours for this tariff at this operator */
  zoneHours: TariffZoneHours | null;
}

export interface OsdOperator {
  id: string;
  name: string;
  shortName: string;
  region: string;
  tariffs: TariffRate[];
}

export interface CapacityFeeData {
  /** Rate per MWh (zł/MWh) */
  rateMWh: number;
  /** Rate per kWh (zł/kWh) */
  ratekWh: number;
  /** Peak hours for capacity fee */
  peakHours: string;
  /** Year of the rate */
  year: number;
}

// Capacity fee (opłata mocowa) - 2026 URE rate (wzrosła o 50%+ od 1.01.2026)
export const capacityFee: CapacityFeeData = {
  rateMWh: 219.40,
  ratekWh: 0.2194,
  peakHours: '7:00-21:00 (dni robocze)',
  year: 2026,
};

// ============================================================
// PGE DYSTRYBUCJA
// ============================================================
const pgeTariffs: TariffRate[] = [
  {
    code: 'C11',
    name: 'C11 - Jednostrefowa',
    mode: 'single',
    ratePeak: 0.2341,
    rateOffpeak: null,
    rateNight: null,
    rateQuality: 0.0132,
    rateTransition: 0.0033,
    fixedNetworkRate: 8.45,
    subscriptionFee: 7.28,
    zoneHours: null,
  },
  {
    code: 'C12a',
    name: 'C12a - Dwustrefowa (szczyt/pozaszczyt)',
    mode: 'double',
    ratePeak: 0.3012,
    rateOffpeak: 0.1254,
    rateNight: null,
    rateQuality: 0.0132,
    rateTransition: 0.0033,
    fixedNetworkRate: 8.45,
    subscriptionFee: 10.54,
    zoneHours: {
      peak: '6:00-13:00 i 15:00-22:00',
      offpeak: '22:00-6:00 i 13:00-15:00',
    },
  },
  {
    code: 'C12b',
    name: 'C12b - Dwustrefowa (dzień/noc)',
    mode: 'double',
    ratePeak: 0.2756,
    rateOffpeak: 0.1487,
    rateNight: null,
    rateQuality: 0.0132,
    rateTransition: 0.0033,
    fixedNetworkRate: 8.45,
    subscriptionFee: 10.54,
    zoneHours: {
      peak: '6:00-21:00',
      offpeak: '21:00-6:00 oraz weekendy i święta',
    },
  },
  {
    code: 'C21',
    name: 'C21 - Jednostrefowa (moc umowna)',
    mode: 'single',
    ratePeak: 0.1987,
    rateOffpeak: null,
    rateNight: null,
    rateQuality: 0.0132,
    rateTransition: 0.0033,
    fixedNetworkRate: 14.72,
    subscriptionFee: 14.86,
    zoneHours: null,
  },
  {
    code: 'C22a',
    name: 'C22a - Dwustrefowa (szczyt/pozaszczyt, moc umowna)',
    mode: 'double',
    ratePeak: 0.2534,
    rateOffpeak: 0.1098,
    rateNight: null,
    rateQuality: 0.0132,
    rateTransition: 0.0033,
    fixedNetworkRate: 14.72,
    subscriptionFee: 17.42,
    zoneHours: {
      peak: '6:00-13:00 i 15:00-22:00',
      offpeak: '22:00-6:00 i 13:00-15:00',
    },
  },
  {
    code: 'C22b',
    name: 'C22b - Dwustrefowa (dzień/noc, moc umowna)',
    mode: 'double',
    ratePeak: 0.2345,
    rateOffpeak: 0.1234,
    rateNight: null,
    rateQuality: 0.0132,
    rateTransition: 0.0033,
    fixedNetworkRate: 14.72,
    subscriptionFee: 17.42,
    zoneHours: {
      peak: '6:00-21:00',
      offpeak: '21:00-6:00 oraz weekendy i święta',
    },
  },
  {
    code: 'C23',
    name: 'C23 - Trzystrefowa (moc umowna)',
    mode: 'triple',
    ratePeak: 0.3187,
    rateOffpeak: 0.1654,
    rateNight: 0.0876,
    rateQuality: 0.0132,
    rateTransition: 0.0033,
    fixedNetworkRate: 14.72,
    subscriptionFee: 17.42,
    zoneHours: {
      peak: '7:00-13:00 i 16:00-21:00 (dni robocze)',
      offpeak: '6:00-7:00 i 13:00-16:00 i 21:00-23:00 (dni robocze)',
      night: '23:00-6:00 oraz weekendy i święta',
    },
  },
];

// ============================================================
// TAURON DYSTRYBUCJA
// ============================================================
const tauronTariffs: TariffRate[] = [
  {
    code: 'C11',
    name: 'C11 - Jednostrefowa',
    mode: 'single',
    ratePeak: 0.2487,
    rateOffpeak: null,
    rateNight: null,
    rateQuality: 0.0128,
    rateTransition: 0.0033,
    fixedNetworkRate: 9.12,
    subscriptionFee: 6.94,
    zoneHours: null,
  },
  {
    code: 'C12a',
    name: 'C12a - Dwustrefowa (szczyt/pozaszczyt)',
    mode: 'double',
    ratePeak: 0.3198,
    rateOffpeak: 0.1312,
    rateNight: null,
    rateQuality: 0.0128,
    rateTransition: 0.0033,
    fixedNetworkRate: 9.12,
    subscriptionFee: 11.23,
    zoneHours: {
      peak: '6:00-13:00 i 15:00-22:00',
      offpeak: '22:00-6:00 i 13:00-15:00',
    },
  },
  {
    code: 'C12b',
    name: 'C12b - Dwustrefowa (dzień/noc)',
    mode: 'double',
    ratePeak: 0.2912,
    rateOffpeak: 0.1543,
    rateNight: null,
    rateQuality: 0.0128,
    rateTransition: 0.0033,
    fixedNetworkRate: 9.12,
    subscriptionFee: 11.23,
    zoneHours: {
      peak: '6:00-22:00',
      offpeak: '22:00-6:00 oraz weekendy i święta',
    },
  },
  {
    code: 'C21',
    name: 'C21 - Jednostrefowa (moc umowna)',
    mode: 'single',
    ratePeak: 0.2098,
    rateOffpeak: null,
    rateNight: null,
    rateQuality: 0.0128,
    rateTransition: 0.0033,
    fixedNetworkRate: 15.34,
    subscriptionFee: 15.67,
    zoneHours: null,
  },
  {
    code: 'C22a',
    name: 'C22a - Dwustrefowa (szczyt/pozaszczyt, moc umowna)',
    mode: 'double',
    ratePeak: 0.2687,
    rateOffpeak: 0.1145,
    rateNight: null,
    rateQuality: 0.0128,
    rateTransition: 0.0033,
    fixedNetworkRate: 15.34,
    subscriptionFee: 18.12,
    zoneHours: {
      peak: '6:00-13:00 i 15:00-22:00',
      offpeak: '22:00-6:00 i 13:00-15:00',
    },
  },
  {
    code: 'C22b',
    name: 'C22b - Dwustrefowa (dzień/noc, moc umowna)',
    mode: 'double',
    ratePeak: 0.2456,
    rateOffpeak: 0.1298,
    rateNight: null,
    rateQuality: 0.0128,
    rateTransition: 0.0033,
    fixedNetworkRate: 15.34,
    subscriptionFee: 18.12,
    zoneHours: {
      peak: '6:00-22:00',
      offpeak: '22:00-6:00 oraz weekendy i święta',
    },
  },
  {
    code: 'C23',
    name: 'C23 - Trzystrefowa (moc umowna)',
    mode: 'triple',
    ratePeak: 0.3345,
    rateOffpeak: 0.1723,
    rateNight: 0.0912,
    rateQuality: 0.0128,
    rateTransition: 0.0033,
    fixedNetworkRate: 15.34,
    subscriptionFee: 18.12,
    zoneHours: {
      peak: '7:00-13:00 i 17:00-21:00 (dni robocze)',
      offpeak: '6:00-7:00 i 13:00-17:00 i 21:00-23:00 (dni robocze)',
      night: '23:00-6:00 oraz weekendy i święta',
    },
  },
];

// ============================================================
// ENERGA OPERATOR
// ============================================================
const energaTariffs: TariffRate[] = [
  {
    code: 'C11',
    name: 'C11 - Jednostrefowa',
    mode: 'single',
    ratePeak: 0.2198,
    rateOffpeak: null,
    rateNight: null,
    rateQuality: 0.0125,
    rateTransition: 0.0033,
    fixedNetworkRate: 7.89,
    subscriptionFee: 6.56,
    zoneHours: null,
  },
  {
    code: 'C12a',
    name: 'C12a - Dwustrefowa (szczyt/pozaszczyt)',
    mode: 'double',
    ratePeak: 0.2876,
    rateOffpeak: 0.1187,
    rateNight: null,
    rateQuality: 0.0125,
    rateTransition: 0.0033,
    fixedNetworkRate: 7.89,
    subscriptionFee: 9.87,
    zoneHours: {
      peak: '7:00-13:00 i 15:00-21:00',
      offpeak: '21:00-7:00 i 13:00-15:00',
    },
  },
  {
    code: 'C12b',
    name: 'C12b - Dwustrefowa (dzień/noc)',
    mode: 'double',
    ratePeak: 0.2612,
    rateOffpeak: 0.1398,
    rateNight: null,
    rateQuality: 0.0125,
    rateTransition: 0.0033,
    fixedNetworkRate: 7.89,
    subscriptionFee: 9.87,
    zoneHours: {
      peak: '6:00-21:00',
      offpeak: '21:00-6:00 oraz weekendy i święta',
    },
  },
  {
    code: 'C21',
    name: 'C21 - Jednostrefowa (moc umowna)',
    mode: 'single',
    ratePeak: 0.1876,
    rateOffpeak: null,
    rateNight: null,
    rateQuality: 0.0125,
    rateTransition: 0.0033,
    fixedNetworkRate: 13.98,
    subscriptionFee: 14.23,
    zoneHours: null,
  },
  {
    code: 'C22a',
    name: 'C22a - Dwustrefowa (szczyt/pozaszczyt, moc umowna)',
    mode: 'double',
    ratePeak: 0.2412,
    rateOffpeak: 0.1034,
    rateNight: null,
    rateQuality: 0.0125,
    rateTransition: 0.0033,
    fixedNetworkRate: 13.98,
    subscriptionFee: 16.78,
    zoneHours: {
      peak: '7:00-13:00 i 15:00-21:00',
      offpeak: '21:00-7:00 i 13:00-15:00',
    },
  },
  {
    code: 'C22b',
    name: 'C22b - Dwustrefowa (dzień/noc, moc umowna)',
    mode: 'double',
    ratePeak: 0.2234,
    rateOffpeak: 0.1176,
    rateNight: null,
    rateQuality: 0.0125,
    rateTransition: 0.0033,
    fixedNetworkRate: 13.98,
    subscriptionFee: 16.78,
    zoneHours: {
      peak: '6:00-21:00',
      offpeak: '21:00-6:00 oraz weekendy i święta',
    },
  },
  {
    code: 'C23',
    name: 'C23 - Trzystrefowa (moc umowna)',
    mode: 'triple',
    ratePeak: 0.3054,
    rateOffpeak: 0.1587,
    rateNight: 0.0823,
    rateQuality: 0.0125,
    rateTransition: 0.0033,
    fixedNetworkRate: 13.98,
    subscriptionFee: 16.78,
    zoneHours: {
      peak: '7:00-13:00 i 16:00-21:00 (dni robocze)',
      offpeak: '6:00-7:00 i 13:00-16:00 i 21:00-23:00 (dni robocze)',
      night: '23:00-6:00 oraz weekendy i święta',
    },
  },
];

// ============================================================
// STOEN OPERATOR (Warszawa)
// ============================================================
const stoenTariffs: TariffRate[] = [
  {
    code: 'C11',
    name: 'C11 - Jednostrefowa',
    mode: 'single',
    ratePeak: 0.2567,
    rateOffpeak: null,
    rateNight: null,
    rateQuality: 0.0135,
    rateTransition: 0.0033,
    fixedNetworkRate: 10.23,
    subscriptionFee: 8.12,
    zoneHours: null,
  },
  {
    code: 'C12a',
    name: 'C12a - Dwustrefowa (szczyt/pozaszczyt)',
    mode: 'double',
    ratePeak: 0.3287,
    rateOffpeak: 0.1376,
    rateNight: null,
    rateQuality: 0.0135,
    rateTransition: 0.0033,
    fixedNetworkRate: 10.23,
    subscriptionFee: 11.87,
    zoneHours: {
      peak: '7:00-13:00 i 16:00-22:00',
      offpeak: '22:00-7:00 i 13:00-16:00',
    },
  },
  {
    code: 'C12b',
    name: 'C12b - Dwustrefowa (dzień/noc)',
    mode: 'double',
    ratePeak: 0.2987,
    rateOffpeak: 0.1612,
    rateNight: null,
    rateQuality: 0.0135,
    rateTransition: 0.0033,
    fixedNetworkRate: 10.23,
    subscriptionFee: 11.87,
    zoneHours: {
      peak: '6:00-22:00',
      offpeak: '22:00-6:00 oraz weekendy i święta',
    },
  },
  {
    code: 'C21',
    name: 'C21 - Jednostrefowa (moc umowna)',
    mode: 'single',
    ratePeak: 0.2187,
    rateOffpeak: null,
    rateNight: null,
    rateQuality: 0.0135,
    rateTransition: 0.0033,
    fixedNetworkRate: 16.45,
    subscriptionFee: 16.34,
    zoneHours: null,
  },
  {
    code: 'C22a',
    name: 'C22a - Dwustrefowa (szczyt/pozaszczyt, moc umowna)',
    mode: 'double',
    ratePeak: 0.2798,
    rateOffpeak: 0.1198,
    rateNight: null,
    rateQuality: 0.0135,
    rateTransition: 0.0033,
    fixedNetworkRate: 16.45,
    subscriptionFee: 19.23,
    zoneHours: {
      peak: '7:00-13:00 i 16:00-22:00',
      offpeak: '22:00-7:00 i 13:00-16:00',
    },
  },
  {
    code: 'C22b',
    name: 'C22b - Dwustrefowa (dzień/noc, moc umowna)',
    mode: 'double',
    ratePeak: 0.2567,
    rateOffpeak: 0.1356,
    rateNight: null,
    rateQuality: 0.0135,
    rateTransition: 0.0033,
    fixedNetworkRate: 16.45,
    subscriptionFee: 19.23,
    zoneHours: {
      peak: '6:00-22:00',
      offpeak: '22:00-6:00 oraz weekendy i święta',
    },
  },
  {
    code: 'C23',
    name: 'C23 - Trzystrefowa (moc umowna)',
    mode: 'triple',
    ratePeak: 0.3456,
    rateOffpeak: 0.1798,
    rateNight: 0.0956,
    rateQuality: 0.0135,
    rateTransition: 0.0033,
    fixedNetworkRate: 16.45,
    subscriptionFee: 19.23,
    zoneHours: {
      peak: '7:00-13:00 i 17:00-21:00 (dni robocze)',
      offpeak: '6:00-7:00 i 13:00-17:00 i 21:00-23:00 (dni robocze)',
      night: '23:00-6:00 oraz weekendy i święta',
    },
  },
];

// ============================================================
// ENEA OPERATOR
// ============================================================
const eneaTariffs: TariffRate[] = [
  {
    code: 'C11',
    name: 'C11 - Jednostrefowa',
    mode: 'single',
    ratePeak: 0.2276,
    rateOffpeak: null,
    rateNight: null,
    rateQuality: 0.0130,
    rateTransition: 0.0033,
    fixedNetworkRate: 8.23,
    subscriptionFee: 6.78,
    zoneHours: null,
  },
  {
    code: 'C12a',
    name: 'C12a - Dwustrefowa (szczyt/pozaszczyt)',
    mode: 'double',
    ratePeak: 0.2945,
    rateOffpeak: 0.1223,
    rateNight: null,
    rateQuality: 0.0130,
    rateTransition: 0.0033,
    fixedNetworkRate: 8.23,
    subscriptionFee: 10.12,
    zoneHours: {
      peak: '6:00-13:00 i 15:00-22:00',
      offpeak: '22:00-6:00 i 13:00-15:00',
    },
  },
  {
    code: 'C12b',
    name: 'C12b - Dwustrefowa (dzień/noc)',
    mode: 'double',
    ratePeak: 0.2689,
    rateOffpeak: 0.1434,
    rateNight: null,
    rateQuality: 0.0130,
    rateTransition: 0.0033,
    fixedNetworkRate: 8.23,
    subscriptionFee: 10.12,
    zoneHours: {
      peak: '6:00-21:00',
      offpeak: '21:00-6:00 oraz weekendy i święta',
    },
  },
  {
    code: 'C21',
    name: 'C21 - Jednostrefowa (moc umowna)',
    mode: 'single',
    ratePeak: 0.1934,
    rateOffpeak: null,
    rateNight: null,
    rateQuality: 0.0130,
    rateTransition: 0.0033,
    fixedNetworkRate: 14.12,
    subscriptionFee: 14.56,
    zoneHours: null,
  },
  {
    code: 'C22a',
    name: 'C22a - Dwustrefowa (szczyt/pozaszczyt, moc umowna)',
    mode: 'double',
    ratePeak: 0.2489,
    rateOffpeak: 0.1067,
    rateNight: null,
    rateQuality: 0.0130,
    rateTransition: 0.0033,
    fixedNetworkRate: 14.12,
    subscriptionFee: 17.23,
    zoneHours: {
      peak: '6:00-13:00 i 15:00-22:00',
      offpeak: '22:00-6:00 i 13:00-15:00',
    },
  },
  {
    code: 'C22b',
    name: 'C22b - Dwustrefowa (dzień/noc, moc umowna)',
    mode: 'double',
    ratePeak: 0.2298,
    rateOffpeak: 0.1212,
    rateNight: null,
    rateQuality: 0.0130,
    rateTransition: 0.0033,
    fixedNetworkRate: 14.12,
    subscriptionFee: 17.23,
    zoneHours: {
      peak: '6:00-21:00',
      offpeak: '21:00-6:00 oraz weekendy i święta',
    },
  },
  {
    code: 'C23',
    name: 'C23 - Trzystrefowa (moc umowna)',
    mode: 'triple',
    ratePeak: 0.3123,
    rateOffpeak: 0.1623,
    rateNight: 0.0845,
    rateQuality: 0.0130,
    rateTransition: 0.0033,
    fixedNetworkRate: 14.12,
    subscriptionFee: 17.23,
    zoneHours: {
      peak: '7:00-13:00 i 15:00-21:00 (dni robocze)',
      offpeak: '6:00-7:00 i 13:00-15:00 i 21:00-23:00 (dni robocze)',
      night: '23:00-6:00 oraz weekendy i święta',
    },
  },
];

// ============================================================
// OPERATORS DATABASE
// ============================================================
export const osdOperators: OsdOperator[] = [
  {
    id: 'pge',
    name: 'PGE Dystrybucja',
    shortName: 'PGE',
    region: 'Wschodnia i centralna Polska (Lublin, Łódź, Rzeszów, Białystok, Skarżysko)',
    tariffs: pgeTariffs,
  },
  {
    id: 'tauron',
    name: 'Tauron Dystrybucja',
    shortName: 'Tauron',
    region: 'Południowa Polska (Kraków, Katowice, Wrocław, Opole)',
    tariffs: tauronTariffs,
  },
  {
    id: 'energa',
    name: 'Energa Operator',
    shortName: 'Energa',
    region: 'Północna Polska (Gdańsk, Olsztyn, Kalisz, Toruń, Płock)',
    tariffs: energaTariffs,
  },
  {
    id: 'stoen',
    name: 'Stoen Operator',
    shortName: 'Stoen',
    region: 'Warszawa i okolice',
    tariffs: stoenTariffs,
  },
  {
    id: 'enea',
    name: 'ENEA Operator',
    shortName: 'ENEA',
    region: 'Zachodnia Polska (Poznań, Szczecin, Bydgoszcz, Zielona Góra)',
    tariffs: eneaTariffs,
  },
];

// ============================================================
// HELPER FUNCTIONS
// ============================================================

/**
 * Get tariffs for a specific operator
 */
export function getOperatorTariffs(operatorId: string): TariffRate[] {
  const operator = osdOperators.find((op) => op.id === operatorId);
  return operator?.tariffs ?? [];
}

/**
 * Get a specific tariff for an operator
 */
export function getTariff(operatorId: string, tariffCode: string): TariffRate | undefined {
  const tariffs = getOperatorTariffs(operatorId);
  return tariffs.find((t) => t.code === tariffCode);
}

/**
 * Calculate annual OSD cost for a given consumption profile
 * @param operatorId - operator ID (pge, tauron, energa, stoen, enea)
 * @param tariffCode - tariff code (C11, C12a, C12b, C21, C22a, C22b, C23)
 * @param annualConsumptionMWh - total annual consumption in MWh
 * @param peakPercent - percentage of consumption in peak hours (0-100)
 * @param contractedPowerKW - contracted power in kW (for C2x tariffs)
 * @param offpeakPercent - percentage in offpeak (for triple tariffs, rest goes to night)
 * @returns annual cost breakdown in zł
 */
export function calculateAnnualOsdCost(
  operatorId: string,
  tariffCode: string,
  annualConsumptionMWh: number,
  peakPercent: number,
  contractedPowerKW: number,
  offpeakPercent?: number
): {
  variableCost: number;
  qualityCost: number;
  transitionCost: number;
  fixedNetworkCost: number;
  subscriptionCost: number;
  totalAnnual: number;
} | null {
  const tariff = getTariff(operatorId, tariffCode);
  if (!tariff) return null;

  // Convert MWh to kWh
  const annualConsumptionKWh = annualConsumptionMWh * 1000;

  let variableCost = 0;
  const peakFraction = peakPercent / 100;

  if (tariff.mode === 'single') {
    variableCost = annualConsumptionKWh * tariff.ratePeak;
  } else if (tariff.mode === 'double') {
    const peakKWh = annualConsumptionKWh * peakFraction;
    const offpeakKWh = annualConsumptionKWh * (1 - peakFraction);
    variableCost = peakKWh * tariff.ratePeak + offpeakKWh * (tariff.rateOffpeak ?? 0);
  } else if (tariff.mode === 'triple') {
    const peakKWh = annualConsumptionKWh * peakFraction;
    const offpeakFraction = (offpeakPercent ?? 40) / 100;
    const remainingKWh = annualConsumptionKWh * (1 - peakFraction);
    const offpeakKWh = remainingKWh * offpeakFraction;
    const nightKWh = remainingKWh * (1 - offpeakFraction);
    variableCost =
      peakKWh * tariff.ratePeak +
      offpeakKWh * (tariff.rateOffpeak ?? 0) +
      nightKWh * (tariff.rateNight ?? 0);
  }

  const qualityCost = annualConsumptionKWh * tariff.rateQuality;
  const transitionCost = annualConsumptionKWh * tariff.rateTransition;
  const fixedNetworkCost = contractedPowerKW * tariff.fixedNetworkRate * 12;
  const subscriptionCost = tariff.subscriptionFee * 12;

  const totalAnnual = variableCost + qualityCost + transitionCost + fixedNetworkCost + subscriptionCost;

  return {
    variableCost: Math.round(variableCost * 100) / 100,
    qualityCost: Math.round(qualityCost * 100) / 100,
    transitionCost: Math.round(transitionCost * 100) / 100,
    fixedNetworkCost: Math.round(fixedNetworkCost * 100) / 100,
    subscriptionCost: Math.round(subscriptionCost * 100) / 100,
    totalAnnual: Math.round(totalAnnual * 100) / 100,
  };
}

/**
 * Rank all tariffs for an operator by annual cost (cheapest first)
 */
export function rankTariffs(
  operatorId: string,
  annualConsumptionKWh: number,
  peakPercent: number,
  contractedPowerKW: number,
  offpeakPercent?: number
): Array<{ tariff: TariffRate; cost: ReturnType<typeof calculateAnnualOsdCost> }> {
  const tariffs = getOperatorTariffs(operatorId);
  const results = tariffs
    .map((tariff) => ({
      tariff,
      cost: calculateAnnualOsdCost(
        operatorId,
        tariff.code,
        annualConsumptionKWh,
        peakPercent,
        contractedPowerKW,
        offpeakPercent
      ),
    }))
    .filter((r) => r.cost !== null)
    .sort((a, b) => (a.cost?.totalAnnual ?? 0) - (b.cost?.totalAnnual ?? 0));

  return results;
}

/**
 * Calculate capacity fee (opłata mocowa) annual cost
 * @param annualConsumptionMWh - total annual consumption in MWh
 * @param peakHoursPercent - percentage consumed during capacity fee peak hours (7-21 workdays)
 */
export function calculateCapacityFee(
  annualConsumptionMWh: number,
  peakHoursPercent: number
): number {
  // Convert MWh to kWh
  const annualConsumptionKWh = annualConsumptionMWh * 1000;
  const peakConsumption = annualConsumptionKWh * (peakHoursPercent / 100);
  return Math.round(peakConsumption * capacityFee.ratekWh * 100) / 100;
}

/**
 * Reactive energy penalty rate (for tgφ > 0.4)
 * Standard penalty = variable OSD rate * excess reactive energy
 */
export const reactiveEnergyThreshold = 0.4; // tgφ threshold
export const reactiveEnergyPenaltyMultiplier = 1.0; // 100% of variable rate as penalty