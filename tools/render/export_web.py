"""Export the solitaire for the browser. Usage: export_web.py OUT.bin
Layout: u32 metalVerts, metalIndices, stoneVerts | i16 metal xyz_ | i8 metal normal xyz_ |
u16 indices (padded to 4 bytes) | f32 stone xyz (unit radius, flat triangles). Y up, i16 scale = 2.4."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from jewels import *
import jewels

bpy.ops.wm.read_factory_settings(use_empty=True)
_band, _tube = jewels.band, jewels.tube
jewels.band = lambda *a, **k: _band(*a, **{**k, "segs": 150, "prof": 18})
jewels.tube = lambda *a, **k: _tube(*a, **{**k, "sides": 9})
root = jewels.solitaire(None, None)
bpy.context.view_layer.update()
pos, nor, idx, stone = [], [], [], []
yup = lambda v: (v[0], v[2], -v[1])
for o in root.children:
    me = o.data
    me.calc_loop_triangles()
    if o.name == "stone":
        R = 0.42
        for t in me.loop_triangles:
            stone += [c / R for v in t.vertices for c in yup(me.vertices[v].co)]
        continue
    base, m = len(pos), o.matrix_world
    pos += [yup(m @ v.co) for v in me.vertices]
    nor += [yup(v.normal) for v in me.vertices]
    idx += [base + v for t in me.loop_triangles for v in t.vertices]
pad = lambda a, s, t: np.concatenate([np.round(np.array(a) * s), np.zeros((len(a), 1))], 1).astype(t).tobytes()
ix = np.array(idx, "<u2").tobytes()
assert len(pos) < 65536
with open(sys.argv[1], "wb") as f:
    f.write(np.array([len(pos), len(idx), len(stone) // 3], "<u4").tobytes())
    f.write(pad(pos, 32767 / 2.4, "<i2") + pad(nor, 127, "i1") + ix + b"\0" * (-len(ix) % 4))
    f.write(np.array(stone, "<f4").tobytes())
print("verts", len(pos), "tris", len(idx) // 3, "stone tris", len(stone) // 9)
