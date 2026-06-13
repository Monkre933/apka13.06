import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Home, Building2, Lock, Unlock, ArrowRight, CheckCircle2 } from "lucide-react";
import { useAuth, UserType } from "@/lib/auth";
import killBillLogo from "@/assets/kill-bill-logo-transparent.png";

export function Onboarding() {
  const { login } = useAuth();
  const [step, setStep] = useState<"welcome" | "user-type" | "plan">("welcome");

  const handleStart = () => {
    setStep("user-type");
  };

  const handleUserTypeSelect = (userType: UserType) => {
    setSelectedUserType(userType);
    setStep("plan");
  };

  const handlePlanSelect = (plan: "free" | "paid") => {
    login(selectedUserType, plan);
  };

  const [selectedUserType, setSelectedUserType] = useState<UserType | null>(null);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-[var(--bg)] to-[var(--bg-2)] p-6">
      <div className="w-full max-w-4xl">
        {/* Logo */}
        <div className="text-center mb-8">
          <img
            src={killBillLogo}
            alt="Kill Bill — Kill Your Electricity Bill"
            className="w-full max-w-[640px] h-auto object-contain mx-auto"
            style={{ filter: "drop-shadow(0 0 30px rgba(0, 140, 255, 0.35))" }}
          />
        </div>

        {step === "welcome" && (
          <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-2xl text-[var(--text)]">Witaj w Kill Bill</CardTitle>
              <p className="text-sm text-[var(--text-2)] mt-2">
                Optymalizuj koszty energii elektrycznej dzięki zaawansowanym narzędziom analitycznym
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="text-center p-4 rounded-lg bg-[var(--bg-3)]/40">
                  <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-[var(--good)]" />
                  <div className="text-sm font-semibold text-[var(--text)]">Analiza taryf</div>
                  <div className="text-xs text-[var(--text-3)]">Znajdź najtańszą opcję</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-[var(--bg-3)]/40">
                  <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-[var(--good)]" />
                  <div className="text-sm font-semibold text-[var(--text)]">Symulacja oszczędności</div>
                  <div className="text-xs text-[var(--text-3)]">Oblicz potencjalne zyski</div>
                </div>
                <div className="text-center p-4 rounded-lg bg-[var(--bg-3)]/40">
                  <CheckCircle2 className="h-8 w-8 mx-auto mb-2 text-[var(--good)]" />
                  <div className="text-sm font-semibold text-[var(--text)]">Raporty</div>
                  <div className="text-xs text-[var(--text-3)]">Generuj dokumenty</div>
                </div>
              </div>
              <Button
                onClick={handleStart}
                className="w-full h-12 text-base bg-[var(--brand)] hover:bg-[var(--brand)]/90"
              >
                Rozpocznij <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </CardContent>
          </Card>
        )}

        {step === "user-type" && (
          <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-2xl text-[var(--text)]">Wybierz typ konta</CardTitle>
              <p className="text-sm text-[var(--text-2)] mt-2">
                Dopasujemy narzędzia do Twoich potrzeb
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card
                  onClick={() => handleUserTypeSelect("b2c")}
                  className={`cursor-pointer transition-all hover:border-[var(--brand)] hover:shadow-lg ${
                    selectedUserType === "b2c" ? "border-[var(--brand)] shadow-lg" : "border-[var(--line)]"
                  } bg-[var(--bg-3)]/40`}
                >
                  <CardContent className="p-6">
                    <Home className="h-12 w-12 mx-auto mb-4 text-[var(--brand)]" />
                    <div className="text-center">
                      <div className="text-lg font-bold text-[var(--text)] mb-2">DOM</div>
                      <div className="text-xs text-[var(--text-3)] mb-4">
                        Dla klientów indywidualnych
                      </div>
                      <div className="space-y-2 text-left text-xs text-[var(--text-2)]">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[var(--good)]" />
                          <span>Optymalizacja taryf domowych</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[var(--good)]" />
                          <span>Kalkulator PV ROI</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[var(--good)]" />
                          <span>Porównanie operatorów</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card
                  onClick={() => handleUserTypeSelect("b2b")}
                  className={`cursor-pointer transition-all hover:border-[var(--brand)] hover:shadow-lg ${
                    selectedUserType === "b2b" ? "border-[var(--brand)] shadow-lg" : "border-[var(--line)]"
                  } bg-[var(--bg-3)]/40`}
                >
                  <CardContent className="p-6">
                    <Building2 className="h-12 w-12 mx-auto mb-4 text-[var(--brand)]" />
                    <div className="text-center">
                      <div className="text-lg font-bold text-[var(--text)] mb-2">FIRMA</div>
                      <div className="text-xs text-[var(--text-3)] mb-4">
                        Dla przedsiębiorstw
                      </div>
                      <div className="space-y-2 text-left text-xs text-[var(--text-2)]">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[var(--good)]" />
                          <span>Zaawansowana analiza taryf</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[var(--good)]" />
                          <span>Multi-site symulacja</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[var(--good)]" />
                          <span>Raporty biznesowe</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => setStep("welcome")}
                  variant="outline"
                  className="flex-1 border-[var(--line)] bg-[var(--bg-3)]/40 text-[var(--text-2)]"
                >
                  Wstecz
                </Button>
                <Button
                  onClick={() => selectedUserType && setStep("plan")}
                  disabled={!selectedUserType}
                  className="flex-1 bg-[var(--brand)] hover:bg-[var(--brand)]/90 disabled:opacity-50"
                >
                  Dalej <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </div>
            </CardContent>
          </Card>
        )}

        {step === "plan" && (
          <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-2xl text-[var(--text)]">Wybierz plan</CardTitle>
              <p className="text-sm text-[var(--text-2)] mt-2">
                Rozpocznij za darmo lub odblokuj pełne funkcje
              </p>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Card
                  onClick={() => handlePlanSelect("free")}
                  className="cursor-pointer transition-all hover:border-[var(--brand)] hover:shadow-lg border-[var(--line)] bg-[var(--bg-3)]/40"
                >
                  <CardContent className="p-6">
                    <Unlock className="h-12 w-12 mx-auto mb-4 text-[var(--good)]" />
                    <div className="text-center">
                      <div className="text-lg font-bold text-[var(--text)] mb-2">FREE</div>
                      <div className="text-2xl font-bold text-[var(--good)] mb-4">0 zł</div>
                      <div className="space-y-2 text-left text-xs text-[var(--text-2)]">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[var(--good)]" />
                          <span>Podgląd wykresów</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[var(--good)]" />
                          <span>Dane przykładowe</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[var(--good)]" />
                          <span>Podstawowe narzędzia</span>
                        </div>
                        <div className="flex items-center gap-2 text-[var(--text-3)]">
                          <Lock className="h-4 w-4" />
                          <span>Brak edycji danych</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                <Card
                  onClick={() => handlePlanSelect("paid")}
                  className="cursor-pointer transition-all hover:border-[var(--brand)] hover:shadow-lg border-[var(--brand)] bg-[var(--brand)]/10"
                >
                  <CardContent className="p-6">
                    <Lock className="h-12 w-12 mx-auto mb-4 text-[var(--brand)]" />
                    <div className="text-center">
                      <div className="text-lg font-bold text-[var(--text)] mb-2">PAID</div>
                      <div className="text-2xl font-bold text-[var(--brand)] mb-4">49 zł/mies</div>
                      <div className="space-y-2 text-left text-xs text-[var(--text-2)]">
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[var(--good)]" />
                          <span>Pełna edycja danych</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[var(--good)]" />
                          <span>Symulacja SPOT</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[var(--good)]" />
                          <span>Zapis historii</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="h-4 w-4 text-[var(--good)]" />
                          <span>Generowanie raportów</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="flex gap-2">
                <Button
                  onClick={() => setStep("user-type")}
                  variant="outline"
                  className="flex-1 border-[var(--line)] bg-[var(--bg-3)]/40 text-[var(--text-2)]"
                >
                  Wstecz
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
