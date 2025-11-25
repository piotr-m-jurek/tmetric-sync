import { Config, Context, Layer } from "effect"

export class ApiUrl extends Context.Tag("ApiUrl")<ApiUrl, string>() {
    static readonly Live = Layer.effect(this, Config.string("TOGGL_BASE_URL_V9"))
}

export type X = typeof ApiUrl.Live
