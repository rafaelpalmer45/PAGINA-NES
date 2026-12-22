# Genera la mascota y los adornos 3D de la web con Blender.
#   blender -b --factory-startup --python recursos/render3d.py -- <carpeta_salida> [nombre]
import bpy, bmesh, math, sys, os
from mathutils import Vector

args = sys.argv[sys.argv.index('--') + 1:]
OUT, SOLO = args[0], (args[1] if len(args) > 1 else None)
MUESTRAS = 96


def lineal(h):
    def c(v):
        v /= 255
        return v / 12.92 if v <= 0.04045 else ((v + 0.055) / 1.055) ** 2.4
    return tuple(c(int(h[i:i + 2], 16)) for i in (0, 2, 4)) + (1,)


def mat(nombre, color, rugoso=0.18, metal=0.0, barniz=0.8, emision=0.0):
    m = bpy.data.materials.new(nombre)
    m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = lineal(color)
    b.inputs['Roughness'].default_value = rugoso
    b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = barniz
    b.inputs['Coat Roughness'].default_value = 0.05
    if emision:
        b.inputs['Emission Color'].default_value = lineal(color)
        b.inputs['Emission Strength'].default_value = emision
    return m


def poner(o, m, padre=None, suave=True):
    o.data.materials.clear()
    o.data.materials.append(m)
    if suave:
        for p in o.data.polygons:
            p.use_smooth = True
    if padre:
        o.parent = padre
    return o


def caja(nombre, dim, pos, m, r=0.2, rot=(0, 0, 0), padre=None):
    malla = bpy.data.meshes.new(nombre)
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    bmesh.ops.scale(bm, vec=dim, verts=bm.verts)
    bm.to_mesh(malla)
    bm.free()
    o = bpy.data.objects.new(nombre, malla)
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler = pos, rot
    b = o.modifiers.new('bisel', 'BEVEL')
    b.width, b.segments = min(r, min(dim) * 0.49), 8
    b.harden_normals = False
    return poner(o, m, padre)


def esfera(pos, escala, m, padre=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64, ring_count=32, location=pos)
    o = bpy.context.object
    o.scale = escala
    return poner(o, m, padre)


def cilindro(pos, radio, alto, m, rot=(0, 0, 0), r=0.06, padre=None):
    bpy.ops.mesh.primitive_cylinder_add(vertices=96, radius=radio, depth=alto, location=pos, rotation=rot)
    o = bpy.context.object
    if r:
        b = o.modifiers.new('bisel', 'BEVEL')
        b.width, b.segments, b.limit_method = r, 6, 'ANGLE'
    return poner(o, m, padre)


def tubo(puntos, grosor, m, padre=None):
    c = bpy.data.curves.new('tubo', 'CURVE')
    c.dimensions, c.bevel_depth, c.bevel_resolution, c.use_fill_caps = '3D', grosor, 12, True
    s = c.splines.new('BEZIER')
    s.bezier_points.add(len(puntos) - 1)
    for p, co in zip(s.bezier_points, puntos):
        p.co = co
        p.handle_left_type = p.handle_right_type = 'AUTO'
    o = bpy.data.objects.new('tubo', c)
    bpy.context.collection.objects.link(o)
    c.materials.append(m)
    if padre:
        o.parent = padre
    for punta in (puntos[0], puntos[-1]):
        esfera(punta, (grosor,) * 3, m, padre)
    return o


def texto(t, pos, tam, m, rot=(math.pi / 2, 0, 0), fondo=0.03, padre=None):
    c = bpy.data.curves.new('texto', 'FONT')
    c.body, c.size, c.extrude, c.bevel_depth = t, tam, fondo, 0.012
    c.align_x = c.align_y = 'CENTER'
    fuente = 'C:/Windows/Fonts/ariblk.ttf'
    if os.path.exists(fuente):
        c.font = bpy.data.fonts.load(fuente)
    o = bpy.data.objects.new('texto', c)
    bpy.context.collection.objects.link(o)
    o.location, o.rotation_euler = pos, rot
    c.materials.append(m)
    if padre:
        o.parent = padre
    return o


def escena(ancho, alto):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    bpy.ops.preferences.addon_enable(module='cycles')
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    prefs = bpy.context.preferences.addons['cycles'].preferences
    for tipo in ('OPTIX', 'CUDA'):
        try:
            prefs.compute_device_type = tipo
            prefs.get_devices()
            for d in prefs.devices:
                d.use = d.type == tipo
            if any(d.use for d in prefs.devices):
                s.cycles.device = 'GPU'
                break
        except Exception:
            pass
    s.cycles.samples, s.cycles.use_denoising = MUESTRAS, True
    s.render.resolution_x, s.render.resolution_y = ancho, alto
    s.render.film_transparent = True
    s.render.image_settings.file_format = 'PNG'
    s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'Standard'
    w = bpy.data.worlds.new('w')
    s.world = w
    w.use_nodes = True
    f = w.node_tree.nodes['Background']
    f.inputs['Color'].default_value = lineal('4a6c8a')
    f.inputs['Strength'].default_value = 1.0


def luz(pos, energia, color, tam):
    l = bpy.data.lights.new('l', 'AREA')
    l.energy, l.color, l.size = energia, lineal(color)[:3], tam
    o = bpy.data.objects.new('l', l)
    bpy.context.collection.objects.link(o)
    o.location = pos
    o.rotation_euler = (-Vector(pos)).to_track_quat('-Z', 'Y').to_euler()


def luces():
    luz((-5, -6, 6), 1100, 'ffffff', 4)
    luz((6, -4, 1), 500, 'bfe6ff', 5)
    luz((5, 4, 4), 900, '22b8f0', 2.5)
    luz((-6, 3, 0), 600, 'fd8d00', 2.5)


def camara(objetivo, dist, altura, lente=80):
    c = bpy.data.cameras.new('c')
    c.lens = lente
    o = bpy.data.objects.new('c', c)
    bpy.context.collection.objects.link(o)
    o.location = (0, -dist, objetivo[2] + altura)
    o.rotation_euler = (Vector(objetivo) - o.location).to_track_quat('-Z', 'Y').to_euler()
    bpy.context.scene.camera = o


def grupo(rot=(0, 0, 0)):
    g = bpy.data.objects.new('g', None)
    bpy.context.collection.objects.link(g)
    g.rotation_euler = rot
    return g


# ---------------------------------------------------------------- mascota
def mascota():
    escena(1280, 1440)
    azul, hondo = mat('azul', '0189c7'), mat('hondo', '062a45', 0.12)
    blanco, negro = mat('blanco', 'f4f9fc', 0.25), mat('negro', '04080c', 0.08)
    naranja, papel = mat('naranja', 'fd8d00'), mat('papel', 'ffffff', 0.55, barniz=0.1)
    tinta, celeste = mat('tinta', '33475a', 0.6), mat('celeste', '7fd4ff', emision=0.6)
    g = grupo((0, 0, math.radians(-14)))
    caja('cuerpo', (3.0, 2.3, 2.6), (0, 0, 0), azul, 0.62, padre=g)
    caja('tapa', (2.7, 2.05, 0.45), (0, 0.02, 1.34), hondo, 0.22, padre=g)
    caja('ranura', (2.0, 0.34, 0.1), (0, 0.1, 1.57), negro, 0.05, padre=g)
    # papel que sale y se curva hacia adelante
    perfil = [(0.1, 1.5), (0.14, 2.0), (0.12, 2.5), (-0.02, 2.95), (-0.3, 3.2), (-0.62, 3.16), (-0.78, 2.9)]
    verts, caras = [], []
    for y, z in perfil:
        verts += [(-0.85, y, z), (0.85, y, z)]
    for i in range(len(perfil) - 1):
        a = i * 2
        caras.append((a, a + 1, a + 3, a + 2))
    m = bpy.data.meshes.new('papel')
    m.from_pydata(verts, [], caras)
    o = bpy.data.objects.new('papel', m)
    bpy.context.collection.objects.link(o)
    o.modifiers.new('sub', 'SUBSURF').render_levels = 4
    o.modifiers['sub'].subdivision_type = 'SIMPLE'
    s = o.modifiers.new('grosor', 'SOLIDIFY')
    s.thickness = 0.03
    poner(o, papel, g)
    texto('NES', (0, 0.07, 2.52), 0.42, mat('logo', '0189c7'), fondo=0.004, padre=g)
    for z, an, x in ((2.16, 1.2, 0), (1.98, 0.9, -0.15), (1.8, 1.1, -0.05)):
        caja('linea', (an, 0.02, 0.07), (x, 0.09, z), tinta, 0.01, padre=g)
    # cara
    caja('cara', (2.35, 0.3, 1.45), (0, -1.1, 0.22), hondo, 0.34, padre=g)
    for x in (-0.56, 0.56):
        esfera((x, -1.24, 0.38), (0.3, 0.13, 0.36), blanco, g)
        esfera((x + 0.04, -1.36, 0.35), (0.17, 0.07, 0.21), negro, g)
        esfera((x + 0.11, -1.43, 0.45), (0.055, 0.03, 0.065), blanco, g)
    tubo([(-0.3, -1.29, -0.11), (-0.14, -1.3, -0.26), (0, -1.3, -0.3), (0.14, -1.3, -0.26), (0.3, -1.29, -0.11)], 0.055, celeste, g)
    for x in (-0.92, 0.92):
        esfera((x, -1.24, -0.07), (0.15, 0.04, 0.09), mat('rubor', 'ff7a59', 0.4), g)
    cilindro((0.98, -1.16, -0.86), 0.17, 0.12, naranja, (math.pi / 2, 0, 0), padre=g)
    texto('NES', (-0.22, -1.19, -0.84), 0.5, blanco, padre=g)
    # brazos y pies
    tubo([(-1.45, 0, -0.1), (-1.95, -0.15, -0.4), (-2.05, -0.45, -0.05), (-1.98, -0.55, 0.35)], 0.14, hondo, g)
    esfera((-1.98, -0.58, 0.55), (0.3, 0.26, 0.3), blanco, g)
    tubo([(1.45, 0, -0.1), (1.9, -0.2, -0.55), (1.95, -0.5, -0.85)], 0.14, hondo, g)
    esfera((1.95, -0.6, -0.98), (0.3, 0.26, 0.28), blanco, g)
    for x in (-0.72, 0.72):
        caja('pie', (0.9, 1.15, 0.5), (x, -0.3, -1.52), naranja, 0.24, padre=g)
    luces()
    camara((0, 0, 0.72), 17.2, 2.4, 92)


# ---------------------------------------------------------------- adornos
def rollo():
    escena(800, 800)
    papel, azul = mat('papel', 'f2f8fc', 0.35, barniz=0.4), mat('azul', '22b8f0')
    nucleo = mat('nucleo', 'fd8d00')
    g = grupo((math.radians(58), math.radians(-28), 0))
    cilindro((0, 0, 0), 1.3, 1.7, papel, r=0.14, padre=g)
    cilindro((0, 0, 0), 1.315, 0.5, azul, r=0.02, padre=g)
    cilindro((0, 0, 0.86), 0.5, 0.06, nucleo, r=0.02, padre=g)
    cilindro((0, 0, 0.9), 0.3, 0.04, mat('hueco', '05121c', 0.5), r=0.01, padre=g)
    texto('NES', (0, -1.34, 0), 0.34, mat('b', 'ffffff'), padre=g)
    caja('cola', (1.5, 0.05, 1.68), (0.7, -1.31, 0), papel, 0.02, padre=g)
    luces()
    camara((0, 0, 0), 12.5, 0.6)


def moneda():
    escena(800, 800)
    oro, borde = mat('oro', 'ffd34a', 0.2, 0.55), mat('borde', 'fd8d00', 0.2, 0.7)
    g = grupo((math.radians(6), math.radians(14), math.radians(-24)))
    cilindro((0, 0, 0), 1.45, 0.42, oro, (math.pi / 2, 0, 0), 0.13, g)
    bpy.ops.mesh.primitive_torus_add(major_radius=1.12, minor_radius=0.09, major_segments=128, location=(0, -0.22, 0), rotation=(math.pi / 2, 0, 0))
    poner(bpy.context.object, borde, g)
    texto('S/', (0, -0.26, 0), 1.15, mat('b', 'fff4d0', 0.2, 0.3), fondo=0.08, padre=g)
    luces()
    camara((0, 0, 0), 12, 0.3)


def codigo():
    escena(800, 800)
    azul = mat('azul', '0189c7')
    g = grupo((math.radians(4), math.radians(-6), math.radians(28)))
    caja('cubo', (2.2, 2.2, 2.2), (0, 0, 0), azul, 0.55, padre=g)
    caja('etiqueta', (1.6, 0.1, 1.45), (0, -1.1, 0), mat('b', 'ffffff', 0.3), 0.05, padre=g)
    barra = mat('n', '05121c', 0.4)
    x = -0.62
    for i, an in enumerate((0.09, 0.04, 0.04, 0.12, 0.05, 0.09, 0.04, 0.11, 0.05, 0.08)):
        caja('barra', (an, 0.04, 1.0), (x + an / 2, -1.17, 0.06), barra, 0.005, padre=g)
        x += an + 0.052
    texto('7 75012 3', (0, -1.18, -0.57), 0.17, barra, fondo=0.004, padre=g)
    caja('laser', (1.85, 0.05, 0.05), (0, -1.24, 0.1), mat('r', 'ff2a2a', emision=3), 0.02, padre=g)
    luces()
    camara((0, 0, 0), 13.5, 2.6)


def cursor():
    escena(800, 960)
    g = grupo((math.radians(-8), math.radians(6), math.radians(-20)))
    pts = [(-0.95, 1.55), (-0.95, -1.15), (-0.28, -0.52), (0.2, -1.6), (0.85, -1.3), (0.37, -0.25), (1.3, -0.2)]
    bm = bmesh.new()
    cara = bm.faces.new([bm.verts.new((x, -0.28, z)) for x, z in pts])
    ext = bmesh.ops.extrude_face_region(bm, geom=[cara])
    bmesh.ops.translate(bm, vec=(0, 0.56, 0), verts=[v for v in ext['geom'] if isinstance(v, bmesh.types.BMVert)])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    m = bpy.data.meshes.new('flecha')
    bm.to_mesh(m)
    bm.free()
    o = bpy.data.objects.new('flecha', m)
    bpy.context.collection.objects.link(o)
    b = o.modifiers.new('bisel', 'BEVEL')
    b.width, b.segments = 0.2, 8
    poner(o, mat('naranja', 'fd8d00', 0.14), g)
    luces()
    camara((0, 0, 0), 13, 0.5)


PIEZAS = {'mascota': mascota, 'rollo': rollo, 'moneda': moneda, 'codigo': codigo, 'cursor': cursor}
for nombre, hacer in PIEZAS.items():
    if SOLO and nombre != SOLO:
        continue
    hacer()
    bpy.context.scene.render.filepath = os.path.join(OUT, nombre + '.png')
    bpy.ops.render.render(write_still=True)
    print('LISTO', nombre)
