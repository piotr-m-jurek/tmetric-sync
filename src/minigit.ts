/*
 * tutorial from @effect/cli documentation
    minigit       [-v | --version] [-h | --help] [-c <name>=<value>]
    minigit add   [-v | --verbose] [--] [<pathspec>...]
    minigit clone [--depth <depth>] [--] <repository> [<directory>]
 */

import { Args, Command, Options } from "@effect/cli"
import { BunContext, BunRuntime } from "@effect/platform-bun"
import { Array, Console, Effect, Option } from "effect"

const configs = Options.keyValueMap("c").pipe(Options.optional)

const minigit = Command.make("minigit", { configs }, ({ configs }) =>
    Option.match(configs, {
        onNone: () => Console.log("Running 'minigit'"),
        onSome: (configs) => {
            const keyValuePairs = Array.fromIterable(configs).map(([key, value]) => `${key}=${value}`).join(", ")

            return Console.log(`Running 'minigit' with the following configs: ${keyValuePairs}`)
        }
    }))

const pathspec = Args.text({ name: "pathspec" }).pipe(Args.repeated)
const verbose = Options.boolean("verbose").pipe(Options.withAlias("v"))
const minigitAdd = Command.make("add", { pathspec, verbose }, ({ pathspec, verbose }) => {
    const paths = Array.match(pathspec, {
        onEmpty: () => "",
        onNonEmpty: (paths) => `${Array.join(paths, " ")}`
    })
    return Console.log(`Running 'minigit add${paths}' with '--verbose ${verbose}'`)
})

const repository = Args.text({ name: "repository" })
const directory = Args.text({ name: "directory" }).pipe(Args.optional)
const depth = Options.integer("depth").pipe(Options.optional)
const minigitClone = Command.make("clone", { repository, directory, depth }, (config) => {
    const depth = Option.map(config.depth, (depth) => `--depth ${depth}`)
    const repository = Option.some(config.repository)

    const optionsAndArgs = Array.getSomes([depth, repository, config.directory])
    return Console.log(
        `Running 'midnight clone' with the following options and arguments: ${Array.join(optionsAndArgs, " ")}`
    )
})

const command = minigit.pipe(
    Command.withSubcommands([minigitAdd, minigitClone])
)

const cli = Command.run(command, { name: "Minigit", version: "0.0.0" })

cli(process.argv).pipe(Effect.provide(BunContext.layer), BunRuntime.runMain)
