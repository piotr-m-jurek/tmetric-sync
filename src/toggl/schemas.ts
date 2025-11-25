import { Effect, pipe, Schema } from "effect"
import * as Brand from "effect/Brand"
import * as Config from "effect/Config"
import { addEndTimeSuffix, addStartTimeSuffix, EndDate, parseDate, StartDate } from "../date.js"
import { AdjustEntryError } from "./errors.js"

export type TogglUserId = typeof TogglUserId.Type
export const TogglUserId = Schema.String.pipe(Schema.brand("TogglUserId"))

export type TogglWorkspaceId = typeof TogglWorkspaceId.Type
export const TogglWorkspaceId = Schema.Number.pipe(Schema.brand("TogglWorkspaceId"))

export type TogglToken = string & Brand.Brand<"TogglToken">
export const TogglToken = Brand.nominal<TogglToken>()
export const togglToken = Config.string("TOGGL_TOKEN").pipe(Config.branded(TogglToken))

export class Project extends Schema.Class<Project>("TogglProject")({
    id: Schema.Number,
    name: Schema.String
}) {}

export class Workspace extends Schema.Class<Workspace>("TogglWorkspace")({
    id: TogglWorkspaceId,
    name: Schema.String
}) {}
export const Workspaces = Schema.NonEmptyArray(Workspace)

export class FetchEntriesPayload extends Schema.Class<FetchEntriesPayload>("FetchEntriesPayload")(
    {
        end_date: EndDate,
        start_date: StartDate
    }
) {}

export class TogglTimeEntry extends Schema.Class<TogglTimeEntry>("TogglTimeEntry")({
    pid: Schema.Number,
    description: Schema.String,
    start: Schema.String,
    stop: Schema.String
}) {}

// TODO: figure out if it's possible to `refine` like in zod
export const decodeTogglTimeEntry = (body: unknown) =>
    Effect.gen(function*() {
        const entry = yield* Schema.decodeUnknown(TogglTimeEntry)(body)

        const { start, stop } = yield* Effect.all({
            start: pipe(entry.start, parseDate, Effect.map(addStartTimeSuffix)),
            stop: pipe(entry.stop, parseDate, Effect.map(addEndTimeSuffix))
        })

        return { ...entry, start, stop }
    }).pipe(Effect.catchAll((e) => Effect.fail(new AdjustEntryError({ cause: e }))))
