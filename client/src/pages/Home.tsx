import { useMemo, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sparkles } from "lucide-react";

const IDEA_LAYERS = [
  "Human goals",
  "Domain constraints",
  "AI exploration",
  "Execution plan",
];

export default function Home() {
  const { isAuthenticated } = useAuth();
  const [idea, setIdea] = useState("");

  const layeredIdea = useMemo(() => {
    const cleanedIdea = idea.trim();

    if (!cleanedIdea) {
      return IDEA_LAYERS.map((layer, index) => ({
        title: layer,
        detail: `Layer ${index + 1} is waiting for your idea.`,
      }));
    }

    return [
      {
        title: "Human goals",
        detail: `Define the real outcome for: "${cleanedIdea}".`,
      },
      {
        title: "Domain constraints",
        detail:
          "Capture compliance, timing, budget, and team limitations before generation.",
      },
      {
        title: "AI exploration",
        detail:
          "Generate hybrid options that combine symbolic rules with model creativity.",
      },
      {
        title: "Execution plan",
        detail:
          "Prioritize experiments, owners, and measurable checkpoints for rollout.",
      },
    ];
  }, [idea]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="mx-auto flex w-full max-w-4xl flex-col gap-8 px-6 py-16">
        <section className="space-y-4">
          <p className="text-sm uppercase tracking-wide text-muted-foreground">
            AI Hybrid Composer
          </p>
          <h1 className="text-3xl font-semibold leading-tight md:text-5xl">
            Merge and layer ideas perfectly with an AI hybrid workflow.
          </h1>
          <p className="max-w-3xl text-muted-foreground">
            Start with one concept, then stack strategy, constraints, and
            machine creativity into a single clear direction.
          </p>
        </section>

        <section className="rounded-xl border bg-card p-5">
          <label
            htmlFor="idea-input"
            className="mb-2 block text-sm font-medium text-muted-foreground"
          >
            Your core idea
          </label>
          <div className="flex flex-col gap-3 md:flex-row">
            <Input
              id="idea-input"
              value={idea}
              onChange={(event) => setIdea(event.target.value)}
              placeholder="e.g. Personalized learning coach for schools"
            />
            <Button disabled={!isAuthenticated || !idea.trim()}>
              <Sparkles className="mr-2 h-4 w-4" />
              Layer Idea
            </Button>
          </div>
          {!isAuthenticated ? (
            <p className="mt-2 text-xs text-muted-foreground">
              Sign in to activate idea actions.
            </p>
          ) : null}
        </section>

        <section className="grid gap-4 md:grid-cols-2">
          {layeredIdea.map((layer) => (
            <article
              key={layer.title}
              className="rounded-xl border bg-card/50 p-4 shadow-sm"
            >
              <h2 className="mb-2 text-lg font-medium">{layer.title}</h2>
              <p className="text-sm text-muted-foreground">{layer.detail}</p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
