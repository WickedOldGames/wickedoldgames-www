"""Bakes the aircraft of aces-data into one .glb each, for the hangar's viewer.

    python3 -I scripts/models.py GLTFPACK [AIRCRAFT ...]

GLTFPACK is the gltfpack of the meshoptimizer project: its program, or the cli.js of its npm package, which node
runs. It wants numpy and Pillow, and the aces-data checkout beside this one. With no AIRCRAFT it bakes every one of
the roster, data/aircraft.json.

The game draws an aircraft from some dozen models, which share its axes: the airframe, its wings, its control
surfaces and its wheels. They are merged as they are, with the propellers set at their hubs, and the gunners' guns
on their posts as they hang when no one holds them. Every triangle is kept. The textures are cut down to MAX_SIZE.

A material's specular map becomes a roughness and a metalness, for the game lights by Blinn-Phong and a .glb is
lit by neither: see Bake.surface.
"""
import io
import json
import math
import re
import struct
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
from PIL import Image

SITE = Path(__file__).resolve().parent.parent
MODELS = SITE.parent / 'aces-data/target/aces/models'
OUT = SITE / 'static/media/aces/models'

MAX_SIZE = 1024
QUALITY = 82

# bg_flight.h: where a gunner's grip is from their seat, and how many of a gun's units there are to one of an aircraft's
GUNNER_GRIP = np.array([0.15, 0, 0.58])
WEAPON_UNITS = 64

# what shines as metal does, by the name of its material
METAL = re.compile(r'steel|alumin|alloy|brass|copper|cast|bolt|rivet|screw|thread|engine|clerget|rhone|mercedes|benz|'
                   r'gun|vickers|lewis|spandau|parabellum|exhaust|radiator|metal|tin|bronze|iron')


def read_json(path):
    """JSON with // comments, as the game reads it."""
    return json.loads(re.sub(r'("(?:\\.|[^"\\])*")|//[^\n]*', lambda m: m.group(1) or '', path.read_text()))


def read_obj(path):
    """The corners of an OBJ's triangles by material: positions, texture coordinates, normals and occlusions.

    The OBJ is written x, up, left. A .glb's axes are x, up, right."""
    rows = {'v': [], 'vt': [], 'vn': []}
    faces, material = {}, None
    for line in path.read_text().split('\n'):
        kind, _, rest = line.partition(' ')
        if kind in rows:
            rows[kind].append(rest)
        elif kind == 'usemtl':
            material = rest.strip()
        elif kind == 'f':
            corners = rest.split()
            for i in range(1, len(corners) - 1):
                faces.setdefault(material, []).append((corners[0], corners[i], corners[i + 1]))
    if not faces:
        return {}
    v = np.array([row.split() for row in rows['v']], dtype=np.float64)
    vt = np.array([row.split()[:2] for row in rows['vt']], dtype=np.float64)
    vn = np.array([row.split()[:3] for row in rows['vn']], dtype=np.float64)
    shade = v[:, 3:6] if v.shape[1] >= 6 else np.ones((len(v), 3))

    out = {}
    for name, corners in faces.items():
        index = np.array([c.split('/') for triangle in corners for c in triangle], dtype=np.int64) - 1
        out[name] = (v[index[:, 0], :3] * (1, 1, -1), vt[index[:, 1]] * (1, -1) + (0, 1), vn[index[:, 2]] * (1, 1, -1),
                     shade[index[:, 0]])
    return out


def turn(yaw, pitch):
    """A turn of so many degrees left and up, as a matrix for row vectors in a .glb's axes."""
    y, p = math.radians(yaw), math.radians(pitch)
    up = np.array([[math.cos(p), math.sin(p), 0], [-math.sin(p), math.cos(p), 0], [0, 0, 1]])
    left = np.array([[math.cos(y), 0, -math.sin(y)], [0, 1, 0], [math.sin(y), 0, math.cos(y)]])
    return up @ left


def glb_axes(point):
    """A point of the game's, forward, left and up, in a .glb's axes."""
    return np.array([point[0], point[2], -point[1]], dtype=np.float64)


class Bake:
    """A .glb in the making: meshes by material, and the images of the materials."""

    def __init__(self):
        self.meshes, self.images = {}, []

    def add(self, path, matrix=np.eye(3), offset=np.zeros(3), scale=1.0):
        for name, (p, uv, n, shade) in read_obj(path).items():
            self.meshes.setdefault(name, []).append((p * scale @ matrix + offset, uv, n @ matrix, shade))

    def image(self, image, quality=QUALITY):
        """An image's index: a WebP no larger than MAX_SIZE."""
        if max(image.size) > MAX_SIZE:
            scale = MAX_SIZE / max(image.size)
            image = image.resize([max(1, round(s * scale)) for s in image.size], Image.LANCZOS)
        data = io.BytesIO()
        image.save(data, 'WEBP', quality=quality, method=6)
        if data.getvalue() not in self.images:
            self.images.append(data.getvalue())
        return self.images.index(data.getvalue())

    def surface(self, name):
        """The .glb's material for one of the game's, models/<name>.mat, or None if it does not show."""
        text = (MODELS / f'{name}.mat').read_text()
        body = text.split('{', 1)[1]
        values = {k: v.strip().strip('"') for k, v in re.findall(r'^[ \t]*(\w+)[ \t]+(.+)$', body, re.M)}

        def find(key, suffix):
            base = MODELS / values.get(key, values['diffusemap'] + suffix)
            for extension in ('.png', '.jpg', '.tga'):
                path = base.parent / (base.name + extension)
                if path.exists():
                    return Image.open(path)
            return None

        kind = values.get('surface', '')
        diffuse = find('diffusemap', '')
        blend = kind.startswith('blend') or re.search(r'glass|perspex', name) is not None
        cut = 'alpha_test' in kind
        metal = 1.0 if METAL.search(name.rsplit('/', 1)[-1]) and not blend else 0.0

        material = {'name': name.rsplit('/', 1)[-1]}
        pbr = material['pbrMetallicRoughness'] = {
            'baseColorTexture': self.image(diffuse.convert('RGBA' if blend or cut else 'RGB')),
            'metallicFactor': metal,
        }
        if blend:
            material['alphaMode'] = 'BLEND'
        if cut:
            material.update(alphaMode='MASK', alphaCutoff=0.5, doubleSided=True)

        normal = find('normalmap', '_norm')
        if normal and max(normal.size) > 1:
            material['normalTexture'] = {'index': self.image(normal.convert('RGB'), 88),
                                         'scale': float(values.get('roughness', 1))}

        # The game's highlight is the specular map's color to the power (1 + specularity * gloss)^4, the gloss being
        # the map's alpha: a roughness whose own highlight is as wide. Where the map is dark, little shines, and it is
        # as rough as can be.
        specularity = float(values.get('specularity', 1))
        specular = find('specularmap', '_spec')
        if specular:
            s = np.asarray(specular.convert('RGBA'), dtype=np.float64) / 255
            strength, gloss = s[..., :3].mean(-1), s[..., 3]
            rough = (2 / ((1 + specularity * gloss) ** 4 + 2)) ** 0.25
            rough = 1 - (1 - rough) * np.clip(strength * 2, 0, 1)
            packed = np.stack([np.ones_like(rough), rough, np.ones_like(rough)], -1)
            pbr['metallicRoughnessTexture'] = self.image(Image.fromarray((packed * 255).round().astype(np.uint8)), 75)
        else:
            pbr['roughnessFactor'] = (2 / ((1 + specularity) ** 4 + 2)) ** 0.25
        return material

    def write(self, path, name):
        gltf = {'asset': {'version': '2.0', 'generator': 'wickedoldgames-www scripts/models.py'},
                'extensionsUsed': ['EXT_texture_webp'], 'extensionsRequired': ['EXT_texture_webp'],
                'scene': 0, 'scenes': [{'nodes': [0]}], 'nodes': [{'mesh': 0, 'name': name}],
                'meshes': [{'primitives': []}], 'materials': [], 'accessors': [], 'bufferViews': [],
                'images': [], 'textures': [], 'samplers': [{'magFilter': 9729, 'minFilter': 9987}]}
        blob = bytearray()

        def view(data, target=None):
            blob.extend(b'\0' * (-len(blob) % 4))
            gltf['bufferViews'].append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(data),
                                        **({'target': target} if target else {})})
            blob.extend(data)
            return len(gltf['bufferViews']) - 1

        def accessor(a, kind, component, **more):
            gltf['accessors'].append({'bufferView': view(a.tobytes(), 34963 if kind == 'SCALAR' else 34962),
                                      'componentType': component, 'count': len(a), 'type': kind, **more})
            return len(gltf['accessors']) - 1

        triangles = 0
        for material, pieces in sorted(self.meshes.items()):
            p, uv, n, shade = (np.concatenate(columns) for columns in zip(*pieces))

            # a triangle faces the way that its normals do
            a, b, c = p[0::3], p[1::3], p[2::3]
            back = (np.cross(b - a, c - a) * (n[0::3] + n[1::3] + n[2::3])).sum(1) < 0
            order = np.arange(len(p)).reshape(-1, 3)
            order[back] = order[back][:, ::-1]
            order = order.reshape(-1)

            color = np.concatenate([(np.clip(shade, 0, 1) * 255).round(), np.full((len(p), 1), 255)], 1)
            length = np.linalg.norm(n, axis=1, keepdims=True)
            corner = np.concatenate([p, uv, n / np.where(length > 0, length, 1)], 1).astype(np.float32)
            key = np.concatenate([corner.round(5), color.astype(np.float32)], 1)
            _, first, index = np.unique(key, axis=0, return_index=True, return_inverse=True)
            index = index.reshape(-1)[order].astype(np.uint32)
            corner, color = corner[first], color[first].astype(np.uint8)
            triangles += len(index) // 3

            described = self.surface(material)
            pbr = described['pbrMetallicRoughness']
            for holder, slot in ((pbr, 'baseColorTexture'), (pbr, 'metallicRoughnessTexture')):
                if slot in holder:
                    holder[slot] = {'index': holder[slot]}
            gltf['materials'].append(described)
            gltf['meshes'][0]['primitives'].append({
                'material': len(gltf['materials']) - 1,
                'indices': accessor(index, 'SCALAR', 5125),
                'attributes': {
                    'POSITION': accessor(corner[:, 0:3], 'VEC3', 5126, min=corner[:, 0:3].min(0).tolist(),
                                         max=corner[:, 0:3].max(0).tolist()),
                    'TEXCOORD_0': accessor(corner[:, 3:5], 'VEC2', 5126),
                    'NORMAL': accessor(corner[:, 5:8], 'VEC3', 5126),
                    'COLOR_0': accessor(color, 'VEC4', 5121, normalized=True)}})

        for i, data in enumerate(self.images):
            gltf['images'].append({'bufferView': view(data), 'mimeType': 'image/webp'})
            gltf['textures'].append({'sampler': 0, 'extensions': {'EXT_texture_webp': {'source': i}}})

        blob.extend(b'\0' * (-len(blob) % 4))
        gltf['buffers'] = [{'byteLength': len(blob)}]
        text = json.dumps(gltf, separators=(',', ':')).encode()
        text += b' ' * (-len(text) % 4)
        path.write_bytes(struct.pack('<III', 0x46546C67, 2, 28 + len(text) + len(blob))
                         + struct.pack('<II', len(text), 0x4E4F534A) + text
                         + struct.pack('<II', len(blob), 0x004E4942) + blob)
        return triangles


def bake(name, gltfpack):
    folder = MODELS / 'aircraft' / name
    craft = read_json(folder / 'aircraft.json')
    result = Bake()
    result.add(folder / f'{name}.obj')

    def add_parts(parts):
        for part in parts:
            if part.get('model'):
                result.add(folder / part['model'])
            add_parts(part.get('parts', []))

    add_parts(craft.get('parts', []))
    for propeller in craft.get('propellers', []):
        for model in (propeller['model'], propeller['model'] + '-hub'):
            path = folder / f'{model}.obj'
            if path.exists():
                result.add(path, offset=glb_axes(propeller['hub']))

    # cg_aces_aircraft.c's Cg_AddGun: a gun hangs from its pivot, on a post, at the grip of a gunner who faces the rest
    seats, pilot = craft.get('seats', []), craft.get('seats', [{}])[0]
    for mount in craft.get('mounts', []):
        if 'weapon' not in mount:
            continue
        near = min(seats[1:], key=lambda s: math.dist(s['origin'], mount['muzzle']))
        seat = seats[mount['seat']] if mount.get('seat') else near
        low, high = mount['bearing']
        yaw = min(max(180 if seat['origin'][0] < pilot['origin'][0] else 0, low), high)
        elevation, swing = mount.get('hang', [0, 0])
        facing, at = turn(yaw, 0), glb_axes(seat['origin'])
        grip, pivot = glb_axes(GUNNER_GRIP), glb_axes(mount.get('pivot', [0, 0, 0]))
        if 'post' in mount:
            result.add(folder / mount['post'], facing, at + grip @ facing, 1 / WEAPON_UNITS)
        hung = turn(yaw + swing, elevation)
        result.add(folder / mount['weapon'], hung, at + (grip + pivot) @ facing - pivot @ hung, 1 / WEAPON_UNITS)

    OUT.mkdir(parents=True, exist_ok=True)
    path = OUT / f'{name}.glb'
    with tempfile.TemporaryDirectory() as scratch:
        raw = Path(scratch) / 'raw.glb'
        triangles = result.write(raw, name)
        command = ['node', gltfpack] if gltfpack.endswith('.js') else [gltfpack]
        subprocess.run([*command, '-i', raw, '-o', path, '-cc', '-vp', '16', '-vt', '14', '-kn', '-km'], check=True)
        print(f'{name}: {triangles:,} triangles, {len(result.meshes)} materials, {len(result.images)} images, '
              f'{path.stat().st_size / 1048576:.1f} MB ({raw.stat().st_size / 1048576:.1f} before it was packed, '
              f'{sum(map(len, result.images)) / 1048576:.1f} of them images)')


if __name__ == '__main__':
    roster = sorted({a.get('model', a['id']) for a in json.loads((SITE / 'data/aircraft.json').read_text())})
    for aircraft in sys.argv[2:] or roster:
        bake(aircraft, sys.argv[1])
