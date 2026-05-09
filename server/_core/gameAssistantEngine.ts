import { randomUUID } from "crypto";
import type {
  CoachingSuggestion,
  EventType,
  InputEvent,
  LearningProfile,
  StartSessionInput,
  TelemetryEvent,
} from "@shared/gameAssistant";

type SessionState = {
  id: string;
  startedAt: number;
  config: StartSessionInput;
  telemetryEvents: TelemetryEvent[];
  inputEvents: InputEvent[];
  counters: Record<EventType, number>;
  lastSuggestion?: CoachingSuggestion;
};

const DEFAULT_PROFILE: LearningProfile = {
  sessionCount: 0,
  aggressiveScore: 0.5,
  survivalScore: 0.5,
  objectiveScore: 0.5,
};

export class GameAssistantEngine {
  private sessions = new Map<string, SessionState>();
  private learningProfiles = new Map<string, LearningProfile>();

  startSession(input: StartSessionInput): SessionState {
    const id = randomUUID();
    const session: SessionState = {
      id,
      startedAt: Date.now(),
      config: input,
      telemetryEvents: [],
      inputEvents: [],
      counters: {
        kill: 0,
        death: 0,
        assist: 0,
        item_purchase: 0,
        objective: 0,
        damage_taken: 0,
        ability_used: 0,
        positioning_risk: 0,
        other: 0,
      },
    };
    this.sessions.set(id, session);

    if (!this.learningProfiles.has(input.userId)) {
      this.learningProfiles.set(input.userId, { ...DEFAULT_PROFILE });
    }

    return session;
  }

  ingestTelemetry(sessionId: string, event: TelemetryEvent): SessionState {
    const session = this.requireSession(sessionId);
    session.telemetryEvents.push(event);
    session.counters[event.eventType] += 1;
    session.lastSuggestion = this.generateSuggestion(session, event.t);
    return session;
  }

  ingestInput(sessionId: string, event: InputEvent): SessionState {
    const session = this.requireSession(sessionId);
    session.inputEvents.push(event);
    return session;
  }

  getLiveState(sessionId: string) {
    const session = this.requireSession(sessionId);
    const profile = this.learningProfiles.get(session.config.userId) ?? { ...DEFAULT_PROFILE };

    return {
      sessionId: session.id,
      startedAt: session.startedAt,
      counters: session.counters,
      recentInputs: session.inputEvents.slice(-12),
      lastSuggestion: session.lastSuggestion,
      profile,
    };
  }

  endSession(sessionId: string) {
    const session = this.requireSession(sessionId);
    const profile = this.learningProfiles.get(session.config.userId) ?? { ...DEFAULT_PROFILE };

    const deaths = session.counters.death;
    const kills = session.counters.kill;
    const objectives = session.counters.objective;

    const nextProfile: LearningProfile = {
      sessionCount: profile.sessionCount + 1,
      aggressiveScore: this.blend(profile.aggressiveScore, kills > deaths ? 0.75 : 0.45),
      survivalScore: this.blend(profile.survivalScore, deaths <= 3 ? 0.8 : 0.4),
      objectiveScore: this.blend(profile.objectiveScore, objectives >= 3 ? 0.8 : 0.45),
    };

    this.learningProfiles.set(session.config.userId, nextProfile);

    return {
      sessionId,
      finalCounters: session.counters,
      profile: nextProfile,
      nextFocus: this.nextFocus(nextProfile),
    };
  }

  private nextFocus(profile: LearningProfile): string {
    if (profile.survivalScore < 0.5) {
      return "Focus on safer rotations and disengage timing for the next 3 matches.";
    }
    if (profile.objectiveScore < 0.55) {
      return "Increase objective priority: play around timers and team utility windows.";
    }
    return "Refine aggressive openings and convert first advantage into objective control.";
  }

  private generateSuggestion(session: SessionState, t: number): CoachingSuggestion {
    const { counters } = session;

    if (counters.death >= 3 && counters.kill <= 1) {
      return {
        t,
        category: "micro",
        confidence: 0.78,
        suggestion: "Slow tempo for 60 seconds and take only high-probability fights.",
        reason: "Deaths are outpacing kill conversion.",
      };
    }

    if (counters.objective === 0 && counters.kill >= 2) {
      return {
        t,
        category: "macro",
        confidence: 0.72,
        suggestion: "Convert your picks into objective pressure immediately.",
        reason: "You have combat wins but no objective conversion yet.",
      };
    }

    return {
      t,
      category: "review",
      confidence: 0.66,
      suggestion: "Keep comms concise and track enemy cooldown windows before re-engaging.",
      reason: "Default adaptive recommendation from live state.",
    };
  }

  private requireSession(sessionId: string): SessionState {
    const session = this.sessions.get(sessionId);
    if (!session) {
      throw new Error(`Unknown session: ${sessionId}`);
    }
    return session;
  }

  private blend(current: number, sample: number): number {
    return Math.max(0, Math.min(1, current * 0.7 + sample * 0.3));
  }
}

export const gameAssistantEngine = new GameAssistantEngine();
