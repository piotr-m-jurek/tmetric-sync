import * as Console from "effect/Console"
import * as Effect from "effect/Effect"

import { Layer } from "effect"
import { EndDate, StartDate } from "./date.js"
import { IntermediateEntry } from "./domain.js"
import { TMetricApi } from "./tmetric/Api.js"
import { TMetricTimeEntrySchema } from "./tmetric/schemas.js"
import { TogglApi } from "./toggl/index.js"

// // TODO: add parsing on the go
// const from = Options.text("from").pipe(
//   Options.withAlias("f"),
//   Options.withDescription("Date that you want to start tracking from"),
//   Options.map(parseDate),
//   Options.withDefault(() => getBeginningOfTheMonth())
// )

// // TODO: Add parsing on the go
// const to = Options.text("to").pipe(
//   Options.withAlias("t"),
//   Options.withDescription("Date that you want to stop tracking to"),
//   Options.map(parseDate),
//   Options.withDefault(() => getEndOfTheMonth())
// )

// const command = Command.make("hello", { from, to })
// export const run = Command.run(command, {
//   name: "Hello World",
//   version: "0.0.0"
// })

const startDate = StartDate.make("2026-01-01T00:00:00Z")
const endDate = EndDate.make("2026-02-01T23:59:59Z")

const program = Effect.gen(function*() {
    const tmetric = yield* TMetricApi
    const toggl = yield* TogglApi

    const user = yield* tmetric.getUser
    const tmetricProjects = yield* tmetric.getProjects({ accountId: user.activeAccountId })

    const togglTimeEntries = yield* toggl.fetchTogglTimeEntries({ startDate, endDate })
    const togglWorkspaces = yield* toggl.fetchTogglWorkspaces
    // Todo: bold assumption that there is only one workspace
    // TODO: but i do have one workspace, it's my workspace
    const togglProjects = yield* toggl.fetchProjectsByWorkspaceId(togglWorkspaces[0].id)

    if (!togglTimeEntries || togglTimeEntries.length === 0) {
        return yield* Console.log("No time entries found")
    }

    const filteredTogglTimeEntries = togglTimeEntries.flatMap((entry) => {
        const project = togglProjects.find((project) => project.id === entry.pid)
        const inTmetric = tmetricProjects.some((project) => project.name === project?.name)
        if (!project || !inTmetric) {
            return []
        }

        return IntermediateEntry.make({
            project: project.name,
            description: entry.description ?? "Project work",
            start: entry.start,
            end: entry.stop
        })
    })

    const entriesOps = filteredTogglTimeEntries.flatMap((entry) => {
        const projectId = tmetricProjects.find((project) => project.name === entry.project)?.id
        if (!projectId) {
            console.error(`Project ${entry.project} not found in TMetric, skipping entry`)
            return []
        }
        const tmetricEntry = TMetricTimeEntrySchema.make({
            startTime: entry.start,
            endTime: entry.end,
            details: { description: entry.description, projectId }
        })
        return tmetric.postTimeEntry({ accountId: user.activeAccountId, userId: user.id, entry: tmetricEntry })
    })

    yield* Console.log(
        "Mapped",
        filteredTogglTimeEntries.length,
        "toggl entries to",
        entriesOps.length,
        "tmetric entries"
    )
    yield* Console.log("Posting", entriesOps.length, "entries to TMetric")
    const tmetricEntries = yield* Effect.all(entriesOps, { concurrency: "unbounded" })

    yield* Console.log("tmetricEntries posting response", tmetricEntries)
})

const MainLayer = Layer.mergeAll(TMetricApi.Default, TogglApi.Default)

export const run = program.pipe(
    Effect.provide(MainLayer),
    Effect.catchTags({
        BodyError: (e) => Console.log(e.cause),
        ParseError: (e) => Console.log(e.cause),
        ResponseError: (e) => Console.log(e.cause),
        RequestError: (e) => Console.log(e.cause)
        // ConfigError: (e) => Console.log(e.cause) // INFO: We con't do that, according to the docs
    })
)

Effect.runPromise(run)
