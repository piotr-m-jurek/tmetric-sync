# Effect CLI Application Template

## Todo:

- [ ] fix tmetric types

- make config into service
  - so that i can just point to the tmetric token or toggl token
- make wizard: ask for keys of toggl and tmetric
- by default take current month 
- integrate with calendar to fetch holidays and weekends in the month
- do more summarizing, for example:
  - how many months scraped from this month - ask for proceeding

This template provides a solid foundation for building scalable and maintainable command-line applications with Effect.

## Running Code

This template leverages [tsx](https://tsx.is) to allow execution of TypeScript files via NodeJS as if they were written in plain JavaScript.

To execute a file with `tsx`:

```sh
pnpm tsx ./path/to/the/file.ts
```

## Operations

**Building**

To build the package:

```sh
pnpm build
```

**Testing**

To test the package:

```sh
pnpm test
```
