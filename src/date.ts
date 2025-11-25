import * as Data from "effect/Data"
import * as Effect from "effect/Effect"
import * as Schema from "effect/Schema"

// TODO: make more resilient

const RawDate = Schema.String
type RawDate = typeof RawDate.Type

export type ParsedDate = { _tag: "ParsedDate"; value: string }
export type ParsedDateWithSuffix = { _tag: "ParsedDateWithSuffix"; value: string }

export type EndDate = typeof EndDate.Type
export const EndDate = Schema.String.pipe(Schema.brand("EndDate"))

export type StartDate = typeof StartDate.Type
export const StartDate = Schema.String.pipe(Schema.brand("StartDate"))

export const ParsedDate = Data.tagged<ParsedDate>("ParsedDate")
export const ParsedDateWithSuffix = Data.tagged<ParsedDateWithSuffix>("ParsedDateWithSuffix")

export const parseDate = (rawDate: RawDate): Effect.Effect<ParsedDate, Error, never> => {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(rawDate)
    if (!match) {
        return Effect.fail(new Error(`Invalid date format ${rawDate}`))
    }

    const [, year, month, day] = match
    const date = new Date(
        Number(year),
        Number(month),
        Number(day)
    )

    if (isNaN(date.getTime())) {
        return Effect.fail(new Error(`Invalid date value: ${rawDate}`))
    }

    return Effect.succeed(ParsedDate({ value: `${year}-${month}-${day}` }))
}

export const addEndTimeSuffix = (rawData: ParsedDate): EndDate => {
    const endTimeSuffix = "T23:59:59+00:00"
    return EndDate.make(`${rawData.value}${endTimeSuffix}`)
}

export const addStartTimeSuffix = (rawData: ParsedDate): StartDate => {
    const startTimeSuffix = "T00:00:01+00:00"
    return StartDate.make(`${rawData.value}${startTimeSuffix}`)
}

export const getBeginningOfTheMonth = () => {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()
    const day = 1

    return ParsedDate({ value: `${year}-${month}-${day}` })
}

export const getEndOfTheMonth = () => {
    const now = new Date()
    const year = now.getFullYear()
    const month = now.getMonth()
    const day = new Date(year, month + 1, 0).getDate()

    return ParsedDate({ value: `${year}-${month}-${day}` })
}
