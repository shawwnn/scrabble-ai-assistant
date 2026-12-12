import { z } from "zod";
import { DICTIONARY_NAMES } from "../../shared/api.js";

const tile = z.object({
  row: z.number().int().min(0).max(14),
  col: z.number().int().min(0).max(14),
  letter: z.string().regex(/^[A-Za-z]$/),
  blank: z.boolean().optional(),
});

export const defensiveMove = z
  .object({
    word: z.string().regex(/^[A-Za-z]+$/),
    score: z.number().finite(),
    rackTilesUsed: z.number().int().min(0).max(7),
    bingo: z.boolean(),
    row: z.number().int().min(0).max(14).optional(),
    col: z.number().int().min(0).max(14).optional(),
    direction: z.enum(["horizontal", "vertical"]).optional(),
    tiles: z.array(tile),
    leftoverRack: z.array(z.string().regex(/^[A-Za-z?]$/)).max(7),
  })
  .passthrough();

export const defensiveForesightRequest = z.object({
  board: z.array(tile),
  rack: z.array(z.string().regex(/^[A-Za-z?]$/)).max(7),
  dictionary: z.enum(DICTIONARY_NAMES),
  bag: z.array(z.string().regex(/^[A-Za-z?]$/)).max(100),
  candidates: z.array(defensiveMove).max(20).default([]),
  opponentRack: z
    .array(z.string().regex(/^[A-Za-z?]$/))
    .max(7)
    .optional(),
  opponentMove: defensiveMove.optional(),
  pendingMove: defensiveMove.optional(),
  endgameThreshold: z.number().int().min(0).max(100).optional(),
});
