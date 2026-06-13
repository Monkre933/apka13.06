import {
  OSD_LIST,
  getRates,
  getAvailableTariffs,
  isAllowedTariff,
  COMMON_FEES,
  type OsdCode,
  type TariffCode,
  type ZoneKey,
  type Segment,
} from "@/data/osdTariffs";

export interface TariffCostInput {
  osd: OsdCode;
  annualKWh: number;
  power: number;
  share: { peak: number; day: number; weekend: number };
}

export interface TariffCostResult {
  code: TariffCode;
  total: number;
  energy: number;
  jakosciowa: number;
  oze: number;
  kogeneracyjna: number;
  mocowa: number;
  capacity: number;
  abon: number;
  trans: number;
  r: ReturnType<typeof getRates>;
}

export function calcTariffCost(code: TariffCode, input: TariffCostInput): TariffCostResult {
  const { osd, annualKWh, power, share } = input;
  const r = getRates(osd, code);
  const zones = Object.keys(r.variable) as ZoneKey[];

  let energy = 0;
  if (zones.includes("flat")) {
    energy = r.variable.flat! * annualKWh;
  } else if (zones.includes("peak")) {
    energy = (r.variable.peak! * share.peak / 100 + r.variable.offpeak! * (1 - share.peak / 100)) * annualKWh;
  } else if (zones.includes("weekend")) {
    energy = (r.variable.day! * share.weekend / 100 + r.variable.weekend! * (1 - share.weekend / 100)) * annualKWh;
  } else {
    energy = (r.variable.day! * share.day / 100 + r.variable.night! * (1 - share.day / 100)) * annualKWh;
  }

  const jakosciowa = COMMON_FEES.jakosciowa * annualKWh;
  const oze = COMMON_FEES.oze * annualKWh;
  const kogeneracyjna = COMMON_FEES.kogeneracyjna * annualKWh;
  const mocowa = COMMON_FEES.mocowa_kwh * annualKWh;
  const capacity = r.netCapacity * power * 12;
  const abon = r.abonament * 12;
  const trans = r.transition * 12;

  return {
    code,
    total: energy + jakosciowa + oze + kogeneracyjna + mocowa + capacity + abon + trans,
    energy, jakosciowa, oze, kogeneracyjna, mocowa, capacity, abon, trans, r,
  };
}

/**
 * Zwraca kandydatów do porównania w obrębie SEGMENTU klienta i jego OSD.
 * Firmy (B2B) nigdy nie dostaną propozycji taryfy G — to byłoby niezgodne z prawem.
 */
export function getTariffCandidates(
  power: number,
  annualKWh: number,
  segment: Segment,
  osd: OsdCode,
): TariffCode[] {
  const pool = getAvailableTariffs(osd, segment);
  if (segment === "residential") {
    // Gospodarstwo domowe — wszystkie warianty G dla danego OSD
    return pool;
  }
  // Firma: ograniczamy do C/B-wariantów dopasowanych mocą i wolumenem
  const lowPower = power <= 40;
  const highVolume = annualKWh > 250_000; // ~SN sens
  return pool.filter((c) => {
    if (c.startsWith("B")) return !lowPower && highVolume;
    if (c.startsWith("C2")) return !lowPower || highVolume;
    if (c.startsWith("C1")) return lowPower;
    return true;
  });
}

export function findBestTariff(results: TariffCostResult[]): TariffCostResult {
  return results.reduce((a, b) => (b.total < a.total ? b : a));
}

export function calculateSavings(currentCost: TariffCostResult, bestCost: TariffCostResult): number {
  return currentCost.total - bestCost.total;
}

export { isAllowedTariff };
