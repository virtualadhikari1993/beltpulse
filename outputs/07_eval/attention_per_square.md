# Attention weight at glared object squares, compared within the same square

For every object square where at least one view is glared (and at least one valid view is clean): mean weight
of a glared view there vs mean weight of a valid clean view at the same square. Ratio = glared / clean.
Uniform weight = 1/T. The last column repeats the pooled numbers of 07_evaluate.py for comparison.

| run | views | seed | glared squares | glared view | clean view (same square) | ratio | pooled glared / clean (07) |
|---|---|---|---|---|---|---|---|
| full | 3 | 0 | 4388 | 0.160 | 0.490 | 0.33 | 0.160 / 0.340 |
| full_s1 | 3 | 1 | 4388 | 0.126 | 0.510 | 0.25 | 0.126 / 0.342 |
| full_s2 | 3 | 2 | 4388 | 0.194 | 0.467 | 0.42 | 0.194 / 0.339 |
| full_T8w7 | 8 | 0 | 15793 | 0.087 | 0.158 | 0.55 | 0.088 / 0.128 |
