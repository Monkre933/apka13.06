export interface AlwaysOnDevice {
  id: string;
  name: string;
  powerKW: number; // moc w kW
}

export interface UserData {
  osd: string;
  currentTariff: string;
  annualKWh: number; // zawsze trzymamy w kWh wewnętrznie
  power: number;
  pricePerMWhNet: number; // NETTO zł/MWh
  contractStart: string; // YYYY-MM-DD
  contractEnd: string; // YYYY-MM-DD
  // Godziny pracy (0..24)
  workHours: { start: number; end: number };
  satHours: { start: number; end: number };
  sunHours: { start: number; end: number };
  alwaysOnDevices: AlwaysOnDevice[];
  // Legacy — zachowane dla kompatybilności
  share: {
    peak: number;
    day: number;
    weekend: number;
  };
}

const USER_DATA_KEY = "killbill_user_data";
const UNIT_KEY = "killbill_unit";

export type UnitType = "kWh" | "MWh";

// Prosty event bus, by inne karty mogły reagować w czasie rzeczywistym
type Listener = () => void;
const listeners = new Set<Listener>();
export function subscribeUserData(fn: Listener): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function notify() {
  listeners.forEach((l) => {
    try { l(); } catch {}
  });
  try {
    window.dispatchEvent(new CustomEvent("killbill:userdata"));
  } catch {}
}

export function getUnit(): UnitType {
  try {
    const stored = localStorage.getItem(UNIT_KEY);
    if (stored === "kWh" || stored === "MWh") return stored;
  } catch {}
  return "MWh"; // DOMYŚLNIE MWh
}

export function setUnit(unit: UnitType) {
  try {
    localStorage.setItem(UNIT_KEY, unit);
    notify();
  } catch {}
}

function defaultUserData(): UserData {
  return {
    osd: "PGE",
    currentTariff: "C11",
    annualKWh: 0,
    power: 0,
    pricePerMWhNet: 0,
    contractStart: "",
    contractEnd: "",
    workHours: { start: 8, end: 16 },
    satHours: { start: 8, end: 14 },
    sunHours: { start: 0, end: 0 },
    alwaysOnDevices: [],
    share: { peak: 0, day: 0, weekend: 0 },
  };
}

export function getUserData(): UserData {
  try {
    const stored = localStorage.getItem(USER_DATA_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);
      return { ...defaultUserData(), ...parsed };
    }
  } catch (e) {
    console.error("Error reading user data:", e);
  }
  return defaultUserData();
}

export function setUserData(data: UserData) {
  try {
    localStorage.setItem(USER_DATA_KEY, JSON.stringify(data));
    notify();
  } catch (e) {
    console.error("Error saving user data:", e);
  }
}

export function clearUserData() {
  try {
    localStorage.removeItem(USER_DATA_KEY);
    notify();
  } catch {}
}

// Pomocnik: oblicza roczne zużycie urządzenia (kWh) przy pracy 24/7
export function deviceAnnualKWh(powerKW: number): number {
  return powerKW * 24 * 365;
}
