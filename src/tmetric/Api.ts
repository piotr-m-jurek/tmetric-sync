import { Config, Effect, Schema } from "effect"
import { BodyError, RequestError, ResponseError } from "../errors.js"
import { TMetricEndpoints } from "./Endpoints.js"
import type { TMetricAccountId, TMetricTimeEntrySchema, TMetricUserId } from "./schemas.js"
import { TMetricProjectsSchema, TMetricToken } from "./schemas.js"

export class TMetricApi extends Effect.Service<TMetricApi>()("TMetric", {
    effect: Effect.gen(function*() {
        const endpoints = yield* TMetricEndpoints
        const token = yield* Config
            .string("TMETRIC_TOKEN")
            .pipe(Config.branded(TMetricToken))
        const authHeaders = endpoints.authHeader(token)

        return {
            getUser: Effect.gen(function*() {
                const userProfile = endpoints.userProfile

                const resp = yield* Effect.tryPromise({
                    try: () => fetch(userProfile, { headers: authHeaders as unknown as Record<string, string> }),
                    catch: (e) =>
                        e instanceof Error ?
                            new BodyError({ cause: e }) :
                            new BodyError({ cause: new Error(String(e)) })
                })
                if (!resp.ok) {
                    return yield* new ResponseError({
                        cause: new Error(`Failed to fetch Tmetric profile: ${resp.statusText}`)
                    })
                }

                const json = yield* Effect.tryPromise({
                    try: () => resp.json(),
                    catch: (e) =>
                        e instanceof Error ?
                            new BodyError({ cause: e }) :
                            new BodyError({ cause: new Error(String(e)) })
                })

                return json
                // return yield* Schema.decodeUnknown(TMetricUserProfileSchema)(json)
            }),

            getProjects: (props: { accountId: typeof TMetricAccountId.Type }) =>
                Effect.gen(function*() {
                    const projects = endpoints.getProjects(props)

                    const resp = yield* Effect.tryPromise({
                        try: () => fetch(projects, { method: "GET", headers: authHeaders as unknown as Record<string, string> }),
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

                    return yield* Schema.decodeUnknown(TMetricProjectsSchema)(json)
                }),

            postTimeEntry: (props: {
                userId: typeof TMetricUserId.Type
                accountId: typeof TMetricAccountId.Type
                entry: typeof TMetricTimeEntrySchema.Type
            }) =>
                Effect.gen(function*() {
                    // const postEntry = endpoints.postEntry(props)
                    const url = `https://app.tmetric.com/api/accounts/${props.accountId}/timeentries/${props.userId}`

                    const resp = yield* Effect.tryPromise({
                        try: () =>
                            fetch(url, {
                                method: "POST",
                                headers: authHeaders as unknown as Record<string, string>,
                                body: JSON.stringify(props.entry)
                            }),
                        catch: (e) =>
                            e instanceof Error ?
                                new RequestError({ cause: e }) :
                                new RequestError({ cause: new Error(String(e)) })
                    })

                    if (!resp.ok) {
                        return yield* new ResponseError({
                            cause: new Error(`Failed to post time entry: ${resp.statusText}`)
                        })
                    }
                    return yield* Effect.succeed(`Posted time entry ${props.entry.details.projectId}`)
                })
        }
    }),
    dependencies: [TMetricEndpoints.Default]
}) {}
