import { Effect } from "effect"
import type { TogglToken } from "./schemas.js"

export class ApiHeaders extends Effect.Service<ApiHeaders>()("ApiHeaders", {
    succeed: {
        authHeader: (token: TogglToken) => ({
            "Authorization": `Basic ${btoa(`${token}:api_token`)}`,
            "Content-Type": "application/json"
        })
    }
}) {}

export type X = typeof ApiHeaders.Default
