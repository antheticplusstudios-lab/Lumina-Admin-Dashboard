import { createFileRoute } from "@tanstack/react-router";
import { PageHeader, PanelCard } from "@/components/dashboard/PanelCard";
import { Send, Search } from "lucide-react";
import { useState, useRef, useEffect } from "react";

export const Route = createFileRoute("/_app/messages")({
  component: MessagesPage,
});

type Message = { id: number; text: string; from: "me" | "them"; time: string };

const THREADS = [
  {
    name: "Sophia Chen",
    subtitle: "VIP customer · sophia@acme.io",
    last: "Thanks — I just upgraded our plan. Any onboarding sessions?",
    time: "2m",
    unread: true,
  },
  {
    name: "Marcus Field",
    subtitle: "Pro customer · marcus@beam.co",
    last: "Can you confirm the invoice for May?",
    time: "1h",
    unread: true,
  },
  {
    name: "Aiko Tanaka",
    subtitle: "VIP customer · aiko@kibo.jp",
    last: "We love the new analytics view. Beautiful work.",
    time: "3h",
    unread: false,
  },
  {
    name: "David Okafor",
    subtitle: "New customer · david@quark.io",
    last: "Need a refund on order #A2-9818 please.",
    time: "1d",
    unread: true,
  },
  {
    name: "Elena Rossi",
    subtitle: "VIP customer · elena@vela.it",
    last: "Sending across the signed contract today.",
    time: "2d",
    unread: false,
  },
];

const INIT_CONVERSATIONS: Map<number, Message[]> = new Map([
  [
    0,
    [
      { id: 1, text: "Hi! Just wanted to say the new dashboard is incredible.", from: "them", time: "3h ago" },
      { id: 2, text: "Thanks — I just upgraded our plan. Any onboarding sessions?", from: "them", time: "2m ago" },
      {
        id: 3,
        text: "Hey Sophia! So glad you're enjoying it. Onboarding is every Tue & Thu — I'll send the calendar link.",
        from: "me",
        time: "1m ago",
      },
    ],
  ],
  [1, [{ id: 1, text: "Can you confirm the invoice for May?", from: "them", time: "1h ago" }]],
  [2, [{ id: 1, text: "We love the new analytics view. Beautiful work.", from: "them", time: "3h ago" }]],
  [3, [{ id: 1, text: "Need a refund on order #A2-9818 please.", from: "them", time: "1d ago" }]],
  [4, [{ id: 1, text: "Sending across the signed contract today.", from: "them", time: "2d ago" }]],
]);

const initials = (n: string) =>
  n
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("");

function MessagesPage() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [conversations, setConversations] = useState<Map<number, Message[]>>(INIT_CONVERSATIONS);
  const [reply, setReply] = useState("");
  const [searchQ, setSearchQ] = useState("");
  const [unread, setUnread] = useState<Set<number>>(
    new Set(THREADS.map((t, i) => (t.unread ? i : -1)).filter((i) => i >= 0)),
  );
  const bottomRef = useRef<HTMLDivElement>(null);

  const messages = conversations.get(activeIndex) ?? [];
  const activeThread = THREADS[activeIndex];

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, activeIndex]);

  const openThread = (i: number) => {
    setActiveIndex(i);
    setUnread((prev) => {
      const next = new Set(prev);
      next.delete(i);
      return next;
    });
  };

  const sendMessage = () => {
    const text = reply.trim();
    if (!text) return;
    const newMsg: Message = {
      id: Date.now(),
      text,
      from: "me",
      time: "Just now",
    };
    setConversations((prev) => {
      const next = new Map(prev);
      next.set(activeIndex, [...(prev.get(activeIndex) ?? []), newMsg]);
      return next;
    });
    setReply("");
  };

  const filteredThreads = THREADS.filter(
    (t) =>
      !searchQ ||
      t.name.toLowerCase().includes(searchQ.toLowerCase()) ||
      t.last.toLowerCase().includes(searchQ.toLowerCase()),
  );

  return (
    <>
      <PageHeader title="Messages" description="Stay in touch with customers and your team." />

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] xl:grid-cols-[360px_1fr] gap-4 h-[calc(100vh-12rem)] min-h-[520px]">
        {/* Inbox panel */}
        <PanelCard
          title="Inbox"
          subtitle={`${unread.size > 0 ? `${unread.size} unread` : "All caught up"}`}
          className="flex flex-col overflow-hidden"
        >
          {/* Search */}
          <div className="flex items-center gap-2 h-9 px-3 rounded-lg bg-muted/60 border border-transparent focus-within:border-ring mb-3 transition-base">
            <Search className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
            <input
              value={searchQ}
              onChange={(e) => setSearchQ(e.target.value)}
              placeholder="Search messages…"
              className="bg-transparent outline-none text-xs flex-1 placeholder:text-muted-foreground"
            />
          </div>

          <ul className="-mx-2 flex-1 overflow-y-auto">
            {filteredThreads.map((t, i) => {
              const realIndex = THREADS.indexOf(t);
              const isActive = realIndex === activeIndex;
              const isUnread = unread.has(realIndex);
              return (
                <li key={t.name}>
                  <button
                    onClick={() => openThread(realIndex)}
                    className={`w-full text-left flex items-start gap-3 px-2 py-2.5 rounded-lg transition-base animate-float-up ${
                      isActive ? "bg-primary/10 border border-primary/20" : "hover:bg-muted/60"
                    }`}
                    style={{ animationDelay: `${i * 40}ms` }}
                  >
                    <div className="relative shrink-0">
                      <div
                        className={`h-10 w-10 rounded-xl grid place-items-center text-xs font-bold ${
                          isActive
                            ? "bg-gradient-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {initials(t.name)}
                      </div>
                      {isUnread && (
                        <span className="absolute -top-0.5 -right-0.5 h-2.5 w-2.5 rounded-full bg-primary border-2 border-card" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className={`text-sm truncate ${isUnread ? "font-semibold" : "font-medium"}`}>
                          {t.name}
                        </span>
                        <span className="text-[10px] text-muted-foreground shrink-0">{t.time}</span>
                      </div>
                      <div className={`text-xs truncate ${isUnread ? "text-foreground" : "text-muted-foreground"}`}>
                        {t.last}
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
            {filteredThreads.length === 0 && (
              <li className="py-8 text-center text-sm text-muted-foreground">No messages found</li>
            )}
          </ul>
        </PanelCard>

        {/* Conversation panel */}
        <PanelCard
          title={activeThread.name}
          subtitle={activeThread.subtitle}
          className="flex flex-col overflow-hidden"
        >
          {/* Messages */}
          <div className="flex-1 overflow-y-auto space-y-3 pr-1 min-h-0">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex ${m.from === "me" ? "justify-end" : "justify-start"}`}
              >
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${
                    m.from === "me"
                      ? "bg-gradient-primary text-primary-foreground rounded-br-sm"
                      : "bg-muted text-foreground rounded-bl-sm"
                  }`}
                >
                  <p>{m.text}</p>
                  <p
                    className={`text-[10px] mt-1 ${
                      m.from === "me" ? "text-primary-foreground/70" : "text-muted-foreground"
                    }`}
                  >
                    {m.time}
                  </p>
                </div>
              </div>
            ))}
            {messages.length === 0 && (
              <div className="flex-1 flex items-center justify-center py-12">
                <p className="text-sm text-muted-foreground">No messages yet. Say hello!</p>
              </div>
            )}
            <div ref={bottomRef} />
          </div>

          {/* Reply bar */}
          <div className="flex items-center gap-2 border-t border-border pt-3 mt-3">
            <input
              value={reply}
              onChange={(e) => setReply(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  sendMessage();
                }
              }}
              placeholder={`Reply to ${activeThread.name}…`}
              className="flex-1 h-10 px-3 rounded-lg bg-muted/60 outline-none focus:bg-card border border-transparent focus:border-ring transition-base text-sm"
            />
            <button
              onClick={sendMessage}
              disabled={!reply.trim()}
              className="h-10 w-10 grid place-items-center rounded-lg bg-gradient-primary text-primary-foreground shadow-glow hover:opacity-95 transition-base disabled:opacity-40 disabled:cursor-not-allowed"
              aria-label="Send"
            >
              <Send className="h-4 w-4" />
            </button>
          </div>
        </PanelCard>
      </div>
    </>
  );
}
