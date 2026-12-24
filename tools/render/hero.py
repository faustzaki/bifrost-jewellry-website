"""Hero loop: solitaire standing in still dark water. Usage: hero.py OUT W H SAMPLES [frames start end total]"""
import sys, math
import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
from jewels import *

out, W, H, spp = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), int(sys.argv[4])
start, end, total = (map(int, sys.argv[5:8])) if len(sys.argv) > 7 else (0, 0, 144)
portrait = H > W
s = reset(W, H, spp, exposure=0.45)
s.cycles.max_bounces, s.cycles.transmission_bounces, s.cycles.adaptive_threshold = 14, 12, 0.04
glow_world((0.010, 0.0095, 0.009), (1, 0.80, 0.60), 0.24, 78, 0.9, 0.24, sparks=58)

ring = solitaire(metal("yellow"), mat_gem(0.02))
ring.rotation_euler = (math.radians(38), 0, math.radians(-38))
ring.location = (0, 0.32, 0.55)

# Water: mirror-dark plane with a looping, travelling ripple built from 4D noise
m, t, o = nodes("water")
p = t.nodes.new("ShaderNodeBsdfPrincipled")
p.inputs["Base Color"].default_value = (0.004, 0.004, 0.0045, 1)
p.inputs["Roughness"].default_value = 0.035
p.inputs["IOR"].default_value = 1.5
geo = t.nodes.new("ShaderNodeNewGeometry")
waves = []
for scale, amp in ((1.1, 1.0), (3.0, 0.22)):
    n = t.nodes.new("ShaderNodeTexNoise")
    n.noise_dimensions = "4D"
    n.inputs["Scale"].default_value = scale
    n.inputs["Detail"].default_value = 1
    mp = t.nodes.new("ShaderNodeMapping")
    t.links.new(geo.outputs["Position"], mp.inputs["Vector"])
    t.links.new(mp.outputs[0], n.inputs["Vector"])
    waves.append((n, mp, amp))
b = t.nodes.new("ShaderNodeBump")
b.inputs["Strength"].default_value = 0.10
b.inputs["Distance"].default_value = 0.16
add = t.nodes.new("ShaderNodeMath"); add.operation = "MULTIPLY_ADD"; add.inputs[1].default_value = waves[1][2]
t.links.new(waves[1][0].outputs[0], add.inputs[0]); t.links.new(waves[0][0].outputs[0], add.inputs[2])
t.links.new(add.outputs[0], b.inputs["Height"]); t.links.new(b.outputs[0], p.inputs["Normal"])
t.links.new(p.outputs[0], o.inputs["Surface"])
bpy.ops.mesh.primitive_plane_add(size=60)
bpy.context.object.data.materials.append(m)

# Light: sweeping key, cool rim, overhead sheet for the crown facets
key = area((-3.6, -1.0, 4.2), (0, 0, 1.2), 1.0, 190, (1, 0.95, 0.88), 2.6)
area((3.9, 1.6, 2.6), (0, 0, 1.2), 0.45, 130, (0.86, 0.93, 1), 3)
area((0.9, -2.6, 6.0), (0, -0.4, 1.5), 1.1, 170, (1, 0.97, 0.93), 0.5)

def stone_pos():
    bpy.context.view_layer.update()
    return bpy.data.objects["stone"].matrix_world.translation.copy()


focus = stone_pos()
cam = camera((0, -6.2, 3.9), (0, 0.05, 0.98), 58, focus, 2.0)
cam.data.shift_x = 0.0 if portrait else -0.17   # ring sits right of centre, copy on the left

for f in range(start, end + 1):
    u = TAU * f / total
    # everything follows cos(u), so frame f equals frame total-f and only half is rendered
    e = math.cos(u)
    for n, mp, _ in waves:
        mp.inputs["Location"].default_value = (0.20 * e, 0.12 * e, 0)
        n.inputs["W"].default_value = 0.35 * e
    ring.rotation_euler.z = math.radians(-34 + 12 * e)
    key.location.x = -2.6 + 1.7 * e
    key.rotation_euler = (stone_pos() - key.location).to_track_quat("-Z", "Y").to_euler()
    s.render.filepath = out if start == end else f"{out}/{f:04d}.png"
    if start != end and os.path.exists(s.render.filepath):
        continue
    bpy.ops.render.render(write_still=True)
