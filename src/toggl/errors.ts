import { Data } from "effect"

export class AdjustEntryError extends Data.TaggedError("AdjustEntryError")<{ cause: Error }> {}
