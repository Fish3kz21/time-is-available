import { TRPCError } from "@trpc/server";
import { z } from "zod";
import {
  inputEventSchema,
  startSessionInputSchema,
  telemetryEventSchema,
} from "@shared/gameAssistant";
import { gameAssistantEngine } from "./_core/gameAssistantEngine";
import { protectedProcedure, router } from "./_core/trpc";

export const gameAssistantRouter = router({
  startSession: protectedProcedure
    .input(startSessionInputSchema)
    .mutation(({ input }) => {
      const session = gameAssistantEngine.startSession(input);
      return {
        sessionId: session.id,
        startedAt: session.startedAt,
      };
    }),

  ingestTelemetry: protectedProcedure
    .input(
      z.object({
        sessionId: z.string().uuid(),
        event: telemetryEventSchema,
      })
    )
    .mutation(({ input }) => {
      try {
        const session = gameAssistantEngine.ingestTelemetry(input.sessionId, input.event);
        return {
          ok: true,
          counters: session.counters,
          lastSuggestion: session.lastSuggestion,
        };
      } catch (error) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: error instanceof Error ? error.message : "Session not found",
        });
      }
    }),

  ingestInput: protectedProcedure
    .input(
      z.object({
        sessionId: z.string().uuid(),
        event: inputEventSchema,
      })
    )
    .mutation(({ input }) => {
      try {
        const session = gameAssistantEngine.ingestInput(input.sessionId, input.event);
        return {
          ok: true,
          recentInputs: session.inputEvents.slice(-10),
        };
      } catch (error) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: error instanceof Error ? error.message : "Session not found",
        });
      }
    }),

  liveState: protectedProcedure
    .input(z.object({ sessionId: z.string().uuid() }))
    .query(({ input }) => {
      try {
        return gameAssistantEngine.getLiveState(input.sessionId);
      } catch (error) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: error instanceof Error ? error.message : "Session not found",
        });
      }
    }),

  endSession: protectedProcedure
    .input(z.object({ sessionId: z.string().uuid() }))
    .mutation(({ input }) => {
      try {
        return gameAssistantEngine.endSession(input.sessionId);
      } catch (error) {
        throw new TRPCError({
          code: "NOT_FOUND",
          message: error instanceof Error ? error.message : "Session not found",
        });
      }
    }),
});
