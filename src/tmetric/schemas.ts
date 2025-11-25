import { Brand, Schema } from "effect"

// export const TMetricToken = Schema.String.pipe(Schema.brand("TMetricToken"))
// export type TMetricToken = typeof TMetricToken.Type

export type TMetricToken = string & Brand.Brand<"TMetricToken">
export const TMetricToken = Brand.nominal<TMetricToken>()

export const TMetricUserId = Schema.Number.pipe(Schema.brand("TMetricUserId"))
export const TMetricAccountId = Schema.Number.pipe(Schema.brand("TMetricAccountId"))

export const TMetricUserProfileSchema = Schema.Struct({
    id: TMetricUserId,
    activeAccountId: TMetricAccountId
})

const TMetricTimeEntryDetailsSchema = Schema.Struct({
    description: Schema.String,
    projectId: Schema.Number
})

export const TMetricTimeEntrySchema = Schema.Struct({
    startTime: Schema.String,
    endTime: Schema.String,
    details: TMetricTimeEntryDetailsSchema
})

export const TMetricProjectSchema = Schema.Struct({
    id: Schema.Number,
    name: Schema.String,
    iconUrl: Schema.String,
    client: Schema.Struct({ id: Schema.Number, name: Schema.String, iconUrl: Schema.String }),
    status: Schema.String,
    isBillable: Schema.Boolean
})
export type TMetricProject = typeof TMetricProjectSchema.Type

export const TMetricProjectsSchema = Schema.Array(TMetricProjectSchema)
export type TMetricProjects = typeof TMetricProjectsSchema.Type
