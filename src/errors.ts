import * as Data from "effect/Data"

export class BodyError extends Data.TaggedError("BodyError")<{ cause: Error }> {}
export class ResponseError extends Data.TaggedError("ResponseError")<{ cause: Error }> {}
export class RequestError extends Data.TaggedError("RequestError")<{ cause: Error }> {}
