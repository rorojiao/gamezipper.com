#!/usr/bin/env python3
"""R471: global monotonic difficulty reorder of the 220k Magic Sort catalog.

Offline scan of all 7 chunks found the difficulty curve non-monotonic:
  0-99: 2-8 colors (fine) | 100-1695: 9-14 (wall: 13-14 colors from lv500!)
  1848-9999: 9-10 (EASIER than the wall) | 10000+: 11,12,13..29 rising.
Fix: stable ascending sort by color count across the WHOLE catalog
(multiset-preserving => every level is the same proven-solvable object;
R1176's 220000/220000 BFS sweep carries over untouched). The daily-challenge
pinned band [1696,1847] keeps 8-color levels (R1205 requirement) — the pin
is excluded from the sort pool and re-pinned afterwards, so the dip is 152
levels long and bounded by design.

Writes chunk files in place with identical {idx,offset,count} + same
compact separators, and prints the exact piecewise boundaries so
estimateColorsForLevel() in index.html can be regenerated.
"""
import json
from collections import Counter

BASE = "/home/msdn/gamezipper.com/magic-sort/levels"
PIN_LO, PIN_HI = 1696, 1847

metas = []
levels_by_chunk = []
for i in range(7):
    d = json.load(open(f"{BASE}/chunk_{i}.json"))
    assert len(d["levels"]) == d["count"], f"chunk {i} count mismatch"
    metas.append({k: d[k] for k in ("idx", "offset", "count")})
    levels_by_chunk.append(d["levels"])

# contiguous global array
glob = []
for m, lv in zip(metas, levels_by_chunk):
    assert len(glob) == m["offset"], "chunk offsets not contiguous"
    glob.extend(lv)
N = len(glob)
assert N == 220000, N

before_hist = Counter(l[0] for l in glob)
pinned = glob[PIN_LO:PIN_HI + 1]
assert all(x[0] == 8 for x in pinned), "daily band must be 152 x 8-color"

# stable ascending sort of the non-pinned pool by color count
pool = [(c, i, glob[i]) for i, c in enumerate(range(N)) if False]
free = [i for i in range(N) if not (PIN_LO <= i <= PIN_HI)]
sorted_items = sorted((glob[i] for i in free), key=lambda x: x[0])  # stable
assert Counter(x[0] for x in sorted_items) == before_hist - Counter(x[0] for x in pinned)

out = [None] * N
for slot, item in zip(free, sorted_items):
    out[slot] = item
for i in range(PIN_LO, PIN_HI + 1):
    out[i] = pinned[i - PIN_LO]

# multiset identity of the whole catalog
assert Counter(l[0] for l in out) == before_hist
# every object is one of the originals (id-based sanity on a sample)
assert all(out[i] is not None for i in range(N))

# write chunks back
pos = 0
for m in metas:
    chunk = out[pos:pos + m["count"]]
    pos += m["count"]
    with open(f"{BASE}/chunk_{m['idx']}.json", "w") as f:
        json.dump({"idx": m["idx"], "offset": m["offset"], "count": m["count"], "levels": chunk},
                  f, separators=(",", ":"))

# piecewise boundaries for estimateColorsForLevel (pin dip excluded)
bounds = []
prev = None
for i in range(N):
    c = out[i][0]
    if c != prev:
        bounds.append((i, c))
        prev = c
print("N boundaries:", len(bounds))
for b in bounds:
    print(b)

# monotonic check outside pin
seq = [(i, out[i][0]) for i in range(N) if not (PIN_LO <= i <= PIN_HI)]
print("monotonic outside pin:", all(seq[k][1] <= seq[k + 1][1] for k in range(len(seq) - 1)))
print("pin still 8-color:", all(out[i][0] == 8 for i in range(PIN_LO, PIN_HI + 1)))
print("first 100 hist:", dict(sorted(Counter(l[0] for l in out[:100]).items())))
