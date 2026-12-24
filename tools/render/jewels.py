"""Bifrost jewellery models and materials for Blender (bpy). Unit: 1 = 10 mm."""
import math
import bpy, bmesh
import numpy as np
from mathutils import Vector, Matrix

TAU = math.tau


def polar(r, deg, z):
    a = math.radians(deg)
    return np.array([r * math.cos(a), r * math.sin(a), z])


def plane(a, b, c):
    n = np.cross(b - a, c - a)
    n = n / np.linalg.norm(n)
    d = float(n @ a)
    return (n, d) if d > 0 else (-n, -d)


def brilliant_planes(table=0.56, crown=34.5, pav=40.8, girdle=0.018, star=0.79, lower=0.24):
    """Round brilliant (girdle radius 1) as outward half-spaces n.x <= d."""
    g = girdle
    c, p = math.tan(math.radians(crown)), math.tan(math.radians(pav))
    ht, hp = g + c * (1 - table), -g - p
    out = [(np.array([0, 0, 1.0]), ht)]
    cos = math.cos(math.radians(22.5))
    zs = g + c * (1 - star * cos)          # valley between two bezels
    zl = -g - p * (1 - lower * cos)        # valley between two pavilion mains
    for k in range(8):
        a = 45 * k
        ac, ap = math.radians(crown), math.radians(pav)
        out.append((np.array([math.sin(ac) * math.cos(math.radians(a)), math.sin(ac) * math.sin(math.radians(a)), math.cos(ac)]), math.sin(ac) + math.cos(ac) * g))
        out.append((np.array([math.sin(ap) * math.cos(math.radians(a)), math.sin(ap) * math.sin(math.radians(a)), -math.cos(ap)]), math.sin(ap) + math.cos(ap) * g))
        s = polar(star, a + 22.5, zs)
        l = polar(lower, a + 22.5, zl)
        out.append(plane(polar(table, a, ht), polar(table, a + 45, ht), s))
        for q in (0, 22.5):
            out.append(plane(s, polar(1, a + q, g), polar(1, a + q + 22.5, g)))
            out.append(plane(l, polar(1, a + q, -g), polar(1, a + q + 22.5, -g)))
    for k in range(32):
        a = math.radians(11.25 * k + 5.625)
        out.append((np.array([math.cos(a), math.sin(a), 0]), 0.992))
    return out


def link(name, bm, mat=None, smooth=False):
    me = bpy.data.meshes.new(name)
    bm.normal_update()
    bm.to_mesh(me)
    bm.free()
    ob = bpy.data.objects.new(name, me)
    bpy.context.collection.objects.link(ob)
    if mat:
        me.materials.append(mat)
    if smooth:
        for p in me.polygons:
            p.use_smooth = True
    return ob


def _facet(az, angle, r, z, up):
    s, c = math.sin(math.radians(angle)), math.cos(math.radians(angle)) * up
    return np.array([s * math.cos(math.radians(az)), s * math.sin(math.radians(az)), c]), s * r + c * z


def cut_planes(shape="round"):
    """Half-spaces for every cut. Same recipes as src/lib/ring/stone.ts."""
    if shape == "round":
        return brilliant_planes()
    if shape == "oval":
        out = []
        for n, d in brilliant_planes():
            m = np.array([n[0] / 0.86, n[1] / 1.2, n[2]])
            l = np.linalg.norm(m)
            out.append((m / l, d / l))
        return out
    if shape == "cushion":
        reach = lambda x, y: 0.94 * (abs(x) ** 1.5 + abs(y) ** 1.5) ** (1 / 1.5)
        out = []
        for n, d in brilliant_planes():
            s = math.hypot(n[0], n[1])
            out.append((n, d if s < 1e-6 else d + s * (reach(n[0] / s, n[1] / s) - 1)))
        return out
    a, b, g = 0.76, 1.06, 0.018        # emerald: stepped, cut corners
    out = [(np.array([0, 0, 1.0]), g + 0.25)]
    for k in range(8):
        az = 45 * k
        r = (a + b) / math.sqrt(2) - 0.2 if k % 2 else (b if k % 4 else a)
        out.append((np.array([math.cos(math.radians(az)), math.sin(math.radians(az)), 0]), r))
        for up, steps in ((1, ((46, 0.1), (35, 0.13), (24, 0))), (-1, ((53, 0.22), (44, 0.26), (36, 0)))):
            inset, z = 0, g * up
            for angle, step in steps:
                out.append(_facet(az, angle, r - inset, z, up))
                inset += step
                z += up * step * math.tan(math.radians(angle))
    return out


def diamond(name, radius, mat, shape="round"):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=4)
    for n, d in cut_planes(shape):
        geom = bm.verts[:] + bm.edges[:] + bm.faces[:]
        res = bmesh.ops.bisect_plane(bm, geom=geom, plane_co=Vector(n * d), plane_no=Vector(n), clear_outer=True, dist=1e-6)
        edges = [e for e in res["geom_cut"] if isinstance(e, bmesh.types.BMEdge)]
        if len(edges) > 2:
            bmesh.ops.contextual_create(bm, geom=edges)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-4)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    bmesh.ops.scale(bm, verts=bm.verts[:], vec=(radius,) * 3)
    return link(name, bm, mat)


def band(name, inner, thick, width, mat, taper=None, segs=256, prof=28, power=2.6):
    """Ring around the Y axis, top at +Z. taper(angle_from_top) -> (width, thickness) factors."""
    bm = bmesh.new()
    rows = []
    for i in range(segs):
        a = TAU * i / segs
        fw, ft = taper(min(a, TAU - a)) if taper else (1, 1)
        row = []
        for j in range(prof):
            t = TAU * j / prof
            c, s = math.cos(t), math.sin(t)
            x = math.copysign(abs(c) ** (2 / power), c) * thick * ft / 2
            y = math.copysign(abs(s) ** (2 / power), s) * width * fw / 2
            r = inner + thick * ft / 2 + x
            row.append(bm.verts.new((r * math.sin(a), y, r * math.cos(a))))
        rows.append(row)
    for i in range(segs):
        for j in range(prof):
            A, B = rows[i], rows[(i + 1) % segs]
            bm.faces.new((A[j], A[(j + 1) % prof], B[(j + 1) % prof], B[j]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return link(name, bm, mat, True)


def tube(name, pts, radii, mat, closed=False, sides=14):
    """Smooth tube along points, with rounded ends when open."""
    pts = [Vector(p) for p in pts]
    n = len(pts)
    bm = bmesh.new()
    rows, ref = [], None
    for i, p in enumerate(pts):
        t = (pts[(i + 1) % n] - pts[i - 1]) if closed else (pts[min(i + 1, n - 1)] - pts[max(i - 1, 0)])
        t.normalize()
        ref = (ref - t * ref.dot(t)).normalized() if ref else t.orthogonal().normalized()
        b = t.cross(ref)
        rows.append([bm.verts.new(p + radii[i] * (math.cos(TAU * j / sides) * ref + math.sin(TAU * j / sides) * b)) for j in range(sides)])
    for i in range(n if closed else n - 1):
        A, B = rows[i], rows[(i + 1) % n]
        for j in range(sides):
            bm.faces.new((A[j], A[(j + 1) % sides], B[(j + 1) % sides], B[j]))
    if not closed:
        for r in (rows[0], rows[-1]):
            bm.faces.new(r)
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    return link(name, bm, mat, True)


def bez(p, n):
    p = [np.array(q, float) for q in p]
    out = []
    for i in range(n):
        t = i / (n - 1)
        out.append(tuple((1 - t) ** 3 * p[0] + 3 * t * (1 - t) ** 2 * p[1] + 3 * t * t * (1 - t) * p[2] + t ** 3 * p[3]))
    return out


def rounded(n, r0, r1):
    """Radii along a claw: r0 to r1 with a domed tip."""
    out = []
    for i in range(n):
        t = i / (n - 1)
        r = r0 + (r1 - r0) * t
        e = (1 - t) * (n - 1) / 4
        out.append(max(1e-4, r * math.sqrt(max(0, 1 - (1 - min(1, e)) ** 2))))
    return out


def claws(prefix, R, base, seat, mat, count=6, phase=0, r=0.034):
    """Curved claws from a common base to just over the crown. seat = girdle height."""
    obs = []
    for k in range(count):
        a = phase + TAU * k / count
        c, s = math.cos(a), math.sin(a)
        prof = bez([(0.05, base), (R * 0.75, base + 0.03), (R * 1.09, seat - 0.24 * R), (R * 1.055, seat + 0.09 * R)], 22)
        prof += bez([(R * 1.055, seat + 0.09 * R), (R * 1.045, seat + 0.17 * R), (R * 1.0, seat + 0.2 * R), (R * 0.88, seat + 0.215 * R)], 12)[1:]
        obs.append(tube(f"{prefix}_claw{k}", [(x * c, x * s, z) for x, z in prof], rounded(len(prof), r * 1.12, r * 0.98), mat))
    return obs


def circle(R, z, n=128):
    return [(R * math.cos(TAU * i / n), R * math.sin(TAU * i / n), z) for i in range(n)]


def parent(name, obs):
    e = bpy.data.objects.new(name, None)
    bpy.context.collection.objects.link(e)
    for o in obs:
        o.parent = e
    return e


def solitaire(metal, gem, R=0.42):
    inner, thick = 0.84, 0.165

    def taper(a):
        k = math.exp(-((a / 0.62) ** 2))
        return 1 - 0.34 * k, 1 - 0.12 * k

    top = inner + thick
    seat = top + 0.36
    ob = [band("band", inner, thick, 0.215, metal, taper)]
    st = diamond("stone", R, gem)
    st.location.z = seat
    st.rotation_euler.z = math.radians(11.25)
    ob.append(st)
    ob += claws("sol", R, top - 0.05, seat, metal)
    ob.append(tube("rail", circle(R * 0.80, seat - 0.27 * R), [0.021] * 128, metal, closed=True))
    return parent("solitaire", ob)


def pave_band(metal, gem, name="pave", inner=0.84, n=40, r=0.058):
    ob = [band(name, inner, 0.13, 0.17, metal, power=3.4)]
    ring = inner + 0.13
    src = diamond(name + "_g", r, gem)
    for k in range(n):
        a = TAU * k / n
        g = src if k == 0 else src.copy()
        if k:
            bpy.context.collection.objects.link(g)
        g.matrix_world = Matrix.Rotation(a, 4, "Y") @ Matrix.Translation((0, 0, ring + 0.004))
        ob.append(g)
        for s in (-1, 1):
            b = a + TAU / n / 2
            bm = bmesh.new()
            bmesh.ops.create_uvsphere(bm, u_segments=12, v_segments=8, radius=0.0145)
            bead = link("bead", bm, metal, True)
            bead.location = ((ring + 0.006) * math.sin(b), s * 0.046, (ring + 0.006) * math.cos(b))
            ob.append(bead)
    return parent(name, ob)


# ---------- materials ----------
def nodes(name):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    t = m.node_tree
    t.nodes.clear()
    return m, t, t.nodes.new("ShaderNodeOutputMaterial")


GEMS = {"diamond": ((1, 1, 1), 2.418), "ruby": ((0.80, 0.035, 0.10), 2.0), "emerald": ((0.03, 0.58, 0.30), 1.95), "sapphire": ((0.07, 0.17, 0.78), 2.0)}


def mat_gem(spread=0.03, gem="diamond"):
    """A cut stone with dispersion: one refraction per primary, each with its own IOR."""
    m, t, out = nodes(gem)
    tint, base = GEMS[gem]
    prev = None
    for i, ior in enumerate((base - spread, base, base + spread * 1.3)):
        g = t.nodes.new("ShaderNodeBsdfGlass")
        g.inputs["Color"].default_value = tuple(tint[i] if k == i else 0 for k in range(3)) + (1,)
        g.inputs["Roughness"].default_value = 0
        g.inputs["IOR"].default_value = ior
        if prev:
            a = t.nodes.new("ShaderNodeAddShader")
            t.links.new(prev.outputs[0], a.inputs[0])
            t.links.new(g.outputs[0], a.inputs[1])
            prev = a
        else:
            prev = g
    t.links.new(prev.outputs[0], out.inputs["Surface"])
    return m


def mat_melee(gem="diamond"):
    """Small stones: plain glass mixed with bright facets, so they read white and stay noise-free."""
    m, t, out = nodes("melee_" + gem)
    tint = GEMS[gem][0]
    g = t.nodes.new("ShaderNodeBsdfGlass"); g.inputs["Roughness"].default_value = 0; g.inputs["IOR"].default_value = 2.418; g.inputs["Color"].default_value = (*tint, 1)
    f = t.nodes.new("ShaderNodeBsdfGlossy"); f.inputs["Color"].default_value = (*[0.25 + 0.75 * c if gem != "diamond" else 1 for c in tint], 1); f.inputs["Roughness"].default_value = 0.04
    mix = t.nodes.new("ShaderNodeMixShader"); mix.inputs[0].default_value = 0.5 if gem == "diamond" else 0.38
    t.links.new(g.outputs[0], mix.inputs[1]); t.links.new(f.outputs[0], mix.inputs[2]); em = t.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = 0.02 if gem == "diamond" else 0.05; em.inputs["Color"].default_value = (*tint, 1)
    add = t.nodes.new("ShaderNodeAddShader"); t.links.new(mix.outputs[0], add.inputs[0]); t.links.new(em.outputs[0], add.inputs[1])
    t.links.new(add.outputs[0], out.inputs["Surface"])
    return m


def principled(name, color, rough, metallic=0.0, bump=None):
    m, t, out = nodes(name)
    p = t.nodes.new("ShaderNodeBsdfPrincipled")
    p.inputs["Base Color"].default_value = (*color, 1)
    p.inputs["Roughness"].default_value = rough
    p.inputs["Metallic"].default_value = metallic
    t.links.new(p.outputs[0], out.inputs["Surface"])
    if bump:
        prev = None
        co = t.nodes.new("ShaderNodeTexCoord")
        for scale, strength, dist in bump:
            n = t.nodes.new("ShaderNodeTexNoise")
            n.inputs["Scale"].default_value = scale
            n.inputs["Detail"].default_value = 8
            t.links.new(co.outputs["Object"], n.inputs["Vector"])
            b = t.nodes.new("ShaderNodeBump")
            b.inputs["Strength"].default_value = strength
            b.inputs["Distance"].default_value = dist
            t.links.new(n.outputs[0], b.inputs["Height"])
            if prev:
                t.links.new(prev.outputs[0], b.inputs["Normal"])
            prev = b
        t.links.new(prev.outputs[0], p.inputs["Normal"])
    return m


METALS = {"yellow": (0.93, 0.63, 0.30), "rose": (0.90, 0.55, 0.42), "platinum": (0.78, 0.765, 0.74)}


def metal(kind="yellow", rough=0.085):
    return principled("metal_" + kind, METALS[kind], rough, 1.0)


# ---------- scene ----------
def area(loc, target, size, power, color=(1, 1, 1), size_y=None):
    l = bpy.data.lights.new("area", "AREA")
    l.energy, l.color, l.size = power, color, size
    if size_y:
        l.shape, l.size_y = "RECTANGLE", size_y
    o = bpy.data.objects.new("area", l)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    return o


def camera(loc, target, lens, focus=None, fstop=None):
    c = bpy.data.cameras.new("cam")
    c.lens = lens
    o = bpy.data.objects.new("cam", c)
    bpy.context.collection.objects.link(o)
    o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat("-Z", "Y").to_euler()
    if fstop:
        c.dof.use_dof = True
        c.dof.focus_distance = (Vector(focus or target) - Vector(loc)).length
        c.dof.aperture_fstop = fstop
    bpy.context.scene.camera = o
    return o


def world(color, strength=1):
    w = bpy.data.worlds.new("w")
    bpy.context.scene.world = w
    w.use_nodes = True
    b = w.node_tree.nodes["Background"]
    b.inputs[0].default_value = (*color, 1)
    b.inputs[1].default_value = strength


def reset(w, h, samples, look="AgX - Medium High Contrast", exposure=0.0):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = "CYCLES"
    c = s.cycles
    c.device, c.samples, c.use_denoising, c.denoiser = "CPU", samples, True, "OPENIMAGEDENOISE"
    c.use_adaptive_sampling, c.adaptive_threshold = True, 0.02
    c.max_bounces, c.transmission_bounces, c.glossy_bounces, c.diffuse_bounces = 20, 18, 8, 3
    c.sample_clamp_indirect, c.sample_clamp_direct = 12, 0
    c.caustics_reflective = c.caustics_refractive = True
    c.blur_glossy = 0.4
    s.render.resolution_x, s.render.resolution_y = w, h
    s.render.use_persistent_data = True
    s.view_settings.view_transform = "AgX"
    s.view_settings.look = look
    s.view_settings.exposure = exposure
    s.render.image_settings.file_format = "PNG"
    return s


def glow_world(base, glow, strength, azimuth=90, spread=0.9, height=0.22, sparks=0.0):
    """Dark studio with a soft horizon glow; optional pin lights that only gems will show."""
    w = bpy.data.worlds.new("glow")
    bpy.context.scene.world = w
    w.use_nodes = True
    t = w.node_tree
    N, L = t.nodes.new, t.links.new
    bg = t.nodes["Background"]
    co = N("ShaderNodeTexCoord")
    sep = N("ShaderNodeSeparateXYZ")
    L(co.outputs["Generated"], sep.inputs[0])

    def math_(op, a, b=None):
        n = N("ShaderNodeMath")
        n.operation = op
        for i, v in enumerate((a, b)):
            if v is None:
                continue
            if isinstance(v, (int, float)):
                n.inputs[i].default_value = v
            else:
                L(v, n.inputs[i])
        return n.outputs[0]

    a = math.radians(azimuth)
    facing = math_("ADD", math_("MULTIPLY", sep.outputs[0], math.cos(a)), math_("MULTIPLY", sep.outputs[1], math.sin(a)))
    side = math_("POWER", math_("MAXIMUM", facing, 0.0), 1 / spread * 3)
    up = math_("EXPONENT", math_("MULTIPLY", math_("ABSOLUTE", math_("SUBTRACT", sep.outputs[2], 0.05)), -1 / height))
    amt = math_("MULTIPLY", math_("MULTIPLY", side, up), strength)
    if sparks:
        v = N("ShaderNodeTexVoronoi")
        v.inputs["Scale"].default_value = 5
        L(co.outputs["Generated"], v.inputs["Vector"])
        lp = N("ShaderNodeLightPath")
        high = math_("MULTIPLY", math_("MAXIMUM", math_("SUBTRACT", sep.outputs[2], 0.18), 0.0), 1.25)
        pins = math_("MULTIPLY", math_("LESS_THAN", v.outputs["Distance"], 0.2), sparks)
        # broad panels between dark gaps: contrast is what makes a diamond read as bright
        panel = math_("GREATER_THAN", math_("SINE", math_("MULTIPLY", math_("ARCTAN2", sep.outputs[1], sep.outputs[0]), 5)), 0.1)
        gem = math_("ADD", pins, math_("MULTIPLY", panel, sparks * 0.12))
        amt = math_("ADD", amt, math_("MULTIPLY", math_("MULTIPLY", gem, high), lp.outputs["Is Transmission Ray"]))
        amt = math_("ADD", amt, math_("MULTIPLY", math_("MULTIPLY", high, sparks * 0.005), lp.outputs["Is Glossy Ray"]))
    mix = N("ShaderNodeVectorMath")
    mix.operation = "SCALE"
    mix.inputs[0].default_value = glow
    L(amt, mix.inputs["Scale"])
    add = N("ShaderNodeVectorMath")
    add.inputs[1].default_value = base
    L(mix.outputs[0], add.inputs[0])
    L(add.outputs[0], bg.inputs[0])
