"""Editorial stills. Usage: stills.py NAME OUT W H SAMPLES"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import random
from jewels import *

name, out, W, H, spp = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6])
s = reset(W, H, spp, look="AgX - Medium High Contrast", exposure=0.35)
R = math.radians
PLASTER = (0.80, 0.755, 0.70)


def plaster_set(color=PLASTER):
    m = principled("plaster", color, 0.92, bump=((1.6, 0.25, 0.10), (26, 0.10, 0.02)))
    bpy.ops.mesh.primitive_plane_add(size=60)
    bpy.context.object.data.materials.append(m)
    return m


def block(size, loc, rot, m):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=(0, 0, R(rot)))
    o = bpy.context.object
    o.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    b = o.modifiers.new("bevel", "BEVEL")
    b.width, b.segments = 0.035, 4
    o.data.materials.append(m)
    return o


def sun(elev, az, power, size=0.012, color=(1, 0.90, 0.78)):
    l = bpy.data.lights.new("sun", "SUN")
    l.energy, l.angle, l.color = power, size, color
    o = bpy.data.objects.new("sun", l)
    bpy.context.collection.objects.link(o)
    d = Vector((math.cos(R(elev)) * math.cos(R(az)), math.cos(R(elev)) * math.sin(R(az)), math.sin(R(elev))))
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()


def daylight(sparks=16):
    glow_world((0.30, 0.31, 0.33), (1, 0.9, 0.8), 0.25, 90, 2, 0.5, sparks=sparks)


if name == "solitaire":        # leaning on a plaster step, late sun
    m = plaster_set(); daylight(); sun(33, 205, 5.2)
    block((5, 2.4, 0.9), (0.4, 2.1, 0.45), -8, m)
    r = solitaire(metal("yellow"), mat_gem(0.016))
    r.rotation_euler = (R(-24), 0, R(22)); r.location = (0, 0.32, 0.93)
    camera((0.5, -8.4, 4.3), (0.02, 0.2, 0.98), 82, (-0.15, 0.0, 2.0), 2.8)
elif name == "bands":          # three bands stacked loosely
    m = plaster_set(); daylight(); sun(30, 160, 5.2)
    a = pave_band(metal("platinum"), mat_gem(0.016)); a.rotation_euler = (R(90), 0, R(10)); a.location = (0, 0, 0.09)
    b = band("plain", 0.86, 0.13, 0.24, metal("yellow")); b.rotation_euler = (R(80), 0, R(-30)); b.location = (0.10, 0.06, 0.38)
    c = pave_band(metal("rose"), mat_gem(0.016), "p2"); c.rotation_euler = (R(66), 0, R(48)); c.location = (0.30, 0.10, 0.86)
    camera((0.2, -7.6, 5.0), (0.12, 0.1, 0.55), 88, (0.0, -0.8, 0.6), 3.2)
elif name == "pave":           # one pave band standing in late sun
    m = plaster_set(); daylight(20); sun(33, 205, 5.2)
    block((5, 2.4, 0.9), (0.4, 2.1, 0.45), -8, m)
    r = pave_band(metal("platinum"), mat_gem(0.012)); r.rotation_euler = (R(-20), 0, R(58)); r.location = (0, 0.16, 0.93)
    camera((0.5, -8.4, 4.3), (0.05, 0.25, 0.88), 92, (0, -0.1, 1.2), 3.2)
elif name == "plain":          # one plain band standing by a plaster step
    m = plaster_set(); daylight(); sun(30, 222, 5.2)
    block((5, 2.4, 0.5), (1.9, 2.4, 0.25), 16, m)
    b = band("plain", 0.86, 0.13, 0.24, metal("yellow")); b.rotation_euler = (R(-9), 0, R(-38)); b.location = (0, 0.1, 0.98)
    camera((0.5, -8.4, 4.3), (0.08, 0.2, 0.86), 88, (0, -0.2, 1.0), 3.2)
elif name == "macro":          # the solitaire from above, close
    m = plaster_set((0.25, 0.205, 0.165)); daylight(26); sun(36, 150, 4.6)
    r = solitaire(metal("yellow"), mat_gem(0.012)); r.rotation_euler = (R(62), 0, R(-24)); r.location = (0, 0.75, 0.70)
    bpy.context.view_layer.update(); f = bpy.data.objects["stone"].matrix_world.translation.copy()
    camera((0.6, -6.6, 5.2), tuple(f + Vector((0.12, 0.25, -0.12))), 128, f, 3.2)
elif name == "pendant":        # hanging against a plaster wall
    m = plaster_set((0.25, 0.205, 0.165)); daylight(24); sun(38, 232, 4.6)
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 0.95, 0), rotation=(R(90), 0, 0)); bpy.context.object.data.materials.append(m)
    g = metal("yellow"); z0 = 3.0
    st = diamond("pend", 0.5, mat_gem(0.010)); st.rotation_euler = (R(80), R(11), 0); st.location = (0, 0, z0)
    obs = claws("pd", 0.5, -0.36, 0.0, g, 4, R(45), 0.036)
    e = parent("cup", obs); e.rotation_euler = (R(80), 0, 0); e.location = (0, 0, z0)
    bail = tube("bail", [(0.0, 0.05 + 0.055 * math.sin(TAU * i / 48), z0 + 0.63 + 0.16 * math.cos(TAU * i / 48)) for i in range(48)], [0.024] * 48, g, True)
    # cable chain: alternating oval links along a soft V
    for side in (-1, 1):
        p = Vector((0, 0.05, z0 + 0.77)); d = Vector((side * 0.62, 0.02, 1.0)).normalized()
        for i in range(74):
            bend = min(1, i / 60)
            d = Vector((side * (0.72 - 0.30 * bend), 0.0, 1.0)).normalized()
            q = d.to_track_quat("X", "Z").to_matrix()
            pts = [p + q @ Vector((0.052 * math.cos(TAU * k / 20), (0.026 * math.sin(TAU * k / 20)) if i % 2 else 0, 0 if i % 2 else 0.026 * math.sin(TAU * k / 20))) for k in range(20)]
            tube("lnk", pts, [0.0085] * 20, g, True, 8)
            p = p + d * 0.079
    camera((0.7, -9.5, 3.7), (0.0, 0.2, z0 + 0.55), 78, (0, -0.2, z0), 3.5)
elif name == "stones":         # loose stones on dark basalt
    glow_world((0.010, 0.0095, 0.009), (1, 0.8, 0.6), 0.25, 78, 0.9, 0.2, sparks=64)
    m = principled("basalt", (0.018, 0.0175, 0.017), 0.52, bump=((2.2, 0.35, 0.12), (30, 0.25, 0.03)))
    bpy.ops.mesh.primitive_plane_add(size=60); bpy.context.object.data.materials.append(m)
    gem = mat_gem(0.016); random.seed(4)
    for x, y, r, face, spin in ((0, 0, 0.62, 0, 25), (1.25, 0.75, 0.40, 1, 140), (-1.1, 0.95, 0.46, 1, 250), (0.75, -0.95, 0.28, 1, 40), (-0.85, -0.7, 0.33, 0, 300), (0.35, 1.75, 0.36, 1, 80), (-1.9, -0.2, 0.24, 1, 10), (2.0, -0.4, 0.26, 0, 190)):
        d = diamond("s", r, gem)
        # resting on pavilion and girdle: tilt so both touch the floor
        t = 90 - 40.8 if face else 0
        if face:
            d.rotation_euler = (R(t), 0, R(spin)); d.location = (x, y, r * math.sin(R(49.2)) * 1.0)
        else:
            d.rotation_euler = (R(180), 0, R(spin)); d.location = (x, y, r * (0.018 + math.tan(R(34.5)) * 0.44))
    area((-3.4, -1.2, 4.0), (0, 0, 0), 1.0, 240, (1, 0.95, 0.88), 2.4)
    area((3.6, 2.4, 2.2), (0, 0, 0.2), 0.5, 120, (0.86, 0.93, 1), 3)
    camera((0, -6.4, 4.6), (0, 0.12, 0.25), 68, (0, -0.3, 0.45), 2.2)
elif name == "boutique":       # arched niche, a plinth, window light
    m = plaster_set(); daylight(10); sun(30, 222, 6.5, 0.02)
    cu = bpy.data.curves.new("wall", "CURVE"); cu.dimensions = "2D"; cu.fill_mode = "BOTH"; cu.extrude = 0.6; cu.bevel_depth = 0.02
    hole = [(-1.15, -0.2)] + [(-1.15 * math.cos(math.pi * i / 40), 2.7 + 1.15 * math.sin(math.pi * i / 40)) for i in range(41)] + [(1.15, -0.2)]
    for pts in ([(-20, -1), (20, -1), (20, 20), (-20, 20)], hole):
        sp = cu.splines.new("POLY"); sp.points.add(len(pts) - 1); sp.use_cyclic_u = True
        for q, (x, y) in zip(sp.points, pts):
            q.co = (x, y, 0, 1)
    wall = bpy.data.objects.new("wall", cu); bpy.context.collection.objects.link(wall)
    wall.rotation_euler = (R(90), 0, 0); wall.location = (0, 2.2, 0); cu.materials.append(m)
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 4.2, 0), rotation=(R(90), 0, 0)); bpy.context.object.data.materials.append(m)
    block((1.3, 1.3, 1.45), (0, 1.0, 0.725), 14, m)
    block((9, 1.3, 0.32), (5.4, 1.6, 0.16), 0, m)
    r = solitaire(metal("yellow"), mat_gem(0.016)); r.scale = (0.5,) * 3; r.rotation_euler = (R(-6), 0, R(24)); r.location = (0, 0.95, 1.95)
    camera((1.2, -12.5, 2.5), (1.55, 1.0, 1.95), 58, (0, 0.8, 2.3), 4)

s.render.filepath = out
bpy.ops.render.render(write_still=True)
