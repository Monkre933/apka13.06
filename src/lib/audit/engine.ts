// Integrated energy audit engine for Polish SMBs.
// All prices in PLN. Tariffs simplified, based on typical 2024/2025 ranges.
// Returns transparent per-module savings from a single input set.

export type Tariff = "G11" | "G12" | "C11" | "C12a" | "C12b" | "B23";
export type BusinessType =
  | "office"
  | "retail"
  | "warehouse"
  | "restaurant"
  | "workshop"
  | "hotel"
  | "manufacturing";

export interface AuditInput {
  businessType: BusinessType;
  area_m2: number;
  employees: number;
  openHoursPerWeek: number;
  // Electricity
  currentTariff: Tariff;
  elecPricePerKwh: number; // PLN/kWh all-in (energia + dystrybucja)
  monthlyElecBillPLN: number; // average monthly bill
  annualElecKwh?: number; // optional direct annual consumption input
  nightSharePct: number; // 0-100, share of consumption 22-06
  // Heating / gas
  heatingSource: "gas" | "electric" | "coal" | "district" | "oil";
  monthlyGasBillPLN: number; // avg over 12 months
  gasPricePerKwh: number; // PLN/kWh (typ. 0.30-0.45 incl. distribution)
  annualGasKwh?: number; // optional direct annual gas consumption input
  // Building
  insulationLevel: "poor" | "average" | "good";
  ledSharePct: number; // 0-100 already LED
  hasPV: boolean;
  hasReactivePenalty: boolean; // wskazane jeśli > C-tariff i tgφ > 0.4
  roofArea_m2: number;
  // Behavioural
  standbyHoursPerDay: number; // hours devices idle
}

export interface ModuleResult {
  id: string;
  title: string;
  category: "electricity" | "gas" | "behaviour" | "investment";
  annualSavingsPLN: number;
  annualKwhSaved: number;
  co2SavedKg: number;
  investmentPLN: number; // 0 for behavioural/tariff
  paybackYears: number; // 0 if no investment
  difficulty: 1 | 2 | 3; // 1 easy, 3 hard
  why: string;
  action: string;
}

const CO2_PER_KWH_ELEC = 0.71; // kg CO2 / kWh PL grid 2024
const CO2_PER_KWH_GAS = 0.2;

// Market benchmarks (PLN/MWh) — TGE Base 2026 fwd + typowe marże sprzedawców
export const MARKET = {
  tgeBasePerMWh: 375.2,
  avgMarginPerMWh: 55,
  fairFixedPerMWh: 455, // dobra cena stała 2025/2026
  // udział komponentu "energia" w cenie all-in (reszta = dystrybucja + opłaty)
  energyShareInAllIn: 0.55,
};

export function annualElecKwh(input: AuditInput): number {
  if (input.annualElecKwh && input.annualElecKwh > 0) return input.annualElecKwh;
  if (input.elecPricePerKwh <= 0) return 0;
  return (input.monthlyElecBillPLN * 12) / input.elecPricePerKwh;
}

export function annualGasKwh(input: AuditInput): number {
  if (input.annualGasKwh && input.annualGasKwh > 0) return input.annualGasKwh;
  if (input.gasPricePerKwh <= 0) return 0;
  return (input.monthlyGasBillPLN * 12) / input.gasPricePerKwh;
}

// 1. Tariff optimisation — switch to time-of-use if night share > 30%
function tariffModule(i: AuditInput): ModuleResult {
  const annualKwh = annualElecKwh(i);
  const night = i.nightSharePct / 100;
  // Two-zone tariff: night ~40% cheaper, day ~10% more expensive than single-zone avg
  const currentCost = annualKwh * i.elecPricePerKwh;
  const newCost =
    annualKwh * (night * i.elecPricePerKwh * 0.6 + (1 - night) * i.elecPricePerKwh * 1.1);
  const savings = Math.max(0, currentCost - newCost);
  const isTwoZone = i.currentTariff === "G12" || i.currentTariff === "C12a" || i.currentTariff === "C12b";
  const applicable = !isTwoZone && night > 0.25;
  return {
    id: "tariff",
    title: "Optymalizacja taryfy",
    category: "electricity",
    annualSavingsPLN: applicable ? savings : 0,
    annualKwhSaved: 0,
    co2SavedKg: 0,
    investmentPLN: 0,
    paybackYears: 0,
    difficulty: 1,
    why: applicable
      ? `${Math.round(i.nightSharePct)}% zużycia po 22:00 — taryfa dwustrefowa (G12/C12) ma do 40% tańszy prąd nocą.`
      : `Taryfa już dwustrefowa lub niski udział zużycia nocnego.`,
    action: "Wniosek do OSD o zmianę taryfy (bezpłatny, 14 dni).",
  };
}

// 2. LED retrofit
function ledModule(i: AuditInput): ModuleResult {
  const lightingShareByType: Record<BusinessType, number> = {
    office: 0.25,
    retail: 0.45,
    warehouse: 0.55,
    restaurant: 0.18,
    workshop: 0.35,
    hotel: 0.22,
    manufacturing: 0.2,
  };
  const annualKwh = annualElecKwh(i);
  const lightKwh = annualKwh * lightingShareByType[i.businessType];
  const toReplace = 1 - i.ledSharePct / 100;
  const savedKwh = lightKwh * toReplace * 0.6; // LED ~60% less than halogen/fluo
  const savings = savedKwh * i.elecPricePerKwh;
  const investment = (i.area_m2 * 35) * toReplace; // ~35 PLN/m² for LED retrofit
  return {
    id: "led",
    title: "Wymiana oświetlenia na LED",
    category: "electricity",
    annualSavingsPLN: savings,
    annualKwhSaved: savedKwh,
    co2SavedKg: savedKwh * CO2_PER_KWH_ELEC,
    investmentPLN: investment,
    paybackYears: savings > 0 ? investment / savings : 0,
    difficulty: 1,
    why: `${Math.round(toReplace * 100)}% oświetlenia to nadal stare źródła — LED zużywa 60% mniej.`,
    action: "Audyt oświetleniowy i wymiana opraw — zwrot zwykle 1.5–3 lata.",
  };
}

// 3. Fotowoltaika
function pvModule(i: AuditInput): ModuleResult {
  if (i.hasPV) {
    return {
      id: "pv",
      title: "Fotowoltaika",
      category: "investment",
      annualSavingsPLN: 0,
      annualKwhSaved: 0,
      co2SavedKg: 0,
      investmentPLN: 0,
      paybackYears: 0,
      difficulty: 3,
      why: "Instalacja PV już działa — sprawdź ofertę magazynu energii.",
      action: "Rozważ magazyn energii (autokonsumpcja >70%).",
    };
  }
  const annualKwh = annualElecKwh(i);
  // Roof can fit ~0.15 kWp/m². 1 kWp ~ 1000 kWh/rok w PL.
  const maxKwp = Math.min(i.roofArea_m2 * 0.15, (annualKwh / 1000) * 1.2);
  if (maxKwp < 3) {
    return emptyModule("pv", "Fotowoltaika", "investment", "Za mała powierzchnia dachu (<20 m²).");
  }
  const produced = maxKwp * 1000;
  // Autokonsumpcja business ~70%, reszta net-billing ~0.4 PLN/kWh
  const selfConsumed = Math.min(produced * 0.7, annualKwh);
  const surplus = Math.max(0, produced - selfConsumed);
  const savings = selfConsumed * i.elecPricePerKwh + surplus * 0.4;
  const investment = maxKwp * 3500; // 3500 PLN/kWp dla biznesu (2025)
  return {
    id: "pv",
    title: `Fotowoltaika ${maxKwp.toFixed(1)} kWp`,
    category: "investment",
    annualSavingsPLN: savings,
    annualKwhSaved: selfConsumed,
    co2SavedKg: produced * CO2_PER_KWH_ELEC,
    investmentPLN: investment,
    paybackYears: savings > 0 ? investment / savings : 0,
    difficulty: 2,
    why: `Dach ${i.roofArea_m2} m² mieści ${maxKwp.toFixed(1)} kWp — produkcja ~${Math.round(produced)} kWh/rok.`,
    action: "Dofinansowanie: Energia Plus, Mój Prąd dla firm, leasing 0%.",
  };
}

// 4. Pompa ciepła vs gas/coal/electric heating
function heatPumpModule(i: AuditInput): ModuleResult {
  if (i.heatingSource === "district" || i.heatingSource === "gas" && i.monthlyGasBillPLN < 200) {
    return emptyModule("heatpump", "Pompa ciepła", "investment", "Niewielki potencjał przy aktualnym źródle.");
  }
  const heatKwh = i.heatingSource === "gas" ? annualGasKwh(i) : annualElecKwh(i) * 0.4;
  const currentCost = i.heatingSource === "gas" ? i.monthlyGasBillPLN * 12 : heatKwh * i.elecPricePerKwh;
  // HP COP=3.5, prąd po taryfie G12 nocnej ~0.7 * elecPrice
  const hpKwh = heatKwh / 3.5;
  const hpCost = hpKwh * i.elecPricePerKwh * 0.8;
  const savings = Math.max(0, currentCost - hpCost);
  const investment = i.area_m2 * 450 + 15000; // ~450 PLN/m² + jednostka
  if (savings < 1000) return emptyModule("heatpump", "Pompa ciepła", "investment", "Zwrot zbyt długi.");
  return {
    id: "heatpump",
    title: "Pompa ciepła",
    category: "gas",
    annualSavingsPLN: savings,
    annualKwhSaved: heatKwh - hpKwh,
    co2SavedKg: heatKwh * (i.heatingSource === "gas" ? CO2_PER_KWH_GAS : CO2_PER_KWH_ELEC),
    investmentPLN: investment,
    paybackYears: investment / savings,
    difficulty: 3,
    why: `Pompa ciepła z COP 3.5 zamiast ${i.heatingSource === "gas" ? "gazu" : "grzejników elektr."} — 70% mniej energii.`,
    action: "Energia Plus + leasing — dofinansowanie do 50%.",
  };
}

// 5. Termomodernizacja
function insulationModule(i: AuditInput): ModuleResult {
  if (i.insulationLevel === "good") return emptyModule("insul", "Termomodernizacja", "gas", "Budynek już dobrze ocieplony.");
  const factor = i.insulationLevel === "poor" ? 0.35 : 0.18;
  const heatCost = i.monthlyGasBillPLN * 12 + (i.heatingSource === "electric" ? annualElecKwh(i) * 0.4 * i.elecPricePerKwh : 0);
  const savings = heatCost * factor;
  const investment = i.area_m2 * 280;
  return {
    id: "insul",
    title: "Termomodernizacja (ocieplenie + okna)",
    category: "gas",
    annualSavingsPLN: savings,
    annualKwhSaved: annualGasKwh(i) * factor,
    co2SavedKg: annualGasKwh(i) * factor * CO2_PER_KWH_GAS,
    investmentPLN: investment,
    paybackYears: savings > 0 ? investment / savings : 0,
    difficulty: 3,
    why: `Stan izolacji: ${i.insulationLevel === "poor" ? "słaby" : "średni"} — straty ciepła 25–40%.`,
    action: "Premia termomodernizacyjna BGK + ulga w CIT.",
  };
}

// 6. Kompensacja mocy biernej
function reactiveModule(i: AuditInput): ModuleResult {
  if (!i.hasReactivePenalty) return emptyModule("reactive", "Kompensacja mocy biernej", "electricity", "Brak opłat za moc bierną na fakturze.");
  const savings = i.monthlyElecBillPLN * 12 * 0.08; // typowo 5-12% rachunku
  const investment = 8000;
  return {
    id: "reactive",
    title: "Kompensator mocy biernej",
    category: "electricity",
    annualSavingsPLN: savings,
    annualKwhSaved: 0,
    co2SavedKg: 0,
    investmentPLN: investment,
    paybackYears: investment / savings,
    difficulty: 2,
    why: "Na fakturze widnieje opłata za ponadumowny pobór mocy biernej (tgφ > 0.4).",
    action: "Montaż baterii kondensatorów — zwrot zwykle 1–2 lata.",
  };
}

// 7. Standby / behaviour
function standbyModule(i: AuditInput): ModuleResult {
  const annualKwh = annualElecKwh(i);
  // 5-15% rachunku to standby zależnie od godzin
  const factor = Math.min(0.15, (i.standbyHoursPerDay / 24) * 0.25);
  const savedKwh = annualKwh * factor;
  const savings = savedKwh * i.elecPricePerKwh;
  return {
    id: "standby",
    title: "Eliminacja standby i automatyka",
    category: "behaviour",
    annualSavingsPLN: savings,
    annualKwhSaved: savedKwh,
    co2SavedKg: savedKwh * CO2_PER_KWH_ELEC,
    investmentPLN: 500,
    paybackYears: savings > 0 ? 500 / savings : 0,
    difficulty: 1,
    why: `${i.standbyHoursPerDay} h/dobę urządzenia w standby — to ${(factor * 100).toFixed(0)}% rachunku.`,
    action: "Listwy z wyłącznikiem, smart-plugi, harmonogram BMS.",
  };
}

// 8. Demaskator ceny — czy sprzedawca zawyża marżę vs TGE
function demaskatorModule(i: AuditInput): ModuleResult {
  const annualKwh = annualElecKwh(i);
  // Komponent "energii" w cenie all-in [PLN/MWh]
  const userEnergyPerMWh = i.elecPricePerKwh * 1000 * MARKET.energyShareInAllIn;
  const fairEnergyPerMWh = MARKET.tgeBasePerMWh + MARKET.avgMarginPerMWh;
  const overchargePerMWh = Math.max(0, userEnergyPerMWh - fairEnergyPerMWh);
  const savings = (overchargePerMWh * annualKwh) / 1000; // PLN/rok
  const pctOver = fairEnergyPerMWh > 0 ? (overchargePerMWh / fairEnergyPerMWh) * 100 : 0;
  const fairAllInPerKwh = (fairEnergyPerMWh / MARKET.energyShareInAllIn) / 1000;
  return {
    id: "demaskator",
    title: "Renegocjacja umowy ze sprzedawcą",
    category: "electricity",
    annualSavingsPLN: savings,
    annualKwhSaved: 0,
    co2SavedKg: 0,
    investmentPLN: 0,
    paybackYears: 0,
    difficulty: 1,
    why:
      savings > 0
        ? `Twoja cena ~${i.elecPricePerKwh.toFixed(2)} zł/kWh jest o ${pctOver.toFixed(0)}% wyższa niż uczciwa cena rynkowa (~${fairAllInPerKwh.toFixed(2)} zł/kWh). Sprzedawca dolicza ukrytą marżę.`
        : `Twoja cena jest w normie rynkowej (benchmark ~${fairAllInPerKwh.toFixed(2)} zł/kWh). Monitoruj kwartalnie.`,
    action: savings > 0 ? "Zbierz 2–3 oferty konkurencji i renegocjuj — zmiana sprzedawcy zajmuje 21 dni." : "",
  };
}

// 9. Kontrakt SPOT (indeksowany TGE) — dla firm z udziałem dziennym
function spotModule(i: AuditInput): ModuleResult {
  const annualKwh = annualElecKwh(i);
  // SPOT opłaca się, gdy >40% zużycia w godz. tanich (zwykle noc + południe PV)
  const flexibility = (i.nightSharePct + 20) / 100; // przybliżenie godzin tanich
  // Średnia cena SPOT ważona profilem ~ TGE Base * (1 - flex_bonus)
  const spotEnergyPerMWh = MARKET.tgeBasePerMWh * (1 - Math.min(0.15, flexibility * 0.2)) + 20; // +20 zł marża SPOT
  const currentEnergyPerMWh = i.elecPricePerKwh * 1000 * MARKET.energyShareInAllIn;
  const savings = ((currentEnergyPerMWh - spotEnergyPerMWh) * annualKwh) / 1000;
  const applicable = savings > 500 && i.nightSharePct >= 15;
  return {
    id: "spot",
    title: "Umowa SPOT (indeksowana TGE)",
    category: "electricity",
    annualSavingsPLN: applicable ? savings : 0,
    annualKwhSaved: 0,
    co2SavedKg: 0,
    investmentPLN: 0,
    paybackYears: 0,
    difficulty: 2,
    why: applicable
      ? `Z ${i.nightSharePct}% zużycia poza szczytem cena SPOT średnio ~${(spotEnergyPerMWh / 1000).toFixed(2)} zł/kWh za energię — taniej niż stała.`
      : `Twój profil jest zbyt szczytowy — SPOT byłby ryzykowny.`,
    action: applicable ? "Sprzedawcy SPOT: Tauron Indeks, Energa Spot, Respect Energy." : "",
  };
}

function emptyModule(
  id: string,
  title: string,
  category: ModuleResult["category"],
  why: string,
): ModuleResult {
  return {
    id,
    title,
    category,
    annualSavingsPLN: 0,
    annualKwhSaved: 0,
    co2SavedKg: 0,
    investmentPLN: 0,
    paybackYears: 0,
    difficulty: 1,
    why,
    action: "",
  };
}

export interface AuditResult {
  modules: ModuleResult[];
  totalAnnualSavings: number;
  totalInvestment: number;
  totalCO2Saved: number;
  totalKwhSaved: number;
  blendedPaybackYears: number;
  currentAnnualSpend: number;
  newAnnualSpend: number;
  savingsPct: number;
}

export function runAudit(input: AuditInput): AuditResult {
  const modules = [
    tariffModule(input),
    demaskatorModule(input),
    spotModule(input),
    ledModule(input),
    standbyModule(input),
    reactiveModule(input),
    pvModule(input),
    insulationModule(input),
    heatPumpModule(input),
  ];
  const totalAnnualSavings = modules.reduce((s, m) => s + m.annualSavingsPLN, 0);
  const totalInvestment = modules.reduce((s, m) => s + m.investmentPLN, 0);
  const totalCO2Saved = modules.reduce((s, m) => s + m.co2SavedKg, 0);
  const totalKwhSaved = modules.reduce((s, m) => s + m.annualKwhSaved, 0);
  const currentAnnualSpend = (input.monthlyElecBillPLN + input.monthlyGasBillPLN) * 12;
  const newAnnualSpend = Math.max(0, currentAnnualSpend - totalAnnualSavings);
  const savingsPct = currentAnnualSpend > 0 ? (totalAnnualSavings / currentAnnualSpend) * 100 : 0;
  return {
    modules,
    totalAnnualSavings,
    totalInvestment,
    totalCO2Saved,
    totalKwhSaved,
    blendedPaybackYears: totalAnnualSavings > 0 ? totalInvestment / totalAnnualSavings : 0,
    currentAnnualSpend,
    newAnnualSpend,
    savingsPct,
  };
}

export const PRESETS: Record<BusinessType, Partial<AuditInput> & { label: string }> = {
  office: { label: "Biuro", area_m2: 200, employees: 15, openHoursPerWeek: 50, monthlyElecBillPLN: 1800, monthlyGasBillPLN: 900, roofArea_m2: 80, nightSharePct: 15, standbyHoursPerDay: 14, ledSharePct: 40 },
  retail: { label: "Sklep / handel", area_m2: 150, employees: 6, openHoursPerWeek: 72, monthlyElecBillPLN: 2400, monthlyGasBillPLN: 600, roofArea_m2: 100, nightSharePct: 10, standbyHoursPerDay: 12, ledSharePct: 30 },
  warehouse: { label: "Magazyn", area_m2: 800, employees: 8, openHoursPerWeek: 120, monthlyElecBillPLN: 4500, monthlyGasBillPLN: 1800, roofArea_m2: 600, nightSharePct: 35, standbyHoursPerDay: 8, ledSharePct: 20 },
  restaurant: { label: "Restauracja / gastro", area_m2: 180, employees: 12, openHoursPerWeek: 84, monthlyElecBillPLN: 3200, monthlyGasBillPLN: 1600, roofArea_m2: 60, nightSharePct: 25, standbyHoursPerDay: 10, ledSharePct: 45 },
  workshop: { label: "Warsztat / serwis", area_m2: 250, employees: 5, openHoursPerWeek: 50, monthlyElecBillPLN: 2200, monthlyGasBillPLN: 800, roofArea_m2: 180, nightSharePct: 10, standbyHoursPerDay: 14, ledSharePct: 25 },
  hotel: { label: "Hotel / pensjonat", area_m2: 600, employees: 14, openHoursPerWeek: 168, monthlyElecBillPLN: 5500, monthlyGasBillPLN: 3200, roofArea_m2: 350, nightSharePct: 45, standbyHoursPerDay: 18, ledSharePct: 35 },
  manufacturing: { label: "Produkcja", area_m2: 1200, employees: 30, openHoursPerWeek: 120, monthlyElecBillPLN: 12000, monthlyGasBillPLN: 4000, roofArea_m2: 900, nightSharePct: 30, standbyHoursPerDay: 6, ledSharePct: 15 },
};

export function defaultInput(type: BusinessType = "office"): AuditInput {
  const p = PRESETS[type];
  return {
    businessType: type,
    area_m2: p.area_m2!,
    employees: p.employees!,
    openHoursPerWeek: p.openHoursPerWeek!,
    currentTariff: "C11",
    elecPricePerKwh: 1.05,
    monthlyElecBillPLN: p.monthlyElecBillPLN!,
    nightSharePct: p.nightSharePct!,
    heatingSource: "gas",
    monthlyGasBillPLN: p.monthlyGasBillPLN!,
    gasPricePerKwh: 0.36,
    insulationLevel: "average",
    ledSharePct: p.ledSharePct!,
    hasPV: false,
    hasReactivePenalty: false,
    roofArea_m2: p.roofArea_m2!,
    standbyHoursPerDay: p.standbyHoursPerDay!,
  };
}

export function fmtPLN(n: number): string {
  return new Intl.NumberFormat("pl-PL", { style: "currency", currency: "PLN", maximumFractionDigits: 0 }).format(n);
}
export function fmtNum(n: number, digits = 0): string {
  return new Intl.NumberFormat("pl-PL", { maximumFractionDigits: digits }).format(n);
}
