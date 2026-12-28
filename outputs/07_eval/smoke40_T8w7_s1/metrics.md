# Test results — run `smoke40_T8w7_s1` (8 views, 7x7 window)

40 test samples (28 with glare on the target view), 1859 object squares, 475 of them under glare in the target view.

Models are trained; `single + ... vote` rows reuse the trained `single` model on every view (no training).

| model | object IoU (all) | mIoU (all) | F1 (all) | AP (all) | object IoU clean | object IoU glare-on-t | recall under glare |
|---|---|---|---|---|---|---|---|
| avg | 0.140 | 0.422 | 0.246 | 0.515 | 0.062 | 0.171 | 0.928 |

## Per test video
`iron_ore_jaspilito_4` has real glare and motion blur. `iron_ore_4` is ore only, so its object IoU is 0 by definition:
look at its false-alarm squares instead.

| model (object IoU / false-alarm squares) | iron_ore_4 | iron_ore_7_wood_3 | iron_ore_canga3 | iron_ore_things_3 |
|---|---|---|---|---|
| avg | 0.000 / 5435 | 0.247 / 1072 | 0.303 / 1770 | 0.229 / 1437 |

## Does BeltPulse distrust glared views?
Average attention weight a view receives on object squares (uniform = 1/8 = 0.125):

| where the view is | avg weight | n |
|---|---|---|
| glared | 0.000 | 1314 |
| clean | 0.000 | 13558 |
