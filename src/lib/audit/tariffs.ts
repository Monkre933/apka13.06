// Detailed Polish tariff catalogue (Stoen Operator 2025 values).
// All in PLN. Values net (bez VAT) — comparison is apples-to-apples.
// Sources: Stoen Operator taryfa dystrybucyjna 2025.

export type TariffCode =
  | "G11"
  | "G12"
  | "G12w"
  | "C11"
  | "C12a"
  | "C12b"
  | "B21"
  | "B22"
  | "B23";

export type TariffGroup = "G" | "C" | "B";

export interface TariffDef {
  code: TariffCode;
  group: TariffGroup;
  label: string;
  description: string;
  zones: 1 | 2 | 3;
  // Hours window for cheap zone (24h ranges)
  cheapHours?: string;
  // Share of consumption in cheap (night) zone if user has that profile [0..1]
  // used as denominator for recommendation when night share > threshold.
  // ── Składniki cenotwórcze ──
  // 1) Energia czynna (sprzedaż) — średnia oferta sprzedawcy 2025 [PLN/kWh netto]
  energyDay: number;
  energyNight: number; // = energyDay dla 1-strefowych
  // 2) Opłata dystrybucyjna zmienna (OSD) [PLN/kWh netto]
  distVarDay: number;
  distVarNight: number;
  // 3) Opłata jakościowa (PSE) [PLN/kWh]
  qualityFee: number;
  // 4) Opłata OZE [PLN/kWh]
  ozeFee: number;
  // 5) Opłata kogeneracyjna [PLN/kWh]
  cogenFee: number;
  // 6) Opłata mocowa — uśredniona na kWh dla danej grupy (firmy K3/K4)
  capacityFeePerKwh: number;
  // 7) Opłata sieciowa stała / abonament [PLN/mc]
  fixedNetworkPerMonth: number;
  subscriptionPerMonth: number;
  // 8) Opłata handlowa sprzedawcy [PLN/mc]
  tradeFeePerMonth: number;
  // 9) Opłata za moc umowną (tylko C/B) [PLN / kW / mc]
  contractedPowerFee: number;
  // Ograniczenia stosowania
  minPower_kW: number;
  maxPower_kW: number;
  // Czy wymaga licznika dwustrefowego
  requiresSmartMeter: boolean;
}

export const TARIFFS: TariffDef[] = [
  {
    code: "G11",
    group: "G",
    label: "G11 — gospodarstwa, jedna strefa",
    description: "Domyślna taryfa dla mikro-firm w lokalu mieszkalnym (gabinet, biuro w domu). Stoen Operator 2025.",
    zones: 1,
    energyDay: 0.74,
    energyNight: 0.74,
    distVarDay: 0.2233,
    distVarNight: 0.2233,
    qualityFee: 0.0321,
    ozeFee: 0.0035,
    cogenFee: 0.003,
    capacityFeePerKwh: 0.1412,
    fixedNetworkPerMonth: 10.88,
    subscriptionPerMonth: 2.88,
    tradeFeePerMonth: 9.5,
    contractedPowerFee: 0,
    minPower_kW: 0,
    maxPower_kW: 40,
    requiresSmartMeter: false,
  },
  {
    code: "G12",
    group: "G",
    label: "G12 — dwustrefowa noc/dzień",
    description: "Tania noc 22:00–06:00 i 13:00–15:00. Opłaca się przy >25% zużycia w tych godzinach. Stoen Operator 2025.",
    zones: 2,
    cheapHours: "22–06 + 13–15",
    energyDay: 0.82,
    energyNight: 0.42,
    distVarDay: 0.2427,
    distVarNight: 0.0529,
    qualityFee: 0.0321,
    ozeFee: 0.0035,
    cogenFee: 0.003,
    capacityFeePerKwh: 0.1412,
    fixedNetworkPerMonth: 10.88,
    subscriptionPerMonth: 2.88,
    tradeFeePerMonth: 9.5,
    contractedPowerFee: 0,
    minPower_kW: 0,
    maxPower_kW: 40,
    requiresSmartMeter: true,
  },
  {
    code: "G12w",
    group: "G",
    label: "G12w — weekendowa",
    description: "Tania energia w nocy i przez cały weekend (pt 22:00 → pn 06:00). Idealna dla firm pracujących sobotą/niedzielą. Stoen Operator 2025.",
    zones: 2,
    cheapHours: "noc + cały weekend",
    energyDay: 0.86,
    energyNight: 0.38,
    distVarDay: 0.2451,
    distVarNight: 0.1029,
    qualityFee: 0.0321,
    ozeFee: 0.0035,
    cogenFee: 0.003,
    capacityFeePerKwh: 0.1412,
    fixedNetworkPerMonth: 10.88,
    subscriptionPerMonth: 2.88,
    tradeFeePerMonth: 9.5,
    contractedPowerFee: 0,
    minPower_kW: 0,
    maxPower_kW: 40,
    requiresSmartMeter: true,
  },
  {
    code: "C11",
    group: "C",
    label: "C11 — biznes, jedna strefa",
    description: "Standard dla małych firm do 40 kW mocy umownej. Najpopularniejsza taryfa biznesowa. Stoen Operator 2025.",
    zones: 1,
    energyDay: 0.69,
    energyNight: 0.69,
    distVarDay: 0.2443,
    distVarNight: 0.2443,
    qualityFee: 0.0321,
    ozeFee: 0.0035,
    cogenFee: 0.003,
    capacityFeePerKwh: 0.1412,
    fixedNetworkPerMonth: 7.33,
    subscriptionPerMonth: 3.12,
    tradeFeePerMonth: 18.0,
    contractedPowerFee: 3.6,
    minPower_kW: 0,
    maxPower_kW: 40,
    requiresSmartMeter: false,
  },
  {
    code: "C12a",
    group: "C",
    label: "C12a — biznes, szczyt/pozaszczyt",
    description: "Tańsza energia poza szczytem (zwykle 13–15 i 22–06). Dobra dla sklepów otwartych długo i biur z chłodzeniem. Stoen Operator 2025.",
    zones: 2,
    cheapHours: "13–15 + 22–06",
    energyDay: 0.78,
    energyNight: 0.41,
    distVarDay: 0.2886,
    distVarNight: 0.1536,
    qualityFee: 0.0321,
    ozeFee: 0.0035,
    cogenFee: 0.003,
    capacityFeePerKwh: 0.1412,
    fixedNetworkPerMonth: 7.33,
    subscriptionPerMonth: 3.12,
    tradeFeePerMonth: 18.0,
    contractedPowerFee: 3.6,
    minPower_kW: 0,
    maxPower_kW: 40,
    requiresSmartMeter: true,
  },
  {
    code: "C12b",
    group: "C",
    label: "C12b — biznes, dzień/noc",
    description: "Klasyczny podział dzień 06–22 / noc 22–06. Najlepsza dla firm z produkcją lub chłodniami pracującymi nocą. Stoen Operator 2025.",
    zones: 2,
    cheapHours: "22–06",
    energyDay: 0.76,
    energyNight: 0.39,
    distVarDay: 0.3076,
    distVarNight: 0.0958,
    qualityFee: 0.0321,
    ozeFee: 0.0035,
    cogenFee: 0.003,
    capacityFeePerKwh: 0.1412,
    fixedNetworkPerMonth: 7.33,
    subscriptionPerMonth: 3.12,
    tradeFeePerMonth: 18.0,
    contractedPowerFee: 3.6,
    minPower_kW: 0,
    maxPower_kW: 40,
    requiresSmartMeter: true,
  },
  {
    code: "B21",
    group: "B",
    label: "B21 — średnie napięcie, 1 strefa",
    description: "Dla zakładów >40 kW przyłączonych do SN. Dystrybucja znacznie tańsza, ale wymaga własnej stacji trafo. Stoen Operator 2025.",
    zones: 1,
    energyDay: 0.64,
    energyNight: 0.64,
    distVarDay: 0.02648,
    distVarNight: 0.02648,
    qualityFee: 0.03212,
    ozeFee: 0.0035,
    cogenFee: 0.003,
    capacityFeePerKwh: 0.1412,
    fixedNetworkPerMonth: 12.37,
    subscriptionPerMonth: 16.34,
    tradeFeePerMonth: 35.0,
    contractedPowerFee: 9.8,
    minPower_kW: 40,
    maxPower_kW: 10000,
    requiresSmartMeter: true,
  },
  {
    code: "B22",
    group: "B",
    label: "B22 — SN, szczyt/pozaszczyt",
    description: "Wariant B z taniejszą energią poza szczytem. Sens przy elastycznej produkcji. Stoen Operator 2025.",
    zones: 2,
    cheapHours: "pozaszczyt",
    energyDay: 0.72,
    energyNight: 0.36,
    distVarDay: 0.02755,
    distVarNight: 0.02755,
    qualityFee: 0.03212,
    ozeFee: 0.0035,
    cogenFee: 0.003,
    capacityFeePerKwh: 0.1412,
    fixedNetworkPerMonth: 12.37,
    subscriptionPerMonth: 16.34,
    tradeFeePerMonth: 35.0,
    contractedPowerFee: 9.8,
    minPower_kW: 40,
    maxPower_kW: 10000,
    requiresSmartMeter: true,
  },
  {
    code: "B23",
    group: "B",
    label: "B23 — SN, 3 strefy",
    description: "Trzy strefy: szczyt poranny, szczyt popołudniowy i pozaszczyt. Maks. optymalizacja dla 3-zmianowej produkcji. Stoen Operator 2025.",
    zones: 3,
    cheapHours: "pozaszczyt (60% doby)",
    energyDay: 0.78, // średnia ważona szczytów
    energyNight: 0.32,
    distVarDay: 0.02755,
    distVarNight: 0.02755,
    qualityFee: 0.03212,
    ozeFee: 0.0035,
    cogenFee: 0.003,
    capacityFeePerKwh: 0.1412,
    fixedNetworkPerMonth: 12.37,
    subscriptionPerMonth: 16.34,
    tradeFeePerMonth: 35.0,
    contractedPowerFee: 9.8,
    minPower_kW: 40,
    maxPower_kW: 10000,
    requiresSmartMeter: true,
  },
];

export interface TariffCostBreakdown {
  code: TariffCode;
  def: TariffDef;
  // roczne składniki [PLN]
  energyCost: number;
  distVarCost: number;
  qualityCost: number;
  ozeCost: number;
  cogenCost: number;
  capacityCost: number;
  fixedNetworkCost: number;
  subscriptionCost: number;
  tradeFeeCost: number;
  contractedPowerCost: number;
  totalAnnual: number;
  blendedPerKwh: number;
  // czy taryfa jest dopuszczalna dla użytkownika
  eligible: boolean;
  ineligibleReason?: string;
}

export interface TariffCompareInput {
  annualKwh: number;
  nightSharePct: number; // 0..100
  contractedPower_kW: number; // moc umowna w kW
}

export function computeTariffCost(
  def: TariffDef,
  input: TariffCompareInput,
): TariffCostBreakdown {
  const { annualKwh, contractedPower_kW } = input;
  // Dla taryf 1-strefowych ignorujemy nightShare; dla 2/3-strefowych dzielimy
  const nightShare = def.zones === 1 ? 0 : Math.min(0.85, Math.max(0, input.nightSharePct / 100));
  const dayKwh = annualKwh * (1 - nightShare);
  const nightKwh = annualKwh * nightShare;

  const energyCost = dayKwh * def.energyDay + nightKwh * def.energyNight;
  const distVarCost = dayKwh * def.distVarDay + nightKwh * def.distVarNight;
  const qualityCost = annualKwh * def.qualityFee;
  const ozeCost = annualKwh * def.ozeFee;
  const cogenCost = annualKwh * def.cogenFee;
  const capacityCost = annualKwh * def.capacityFeePerKwh;
  const fixedNetworkCost = def.fixedNetworkPerMonth * 12;
  const subscriptionCost = def.subscriptionPerMonth * 12;
  const tradeFeeCost = def.tradeFeePerMonth * 12;
  const contractedPowerCost = def.contractedPowerFee * contractedPower_kW * 12;

  const totalAnnual =
    energyCost +
    distVarCost +
    qualityCost +
    ozeCost +
    cogenCost +
    capacityCost +
    fixedNetworkCost +
    subscriptionCost +
    tradeFeeCost +
    contractedPowerCost;

  const eligible =
    contractedPower_kW >= def.minPower_kW && contractedPower_kW <= def.maxPower_kW;
  const ineligibleReason = !eligible
    ? contractedPower_kW < def.minPower_kW
      ? `Wymaga mocy ≥ ${def.minPower_kW} kW (masz ${contractedPower_kW} kW).`
      : `Limit mocy ${def.maxPower_kW} kW (masz ${contractedPower_kW} kW).`
    : undefined;

  return {
    code: def.code,
    def,
    energyCost,
    distVarCost,
    qualityCost,
    ozeCost,
    cogenCost,
    capacityCost,
    fixedNetworkCost,
    subscriptionCost,
    tradeFeeCost,
    contractedPowerCost,
    totalAnnual,
    blendedPerKwh: annualKwh > 0 ? totalAnnual / annualKwh : 0,
    eligible,
    ineligibleReason,
  };
}

export function compareAllTariffs(input: TariffCompareInput): TariffCostBreakdown[] {
  return TARIFFS.map((t) => computeTariffCost(t, input)).sort((a, b) => {
    // eligible first, then by cost
    if (a.eligible !== b.eligible) return a.eligible ? -1 : 1;
    return a.totalAnnual - b.totalAnnual;
  });
}

export const FEE_LABELS: Record<keyof Omit<TariffCostBreakdown, "code" | "def" | "totalAnnual" | "blendedPerKwh" | "eligible" | "ineligibleReason">, { label: string; tooltip: string }> = {
  energyCost: { label: "Energia czynna", tooltip: "Cena samej energii od sprzedawcy (TGE + marża)." },
  distVarCost: { label: "Dystrybucja zmienna", tooltip: "Opłata OSD za każdą zużytą kWh — zależna od taryfy i strefy." },
  qualityCost: { label: "Opłata jakościowa", tooltip: "Pokrywa koszty utrzymania jakości napięcia (PSE)." },
  ozeCost: { label: "Opłata OZE", tooltip: "Wsparcie odnawialnych źródeł energii. Obecnie zawieszona (0 zł)." },
  cogenCost: { label: "Opłata kogeneracyjna", tooltip: "Wsparcie kogeneracji ciepła i prądu." },
  capacityCost: { label: "Opłata mocowa", tooltip: "Pokrywa rezerwę mocy w KSE. Naliczana per kWh (firmy K3/K4)." },
  fixedNetworkCost: { label: "Opłata sieciowa stała", tooltip: "Stała opłata OSD niezależna od zużycia." },
  subscriptionCost: { label: "Abonament OSD", tooltip: "Stała opłata za odczyt i obsługę licznika." },
  tradeFeeCost: { label: "Opłata handlowa", tooltip: "Stała miesięczna opłata sprzedawcy." },
  contractedPowerCost: { label: "Opłata za moc umowną", tooltip: "Stała opłata za kW mocy umownej (tylko C i B)." },
};
