import { useMemo, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { getLoginUrl } from "@/const";
import {
  ArrowRight,
  Bot,
  Brain,
  CalendarCheck,
  CalendarClock,
  CheckCircle2,
  Clock3,
  Database,
  PlayCircle,
  Plus,
  ShieldCheck,
  Sparkles,
  Target,
  Workflow,
  Zap,
} from "lucide-react";

type AppStatus = "Ready" | "Running" | "Draft";
type QueueState = "queued" | "running" | "scheduled" | "done";
type FocusMode = "Build" | "Research" | "Ship";

type OperatingApp = {
  name: string;
  description: string;
  status: AppStatus;
  impact: string;
};

type QueueItem = {
  title: string;
  eta: string;
  state: QueueState;
};

const operatingSystemApps: OperatingApp[] = [
  {
    name: "Mission Planner",
    description: "Transforms long-term goals into weekly execution plans and daily action queues.",
    status: "Running",
    impact: "4 goals actively tracked",
  },
  {
    name: "Research Copilot",
    description: "Summarizes papers, extracts hypotheses, and drafts experiment proposals.",
    status: "Ready",
    impact: "12 new insights this week",
  },
  {
    name: "Automation Studio",
    description: "Build no-code automations that trigger prompts, APIs, and notifications.",
    status: "Draft",
    impact: "2 automations pending publish",
  },
];

const initialRituals = [
  "08:30 • Planning sync with Strategist",
  "13:00 • Deep-work co-pilot execution block",
  "17:30 • Reflection, metrics review, memory save",
];

const initialQueue: QueueItem[] = [
  { title: "Generate sprint brief", eta: "2 min", state: "queued" },
  { title: "Summarize new arXiv papers", eta: "6 min", state: "running" },
  { title: "Publish end-of-day report", eta: "18 min", state: "scheduled" },
];

const statusStyles: Record<AppStatus, string> = {
  Ready: "border-emerald-500/40 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300",
  Running: "border-blue-500/40 bg-blue-500/5 text-blue-700 dark:text-blue-300",
  Draft: "border-amber-500/40 bg-amber-500/5 text-amber-700 dark:text-amber-300",
};

const queueStyles: Record<QueueState, string> = {
  queued: "border-slate-500/30 bg-slate-500/5 text-slate-700 dark:text-slate-300",
  running: "border-blue-500/40 bg-blue-500/5 text-blue-700 dark:text-blue-300",
  scheduled: "border-violet-500/40 bg-violet-500/5 text-violet-700 dark:text-violet-300",
  done: "border-emerald-500/40 bg-emerald-500/5 text-emerald-700 dark:text-emerald-300",
};

export default function Home() {
  const { user, loading, isAuthenticated, logout } = useAuth();

  const [focusMode, setFocusMode] = useState<FocusMode>("Build");
  const [objectives, setObjectives] = useState([
    "Ship autonomous research loop",
    "Hit 90% weekly ritual compliance",
    "Reduce context switching overhead",
  ]);
  const [objectiveDraft, setObjectiveDraft] = useState("");
  const [commandQueue, setCommandQueue] = useState<QueueItem[]>(initialQueue);
  const [ritualCompletion, setRitualCompletion] = useState<boolean[]>(initialRituals.map((_, index) => index === 0));

  const completionRate = useMemo(() => {
    const completeRituals = ritualCompletion.filter(Boolean).length;
    return Math.round((completeRituals / ritualCompletion.length) * 100);
  }, [ritualCompletion]);

  const completedObjectives = useMemo(() => Math.max(1, Math.floor(objectives.length * 0.66)), [objectives.length]);

  const runNextCommand = () => {
    setCommandQueue((current) => {
      const runningIndex = current.findIndex((item) => item.state === "running");
      const queuedIndex = current.findIndex((item) => item.state === "queued");
      const next = [...current];

      if (runningIndex >= 0) {
        next[runningIndex] = { ...next[runningIndex], state: "done", eta: "Complete" };
      }
      if (queuedIndex >= 0) {
        next[queuedIndex] = { ...next[queuedIndex], state: "running" };
      }

      return next;
    });
  };

  const addObjective = () => {
    const trimmed = objectiveDraft.trim();
    if (!trimmed) return;

    setObjectives((current) => [trimmed, ...current]);
    setObjectiveDraft("");
  };

  if (loading) {
    return (
      <div className="grid min-h-screen place-items-center text-muted-foreground">
        <p>Booting your AI Operating System…</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-background via-background to-muted/30">
      <main className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 md:px-6 md:py-10">
        <section className="rounded-2xl border bg-card/95 p-6 shadow-sm md:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Badge variant="secondary" className="gap-1">
              <Sparkles className="h-3.5 w-3.5" /> AI OS • Adaptive Mode
            </Badge>
            {isAuthenticated ? (
              <div className="flex items-center gap-2">
                <Button variant="outline" onClick={logout}>
                  Logout
                </Button>
                <Button>
                  Open Command Center
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </div>
            ) : (
              <Button asChild>
                <a href={getLoginUrl()}>Sign in to initialize workspace</a>
              </Button>
            )}
          </div>

          <h1 className="mt-4 text-3xl font-semibold tracking-tight md:text-4xl">
            {isAuthenticated
              ? `Welcome back${user?.name ? `, ${user.name}` : ""}. Your AI team is aligned.`
              : "Build your AI Operating System, not just another chat."}
          </h1>
          <p className="mt-3 max-w-3xl text-muted-foreground">
            Upgrade from a dashboard to a living control plane: set focus mode, capture goals, execute queued commands, and maintain ritual consistency.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {(["Build", "Research", "Ship"] as FocusMode[]).map((mode) => (
              <Button key={mode} variant={focusMode === mode ? "default" : "outline"} onClick={() => setFocusMode(mode)}>
                <Zap className="h-4 w-4" />
                {mode} mode
              </Button>
            ))}
          </div>

          <div className="mt-6 grid gap-4 md:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Execution momentum</CardDescription>
                <CardTitle className="text-base">{completionRate}% complete</CardTitle>
              </CardHeader>
              <CardContent>
                <Progress value={completionRate} aria-label={`Execution momentum ${completionRate} percent`} />
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Copilots online</CardDescription>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Bot className="h-4 w-4" /> 4 agents active
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">Strategist, Researcher, Operator, Reviewer.</CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Memory graph</CardDescription>
                <CardTitle className="flex items-center gap-2 text-base">
                  <Database className="h-4 w-4" /> 1,248 nodes
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">Last sync completed 2 minutes ago.</CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-2">
                <CardDescription>System reliability</CardDescription>
                <CardTitle className="flex items-center gap-2 text-base">
                  <ShieldCheck className="h-4 w-4" /> Stable
                </CardTitle>
              </CardHeader>
              <CardContent className="text-xs text-muted-foreground">Mode: {focusMode}. No failed jobs in 24 hours.</CardContent>
            </Card>
          </div>
        </section>

        <section className="grid gap-4 lg:grid-cols-[2fr_1fr]">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Target className="h-5 w-5" /> Workbench
              </CardTitle>
              <CardDescription>Operate across horizons without losing context.</CardDescription>
            </CardHeader>
            <CardContent>
              <Tabs defaultValue="today" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                  <TabsTrigger value="today">Today</TabsTrigger>
                  <TabsTrigger value="week">This Week</TabsTrigger>
                  <TabsTrigger value="system">System</TabsTrigger>
                </TabsList>

                <TabsContent value="today" className="space-y-3 pt-4">
                  <div className="rounded-lg border p-3">
                    <p className="font-medium">Top priority stack</p>
                    <p className="text-sm text-muted-foreground">
                      {completedObjectives} of {objectives.length} objectives currently on track.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <Input
                      placeholder="Add a new objective"
                      value={objectiveDraft}
                      onChange={(event) => setObjectiveDraft(event.target.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") addObjective();
                      }}
                    />
                    <Button onClick={addObjective}>
                      <Plus className="h-4 w-4" />
                      Add
                    </Button>
                  </div>
                  <div className="space-y-2">
                    {objectives.slice(0, 4).map((objective) => (
                      <div key={objective} className="rounded-lg border p-3 text-sm">
                        {objective}
                      </div>
                    ))}
                  </div>
                </TabsContent>

                <TabsContent value="week" className="space-y-3 pt-4">
                  <div className="rounded-lg border p-3 text-sm">
                    <p className="font-medium">Weekly focus mode: {focusMode}</p>
                    <p className="text-muted-foreground">Current risk: context switching between product and research tracks.</p>
                  </div>
                  <Button variant="outline" className="w-full justify-between">
                    Open weekly planning board
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </TabsContent>

                <TabsContent value="system" className="space-y-3 pt-4">
                  <div className="rounded-lg border p-3 text-sm">
                    <p className="font-medium">Automation health: 93%</p>
                    <p className="text-muted-foreground">One workflow waiting on API credential refresh.</p>
                  </div>
                  <Button variant="outline" className="w-full justify-between">
                    Open integration settings
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Workflow className="h-5 w-5" /> Command Queue
              </CardTitle>
              <CardDescription>Live orchestration timeline.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {commandQueue.map((job) => (
                <div key={job.title} className="rounded-lg border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium">{job.title}</p>
                    <Badge variant="outline" className={queueStyles[job.state]}>
                      {job.state}
                    </Badge>
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">ETA {job.eta}</p>
                </div>
              ))}
              <Separator />
              <Button className="w-full justify-between" onClick={runNextCommand}>
                Run next command
                <PlayCircle className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <Brain className="h-5 w-5" /> Installed AI Apps
              </CardTitle>
              <CardDescription>Composable modules for planning, research, and automation.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {operatingSystemApps.map((app) => (
                <div key={app.name} className="rounded-lg border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-medium">{app.name}</p>
                    <Badge variant="outline" className={statusStyles[app.status]}>
                      {app.status}
                    </Badge>
                  </div>
                  <p className="mt-1 text-sm text-muted-foreground">{app.description}</p>
                  <p className="mt-2 text-xs text-muted-foreground">{app.impact}</p>
                </div>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-lg">
                <CalendarClock className="h-5 w-5" /> Daily Operating Rituals
              </CardTitle>
              <CardDescription>Routines that keep your AI OS adaptive and aligned.</CardDescription>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3 text-sm">
                {initialRituals.map((ritual, index) => (
                  <li key={ritual} className="flex items-center gap-3 rounded-md border p-3">
                    <Checkbox
                      checked={ritualCompletion[index]}
                      onCheckedChange={(checked) => {
                        setRitualCompletion((current) => {
                          const next = [...current];
                          next[index] = Boolean(checked);
                          return next;
                        });
                      }}
                      aria-label={`Mark ritual ${ritual} complete`}
                    />
                    <span>{ritual}</span>
                  </li>
                ))}
              </ul>
              <Separator className="my-4" />
              <div className="rounded-lg border bg-muted/40 p-3 text-xs text-muted-foreground">
                <p className="flex items-center gap-2 font-medium text-foreground">
                  <CheckCircle2 className="h-4 w-4" /> Today: {ritualCompletion.filter(Boolean).length} of {initialRituals.length} rituals complete
                </p>
                <p className="mt-1">Next checkpoint at 17:30 UTC. Keep the streak alive.</p>
              </div>
              <Button className="mt-4 w-full justify-between">
                <CalendarCheck className="h-4 w-4" /> Open ritual checklist
                <ArrowRight className="h-4 w-4" />
              </Button>
            </CardContent>
          </Card>
        </section>
      </main>
    </div>
  );
}
