import { Effect } from "effect"
import { ApiUrl } from "./ApiUrl.js"
import type { TogglWorkspaceId } from "./schemas.js"

export class TogglApiUrls extends Effect.Service<TogglApiUrls>()("TogglApiUrls", {
    effect: Effect.gen(function*() {
        const baseUrl = yield* ApiUrl
        return {
            timeEntries: `${baseUrl}/me/time_entries`,
            workspaces: `${baseUrl}/workspaces`, // https://engineering.toggl.com/docs/api/me/#get-workspaces
            projects: (workspaceId: TogglWorkspaceId) => `${baseUrl}/workspaces/${workspaceId}/projects`
        }
    }),
    dependencies: [ApiUrl.Live]
}) {}

export type X = typeof TogglApiUrls.Default
