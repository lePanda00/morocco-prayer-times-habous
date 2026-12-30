# Contributing

Thanks for helping improve prayer times for Morocco.

## Most valuable contributions

1. **Accuracy reports.** If a computed time differs from the official
   Habous timetable or your mosque's posted times, open an issue with:
   city, date, prayer, computed time, official time, and the source
   (photo or link) of the official value. One city/date per issue.
2. **Missing cities.** Add an entry to `src/cities.js` with the
   city-centre coordinates and region, keeping alphabetical order.
   The test suite checks uniqueness, coordinate plausibility and that
   every city computes in summer and winter.
3. **Reference-app fixes** for the Zepp OS app in
   `examples/zepp-os-bip-max/`.

## Development

```bash
npm test          # library + reference-app source checks (Node >= 18)
npm run example   # usage example
npm run check:app # syntax-check the Zepp OS app sources
```

No dependencies to install: the library is intentionally
zero-dependency so it can run on watches and embedded runtimes.
Please keep it that way — new runtime dependencies will not be merged.

## Pull requests

- Keep changes focused; one topic per PR.
- Add or update tests for any behaviour change.
- Do not change the Habous parameters (angles, margins) without citing
  an official source in the PR description.
- Follow the existing code style: plain ES modules, no build step.

## Code of conduct

See [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
