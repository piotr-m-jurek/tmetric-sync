import { Config, Effect, pipe, Schema } from "effect"
import type { EndDate, StartDate } from "../date.js"
import { BodyError, ResponseError } from "../errors.js"
import { ApiHeaders } from "./ApiHeaders.js"
import { TogglApiUrls } from "./ApiUrls.js"
import type { TogglWorkspaceId } from "./schemas.js"
import { FetchEntriesPayload, Project, TogglTimeEntry, TogglToken, Workspaces } from "./schemas.js"

export class TogglApi extends Effect.Service<TogglApi>()("TogglApi", {
    effect: Effect.gen(function*() {
        const apiHeaders = yield* ApiHeaders
        const apiUrls = yield* TogglApiUrls

        const token = yield* Config
            .string("TOGGL_TOKEN")
            .pipe(Config.branded(TogglToken)) // TODO: make config into service

        return {
            fetchProjectsByWorkspaceId: (workspaceId: TogglWorkspaceId) =>
                Effect.gen(function*() {
                    const resp = yield* Effect.tryPromise({
                        try: () => fetch(apiUrls.projects(workspaceId), { headers: apiHeaders.authHeader(token) }),
                        catch: (e) =>
                            e instanceof Error ?
                                new BodyError({ cause: e }) :
                                new BodyError({ cause: new Error(String(e)) })
                    })
                    const json = yield* Effect.tryPromise({
                        try: () => resp.json(),
                        catch: (e) =>
                            e instanceof Error ?
                                new BodyError({ cause: e }) :
                                new BodyError({ cause: new Error(String(e)) })
                    })
                    return yield* Schema.decodeUnknown(Schema.Array(Project))(json)
                }),
            fetchTogglWorkspaces: Effect.gen(function*() {
                const resp = yield* Effect.tryPromise({
                    try: () => fetch(apiUrls.workspaces, { headers: apiHeaders.authHeader(token) }),
                    catch: (e) =>
                        e instanceof Error ?
                            new BodyError({ cause: e }) :
                            new BodyError({ cause: new Error(String(e)) })
                })
                if (!resp.ok) {
                    return yield* new ResponseError({
                        cause: new Error(`Failed to fetch projects: ${resp.statusText}`)
                    })
                }
                const json = yield* Effect.tryPromise({
                    try: () => resp.json(),
                    catch: (e) =>
                        e instanceof Error ?
                            new BodyError({ cause: e }) :
                            new BodyError({ cause: new Error(String(e)) })
                })

                return yield* Schema.decodeUnknown(Workspaces)(json)
            }),
            fetchTogglTimeEntries: (props: { startDate: StartDate; endDate: EndDate }) =>
                Effect.gen(function*() {
                    const headers = apiHeaders.authHeader(token)
                    const payload = FetchEntriesPayload.make({
                        start_date: props.startDate,
                        end_date: props.endDate
                    })

                    const resp = yield* Effect.tryPromise({
                        try: () =>
                            fetch(
                                `${apiUrls.timeEntries}?${
                                    new URLSearchParams(payload as unknown as Record<string, string>).toString()
                                }`,
                                {
                                    headers: headers as unknown as HeadersInit
                                }
                            ),
                        catch: (e) =>
                            e instanceof Error ?
                                new ResponseError({ cause: e }) :
                                new ResponseError({ cause: new Error(String(e)) })
                    })

                    const json = yield* Effect.tryPromise({
                        try: () => resp.json(),
                        catch: (e: unknown) =>
                            e instanceof Error ?
                                new BodyError({ cause: e }) :
                                new BodyError({ cause: new Error(String(e)) })
                    })
                    return yield* pipe(json, Schema.decodeUnknownEither(Schema.NullOr(Schema.Array(TogglTimeEntry))))
                })
        }
    }),
    dependencies: [ApiHeaders.Default, TogglApiUrls.Default]
}) {}

export type x = typeof TogglApi.Default
