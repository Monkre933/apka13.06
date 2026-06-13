import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Bell, BellOff, Check, X, AlertCircle } from "lucide-react";

interface Notification {
  id: string;
  type: "info" | "warning" | "success" | "alert";
  title: string;
  message: string;
  timestamp: number;
  read: boolean;
}

export function Notifications() {
  const [enabled, setEnabled] = useState(false);
  const [notifications, setNotifications] = useState<Notification[]>([
    {
      id: "1",
      type: "alert",
      title: "Cena energii wzrosła o 15%",
      message: "TGE SPOT: obecna cena 420 zł/MWh, poprzednia 365 zł/MWh",
      timestamp: Date.now() - 3600000,
      read: false,
    },
    {
      id: "2",
      type: "warning",
      title: "Taryfa C11 nie jest optymalna",
      message: "Potencjalna oszczędność: 2,500 zł/rok przy zmianie na C12a",
      timestamp: Date.now() - 86400000,
      read: false,
    },
    {
      id: "3",
      type: "info",
      title: "Nowe benchmarki rynkowe",
      message: "Zaktualizowano dane URE 2025/2026 dla wszystkich operatorów OSD",
      timestamp: Date.now() - 172800000,
      read: true,
    },
  ]);

  const unreadCount = notifications.filter(n => !n.read).length;

  const markAsRead = (id: string) => {
    setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
  };

  const markAllAsRead = () => {
    setNotifications(prev => prev.map(n => ({ ...n, read: true })));
  };

  const deleteNotification = (id: string) => {
    setNotifications(prev => prev.filter(n => n.id !== id));
  };

  const addNotification = () => {
    const newNotification: Notification = {
      id: Date.now().toString(),
      type: "info",
      title: "Testowa notyfikacja",
      message: "To jest testowa notyfikacja systemu",
      timestamp: Date.now(),
      read: false,
    };
    setNotifications(prev => [newNotification, ...prev]);
  };

  const getIcon = (type: Notification["type"]) => {
    switch (type) {
      case "alert":
        return <AlertCircle className="h-4 w-4 text-[var(--warn)]" />;
      case "warning":
        return <AlertCircle className="h-4 w-4 text-[var(--warn)]" />;
      case "success":
        return <Check className="h-4 w-4 text-[var(--good)]" />;
      default:
        return <Bell className="h-4 w-4 text-[var(--brand)]" />;
    }
  };

  const getBgColor = (type: Notification["type"]) => {
    switch (type) {
      case "alert":
        return "bg-[var(--warn)]/10 border-[var(--warn)]/30";
      case "warning":
        return "bg-[var(--warn)]/10 border-[var(--warn)]/30";
      case "success":
        return "bg-[var(--good)]/10 border-[var(--good)]/30";
      default:
        return "bg-[var(--brand)]/10 border-[var(--brand)]/30";
    }
  };

  return (
    <Card className="bg-[var(--bg-2)]/90 border-[var(--line)]">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
            {enabled ? <Bell className="w-4 h-4 text-[var(--good)]" /> : <BellOff className="w-4 h-4 text-[var(--text-3)]" />}
            Powiadomienia
            {unreadCount > 0 && (
              <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[var(--brand)] text-[10px] font-semibold text-white">
                {unreadCount}
              </span>
            )}
          </CardTitle>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setEnabled(!enabled)}
              className={`text-[10px] px-2 py-1 rounded ${enabled ? "bg-[var(--good)]/20 text-[var(--good)]" : "bg-[var(--bg-3)]/40 text-[var(--text-3)]"}`}
            >
              {enabled ? "Włączone" : "Wyłączone"}
            </button>
            <Button
              onClick={addNotification}
              variant="outline"
              size="sm"
              className="text-[10px] h-7 border-[var(--line)] bg-[var(--bg-3)]/40 text-[var(--text-2)] hover:bg-[var(--brand)]/10"
            >
              + Test
            </Button>
          </div>
        </div>
        <p className="-mt-2 text-[12px] text-[var(--text-3)]">
          {enabled ? "Powiadomienia włączone" : "Powiadomienia wyłączone"}
        </p>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {notifications.length === 0 ? (
            <div className="text-center py-8 text-[var(--text-3)]">
              <BellOff className="h-12 w-12 mx-auto mb-2 opacity-50" />
              <p className="text-sm">Brak powiadomień</p>
              <p className="text-xs">Włącz powiadomienia, aby otrzymywać alerty</p>
            </div>
          ) : (
            <>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-[var(--text-3)]">Ostatnie powiadomienia</span>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllAsRead}
                    className="text-[10px] text-[var(--brand)] hover:underline"
                  >
                    Oznacz wszystkie jako przeczytane
                  </button>
                )}
              </div>
              {notifications.map((notification) => (
                <div
                  key={notification.id}
                  className={`flex items-start gap-3 rounded-lg border p-3 transition-colors ${getBgColor(notification.type)} ${!notification.read ? "border-l-4 border-l-[var(--brand)]" : ""}`}
                >
                  <div className="mt-0.5">{getIcon(notification.type)}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <div className="text-sm font-semibold text-[var(--text)]">{notification.title}</div>
                      <div className="flex items-center gap-1">
                        {!notification.read && (
                          <button
                            onClick={() => markAsRead(notification.id)}
                            className="text-[10px] text-[var(--brand)] hover:underline"
                          >
                            Oznacz jako przeczytane
                          </button>
                        )}
                        <button
                          onClick={() => deleteNotification(notification.id)}
                          className="text-[10px] text-[var(--text-3)] hover:text-[var(--warn)]"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                    <div className="text-xs text-[var(--text-2)] mt-1">{notification.message}</div>
                    <div className="text-[10px] text-[var(--text-3)] mt-1">
                      {new Date(notification.timestamp).toLocaleString("pl-PL")}
                    </div>
                  </div>
                </div>
              ))}
            </>
          )}
        </div>

        <div className="mt-4 space-y-2">
          <div className="text-[10px] font-semibold text-[var(--text-2)] uppercase tracking-wider mb-2">Ustawienia alertów</div>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-3)]/40">
              <span className="text-xs text-[var(--text-2)]">Cena energii &gt; 400 zł/MWh</span>
              <input type="checkbox" defaultChecked className="h-4 w-4" />
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-3)]/40">
              <span className="text-xs text-[var(--text-2)]">Oszczędność &gt; 1000 zł/rok</span>
              <input type="checkbox" defaultChecked className="h-4 w-4" />
            </div>
            <div className="flex items-center justify-between p-2 rounded-lg bg-[var(--bg-3)]/40">
              <span className="text-xs text-[var(--text-2)]">Zmiana taryfy zalecana</span>
              <input type="checkbox" defaultChecked className="h-4 w-4" />
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
