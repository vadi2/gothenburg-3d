# Robot rider

A fleet of robot cyclists that ride the built game in headless Chromium and write down every place they
get into trouble. They use the real bike physics, colliders and features through `player.autopilot`.

```sh
npm run build && npm run robot            # 240 robots, 1200 simulated minutes, well under 5 minutes
npm run robot -- --riders 20 --shots 0    # quick check
npm run robot -- --seed 2                 # other routes
```

## Output (in `test-results/`)

- `stuck-summary.md`: totals, causes and the top 20 of each list (also printed).
- `stuck-report.json`: everything, with coordinates and a cause guess.
- `stuck-1.png` … `stuck-4.png`: the worst places seen from above; the bike stands where it stopped.

| List in the report | Meaning |
|---|---|
| `stuck` | A robot made no progress along its route for 3 s, or for 15 s behind a car or tram (cause `traffic`; shorter waits are only counted, as `trafficWaits`). Places within 8 m with the same cause are merged; `hits` counts them. |
| `blockedRoads` | Static check of **every** rideable centreline, one sample per 0.5 m, seen from a rider's height there (on a deck or below it), cars and trams ignored: a collider lies across the street. Sorted by street importance × length. |
| `water` | The bike was in open water, not on or beside a bridge or deck. |
| `posts` | Furniture and trees within 0.3 m of a rideable centreline. Lamps and signs are easy to steer around; look at `shelter` and `dock`. |
| `landing` | Clicking near here lands the player inside a collider. |

`x`,`z` are world metres; `hitX`,`hitZ` are where the obstacle is. Add a finding's `url` to the dev server
address to land near it (the game snaps you to the closest road). `causes` in the JSON explains each cause
and the likely fix.

For each stuck place:

- `unrecovered` counts the hits the robot could not get past, even after backing up and steering around.
- `wedged` counts the hits where 7.5 s of reversing and wiggling the bars did not free the bike, so a
  player would need **R**. The robot is then put 3 m back, so `unrecovered` still gets a fair try.

## How it works

1. `ctx.addRoad` and `ctx.addCollider` are wrapped before the features load, so the tester does not depend
   on the format of the data files.
2. Shared road vertices form a graph (no motorway, trunk, steps or tunnels); a bridge and the street below it only join where their heights meet. Each robot lands at a random
   spot and follows A* routes to random destinations: mostly within 900 m, 15% anywhere on the map.
3. Rendering and 2D canvas drawing are off and the game is stepped with a fixed 1/30 s, so it runs much faster than real time.
   The bike steps every time, all other features every third step (0.1 s, the longest frame the game allows).
4. A robot that cannot get past an obstacle is carried to the next clear spot and rides on.

## Options

`--riders 240` `--seconds 300` (simulated, per robot) `--pages 3` (parallel browser tabs) `--seed 1`
`--top 20` `--shots 4` `--out test-results` `--only buildings,water,roads` (same as `?only=`)
`--budget 180`: no new robot starts after this many real seconds; skipped robots are reported.
`--max-stuck N`: exit code 1 if there are more stuck places. Without it, findings never fail the run.

## Limits

- Causes are guesses from the collider's data. Check the place before fixing it.
- `no-collider` means a moving object, or a bend the robot could not steer.
- Robots prefer the shortest route, so some blocked streets only show up in `blockedRoads`.
- Colliders that features move or check outside `ctx.blockedAt` are only noticed when a robot is stopped by them.
- Same seed means same routes, but features that use `Math.random()` or the clock can change the result.
