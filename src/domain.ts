import * as Schema from "effect/Schema"

export class IntermediateEntry extends Schema.Class<IntermediateEntry>("IntermediateEntry")({
    project: Schema.String,
    description: Schema.String,
    start: Schema.String,
    end: Schema.String
}) {
}
