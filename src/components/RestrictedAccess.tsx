import { ReactNode } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lock, Crown, ArrowRight } from "lucide-react";
import { useAuth } from "@/lib/auth";

interface RestrictedAccessProps {
  children: ReactNode;
  fallback?: ReactNode;
  requirePaid?: boolean;
}

export function RestrictedAccess({ children, fallback, requirePaid = true }: RestrictedAccessProps) {
  const { auth, upgradePlan } = useAuth();

  // Jeśli użytkownik jest zalogowany i ma plan PAID, pokaż pełną zawartość
  if (auth.status === "authenticated" && auth.plan === "paid") {
    return <>{children}</>;
  }

  // Jeśli użytkownik jest zalogowany ale ma plan FREE, pokaż fallback lub komunikat
  if (auth.status === "authenticated" && auth.plan === "free") {
    if (fallback) {
      return <>{fallback}</>;
    }

    return (
      <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
        <CardContent className="p-8 text-center">
          <Lock className="h-12 w-12 mx-auto mb-4 text-[var(--text-3)]" />
          <div className="text-lg font-semibold text-[var(--text)] mb-2">Funkcja dostępna w planie PAID</div>
          <div className="text-sm text-[var(--text-3)] mb-6">
            Zaktualizuj do planu PAID, aby edytować dane i korzystać z pełnych funkcji
          </div>
          <Button
            onClick={() => upgradePlan("paid")}
            className="bg-[var(--brand)] hover:bg-[var(--brand)]/90"
          >
            <Crown className="h-4 w-4 mr-2" />
            Odblokuj pełne funkcje <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </CardContent>
      </Card>
    );
  }

  // Jeśli użytkownik nie jest zalogowany
  return (
    <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
      <CardContent className="p-8 text-center">
        <Lock className="h-12 w-12 mx-auto mb-4 text-[var(--text-3)]" />
        <div className="text-lg font-semibold text-[var(--text)] mb-2">Zaloguj się, aby kontynuować</div>
        <div className="text-sm text-[var(--text-3)] mb-6">
          Zarejestruj się lub zaloguj, aby korzystać z tej funkcji
        </div>
        <Button
          onClick={() => window.location.reload()}
          className="bg-[var(--brand)] hover:bg-[var(--brand)]/90"
        >
          Zarejestruj się <ArrowRight className="ml-2 h-4 w-4" />
        </Button>
      </CardContent>
    </Card>
  );
}
