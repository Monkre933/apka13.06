import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Crown, Check, X, Zap, ArrowRight } from "lucide-react";
import { useSubscription } from "@/contexts/SubscriptionContext";

const FREE_FEATURES = [
  { name: "Ceny TGE RDN (24h)", included: true },
  { name: "Kalkulator SPOT (podstawowy)", included: true },
  { name: "Audyt mocy umownej", included: false },
  { name: "Optymalizator taryf OSD", included: false },
  { name: "Ranking WSZYSTKICH taryf", included: false },
  { name: "Kompensacja energii biernej", included: false },
  { name: "Optymalizator opłaty mocowej", included: false },
  { name: "Demaskator cen sprzedawcy", included: false },
  { name: "Eksport raportów PDF", included: false },
  { name: "Powiadomienia cenowe", included: false },
];

const PRO_FEATURES = [
  { name: "Ceny TGE RDN (24h)", included: true },
  { name: "Kalkulator SPOT (zaawansowany)", included: true },
  { name: "Audyt mocy umownej", included: true },
  { name: "Optymalizator taryf OSD", included: true },
  { name: "Ranking WSZYSTKICH taryf", included: true },
  { name: "Kompensacja energii biernej", included: true },
  { name: "Optymalizator opłaty mocowej", included: true },
  { name: "Demaskator cen sprzedawcy", included: true },
  { name: "Eksport raportów PDF", included: true },
  { name: "Powiadomienia cenowe", included: true },
];

interface SubscriptionModuleProps {
  compact?: boolean;
}

export default function SubscriptionModule({ compact = false }: SubscriptionModuleProps) {
  const { isPro, setIsPro } = useSubscription();

  // Compact mode dla headera - tylko mały przycisk upgrade
  if (compact) {
    return (
      <button
        onClick={() => setIsPro(true)}
        className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
          isPro
            ? "bg-gradient-to-r from-primary to-accent text-primary-foreground"
            : "glass text-muted-foreground hover:text-foreground border"
        }`}
      >
        👑
        {isPro ? "PRO" : "Upgrade"}
      </button>
    );
  }

  // Full mode dla zakładki subskrypcja
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center">
        <h3 className="text-2xl font-bold text-foreground">Wybierz plan dla swojej firmy</h3>
        <p className="text-sm text-muted-foreground mt-2">Zacznij za darmo, przejdź na PRO gdy będziesz gotowy na pełną optymalizację</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
        {/* FREE Plan */}
        <Card className="glass relative">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2 mb-2">
              ⚡
              <CardTitle className="text-lg font-bold text-foreground">FREE</CardTitle>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-foreground">0 zł</span>
              <span className="text-sm text-muted-foreground">/miesiąc</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Idealne na start — monitoruj ceny TGE i sprawdź potencjał oszczędności</p>
          </CardHeader>
          <CardContent>
            <button
              onClick={() => setIsPro(false)}
              className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold transition-colors mb-4 ${
                !isPro ? "bg-secondary text-foreground" : "bg-secondary/50 text-muted-foreground hover:bg-secondary"
              }`}
            >
              {!isPro ? "Obecny plan" : "Downgrade"}
            </button>
            <div className="space-y-2.5">
              {FREE_FEATURES.map((f, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  {f.included ? (
                    <Check className="w-4 h-4 text-accent shrink-0" />
                  ) : (
                    <X className="w-4 h-4 text-muted-foreground shrink-0" />
                  )}
                  <span className={`text-xs ${f.included ? "text-foreground" : "text-muted-foreground"}`}>{f.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* PRO Plan */}
        <Card className={`glass relative overflow-hidden ring-glow ${isPro ? "ring-2 ring-primary" : ""}`}>
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-accent to-money" />
          <div className="absolute top-3 right-3">
            <span className="bg-gradient-to-r from-primary to-accent text-primary-foreground text-[9px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              Polecany
            </span>
          </div>
          <CardHeader className="pb-4">
            <div className="flex items-center gap-2 mb-2">
              👑
              <CardTitle className="text-lg font-bold text-foreground">PRO</CardTitle>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-3xl font-bold text-foreground">149 zł</span>
              <span className="text-sm text-muted-foreground">/miesiąc</span>
            </div>
            <p className="text-xs text-muted-foreground mt-2">Pełna moc optymalizacji — wszystkie narzędzia, pełne audyty, raporty</p>
          </CardHeader>
          <CardContent>
            <button
              onClick={() => setIsPro(true)}
              className={`w-full py-2.5 px-4 rounded-lg text-sm font-semibold transition-all shadow-lg mb-4 ${
                isPro
                  ? "bg-gradient-to-r from-primary to-accent text-primary-foreground"
                  : "bg-gradient-to-r from-primary to-accent hover:from-primary/90 hover:to-accent/90 text-primary-foreground"
              }`}
            >
              {isPro ? "Aktywne" : "Aktywuj PRO →"}
            </button>
            <div className="space-y-2.5">
              {PRO_FEATURES.map((f, i) => (
                <div key={i} className="flex items-center gap-2.5">
                  <Check className="w-4 h-4 text-accent shrink-0" />
                  <span className="text-xs text-foreground">{f.name}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Bottom info */}
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <p className="text-xs text-muted-foreground">
          Plan PRO zwraca się średnio w 2 tygodnie dzięki znalezionym oszczędnościom. 
          Bez zobowiązań — możesz anulować w dowolnym momencie.
        </p>
        <div className="flex items-center justify-center gap-4 text-[10px] text-muted-foreground">
          <span>✓ 14 dni za darmo</span>
          <span>✓ Bez karty na start</span>
          <span>✓ Anuluj kiedy chcesz</span>
        </div>
      </div>
    </div>
  );
}