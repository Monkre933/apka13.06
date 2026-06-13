import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock, Crown, ArrowRight, LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth";
import AuditModule from "@/components/AuditModule";
import OsdOptimizerModule from "@/components/OsdOptimizerModule";
import { PvRoiCalculator } from "@/components/PvRoiCalculator";
import { OsdComparison } from "@/components/OsdComparison";
import { PriceTrends } from "@/components/PriceTrends";
import { TariffHistory } from "@/components/TariffHistory";
import Dashboard from "@/components/Dashboard";
import TgeSpotModule from "@/components/TgeSpotModule";
import { Notifications } from "@/components/Notifications";

export function B2CLayout() {
  const { auth, upgradePlan, logout, isPaid } = useAuth();

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-[var(--text)]">Panel Klienta Indywidualnego</h2>
          <p className="text-sm text-[var(--text-3)]">Optymalizacja kosztów energii dla domu</p>
        </div>
        <div className="flex items-center gap-2">
          {!isPaid && (
            <Button
              onClick={() => upgradePlan("paid")}
              className="bg-[var(--brand)] hover:bg-[var(--brand)]/90"
            >
              <Crown className="h-4 w-4 mr-2" />
              Odblokuj pełne funkcje
            </Button>
          )}
          <Button
            onClick={logout}
            variant="outline"
            size="sm"
            className="border-[var(--line)] bg-[var(--bg-3)]/40 text-[var(--text-2)]"
          >
            <LogOut className="h-4 w-4 mr-2" />
            Wyloguj
          </Button>
        </div>
      </div>

      {/* Upgrade Banner dla FREE */}
      {!isPaid && (
        <Card className="bg-gradient-to-r from-[var(--brand)]/10 to-[var(--brand)]/5 border-[var(--brand)]/30">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Lock className="h-5 w-5 text-[var(--brand)]" />
                <div>
                  <div className="text-sm font-semibold text-[var(--text)]">Ograniczony dostęp</div>
                  <div className="text-xs text-[var(--text-3)]">Zaktualizuj do planu PAID, aby edytować dane i korzystać z pełnych funkcji</div>
                </div>
              </div>
              <Button
                onClick={() => upgradePlan("paid")}
                size="sm"
                className="bg-[var(--brand)] hover:bg-[var(--brand)]/90"
              >
                Ulepsz <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      <Tabs defaultValue="dashboard" className="w-full">
        <TabsList className="flex flex-wrap w-full gap-2 glass p-2 h-auto justify-start">
          <TabsTrigger value="dashboard" className="data-[state=active]:bg-card data-[state=active]:shadow-sm text-xs">
            📊 Dashboard
          </TabsTrigger>
          <TabsTrigger value="audit" className="data-[state=active]:bg-card data-[state=active]:shadow-sm text-xs">
            ✨ Audyt
          </TabsTrigger>
          <TabsTrigger value="tge" className="data-[state=active]:bg-card data-[state=active]:shadow-sm text-xs">
            ⚡ TGE SPOT
          </TabsTrigger>
          <TabsTrigger value="osd" className="data-[state=active]:bg-card data-[state=active]:shadow-sm text-xs">
            📊 Taryfy OSD
          </TabsTrigger>
          <TabsTrigger value="pv" className="data-[state=active]:bg-card data-[state=active]:shadow-sm text-xs">
            ☀️ PV ROI
          </TabsTrigger>
          <TabsTrigger value="compare" className="data-[state=active]:bg-card data-[state=active]:shadow-sm text-xs">
            🔀 Porównanie OSD
          </TabsTrigger>
          <TabsTrigger value="trends" className="data-[state=active]:bg-card data-[state=active]:shadow-sm text-xs">
            📈 Trendy
          </TabsTrigger>
          <TabsTrigger value="history" className="data-[state=active]:bg-card data-[state=active]:shadow-sm text-xs">
            📜 Historia
          </TabsTrigger>
          <TabsTrigger value="notifications" className="data-[state=active]:bg-card data-[state=active]:shadow-sm text-xs">
            🔔 Powiadomienia
          </TabsTrigger>
        </TabsList>

        <TabsContent value="dashboard" className="mt-6">
          <Dashboard />
        </TabsContent>

        <TabsContent value="audit" className="mt-6">
          <AuditModule />
        </TabsContent>

        <TabsContent value="tge" className="mt-6">
          <TgeSpotModule />
        </TabsContent>

        <TabsContent value="osd" className="mt-6">
          <OsdOptimizerModule />
        </TabsContent>

        <TabsContent value="pv" className="mt-6">
          <PvRoiCalculator />
        </TabsContent>

        <TabsContent value="compare" className="mt-6">
          <OsdComparison />
        </TabsContent>

        <TabsContent value="trends" className="mt-6">
          <PriceTrends />
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <TariffHistory />
        </TabsContent>

        <TabsContent value="notifications" className="mt-6">
          <Notifications />
        </TabsContent>
      </Tabs>
    </div>
  );
}
