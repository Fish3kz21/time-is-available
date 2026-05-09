import { spawn } from "node:child_process";

type CheckResult = {
  command: string;
  code: number;
  output: string;
};

type RunnerConfig = {
  maxPasses: number;
  workspaceRoot: string;
};

type LayerName = "layer-1-scan" | "layer-2-diagnose" | "layer-3-repair" | "layer-4-verify";

type RepairPlan = {
  reason: "type" | "test" | "style" | "unknown";
  commands: Array<[string, string[]]>;
};

const DEFAULT_MAX_PASSES = Number(process.env.AI_OS_MAX_PASSES ?? "3");
const CORE_COMMANDS: Array<[string, string[]]> = [
  ["npm", ["run", "check"]],
  ["npm", ["test"]],
];

function parseMaxPasses(input: number): number {
  if (!Number.isFinite(input) || input < 1) {
    return 1;
  }

  return Math.floor(input);
}

function getRunnerConfig(): RunnerConfig {
  return {
    maxPasses: parseMaxPasses(DEFAULT_MAX_PASSES),
    workspaceRoot: process.cwd(),
  };
}

function hasAnyFailure(results: CheckResult[]): boolean {
  return results.some((result) => result.code !== 0);
}

function detectRepairReason(results: CheckResult[]): RepairPlan["reason"] {
  const combinedOutput = results.map((result) => result.output).join("\n").toLowerCase();

  if (combinedOutput.includes("prettier") || combinedOutput.includes("format")) {
    return "style";
  }

  if (combinedOutput.includes("error ts") || combinedOutput.includes("tsc") || combinedOutput.includes("typescript")) {
    return "type";
  }

  if (combinedOutput.includes("vitest") || combinedOutput.includes("test")) {
    return "test";
  }

  return "unknown";
}

function buildRepairPlan(results: CheckResult[]): RepairPlan {
  const reason = detectRepairReason(results);

  const commands: RepairPlan["commands"] = [["npm", ["run", "format"]]];

  if (reason === "test") {
    commands.push(["npm", ["test"]]);
  }

  if (reason === "type") {
    commands.push(["npm", ["run", "check"]]);
  }

  return { reason, commands };
}

function printLayerHeader(layer: LayerName): void {
  console.log(`\n[${layer}]`);
}

function runCommand(command: string, args: string[]): Promise<CheckResult> {
  return new Promise((resolve) => {
    const child = spawn(command, args, {
      cwd: process.cwd(),
      env: process.env,
      shell: false,
    });

    let output = "";

    child.stdout.on("data", (data) => {
      const text = data.toString();
      output += text;
      process.stdout.write(text);
    });

    child.stderr.on("data", (data) => {
      const text = data.toString();
      output += text;
      process.stderr.write(text);
    });

    child.on("close", (code) => {
      resolve({
        command: [command, ...args].join(" "),
        code: code ?? 1,
        output,
      });
    });
  });
}

async function runCommands(commands: Array<[string, string[]]>): Promise<CheckResult[]> {
  const results: CheckResult[] = [];

  for (const [command, args] of commands) {
    const result = await runCommand(command, args);
    results.push(result);

    if (result.code !== 0) {
      break;
    }
  }

  return results;
}

function summarizeRun(pass: number, results: CheckResult[]): void {
  console.log(`\n=== AI Operating System Pass ${pass} Summary ===`);

  for (const result of results) {
    const status = result.code === 0 ? "PASS" : "FAIL";
    console.log(`${status}: ${result.command}`);
  }
}

export async function runAiOperatingSystem(config = getRunnerConfig()): Promise<number> {
  console.log(`AI Operating System started in ${config.workspaceRoot}`);
  console.log(`Max passes: ${config.maxPasses}`);
  console.log("Flow: merge all 4 layers -> scan, diagnose, repair, verify\n");

  for (let pass = 1; pass <= config.maxPasses; pass += 1) {
    console.log(`\n--- Pass ${pass}/${config.maxPasses} ---`);

    printLayerHeader("layer-1-scan");
    const scanResults = await runCommands(CORE_COMMANDS);
    summarizeRun(pass, scanResults);

    if (!hasAnyFailure(scanResults)) {
      console.log("\nAll checks passed during scan. AI Operating System is stable.\n");
      return 0;
    }

    printLayerHeader("layer-2-diagnose");
    const plan = buildRepairPlan(scanResults);
    console.log(`Detected failure type: ${plan.reason}`);
    console.log(`Repair commands: ${plan.commands.map(([cmd, args]) => [cmd, ...args].join(" ")).join(" -> ")}`);

    printLayerHeader("layer-3-repair");
    const repairResults = await runCommands(plan.commands);
    if (hasAnyFailure(repairResults)) {
      console.error("Repair command failed; stopping early.");
      return 1;
    }

    printLayerHeader("layer-4-verify");
    const verifyResults = await runCommands(CORE_COMMANDS);
    summarizeRun(pass, verifyResults);

    if (!hasAnyFailure(verifyResults)) {
      console.log("\nVerification passed after repair. AI Operating System recovered successfully.\n");
      return 0;
    }
  }

  console.error("\nChecks still failing after maximum passes. Manual investigation required.\n");
  return 1;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  runAiOperatingSystem()
    .then((exitCode) => {
      process.exitCode = exitCode;
    })
    .catch((error: unknown) => {
      console.error("AI Operating System crashed with an unexpected error.", error);
      process.exitCode = 1;
    });
}

export { buildRepairPlan, hasAnyFailure, parseMaxPasses };
