import { Effect, Schema } from "effect"
import { TMetricUrlV3 } from "./ApiUrl.js"
import type { TMetricAccountId, TMetricToken, TMetricUserId } from "./schemas.js"

class TmetricAuthHeader extends Schema.Class<TmetricAuthHeader>("TmetricAuthHeader")({
    "Accept": Schema.String,
    "Accept-Encoding": Schema.String,
    "Authorization": Schema.String,
    "Content-Type": Schema.String
}) {}

export class TMetricEndpoints extends Effect.Service<TMetricEndpoints>()("TMetricEndpoints", {
    effect: Effect.gen(function*() {
        const baseUrl = yield* TMetricUrlV3
        return {
            authHeader: (token: TMetricToken) =>
                JSON.stringify(TmetricAuthHeader.make({
                    "Accept": "*/*",
                    "Accept-Encoding": "gzip, deflate, br",
                    "Authorization": `Bearer  ${token}`,
                    "Content-Type": "application/json"
                })),

            userProfile: `${baseUrl}/user`,

            getProjects: (props: { accountId: typeof TMetricAccountId.Type }) =>
                `${baseUrl}/accounts/${props.accountId}/timeentries/projects`,

            postEntry: (props: { userId: typeof TMetricUserId.Type; accountId: typeof TMetricAccountId.Type }) =>
                `${baseUrl}/accounts/${props.accountId}/timeentries/${props.userId}`
        }
    }),
    dependencies: [TMetricUrlV3.Live]
}) {}
