import { useMemo, useState } from "react";
import { Brain, Gauge, HardDrive, Radar, ShieldCheck, Terminal, Zap } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  OFFLINE_AI_KNOWLEDGE_BASE,
  buildMissionPlan,
  filterKnowledgeDomains,
} from "@/lib/godMode";

const PHASE_1B_HUD_SIGNALS = [
  {
    id: "model-placement",
    label: "Model placement",
    keyword: "model placement",
    icon: HardDrive,
  },
  {
    id: "performance-profiles",
    label: "Performance profiles",
    keyword: "performance profiles",
    icon: Gauge,
  },
  {
    id: "offline-rag",
    label: "Offline RAG wiring",
    keyword: "offline RAG",
    icon: Radar,
  },
  {
    id: "command-approval",
    label: "Command approval",
    keyword: "approval loop",
    icon: Terminal,
  },
] as const;

export default function Home() {
  const [objective, setObjective] = useState(
    "Phase 1B: local AI runtime on Windows 11 (model placement, performance profiles, offline RAG wiring, and safe command approval loop)",
  );
  const [query, setQuery] = useState("");
  const [godModeEnabled, setGodModeEnabled] = useState(true);

  const filteredDomains = useMemo(
    () => filterKnowledgeDomains(OFFLINE_AI_KNOWLEDGE_BASE, query),
    [query],
  );

  const missionPlan = useMemo(
    () => buildMissionPlan(objective, filteredDomains),
    [objective, filteredDomains],
  );
  const phase1bHudStatus = useMemo(() => {
    const actionItemsText = missionPlan.actionItems.join(" ").toLowerCase();

    const signals = PHASE_1B_HUD_SIGNALS.map((signal) => ({
      ...signal,
      active: actionItemsText.includes(signal.keyword.toLowerCase()),
    }));

    const activeSignals = signals.filter((signal) => signal.active).length;

    return {
      signals,
      activeSignals,
      totalSignals: signals.length,
    };
  }, [missionPlan.actionItems]);

  return (
    <main className="min-h-screen bg-background text-foreground p-6 md:p-10">
      <aside className="fixed top-4 right-4 z-40 w-72 rounded-lg border border-primary/40 bg-background/95 p-4 shadow-lg backdrop-blur supports-[backdrop-filter]:bg-background/80">
        <div className="flex items-center justify-between">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Phase 1B HUD
          </p>
          <Badge variant="secondary">
            {phase1bHudStatus.activeSignals}/{phase1bHudStatus.totalSignals}
          </Badge>
        </div>
        <p className="mt-2 text-sm font-medium">
          Local runtime rollout status
        </p>
        <ul className="mt-3 space-y-2">
          {phase1bHudStatus.signals.map((signal) => {
            const Icon = signal.icon;
            return (
              <li
                key={signal.id}
                className="flex items-center justify-between rounded-md border border-border/70 px-2 py-1.5 text-xs"
              >
                <span className="flex items-center gap-2">
                  <Icon className="size-3.5" />
                  {signal.label}
                </span>
                <Badge variant={signal.active ? "default" : "outline"}>
                  {signal.active ? "Active" : "Pending"}
                </Badge>
              </li>
            );
          })}
        </ul>
      </aside>
      <div className="mx-auto max-w-6xl space-y-6">
        <Card className="border-primary/30 shadow-sm">
          <CardHeader className="space-y-4">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <CardTitle className="text-2xl md:text-3xl flex items-center gap-3">
                <Brain className="size-8 text-primary" />
                Offline AI God Mode Console
              </CardTitle>
              <Button
                onClick={() => setGodModeEnabled((previous) => !previous)}
                variant={godModeEnabled ? "default" : "secondary"}
              >
                <Zap className="size-4" />
                {godModeEnabled ? "God Mode Active" : "Enable God Mode"}
              </Button>
            </div>
            <p className="text-sm text-muted-foreground">
              Professional local-first workspace that consolidates architecture,
              evaluation, and shipping workflows with no external dependency.
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-3 md:grid-cols-2">
              <Input
                value={objective}
                onChange={(event) => setObjective(event.target.value)}
                placeholder="Mission objective"
              />
              <Input
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Filter knowledge areas (e.g. regression, rollout)"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge variant="outline">Offline Ready</Badge>
              <Badge variant="outline">Deterministic Checklists</Badge>
              <Badge variant="outline">Test-Covered Utilities</Badge>
            </div>
          </CardContent>
        </Card>

        <section className="grid gap-4 md:grid-cols-3">
          {filteredDomains.map((domain) => (
            <Card key={domain.id} className="h-full">
              <CardHeader>
                <CardTitle className="text-lg">{domain.title}</CardTitle>
                <p className="text-sm text-muted-foreground">{domain.summary}</p>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div>
                  <p className="font-semibold mb-2">Capabilities</p>
                  <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                    {domain.capabilities.map((capability, index) => (
                      <li key={index}>{capability}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <p className="font-semibold mb-2">Verification</p>
                  <ul className="list-disc pl-5 space-y-1 text-muted-foreground">
                    {domain.verificationChecklist.map((item, index) => (
                      <li key={index}>{item}</li>
                    ))}
                  </ul>
                </div>
              </CardContent>
            </Card>
          ))}
        </section>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <ShieldCheck className="size-5 text-emerald-600" />
              Mission Plan
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm">
              <span className="font-semibold">Objective:</span> {missionPlan.objective}
            </p>
            {godModeEnabled ? (
              <ol className="list-decimal pl-5 text-sm space-y-2 text-muted-foreground">
                {missionPlan.actionItems.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ol>
            ) : (
              <p className="text-sm text-muted-foreground">
                God Mode is disabled. Enable it to render your offline execution plan.
              </p>
            )}
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
