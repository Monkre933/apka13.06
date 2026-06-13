import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { MessageSquare, X, Send, Sparkles, Minimize2, Maximize2 } from "lucide-react";

interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: number;
}

interface AiChatWidgetProps {
  onNavigate?: (tab: string, elementId?: string) => void;
}

export function AiChatWidget({ onNavigate }: AiChatWidgetProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "1",
      role: "assistant",
      content: "Cześć! Jestem Twoim asystentem energetycznym. Mogę Ci pomóc znaleźć potrzebne funkcje, wyjaśnić jak działają poszczególne moduły lub przeprowadzić Cię przez aplikację. W czym mogę pomóc?",
      timestamp: Date.now(),
    },
  ]);
  const [input, setInput] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Load messages from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("aiChatHistory");
    if (saved) {
      try {
        setMessages(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load chat history:", e);
      }
    }
  }, []);

  // Save messages to localStorage
  useEffect(() => {
    localStorage.setItem("aiChatHistory", JSON.stringify(messages));
  }, [messages]);

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const generateResponse = (question: string): { content: string; action?: { tab: string; elementId?: string } } => {
    const lowerQuestion = question.toLowerCase();

    // Navigation commands
    if (lowerQuestion.includes("tge") || lowerQuestion.includes("spot") || lowerQuestion.includes("cena spot")) {
      return {
        content: "Przenoszę Cię do modułu TGE SPOT, gdzie znajdziesz symulację cen spot.",
        action: { tab: "tge" },
      };
    }

    if (lowerQuestion.includes("taryfa") || lowerQuestion.includes("osd") || lowerQuestion.includes("dystrybucja")) {
      return {
        content: "Przenoszę Cię do modułu Taryfy OSD, gdzie możesz zoptymalizować koszty dystrybucji.",
        action: { tab: "osd" },
      };
    }

    if (lowerQuestion.includes("mocowa") || lowerQuestion.includes("opłata mocowa")) {
      return {
        content: "Przenoszę Cię do modułu Opłata mocowa.",
        action: { tab: "capacity" },
      };
    }

    if (lowerQuestion.includes("moc bierna") || lowerQuestion.includes("reaktywna")) {
      return {
        content: "Przenoszę Cię do modułu Moc bierna.",
        action: { tab: "power" },
      };
    }

    if (lowerQuestion.includes("demaskator") || lowerQuestion.includes("maskowanie")) {
      return {
        content: "Przenoszę Cię do modułu Demaskator cen.",
        action: { tab: "price" },
      };
    }

    if (lowerQuestion.includes("audyt") || lowerQuestion.includes("analiza")) {
      return {
        content: "Przenoszę Cię do modułu Audyt energetyczny.",
        action: { tab: "audit" },
      };
    }

    if (lowerQuestion.includes("multi-site") || lowerQuestion.includes("wiele lokalizacji") || lowerQuestion.includes("wiele miejsc")) {
      return {
        content: "Przenoszę Cię do modułu Multi-site, gdzie możesz porównać koszty dla wielu lokalizacji.",
        action: { tab: "multisite" },
      };
    }

    if (lowerQuestion.includes("trend") || lowerQuestion.includes("historia cen") || lowerQuestion.includes("wykres")) {
      return {
        content: "Przenoszę Cię do modułu Trendy cenowe.",
        action: { tab: "trends" },
      };
    }

    if (lowerQuestion.includes("historia") || lowerQuestion.includes("zmiany taryf")) {
      return {
        content: "Przenoszę Cię do modułu Historia zmian taryf.",
        action: { tab: "history" },
      };
    }

    if (lowerQuestion.includes("porównanie") || lowerQuestion.includes("osd") || lowerQuestion.includes("operator")) {
      return {
        content: "Przenoszę Cię do modułu Porównanie operatorów OSD.",
        action: { tab: "compare" },
      };
    }

    if (lowerQuestion.includes("pv") || lowerQuestion.includes("fotowoltaika") || lowerQuestion.includes("solar")) {
      return {
        content: "Przenoszę Cię do modułu Kalkulator ROI fotowoltaiki.",
        action: { tab: "pv" },
      };
    }

    if (lowerQuestion.includes("symulacja") || lowerQuestion.includes("jak zrobić") || lowerQuestion.includes("gdzie")) {
      return {
        content: "W której zakładce chcesz przeprowadzić symulację? Mogę Cię przeprowadzić przez: TGE SPOT (ceny spot), Taryfy OSD (dystrybucja), Opłata mocowa, Moc bierna, lub Demaskator cen.",
      };
    }

    if (lowerQuestion.includes("pomoc") || lowerQuestion.includes("co umiesz") || lowerQuestion.includes("funkcje")) {
      return {
        content: "Mogę Cię przeprowadzić przez wszystkie moduły aplikacji:\n\n• ✨ Audyt - kompleksowa analiza zużycia\n• ⚡ TGE SPOT - symulacja cen spot\n• 📊 Taryfy OSD - optymalizacja dystrybucji\n• 🏢 Multi-site - porównanie wielu lokalizacji\n• 📈 Trendy - historia cen\n• 📜 Historia - zmiany taryf\n• 🔀 Porównanie OSD - porównanie operatorów\n• ☀️ PV ROI - kalkulator fotowoltaiki\n• 📈 Opłata mocowa\n• 🔧 Moc bierna\n• 🛡️ Demaskator cen\n\nWpisz nazwę modułu, a Cię tam przeniosę!",
      };
    }

    // Default response
    return {
      content: "Rozumiem, że potrzebujesz pomocy. Mogę Cię przeprowadzić przez dowolny moduł aplikacji. Wpisz nazwę funkcji, której szukasz (np. \"tge spot\", \"taryfy\", \"mocowa\", \"audyt\"), a Cię tam przeniosę.",
    };
  };

  const handleSend = () => {
    if (!input.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: "user",
      content: input.trim(),
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput("");

    const response = generateResponse(input.trim());
    
    setTimeout(() => {
      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: response.content,
        timestamp: Date.now(),
      };
      setMessages((prev) => [...prev, assistantMessage]);

      // Execute navigation action if provided
      if (response.action && onNavigate) {
        setTimeout(() => {
          onNavigate(response.action.tab, response.action.elementId);
        }, 500);
      }
    }, 300);
  };

  const quickActions = [
    { label: "TGE SPOT", tab: "tge" },
    { label: "Taryfy OSD", tab: "osd" },
    { label: "Audyt", tab: "audit" },
    { label: "Multi-site", tab: "multisite" },
  ];

  return (
    <>
      {/* Floating button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-6 right-6 z-50 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--brand)] text-white shadow-lg hover:bg-[var(--brand)]/90 transition-all hover:scale-110"
        >
          <MessageSquare className="h-6 w-6" />
        </button>
      )}

      {/* Chat widget */}
      {isOpen && (
        <div className="fixed bottom-6 right-6 z-50 w-[380px] max-w-[calc(100vw-2rem)] shadow-2xl">
          <Card className="bg-[var(--bg-2)]/95 backdrop-blur border-[var(--line)]">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-3">
              <CardTitle className="text-sm font-semibold text-[var(--text)] flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[var(--brand)]" />
                Asystent AI
              </CardTitle>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsMinimized(!isMinimized)}
                  className="h-7 w-7 p-0"
                >
                  {isMinimized ? <Maximize2 className="h-4 w-4" /> : <Minimize2 className="h-4 w-4" />}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsOpen(false)}
                  className="h-7 w-7 p-0"
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </CardHeader>
            {!isMinimized && (
              <CardContent className="p-3">
                <div className="mb-3 max-h-[300px] overflow-y-auto space-y-3">
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex gap-2 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] rounded-lg px-3 py-2 text-sm whitespace-pre-wrap ${
                          msg.role === "user"
                            ? "bg-[var(--brand)] text-white"
                            : "bg-[var(--bg-3)]/40 text-[var(--text)]"
                        }`}
                      >
                        {msg.content}
                      </div>
                    </div>
                  ))}
                  <div ref={messagesEndRef} />
                </div>

                <div className="mb-3 flex flex-wrap gap-1">
                  {quickActions.map((action) => (
                    <Button
                      key={action.tab}
                      variant="outline"
                      size="sm"
                      onClick={() => {
                        setInput(action.label);
                        handleSend();
                      }}
                      className="text-[10px] h-6 border-[var(--line)] bg-[var(--bg-3)]/40 text-[var(--text-2)] hover:bg-[var(--brand)]/10"
                    >
                      {action.label}
                    </Button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <Input
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && handleSend()}
                    placeholder="Zadaj pytanie..."
                    className="bg-[var(--bg-3)]/40 border-[var(--line)] text-[var(--text)] text-sm"
                  />
                  <Button
                    onClick={handleSend}
                    disabled={!input.trim()}
                    className="bg-[var(--brand)] text-white hover:bg-[var(--brand)]/90"
                  >
                    <Send className="h-4 w-4" />
                  </Button>
                </div>
              </CardContent>
            )}
          </Card>
        </div>
      )}
    </>
  );
}
