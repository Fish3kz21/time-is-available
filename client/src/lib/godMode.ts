export type KnowledgeDomain = {
  id: string;
  title: string;
  summary: string;
  capabilities: string[];
  verificationChecklist: string[];
};

export type MissionPlan = {
  objective: string;
  domains: KnowledgeDomain[];
  actionItems: string[];
};

const PHASE_1B_ACTION_ITEMS = [
  "Pin Windows 11 model placement policy: keep quantized GGUF models on NVMe (hot set) and move archives to secondary SSD with checksum verification.",
  "Define performance profiles (latency / balanced / throughput) with explicit context window, batch size, GPU layer offload, and RAM guardrails for each profile.",
  "Wire offline RAG end-to-end: local document watcher -> embedding queue -> vector index refresh -> retrieval smoke test with deterministic fixtures.",
  "Implement a safe command approval loop: classify command risk, require human approval for high-impact actions, and persist signed audit logs for every execution.",
];

export const OFFLINE_AI_KNOWLEDGE_BASE: KnowledgeDomain[] = [
  {
    id: "architecture",
    title: "AI System Architecture",
    summary:
      "Design resilient local-first agents, tool routers, memory lifecycles, and retrieval pipelines.",
    capabilities: [
      "Task decomposition and orchestration",
      "Retrieval-augmented generation with local indexes",
      "Observability, retries, and failure isolation",
    ],
    verificationChecklist: [
      "Every tool call has timeouts and fallback behavior",
      "Critical paths have deterministic test fixtures",
      "State transitions are logged and replayable",
    ],
  },
  {
    id: "evaluation",
    title: "Evaluation & Reliability",
    summary:
      "Turn experimentation into measurable reliability with benchmarks, trace reviews, and guardrails.",
    capabilities: [
      "Golden-set regression testing",
      "Prompt and tool-call scoring rubrics",
      "Hallucination and policy-violation checks",
    ],
    verificationChecklist: [
      "Regression suite passes before release",
      "Failure analysis captures root-cause category",
      "Safety and policy assertions are automated",
    ],
  },
  {
    id: "product",
    title: "Productization & Delivery",
    summary:
      "Ship AI features users trust with clear UX, rollout controls, and operational playbooks.",
    capabilities: [
      "Human-in-the-loop escalation design",
      "Versioned prompt/system-policy management",
      "Rollout strategy with feature flags",
    ],
    verificationChecklist: [
      "Offline mode works without external APIs",
      "Operational runbooks are available to owners",
      "Post-release telemetry is reviewed weekly",
    ],
  },
];

export function normalizeQuery(query: string): string {
  return query.trim().toLowerCase();
}

export function filterKnowledgeDomains(
  domains: KnowledgeDomain[],
  query: string,
): KnowledgeDomain[] {
  const normalizedQuery = normalizeQuery(query);
  if (!normalizedQuery) {
    return domains;
  }

  return domains.filter((domain) => {
    const searchableText = [
      domain.title,
      domain.summary,
      ...domain.capabilities,
      ...domain.verificationChecklist,
    ]
      .join(" ")
      .toLowerCase();

    return searchableText.includes(normalizedQuery);
  });
}

export function buildMissionPlan(
  objective: string,
  domains: KnowledgeDomain[],
): MissionPlan {
  const normalizedObjective = objective.trim() || "Build a dependable offline AI development system";

  const objectiveLower = normalizedObjective.toLowerCase();
  const isPhase1BObjective = objectiveLower.includes("phase 1b");

  const baselineActionItems = domains.flatMap((domain) => [
    `Codify ${domain.title} as repeatable templates and checklists.`,
    `Run verification for ${domain.title}: ${domain.verificationChecklist[0] ?? "(no checklist items)"}.`,
  ]);

  const actionItems = isPhase1BObjective
    ? [...PHASE_1B_ACTION_ITEMS, ...baselineActionItems]
    : baselineActionItems;

  return {
    objective: normalizedObjective,
    domains,
    actionItems,
  };
}
