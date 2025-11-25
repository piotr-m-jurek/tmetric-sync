import { Config, Context, Effect, Layer } from "effect"

export class TMetricUrlV3 extends Context.Tag("TMetricUrlV3")<TMetricUrlV3, string>() {
    static readonly Live = Layer.effect(
        this,
        Effect.gen(function*() {
            const baseUrl = yield* Config.string("TMETRIC_BASE_URL_V3")
            return TMetricUrlV3.of(`${baseUrl}/api/v3`)
        })
    )
}
