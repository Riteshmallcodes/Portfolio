#!/usr/bin/env python3
"""Render the portfolio's 3D artwork with a small SDF raymarcher.

No Blender on this machine, so the hero/thumbnail art is ray-marched in
numpy instead: signed-distance shapes (torus, sphere, rounded box),
soft shadows, ambient occlusion, Blinn specular and a fresnel rim give
the same glossy studio-render look. Output is WebP, kept small.

Usage:
  python3 tools/render_images.py            # everything
  python3 tools/render_images.py hero       # hero still + animation
  python3 tools/render_images.py thumbs     # project stills + animations
  python3 tools/render_images.py extras     # about + service artwork

Animations are seamless loops: every scene takes a phase in 0..1 and
all motion is sine-based, so the last frame flows back into the first.
"""

import argparse
import math
import os

import numpy as np
from PIL import Image

OUT = os.path.join(os.path.dirname(__file__), "..", "public", "images")


# ---------------------------------------------------------------- vec utils
def normalize(v):
    return v / np.linalg.norm(v, axis=-1, keepdims=True)


def rot_x(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[1, 0, 0], [0, c, -s], [0, s, c]], dtype=np.float64)


def rot_y(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, 0, s], [0, 1, 0], [-s, 0, c]], dtype=np.float64)


def rot_z(a):
    c, s = math.cos(a), math.sin(a)
    return np.array([[c, -s, 0], [s, c, 0], [0, 0, 1]], dtype=np.float64)


# ------------------------------------------------------------------- shapes
# Each object: (kind, center, params, rotation, color, gloss)
# color is linear-ish RGB in 0..1, gloss 0..1 (higher = sharper highlight).

def sdf_object(obj, p):
    kind, center, params, rot, _color, _gloss = obj
    q = p - center
    if rot is not None:
        q = q @ rot.T
    if kind == "sphere":
        return np.linalg.norm(q, axis=-1) - params[0]
    if kind == "torus":
        ring = np.stack([np.linalg.norm(q[:, [0, 2]], axis=-1) - params[0],
                         q[:, 1]], axis=-1)
        return np.linalg.norm(ring, axis=-1) - params[1]
    if kind == "rbox":
        b = np.array(params[:3])
        r = params[3]
        d = np.abs(q) - b
        return (np.linalg.norm(np.maximum(d, 0.0), axis=-1)
                + np.minimum(np.max(d, axis=-1), 0.0) - r)
    raise ValueError(kind)


GROUND_Y = -1.18


def scene_sdf(objects, p):
    """Distance to the nearest surface; ground plane included."""
    d = p[:, 1] - GROUND_Y
    for obj in objects:
        d = np.minimum(d, sdf_object(obj, p))
    return d


def scene_material(objects, p):
    """Index of the closest surface: 0 = ground, 1.. = objects."""
    dists = [p[:, 1] - GROUND_Y] + [sdf_object(o, p) for o in objects]
    return np.argmin(np.stack(dists, axis=-1), axis=-1)


# ---------------------------------------------------------------- raymarch
def march(objects, origin, dirs, max_dist=14.0, steps=110):
    """Sphere-trace rays. Returns (t, hit_mask); t is inf where missed."""
    t = np.zeros(len(dirs))
    hit = np.zeros(len(dirs), dtype=bool)
    alive = np.arange(len(dirs))
    for _ in range(steps):
        if len(alive) == 0:
            break
        p = origin + dirs[alive] * t[alive][:, None]
        d = scene_sdf(objects, p)
        done = d < 0.0012
        hit[alive[done]] = True
        keep = (~done) & (t[alive] < max_dist)
        alive = alive[keep]
        t[alive] += np.maximum(d[keep] * 0.92, 0.002)
    t[~hit] = np.inf
    return t, hit


def normals(objects, p):
    eps = 0.0016
    offsets = np.array([[1, -1, -1], [-1, -1, 1], [-1, 1, -1], [1, 1, 1]],
                       dtype=np.float64) * eps
    grad = np.zeros_like(p)
    for off in offsets:
        grad += off * scene_sdf(objects, p + off)[:, None]
    return normalize(grad)


def soft_shadow(objects, p, light_dir):
    """March toward the light; penumbra from the closest approach."""
    origin = p + light_dir * 0.02
    t = np.full(len(p), 0.05)
    shade = np.ones(len(p))
    alive = np.arange(len(p))
    for _ in range(48):
        if len(alive) == 0:
            break
        pos = origin[alive] + light_dir * t[alive][:, None]
        d = scene_sdf(objects, pos)
        shade[alive] = np.minimum(shade[alive], 14.0 * d / t[alive])
        keep = (d > 0.0012) & (t[alive] < 7.0)
        alive = alive[keep]
        t[alive] += np.clip(d[keep], 0.02, 0.35)
    return np.clip(shade, 0.0, 1.0)


def ambient_occlusion(objects, p, n):
    occ = np.zeros(len(p))
    scale = 1.0
    for i in range(1, 5):
        h = 0.02 + 0.09 * i
        d = scene_sdf(objects, p + n * h)
        occ += (h - d) * scale
        scale *= 0.72
    return np.clip(1.0 - 1.6 * occ, 0.0, 1.0)


# ------------------------------------------------------------------- render
def render(objects, width, height, bg_top, bg_bottom, glow_color,
           ground_color, cam=(0.0, 0.35, 4.6), look=(0.0, -0.05, 0.0),
           fov=0.62):
    xs = (np.arange(width) + 0.5) / width * 2 - 1
    ys = 1 - (np.arange(height) + 0.5) / height * 2
    xx, yy = np.meshgrid(xs * (width / height), ys)
    origin = np.array(cam, dtype=np.float64)
    forward = normalize(np.array(look, dtype=np.float64) - origin)
    right = normalize(np.cross(forward, [0, 1, 0]))
    up = np.cross(right, forward)
    dirs = normalize(forward[None, None, :]
                     + xx[:, :, None] * fov * right
                     + yy[:, :, None] * fov * up).reshape(-1, 3)

    # Background: vertical gradient + a soft radial glow behind the subject.
    vgrad = ((yy + 1) / 2)[:, :, None]
    img = (np.array(bg_bottom) * (1 - vgrad) + np.array(bg_top) * vgrad)
    glow = np.exp(-((xx - 0.15) ** 2 + (yy - 0.05) ** 2) * 1.5)
    img = img + glow[:, :, None] * np.array(glow_color) * 0.55
    img = img.reshape(-1, 3)

    t, hit = march(objects, origin, dirs)
    if hit.any():
        p = origin + dirs[hit] * t[hit][:, None]
        n = normals(objects, p)
        mat = scene_material(objects, p)
        light = normalize(np.array([-0.55, 0.85, 0.65]))
        view = -dirs[hit]
        shadow = soft_shadow(objects, p, light)
        ao = ambient_occlusion(objects, p, n)

        colors = np.tile(np.array(ground_color, dtype=np.float64), (len(p), 1))
        gloss = np.full(len(p), 0.15)
        for i, obj in enumerate(objects, start=1):
            sel = mat == i
            colors[sel] = obj[4]
            gloss[sel] = obj[5]

        diffuse = np.clip(np.sum(n * light, axis=-1), 0, 1)
        wrap = np.clip((np.sum(n * light, axis=-1) + 0.55) / 1.55, 0, 1)
        half = normalize(light + view)
        spec = np.power(np.clip(np.sum(n * half, axis=-1), 0, 1),
                        24 + 220 * gloss) * (0.25 + 0.9 * gloss)
        fresnel = np.power(1 - np.clip(np.sum(n * view, axis=-1), 0, 1), 3)
        sky = np.array([0.45, 0.62, 0.85])

        lit = colors * (0.16 + 0.95 * diffuse * shadow)[:, None]
        lit += colors * (0.22 * wrap * ao)[:, None]
        lit += spec[:, None] * shadow[:, None] * np.array([1.0, 0.98, 0.94])
        lit += fresnel[:, None] * sky * 0.35 * ao[:, None]
        lit *= (0.35 + 0.65 * ao)[:, None]

        # Fade the ground into the background with distance.
        ground = mat == 0
        if ground.any():
            fade = np.clip(1 - (t[hit][ground] - 4.5) / 6.0, 0, 1)
            lit[ground] = (lit[ground] * fade[:, None]
                           + img[hit][ground] * (1 - fade[:, None]))
        img[hit] = lit

    img = img.reshape(height, width, 3)
    # Gentle vignette, then gamma.
    vign = 1 - 0.32 * np.clip(xx ** 2 + yy ** 2 - 0.55, 0, 1)
    img = np.clip(img * vign[:, :, None], 0, 1.6)
    img = np.power(img / (1 + img * 0.22), 1 / 2.05)
    return (np.clip(img, 0, 1) * 255).astype(np.uint8)


def save(img, name, quality=84):
    path = os.path.join(OUT, name)
    Image.fromarray(img).save(path, "WEBP", quality=quality, method=6)
    print(f"{name}: {os.path.getsize(path) // 1024} KB "
          f"({img.shape[1]}x{img.shape[0]})")


def save_animated(frames, name, fps=12, quality=72):
    """Save frames as a looping animated WebP (far lighter than GIF)."""
    path = os.path.join(OUT, name)
    images = [Image.fromarray(frame) for frame in frames]
    images[0].save(path, "WEBP", save_all=True, append_images=images[1:],
                   duration=round(1000 / fps), loop=0, quality=quality,
                   method=4)
    print(f"{name}: {os.path.getsize(path) // 1024} KB "
          f"({images[0].width}x{images[0].height}, {len(frames)} frames)")


def hex_rgb(value):
    return tuple(int(value[i:i + 2], 16) / 255 for i in (1, 3, 5))


# ------------------------------------------------------------------- scenes
def hero_scene(phase=0.0):
    a = phase * math.tau
    return [
        ("torus", (-0.52, 0.02 + 0.05 * math.sin(a), 0.0), (0.72, 0.30),
         rot_x(1.05 + 0.16 * math.sin(a)) @ rot_z(-0.35 + 0.22 * math.sin(a)),
         hex_rgb("#0e9db4"), 0.85),
        ("sphere", (0.78, 0.42 + 0.07 * math.sin(a + 1.0), -0.25), (0.46,),
         None, hex_rgb("#10b981"), 0.95),
        ("rbox", (0.95, -0.62 + 0.05 * math.sin(a + 2.2), 0.15),
         (0.34, 0.34, 0.34, 0.10),
         rot_y(0.6 + 0.55 * math.sin(a)) @ rot_x(0.35 + 0.12 * math.sin(a + 0.7)),
         hex_rgb("#7c3aed"), 0.7),
        ("sphere", (-1.28, -0.78 + 0.06 * math.sin(a + 3.4), 0.35), (0.30,),
         None, hex_rgb("#f59e0b"), 0.9),
        ("sphere", (0.05, 1.02 + 0.05 * math.sin(a + 4.6), -0.7), (0.20,),
         None, hex_rgb("#38bdf8"), 0.95),
    ]


def thumb_scene(kind, main, accent, phase=0.0):
    a = phase * math.tau
    if kind == "torus":
        return [
            ("torus", (0.55, -0.05 + 0.05 * math.sin(a), 0.0), (0.66, 0.27),
             rot_x(1.1 + 0.18 * math.sin(a)) @ rot_z(-0.3 + 0.25 * math.sin(a)),
             hex_rgb(main), 0.85),
            ("sphere", (-0.75 + 0.08 * math.cos(a), -0.55 + 0.08 * math.sin(a), 0.3),
             (0.30,), None, hex_rgb(accent), 0.95),
        ]
    if kind == "cube":
        return [
            ("rbox", (0.55, -0.18 + 0.05 * math.sin(a), 0.0),
             (0.52, 0.52, 0.52, 0.13),
             rot_y(0.65 + 0.6 * math.sin(a)) @ rot_x(0.4 + 0.14 * math.sin(a + 0.8)),
             hex_rgb(main), 0.75),
            ("sphere", (-0.8, 0.35 + 0.08 * math.sin(a + 1.6), -0.2), (0.26,),
             None, hex_rgb(accent), 0.95),
        ]
    return [  # sphere pair
        ("sphere", (0.55, -0.12 + 0.06 * math.sin(a), 0.0), (0.62,), None,
         hex_rgb(main), 0.95),
        ("torus", (-0.72, 0.28 + 0.06 * math.sin(a + 2.0), -0.35), (0.42, 0.15),
         rot_x(1.2 + 0.2 * math.sin(a)) @ rot_z(0.4 + 0.25 * math.sin(a)),
         hex_rgb(accent), 0.85),
    ]


def about_scene():
    """Small companion piece for the About section."""
    return [
        ("torus", (-0.62, 0.08, -0.1), (0.52, 0.21),
         rot_x(1.15) @ rot_z(-0.3), hex_rgb("#0e9db4"), 0.85),
        ("sphere", (0.62, 0.34, -0.3), (0.38,), None,
         hex_rgb("#f59e0b"), 0.92),
        ("rbox", (0.78, -0.66, 0.1), (0.3, 0.3, 0.3, 0.09),
         rot_y(0.7) @ rot_x(0.35), hex_rgb("#10b981"), 0.75),
        ("sphere", (-1.25, -0.72, 0.3), (0.22,), None,
         hex_rgb("#38bdf8"), 0.95),
    ]


def service_scene(kind, main, accent):
    """One simple glossy shape per service card — an icon, not a banner."""
    if kind == "cube":
        return [
            ("rbox", (0.0, -0.08, 0.0), (0.58, 0.44, 0.16, 0.07),
             rot_y(-0.45) @ rot_x(0.18), hex_rgb(main), 0.8),
            ("sphere", (0.78, 0.48, -0.25), (0.2,), None,
             hex_rgb(accent), 0.95),
        ]
    if kind == "torus":
        return [
            ("torus", (0.0, 0.02, 0.0), (0.55, 0.24),
             rot_x(1.12) @ rot_z(-0.3), hex_rgb(main), 0.88),
            ("sphere", (-0.85, -0.55, 0.25), (0.22,), None,
             hex_rgb(accent), 0.95),
        ]
    return [  # sphere with orbiting ring
        ("sphere", (0.0, 0.0, 0.0), (0.52,), None, hex_rgb(main), 0.95),
        ("torus", (0.0, 0.0, -0.15), (0.78, 0.09),
         rot_x(1.35) @ rot_z(0.35), hex_rgb(accent), 0.85),
    ]


HERO_BG = dict(bg_top=hex_rgb("#16283f"), bg_bottom=hex_rgb("#070d18"),
               glow_color=hex_rgb("#0e5a6b"),
               ground_color=hex_rgb("#101c2e"))

THUMBS = [
    ("project-keyshield", "torus", "#0e9db4", "#57d3df", "#0a2e3a", "#05141c"),
    ("project-exam", "cube", "#d97706", "#fcd9a0", "#3a2408", "#180e03"),
    ("project-emi", "sphere", "#059669", "#6ee7b7", "#06382a", "#03170f"),
    ("project-maya", "sphere", "#9333ea", "#f0abfc", "#2e1065", "#12062b"),
]

SERVICES = [
    ("service-websites.webp", "cube", "#0e9db4", "#f59e0b", "#10263d", "#081120"),
    ("service-tools.webp", "torus", "#059669", "#57d3df", "#0a2b24", "#04120e"),
    ("service-ai.webp", "sphere", "#7c3aed", "#f0abfc", "#241145", "#0e0624"),
]


def render_hero():
    save(render(hero_scene(), 1080, 810, **HERO_BG), "hero-3d.webp")
    frames = [render(hero_scene(i / 30), 720, 540, **HERO_BG)
              for i in range(30)]
    save_animated(frames, "hero-3d-anim.webp", fps=12, quality=70)


def render_thumbs():
    for name, kind, main_color, accent, top, bottom in THUMBS:
        bg = dict(bg_top=hex_rgb(top), bg_bottom=hex_rgb(bottom),
                  glow_color=hex_rgb(main_color),
                  ground_color=hex_rgb(bottom), cam=(0.0, 0.3, 4.2))
        save(render(thumb_scene(kind, main_color, accent), 880, 440, **bg),
             f"{name}.webp")
        frames = [render(thumb_scene(kind, main_color, accent, i / 18),
                         440, 220, **bg) for i in range(18)]
        save_animated(frames, f"{name}-anim.webp", fps=12, quality=68)


def render_extras():
    save(render(about_scene(), 880, 550, **HERO_BG), "about-3d.webp")
    for name, kind, main_color, accent, top, bottom in SERVICES:
        img = render(service_scene(kind, main_color, accent), 480, 360,
                     bg_top=hex_rgb(top), bg_bottom=hex_rgb(bottom),
                     glow_color=hex_rgb(main_color),
                     ground_color=hex_rgb(bottom), cam=(0.0, 0.25, 4.0))
        save(img, name)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("part", nargs="?", default="all",
                        choices=["all", "hero", "thumbs", "extras"])
    part = parser.parse_args().part
    os.makedirs(OUT, exist_ok=True)
    if part in ("all", "hero"):
        render_hero()
    if part in ("all", "thumbs"):
        render_thumbs()
    if part in ("all", "extras"):
        render_extras()


if __name__ == "__main__":
    main()
