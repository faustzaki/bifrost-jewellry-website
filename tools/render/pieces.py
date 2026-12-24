"""Catalogue models built from the parts in jewels.py. 1 unit = 10 mm."""
from jewels import *
import jewels

rng = np.random.default_rng(7)


def wobble(deg=9):
    """Hand-set stones never sit perfectly level; the small tilts are what makes pave glitter."""
    a, b, c = rng.normal(0, deg * 1.5, 2).tolist() + [rng.uniform(0, 360)]
    return Matrix.Rotation(math.radians(a), 4, "X") @ Matrix.Rotation(math.radians(b), 4, "Y") @ Matrix.Rotation(math.radians(c), 4, "Z")


X, Y, Z = Vector((1, 0, 0)), Vector((0, 1, 0)), Vector((0, 0, 1))


def frame(p, normal, tangent):
    """Matrix with local z = normal and local x along tangent."""
    z = Vector(normal).normalized()
    x = (Vector(tangent) - z * z.dot(Vector(tangent))).normalized()
    y = z.cross(x)
    return Matrix.Translation(Vector(p)) @ Matrix((x, y, z)).transposed().to_4x4()


def spread(src, mats, scales=None):
    """Instance objects (sharing their mesh) at many places; hides the originals."""
    out = []
    for i, m in enumerate(mats):
        k = Matrix.Scale(scales[i], 4) if scales else Matrix()
        for o in src:
            c = o.copy()
            c.matrix_world = m @ k @ o.matrix_basis
            bpy.context.collection.objects.link(c)
            out.append(c)
    for o in src:
        bpy.data.objects.remove(o)
    return out


def sphere(name, r, mat, loc=(0, 0, 0), seg=12):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=seg // 2 + 2, radius=r)
    o = link(name, bm, mat, True)
    o.location = loc
    return o


# ---------- pave on any flat outline ----------
def outline(polys, name="outline"):
    cu = bpy.data.curves.new(name, "CURVE")
    cu.dimensions, cu.fill_mode = "2D", "BOTH"
    for pts in polys:
        sp = cu.splines.new("POLY")
        sp.points.add(len(pts) - 1)
        sp.use_cyclic_u = True
        for q, (x, y) in zip(sp.points, pts):
            q.co = (x, y, 0, 1)
    return cu


def flat(cu):
    """Triangles and border edges of a flat curve."""
    o = bpy.data.objects.new("tmp", cu)
    bpy.context.collection.objects.link(o)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    bm = bmesh.new(); bm.from_mesh(me)
    bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-5)
    bm.to_mesh(me); bm.free()
    me.calc_loop_triangles()
    v = np.array([p.co[:2] for p in me.vertices])
    tri = v[np.array([t.vertices[:] for t in me.loop_triangles])]
    count = {}
    for t in me.loop_triangles:
        a = t.vertices
        for e in ((a[0], a[1]), (a[1], a[2]), (a[2], a[0])):
            count[tuple(sorted(e))] = count.get(tuple(sorted(e)), 0) + 1
    border = v[np.array([e for e, n in count.items() if n == 1])]
    return tri, border


def clearance(p, tri, border):
    """Distance from each point to the border, negative outside."""
    a, b, c = (tri[:, i][None] for i in range(3))
    q = p[:, None]
    side = lambda u, w: (w[..., 0] - u[..., 0]) * (q[..., 1] - u[..., 1]) - (w[..., 1] - u[..., 1]) * (q[..., 0] - u[..., 0])
    s = np.stack([side(a, b), side(b, c), side(c, a)])
    inside = ((s >= -1e-9).all(0) | (s <= 1e-9).all(0)).any(1)
    e0, e1 = border[:, 0][None], border[:, 1][None]
    d = e1 - e0
    t = np.clip(((q - e0) * d).sum(-1) / np.maximum((d * d).sum(-1), 1e-12), 0, 1)
    dist = np.linalg.norm(q - (e0 + d * t[..., None]), axis=-1).min(1)
    return np.where(inside, dist, -dist)


def pave_plate(cu, depth, r, metal, gem, bevel=0.03, name="plate"):
    """Extruded body with stones hex-packed on its face (+z). Returns an empty holding all of it."""
    tri, border = flat(cu.copy())
    lo, hi = tri.reshape(-1, 2).min(0), tri.reshape(-1, 2).max(0)
    s = r * 2.1
    pts = np.array([(lo[0] + (i + (j % 2) / 2) * s, lo[1] + j * s * 0.866) for j in range(int((hi[1] - lo[1]) / s / 0.866) + 2) for i in range(int((hi[0] - lo[0]) / s) + 2)])
    pts += (hi + lo) / 2 - (pts.max(0) + pts.min(0)) / 2
    # slide the grid so that as many stones as possible fit
    best = max((pts + np.array([dx, dy]) * s for dx in np.linspace(0, 0.5, 5) for dy in np.linspace(0, 0.43, 4)), key=lambda q: (clearance(q, tri, border) > r * 1.06).sum())
    keep = best[clearance(best, tri, border) > r * 1.06]
    body = bpy.data.objects.new(name, cu)
    bpy.context.collection.objects.link(body)
    cu.extrude, cu.bevel_depth, cu.bevel_resolution, cu.offset = depth / 2 - bevel, bevel, 3, -bevel
    body.location.z = -depth / 2
    cu.materials.append(metal)
    obs = [body]
    obs += spread([diamond("p", r, gem)], [Matrix.Translation((x, y, r * 0.10)) @ wobble() for x, y in keep])
    beads = np.concatenate([keep + np.array([s / 2, s * 0.289]), keep + np.array([0, s * 0.577])]) if len(keep) else keep
    ok = clearance(beads, tri, border) > r * 0.4 if len(beads) else []
    obs += spread([sphere("bead", r * 0.26, metal)], [Matrix.Translation((x, y, r * 0.12)) for x, y in beads[ok]])
    return parent(name + "_e", obs)


def pave_rim(outer, inner, depth, r, metal, gem, bevel=0.03, name="rim"):
    """A frame with one even row of stones that follows it."""
    cu = outline([outer, inner])
    body = bpy.data.objects.new(name, cu)
    bpy.context.collection.objects.link(body)
    cu.extrude, cu.bevel_depth, cu.bevel_resolution, cu.offset = depth / 2 - bevel, bevel, 3, -bevel
    body.location.z = -depth / 2
    cu.materials.append(metal)
    mid = [((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 0) for a, b in zip(outer, inner)]
    mid.append(mid[0])
    total = sum((Vector(b) - Vector(a)).length for a, b in zip(mid, mid[1:]))
    n = int(total / (r * 2.12))
    places = along(mid, total / n)[:n]
    obs = [body] + spread([diamond("p", r, gem)], [Matrix.Translation(p + Z * r * 0.1) @ wobble() for p, _, _ in places])
    return parent(name + "_e", obs)


def rrect(w, h, r, n=10):
    pts = []
    for cx, cy, a0 in ((w / 2 - r, h / 2 - r, 0), (-w / 2 + r, h / 2 - r, 90), (-w / 2 + r, -h / 2 + r, 180), (w / 2 - r, -h / 2 + r, 270)):
        pts += [(cx + r * math.cos(math.radians(a0 + 90 * i / n)), cy + r * math.sin(math.radians(a0 + 90 * i / n))) for i in range(n + 1)]
    return pts


def star(R):
    """Eight-point star from the Bifrost emblem, widened so that stones fit."""
    pts = []
    for k in range(16):
        a = math.radians(22.5 * k + 90)
        r = R * (0.36 if k % 2 else (0.60 if k % 4 else (1.0 if k % 8 == 0 else 0.80)))
        pts.append((r * math.cos(a), r * math.sin(a)))
    return pts


# ---------- stones in settings ----------
def outline_reach(planes, az):
    return min(d / max(1e-6, n[0] * math.cos(az) + n[1] * math.sin(az)) for n, d in planes if abs(n[2]) < 1e-6)


def crown_z(planes, x, y):
    return min((d - n[0] * x - n[1] * y) / n[2] for n, d in planes if n[2] > 1e-3)


def head(shape, R, base, metal, gem, halo=None, claw=0.036):
    """Stone in claws rising from z=base. Returns (objects, girdle height)."""
    pl = cut_planes(shape)
    st = diamond("stone", R, gem, shape)
    seat = base + 0.06 - min(v.co.z for v in st.data.vertices)
    st.location.z = seat
    if shape == "round":
        st.rotation_euler.z = math.radians(11.25)
    obs = [st]
    angles = [TAU * k / 6 for k in range(6)] if shape == "round" else [math.atan2(s * (1 if shape == "cushion" else 1.38), t) for s in (1, -1) for t in (1, -1)]
    for az in angles:
        q = outline_reach(pl, az)
        r, c, s = q * R, math.cos(az), math.sin(az)
        tip = seat + crown_z(pl, q * 0.86 * c, q * 0.86 * s) * R + claw * 0.7
        e = r + claw * 0.72
        prof = bez([(0.05, base), (r * 0.75, base + 0.03), (e + 0.02, seat - 0.24 * R), (e, seat + 0.05 * R)], 22)
        prof += bez([(e, seat + 0.05 * R), (e, tip - claw * 0.5), (r * 0.99, tip + claw * 0.15), (r * 0.86, tip)], 12)[1:]
        obs.append(tube("claw", [(x * c, x * s, z) for x, z in prof], rounded(len(prof), claw * 1.12, claw * 0.98), metal))
    loop = lambda k, z: [(outline_reach(pl, TAU * i / 128) * R * k * math.cos(TAU * i / 128), outline_reach(pl, TAU * i / 128) * R * k * math.sin(TAU * i / 128), z) for i in range(128)]
    obs.append(tube("rail", loop(0.8, seat - 0.27 * R), [0.021] * 128, metal, closed=True))
    if halo:
        h = 0.052
        pts = [Vector(p) for p in loop(1 + (h * 1.45) / R, seat - 0.02)]
        obs.append(tube("bed", [p - Z * 0.055 for p in pts], [h * 1.12] * 128, metal, closed=True))
        length = sum((pts[i] - pts[i - 1]).length for i in range(128))
        n = int(length / (h * 2.08)); step = length / n
        mats, run, want = [], 0, 0
        for i in range(128):
            d = (pts[(i + 1) % 128] - pts[i]); l = d.length
            while want < run + l and len(mats) < n:
                mats.append(Matrix.Translation(pts[i] + d * ((want - run) / l))); want += step
            run += l
        obs += spread([diamond("h", h, halo)], mats)
    return obs, seat


def gem_ring(shape, R, metal, gem, halo=None, turn=0):
    inner, thick = 0.84, 0.165
    k = lambda a: math.exp(-((a / 0.62) ** 2))
    ob = [band("band", inner, thick, 0.215, metal, lambda a: (1 - 0.34 * k(a), 1 - 0.12 * k(a)))]
    ob += head(shape, R, inner + thick - 0.06, metal, gem, halo)[0]
    return parent("ring", ob)


def collet(R, metal, gem):
    """One link of a tennis line: stone, cup and four claw tips. Faces +z."""
    obs = [diamond("t", R, gem)]
    obs.append(tube("cup", circle(R * 0.9, -R * 0.34, 32), [R * 0.17] * 32, metal, closed=True, sides=8))
    for k in range(4):
        a = math.radians(45 + 90 * k)
        obs.append(tube("tip", [((R * q) * math.cos(a), (R * q) * math.sin(a), R * z) for q, z in ((0.92, -0.4), (1.03, -0.1), (1.04, 0.1), (0.98, 0.22), (0.86, 0.26))], [R * 0.14, R * 0.14, R * 0.14, R * 0.12, R * 0.05], metal, sides=8))
    return obs


def along(path, spacing):
    """Evenly spaced (point, tangent) pairs. spacing may be a function of 0..1."""
    path = [Vector(p) for p in path]
    seg = [(b - a).length for a, b in zip(path, path[1:])]
    total, out, at = sum(seg), [], 0
    while at < total:
        run = 0
        for i, l in enumerate(seg):
            if run + l > at:
                out.append((path[i].lerp(path[i + 1], (at - run) / l), (path[i + 1] - path[i]).normalized(), at / total))
                break
            run += l
        at += spacing(at / total) if callable(spacing) else spacing
    return out


def drape(width, drop, z0, y=0.0, n=160, power=2.2):
    """Hanging necklace line, open at the top, lowest point at x=0, z=z0."""
    return [(width * u, y, z0 + drop * abs(u) ** power) for u in np.linspace(-1, 1, n)]


def cuban(path, normal, metal, gem, L=0.62, r=0.062):
    """Flat curb links, each paved along its visible curve."""
    a, b, tr = L * 0.64, L * 0.50, L * 0.125
    N = 40
    roll = Matrix.Rotation(math.radians(38), 3, "X")
    pts = [roll @ Vector((a * math.cos(TAU * i / N), b * math.sin(TAU * i / N), 0)) for i in range(N)]
    for p in pts:
        p.z *= 0.62
    link_ = [tube("link", pts, [tr] * N, metal, closed=True, sides=12)]
    src = diamond("cs", r, gem)
    ms, total = [], sum((pts[i] - pts[i - 1]).length for i in range(N))
    n = int(total / (r * 2.15))
    run, want = 0, 0
    for i in range(N):
        d = pts[(i + 1) % N] - pts[i]; l = d.length
        while want < run + l and len(ms) < n:
            p, t = pts[i] + d * ((want - run) / l), d.normalized()
            up = (Z - t * t.z).normalized()
            ms.append(frame(p + up * tr * 1.0, up, t) @ wobble(11)); want += total / n
        run += l
    stones = spread([src], ms)
    for s_ in stones:
        s_.matrix_basis = s_.matrix_world
    places = [frame(p, normal(p) if callable(normal) else normal, t) @ Matrix.Rotation(math.radians(rng.normal(0, 3)), 4, "X") for p, t, _ in along(path, L * 0.80)]
    return spread(link_ + stones, places)


def bail(metal, z, r=0.14, w=0.05, y=0):
    return tube("bail", [(0, y + r * 0.8 * math.sin(TAU * i / 40), z + r * math.cos(TAU * i / 40)) for i in range(40)], [w] * 40, metal, closed=True)


def text_curve(body, size, font="/usr/share/fonts/opentype/inter/Inter-ExtraBold.otf"):
    cu = bpy.data.curves.new("text", "FONT")
    cu.body, cu.size, cu.align_x, cu.align_y = body, size, "CENTER", "CENTER"
    cu.space_character = 1.12
    cu.font = bpy.data.fonts.load(font)   # already bold: thickening a light font makes its outlines collide
    o = bpy.data.objects.new("text", cu)
    bpy.context.collection.objects.link(o)
    bpy.context.view_layer.update()
    me = bpy.data.meshes.new_from_object(o.evaluated_get(bpy.context.evaluated_depsgraph_get()))
    bpy.data.objects.remove(o)
    # rebuild as plain polygons: walk the border loops
    bm = bmesh.new(); bm.from_mesh(me); bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-4)
    left = {e for e in bm.edges if len(e.link_faces) == 1}
    loops = []
    while left:
        e = left.pop(); v0, v = e.verts; loop = [tuple(v0.co[:2]), tuple(v.co[:2])]
        while v is not v0:
            e = next(x for x in v.link_edges if x in left)
            left.remove(e); v = e.other_vert(v)
            if v is not v0:
                loop.append(tuple(v.co[:2]))
        clean = [loop[0]]
        for q in loop[1:]:
            if math.dist(q, clean[-1]) > size * 0.012:
                clean.append(q)
        loops.append([tuple(q) for q in clean])
    bm.free()
    return outline(loops, "text")
