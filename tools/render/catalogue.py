"""Catalogue stills. Usage: catalogue.py NAME OUT W H SAMPLES"""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from pieces import *

name, out, W, H, spp = sys.argv[1], sys.argv[2], *map(int, sys.argv[3:6])
s = reset(W, H, spp, exposure=0.35)
R = math.radians
CREAM, CLAY, NAVY = (0.80, 0.755, 0.70), (0.25, 0.205, 0.165), (0.007, 0.016, 0.062)
white = lambda: mat_gem(0.012)
melee = mat_melee


def sun(elev, az, power=5.2):
    l = bpy.data.lights.new("sun", "SUN"); l.energy, l.angle, l.color = power, 0.012, (1, 0.90, 0.78)
    o = bpy.data.objects.new("sun", l); bpy.context.collection.objects.link(o)
    d = Vector((math.cos(R(elev)) * math.cos(R(az)), math.cos(R(elev)) * math.sin(R(az)), math.sin(R(elev))))
    o.rotation_euler = d.to_track_quat("Z", "Y").to_euler()


def stage(color, elev=33, az=205, sparks=18, wall=None, step=None, power=5.2):
    m = principled("plaster", color, 0.92, bump=((1.6, 0.25, 0.10), (26, 0.10, 0.02)))
    bpy.ops.mesh.primitive_plane_add(size=200); bpy.context.object.data.materials.append(m)
    if wall is not None:
        bpy.ops.mesh.primitive_plane_add(size=200, location=(0, wall, 0), rotation=(R(90), 0, 0)); bpy.context.object.data.materials.append(m)
    if step:
        size, loc, rot = step
        bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=(0, 0, R(rot))); o = bpy.context.object
        o.scale = size; bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        b = o.modifiers.new("b", "BEVEL"); b.width, b.segments = 0.035, 4; o.data.materials.append(m)
    k = 0.55 if color == NAVY else 1
    glow_world((0.30 * k, 0.31 * k, 0.33 * k), (1, 0.9, 0.8), 0.25, 90, 2, 0.5, sparks=sparks)
    sun(elev, az, power)
    return m


def hang(color=CLAY, sparks=24):
    stage(color, 38, 232, sparks, wall=0.95, power=6.5 if color == NAVY else 4.6)


def post(o, loc, rot):
    o.location, o.rotation_euler = loc, tuple(R(a) for a in rot)
    return o


if name in ("ruby-ring", "emerald-ring", "sapphire-ring"):
    gem = name.split("-")[0]
    shape, metal_, size, halo = {"ruby": ("cushion", "yellow", 0.40, None), "emerald": ("emerald", "yellow", 0.44, None), "sapphire": ("oval", "platinum", 0.40, melee())}[gem]
    stage(CREAM, step=((5, 2.4, 0.9), (0.4, 2.1, 0.45), -8))
    post(gem_ring(shape, size, metal(metal_), mat_gem(0.02, gem), halo), (0, 0.10, 0.99), (30, 0, 14))
    camera((0.4, -8.0, 5.2), (0.05, 0.0, 1.12), 84, (0, -0.4, 1.9), 3.2)
elif name in ("ruby", "emerald", "sapphire", "diamond"):
    stage(CREAM if name != "diamond" else CLAY, 32, 215, 26)
    g = mat_gem(0.02, name)
    kinds = {"ruby": ("cushion", "oval", "round"), "emerald": ("emerald",) * 3, "sapphire": ("oval", "cushion", "round"), "diamond": ("round", "oval", "emerald")}[name]
    for shape, r, x, y, spin in zip(kinds, (0.62, 0.42, 0.34), (-0.05, 0.86, -0.66), (0.25, -0.35, -0.50), (18, 60, 130)):
        d = diamond("g", r, g, shape)
        # rest on the pavilion: tilt until the lowest points touch
        d.rotation_euler = (R(47), 0, R(spin - 20)); bpy.context.view_layer.update()
        low = min((d.matrix_world @ v.co).z for v in d.data.vertices)
        d.location = (x, y, -low)
    camera((0.2, -6.4, 5.4), (0.18, 0.22, 0.36), 88, (0, 0, 0.6), 3.0)
elif name == "tennis-necklace":
    hang(NAVY, 44)
    path = drape(2.3, 5.2, 2.0, 0.55)
    ms, sc = [], []
    for p, t, u in along(path, lambda u: 0.40 * (0.62 + 0.38 * math.exp(-(((u - 0.5) / 0.2) ** 2)))):
        k = 0.62 + 0.38 * math.exp(-(((u - 0.5) / 0.2) ** 2))
        ms.append(frame(p, (0, -1, 0.12), t) @ Matrix.Rotation(R(rng.normal(0, 6)), 4, "X") @ Matrix.Rotation(R(rng.normal(0, 5)), 4, "Y")); sc.append(k)
    spread(collet(0.185, metal("platinum"), melee()), ms, sc)
    camera((0.5, -10.5, 4.0), (0.0, 0.4, 3.35), 74, (0, 0.4, 2.2), 4)
elif name == "tennis-bracelet":
    stage(CREAM, 34, 215)
    path = [(2.55 * math.cos(a), 2.05 * math.sin(a), 0.27) for a in np.linspace(0, TAU, 240)]
    n = 46; L = sum((Vector(b) - Vector(a)).length for a, b in zip(path, path[1:]))
    pts = along(path, L / n)[:n]
    spread(collet(0.148, metal("yellow"), melee()), [frame(p, (p.x / 2.55 ** 2, p.y / 2.05 ** 2, 0.08), t) @ Matrix.Rotation(R(rng.normal(0, 5)), 4, "X") @ Matrix.Rotation(R(rng.normal(0, 4)), 4, "Y") for p, t, _ in pts])
    camera((0.8, -11.5, 7.6), (0.05, 0.0, 0.2), 68, (0.3, -2.0, 0.27), 3.6)
elif name == "cuban-star":
    hang(CLAY)
    g, w = metal("yellow"), melee()
    cuban(drape(2.5, 6.0, 3.35, 0.62), (0, -1, 0), g, w, L=0.66, r=0.05)
    e = pave_plate(outline([star(1.4)]), 0.24, 0.058, g, w); post(e, (0, 0.42, 1.85), (90, 0, 0))
    bail(g, 3.26, 0.20, 0.05, 0.45)
    camera((0.6, -12.0, 3.6), (0.05, 0.4, 2.95), 72, (0, 0.3, 2.0), 5)
elif name == "name-necklace":
    hang(NAVY)
    g, w = metal("yellow"), melee()
    cuban(drape(2.6, 5.6, 2.95, 0.66), (0, -1, 0), g, w, L=0.52, r=0.04)
    e = pave_plate(text_curve("BIFROST", 1.55), 0.22, 0.041, g, w, 0.02); post(e, (0, 0.48, 2.12), (90, 0, 0))
    pl = parent("bar", [tube("bar", [(-2.0, 0, 0), (2.0, 0, 0)], [0.05, 0.05], g)]); pl.location = (0, 0.60, 2.12)
    bail(g, 2.80, 0.24, 0.045, 0.5)
    camera((0.6, -12.5, 3.7), (0.0, 0.4, 3.0), 62, (0, 0.3, 2.1), 5)
elif name == "studs":
    stage(CREAM, 32, 212, step=((4, 2, 0.55), (1.0, 1.75, 0.275), -10))
    g, w = metal("platinum"), white()
    for loc, rot in (((-0.42, -0.1, 0.33), (62, 0, -14)), ((0.52, 0.22, 0.33), (58, 0, 26))):
        obs, _ = head("round", 0.36, 0, g, w, claw=0.03)
        obs.append(tube("post", [(0, 0, 0.06), (0, 0, -0.85)], [0.034, 0.034], g))
        e = parent("stud", obs); post(e, loc, rot)
    camera((0.2, -6.0, 3.6), (0.06, 0.05, 0.42), 88, (0, -0.4, 0.5), 3)
elif name == "hoops":
    stage(CREAM, 32, 215, step=((5, 2.4, 0.8), (0.8, 2.3, 0.4), -8))
    for i, (loc, rot) in enumerate((((-0.55, 0.0, 1.0), (-6, 0, 52)), ((0.68, 0.55, 1.0), (-6, 0, 22)))):
        post(pave_band(metal("yellow"), melee(), f"hoop{i}"), loc, rot)
    camera((0.4, -8.4, 4.4), (0.08, 0.25, 0.92), 78, (0, -0.2, 1.2), 3.6)
elif name == "piercing":
    stage(CLAY, 34, 215, 24)
    g, w = metal("yellow"), white()
    obs, _ = head("round", 0.19, 0, g, w, claw=0.02)
    obs += [tube("post", [(0, 0, 0.05), (0, 0, -0.72)], [0.045, 0.045], g), tube("disc", [(0, 0, -0.72), (0, 0, -0.745), (0, 0, -0.77)], [0.2, 0.21, 0.19], g, sides=32)]
    post(parent("labret", obs), (-0.36, -0.12, 0.20), (72, 0, -36))
    h = [tube("hoop", [(0.42 * math.sin(a), 0, 0.42 * math.cos(a)) for a in np.linspace(0, TAU, 64, endpoint=False)], [0.05] * 64, g, True)]
    src = diamond("ps", 0.046, melee())
    h += spread([src], [frame((0.472 * math.sin(a), 0, 0.472 * math.cos(a)), (math.sin(a), 0, math.cos(a)), (0, 1, 0)) for a in np.linspace(-1.9, 1.9, 21)])
    post(parent("hoop", h), (0.40, 0.32, 0.475), (-5, 0, 40))
    camera((0.2, -4.6, 2.6), (0.03, 0.08, 0.36), 88, (0, -0.1, 0.4), 3.2)
elif name == "grills":
    stage(NAVY, 36, 230, 30, wall=3.4, step=((9, 3.4, 1.0), (0.2, 1.4, 0.5), 0), power=6.5)
    g, w = metal("yellow"), melee()
    widths = [0.74, 0.70, 0.90, 0.90, 0.70, 0.74]; heights = [1.02, 0.96, 1.12, 1.12, 0.96, 1.02]
    x = -sum(widths) / 2; rad = 2.5; backs = []
    for i, (tw, th) in enumerate(zip(widths, heights)):
        a = (x + tw / 2) / rad; x += tw
        pts = [((tw * 0.49) * math.copysign(abs(math.cos(t)) ** 0.62, math.cos(t)) * (0.90 + 0.10 * (1 if math.sin(t) < 0 else 1 - abs(math.sin(t)))), (th / 2) * math.copysign(abs(math.sin(t)) ** 0.62, math.sin(t))) for t in np.linspace(0, TAU, 48, endpoint=False)]
        e = pave_plate(outline([pts]), 0.26, 0.052, g, w, 0.06)
        e.location = (rad * math.sin(a), 0.4 + rad * (1 - math.cos(a)), 1.0 + 1.12 - th / 2)
        e.rotation_euler = (R(90), 0, a)
        backs.append((rad * 0.94 * math.sin(a), 0.4 + rad * (1 - 0.94 * math.cos(a)) + 0.06, 1.0 + 0.72))
    tube("back", backs, [0.15] * len(backs), g)
    camera((0.9, -9.5, 3.6), (0.0, 0.6, 1.75), 62, (0, 0.2, 1.6), 4)
elif name == "glasses":
    stage(CREAM, 33, 215, wall=17, power=5.0)
    g, w = metal("yellow"), melee()
    lens = bpy.data.materials.new("lens"); lens.use_nodes = True
    t = lens.node_tree; t.nodes.clear(); o_ = t.nodes.new("ShaderNodeOutputMaterial"); mx = t.nodes.new("ShaderNodeMixShader"); mx.inputs[0].default_value = 0.14
    tr = t.nodes.new("ShaderNodeBsdfTransparent"); tr.inputs[0].default_value = (0.42, 0.52, 0.80, 1); gl = t.nodes.new("ShaderNodeBsdfGlossy"); gl.inputs["Roughness"].default_value = 0.02
    t.links.new(tr.outputs[0], mx.inputs[1]); t.links.new(gl.outputs[0], mx.inputs[2]); t.links.new(mx.outputs[0], o_.inputs[0])
    sup = lambda w_, h_, k=0.72: [(w_ * math.copysign(abs(math.cos(q)) ** k, math.cos(q)), h_ * math.copysign(abs(math.sin(q)) ** k, math.sin(q)) * (1 if math.sin(q) > 0 else 0.95)) for q in np.linspace(0, TAU, 72, endpoint=False)]
    obs = []
    for sx in (-1, 1):
        e = pave_rim(sup(2.66, 2.14), sup(2.30, 1.78), 0.26, 0.12, g, w, 0.04); e.location = (sx * 3.25, 0, 0); obs.append(e)
        cu = outline([sup(2.36, 1.84)]); lo = bpy.data.objects.new("lens", cu); bpy.context.collection.objects.link(lo); cu.materials.append(lens); lo.location = (sx * 3.25, 0, -0.12); obs.append(lo)
        obs.append(tube("temple", [(sx * x, y, z) for x, y, z in ((5.75, 0.95, -0.12), (6.05, 0.95, -0.2), (6.2, 0.95, -0.6), (6.2, 0.95, -4), (6.15, 0.9, -9), (6.1, 0.3, -11.5), (6.0, -1.2, -13.5))], [0.13, 0.13, 0.12, 0.11, 0.10, 0.13, 0.12], g))
    obs.append(tube("bridge", [(-0.72, 0.55, -0.1), (-0.4, 0.85, -0.05), (0, 0.95, 0), (0.4, 0.85, -0.05), (0.72, 0.55, -0.1)], [0.12] * 5, g))
    e = parent("glasses", obs); e.rotation_euler = (R(84), 0, R(24)); e.location = (0, 0, 2.12)
    camera((3.0, -34, 14), (0.6, 2.2, 2.0), 63, (0.5, -1.5, 2.3), 5)
elif name == "buckle":
    stage(CLAY, 36, 215, 24)
    g, w = metal("yellow"), melee()
    plate = principled("brushed", METALS["yellow"], 0.30, 1.0)
    leather = principled("leather", (0.012, 0.016, 0.035), 0.55, bump=((9, 0.35, 0.05), (40, 0.2, 0.02)))
    cu = outline([rrect(7.6, 5.4, 0.9)]); cu.extrude, cu.bevel_depth, cu.bevel_resolution = 0.10, 0.06, 4; cu.materials.append(plate)
    b = bpy.data.objects.new("plate", cu); bpy.context.collection.objects.link(b); b.location.z = 0
    f = pave_plate(outline([rrect(7.6, 5.4, 0.9), rrect(6.55, 4.35, 0.5)]), 0.36, 0.118, g, w, 0.05); f.location.z = 0.32
    st = pave_plate(outline([star(1.85)]), 0.3, 0.10, g, w); st.location.z = 0.42
    belt = outline([rrect(40, 3.7, 0.1)]); belt.extrude, belt.bevel_depth = 0.12, 0.06; belt.materials.append(leather)
    bo = bpy.data.objects.new("belt", belt); bpy.context.collection.objects.link(bo); bo.location.z = -0.32
    e = parent("buckle", [b, f, st, bo]); e.rotation_euler = (0, 0, R(24)); e.location = (0, 0, 0.55)
    camera((1.0, -20, 24), (0, 0.1, 0.4), 84, (0, -0.4, 0.8), 6)
elif name == "phone-case":
    stage(CREAM, 34, 212, wall=16, step=((40, 8, 5), (2, 7.2, 2.5), -6), power=5.0)
    g, w = metal("yellow"), melee()
    case = principled("case", (0.012, 0.03, 0.115), 0.38)
    black = principled("glass", (0.004, 0.004, 0.006), 0.05)
    cu = outline([rrect(7.4, 15.0, 1.15)]); cu.extrude, cu.bevel_depth, cu.bevel_resolution = 0.28, 0.2, 5; cu.offset = -0.2; cu.materials.append(case)
    b = bpy.data.objects.new("case", cu); bpy.context.collection.objects.link(b)
    f = pave_rim(rrect(6.95, 14.55, 0.97), rrect(6.3, 13.9, 0.645), 0.16, 0.20, g, w, 0.03); f.location.z = 0.56
    st = pave_plate(outline([star(2.5)]), 0.2, 0.125, g, w); st.location = (0, -0.9, 0.62)
    cam_ = outline([rrect(1.6, 3.2, 0.8)]); cam_.extrude, cam_.bevel_depth = 0.1, 0.05; cam_.materials.append(black)
    co = bpy.data.objects.new("cam", cam_); bpy.context.collection.objects.link(co); co.location = (-1.95, 4.75, 0.5)
    ls = []
    for lx, ly in ((-1.95, 5.5), (-1.95, 4.0)):
        ls += [tube("lr", [(lx + 0.5 * math.cos(a), ly + 0.5 * math.sin(a), 0.66) for a in np.linspace(0, TAU, 40, endpoint=False)], [0.06] * 40, g, True)]
    e = parent("phone", [b, f, st, co] + ls); e.rotation_euler = (R(66), 0, R(14)); e.location = (0, 0.1, 6.95)
    camera((2.0, -44, 17), (0.5, 1.2, 6.4), 78, (0, -1, 6.5), 6)
elif name == "studio-hero":     # wide: a star on a chain, hanging on the right; copy goes on the left
    hang(NAVY)
    g, w = metal("yellow"), melee()
    cuban([(x + 2.6, y, z) for x, y, z in drape(2.4, 6.0, 3.35, 0.62)], (0, -1, 0), g, w, L=0.66, r=0.05)
    e = pave_plate(outline([star(1.55)]), 0.26, 0.055, g, w); post(e, (2.6, 0.42, 1.72), (90, 0, 0))
    b = bail(g, 3.28, 0.20, 0.05, 0.45); b.location.x = 2.6
    area((-2.5, -9, 7.5), (2.6, 0, 2), 1.6, 1500, (1, 0.97, 0.93), 0.7)
    area((7.5, -7, 1.5), (2.6, 0, 2), 0.8, 700, (0.86, 0.93, 1), 2.5)
    camera((0.6, -12.5, 3.3), (0.35, 0.4, 2.75), 62, (2.6, 0.3, 1.9), 6)
elif name == "initial":         # one letter, emeralds on yellow gold
    hang(CLAY)
    g = metal("yellow")
    e = pave_plate(text_curve("A", 3.3), 0.26, 0.068, g, mat_melee("emerald")); post(e, (0, 0.42, 2.0), (90, 0, 0))
    cuban(drape(2.3, 6.0, 3.42, 0.62), (0, -1, 0), g, melee(), L=0.50, r=0.04)
    bail(g, 3.30, 0.20, 0.045, 0.48)
    camera((0.6, -11.5, 3.5), (0.03, 0.4, 2.85), 74, (0, 0.3, 2.0), 5)
elif name == "buckle-ruby":     # platinum, ruby star
    stage(CREAM, 36, 215, 24)
    g, w = metal("platinum"), melee()
    cu = outline([rrect(7.6, 5.4, 0.9)]); cu.extrude, cu.bevel_depth, cu.bevel_resolution = 0.10, 0.06, 4; cu.materials.append(principled("brushed", METALS["platinum"], 0.30, 1.0))
    b = bpy.data.objects.new("plate", cu); bpy.context.collection.objects.link(b)
    f = pave_plate(outline([rrect(7.6, 5.4, 0.9), rrect(6.55, 4.35, 0.5)]), 0.36, 0.118, g, w, 0.05); f.location.z = 0.32
    st = pave_plate(outline([star(2.0)]), 0.3, 0.10, g, mat_melee("ruby")); st.location.z = 0.42
    belt = outline([rrect(40, 3.7, 0.1)]); belt.extrude, belt.bevel_depth = 0.12, 0.06; belt.materials.append(principled("leather", (0.10, 0.045, 0.022), 0.5, bump=((9, 0.35, 0.05), (40, 0.2, 0.02))))
    bo = bpy.data.objects.new("belt", belt); bpy.context.collection.objects.link(bo); bo.location.z = -0.32
    e = parent("buckle", [b, f, st, bo]); e.rotation_euler = (0, 0, R(-20)); e.location = (0, 0, 0.55)
    camera((-1.0, -20, 24), (0, 0.1, 0.4), 80, (0, -0.4, 0.8), 6)

s.render.filepath = out
bpy.ops.render.render(write_still=True)
