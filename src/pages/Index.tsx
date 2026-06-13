import { useState } from "react";
import killBillLogo from "@/assets/kill-bill-logo-transparent.png";
import TgeSpotModule from "@/components/TgeSpotModule";
import OsdOptimizerModule from "@/components/OsdOptimizerModule";
import CapacityFeeModule from "@/components/CapacityFeeModule";
import PowerReactiveModule from "@/components/PowerReactiveModule";
import PriceDemaskatorModule from "@/components/PriceDemaskatorModule";
import SubscriptionModule from "@/components/SubscriptionModule";
import AuditModule from "@/components/AuditModule";
import { MultiSiteSimulator } from "@/components/MultiSiteSimulator";
import { PriceTrends } from "@/components/PriceTrends";
import { TariffHistory } from "@/components/TariffHistory";
import { OsdComparison } from "@/components/OsdComparison";
import { PvRoiCalculator } from "@/components/PvRoiCalculator";
import { AiChatWidget } from "@/components/AiChatWidget";
import { ThemeToggle } from "@/components/ThemeToggle";
import Dashboard from "@/components/Dashboard";
import { Notifications } from "@/components/Notifications";
import { Onboarding } from "@/components/Onboarding";
import { UserDataForm } from "@/components/UserDataForm";
import { B2CLayout } from "@/components/B2CLayout";
import { B2BLayout } from "@/components/B2BLayout";
import { useAuth } from "@/lib/auth";
import { getUserData, getUnit, setUnit, subscribeUserData, type UnitType } from "@/lib/userData";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { useEffect } from "react";

export default function WelcomePage() {
  const { auth, logout } = useAuth();
  const [activeTab, setActiveTab] = useState("dashboard");
  const [showUserDataForm, setShowUserDataForm] = useState(false);
  const [unit, setUnitState] = useState<UnitType>(getUnit());
  const [dataVersion, setDataVersion] = useState(0); // wymuś rerender po zapisie

  // Reaguj na zmiany jednostki i danych w czasie rzeczywistym (też z innych kart)
  useEffect(() => {
    const unsub = subscribeUserData(() => {
      setUnitState(getUnit());
      setDataVersion((v) => v + 1);
    });
    return () => { unsub(); };
  }, []);

  const handleUnitToggle = () => {
    const newUnit: UnitType = unit === "kWh" ? "MWh" : "kWh";
    setUnitState(newUnit);
    setUnit(newUnit); // notify globalnie -> inne karty same się odświeżą
  };

  // Sprawdź czy użytkownik ma wypełnione dane (re-czytane przy każdym renderze)
  const userData = getUserData();
  const hasUserData = userData.annualKWh > 0;

  // Pokaż onboarding dla niezalogowanych użytkowników
  if (auth.status === "unauthenticated") {
    return <Onboarding />;
  }

  // Pokaż formularz danych użytkownika jeśli nie ma danych lub jest wymuszony
  if (!hasUserData || showUserDataForm) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--bg)] to-[var(--bg-2)] p-6">
        <div className="w-full max-w-2xl">
          <UserDataForm
            key={dataVersion}
            onComplete={() => {
              setShowUserDataForm(false);
              setDataVersion((v) => v + 1);
            }}
          />
        </div>
      </div>
    );
  }

  const handleAiNavigate = (tab: string, elementId?: string) => {
    setActiveTab(tab);
    
    if (elementId) {
      setTimeout(() => {
        const element = document.getElementById(elementId);
        if (element) {
          element.scrollIntoView({ behavior: "smooth", block: "center" });
          element.classList.add("ring-2", "ring-[var(--brand)]");
          setTimeout(() => {
            element.classList.remove("ring-2", "ring-[var(--brand)]");
          }, 2000);
        }
      }, 300);
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="border-b glass">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ThemeToggle />
            </div>
            <div className="flex items-center gap-3">
              <Button
                onClick={() => setShowUserDataForm(true)}
                variant="outline"
                size="sm"
                className="border-[var(--line)] bg-[var(--bg-3)]/40 text-[var(--text-2)]"
              >
                Edytuj dane
              </Button>
              <Button
                onClick={handleUnitToggle}
                variant="outline"
                size="sm"
                className="border-[var(--brand)] bg-[var(--brand)]/10 text-[var(--brand)] font-semibold"
              >
                {unit}
              </Button>
              <SubscriptionModule compact />
            </div>
          </div>
        </div>
      </div>

      {/* Global Hero Header */}
      <div className="relative py-4">
        <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" />
        <div className="absolute inset-0 bg-gradient-to-b from-primary/5 via-transparent to-transparent pointer-events-none" />
        <div className="relative flex flex-col items-center text-center gap-8 w-full max-w-7xl mx-auto px-6">
          {/* Hero Logo (contains Kill Bill wordmark + tagline) */}
          <div className="w-full flex justify-center">
            <img
              src={killBillLogo}
              alt="Kill Bill — Kill Your Electricity Bill"
              className="w-full max-w-[1100px] h-auto object-contain"
              style={{ filter: "drop-shadow(0 0 30px rgba(0, 140, 255, 0.35))" }}
            />
          </div>
          <div className="w-full max-w-[800px]">
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white tracking-tight leading-tight">
              Tnij rachunki za <span style={{ color: "#00bfff", textShadow: "0 0 10px rgba(0, 191, 255, 0.6), 0 0 20px rgba(0, 191, 255, 0.3)" }}>prąd</span> i <span style={{ color: "#ff9900", textShadow: "0 0 10px rgba(255, 153, 0, 0.6), 0 0 20px rgba(255, 153, 0, 0.3)" }}>gaz</span>
              <br className="hidden sm:block" /> bez zgadywania.
            </h2>
            <p className="mt-4 text-base text-muted-foreground max-w-[800px] mx-auto leading-relaxed" style={{ lineHeight: "1.6" }}>
              Wpisz dane raz, a my pokażemy wszystkie realne oszczędności — taryfa, oświetlenie,
              fotowoltaika, pompa ciepła, termomodernizacja, moc bierna i standby — z czasem zwrotu i CO₂.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs text-white mt-6" style={{ background: "rgba(10, 10, 15, 0.7)", backdropFilter: "blur(8px)", border: "1px solid rgba(0, 191, 255, 0.2)" }}>
              ✨ Jeden audyt zamiast 4 kalkulatorów — dane wpisujesz raz
            </div>
          </div>
        </div>
      </div>

      {/* Main Content — routed by segment (B2C / B2B) */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        {auth.userType === "b2b" ? <B2BLayout /> : <B2CLayout />}
      </div>

      {/* AI Chat Widget */}
      <AiChatWidget onNavigate={handleAiNavigate} />
    </div>
  );
}
