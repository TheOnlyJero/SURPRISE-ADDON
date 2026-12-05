"""Writes Starfall particle effects (RP/particles). Sprites live in
textures/particle/starfall_particles.png (32x8): 0 star, 1 small star, 2 mote, 3 moth dust."""
import json, os
OUT = os.path.join(os.path.dirname(__file__), "../packs/StarfallRP/particles")
os.makedirs(OUT, exist_ok=True)
TEX = "textures/particle/starfall_particles"

def uv(sprite):
    return {"texture_width": 32, "texture_height": 8, "uv": [sprite * 8, 0], "uv_size": [8, 8]}

def uv_random(sprites):
    # Pick one of two neighbouring sprites per particle.
    a = sprites[0] * 8
    return {"texture_width": 32, "texture_height": 8,
            "uv": [f"{a} + math.floor(variable.particle_random_2 * {len(sprites)}) * 8", 0], "uv_size": [8, 8]}

def effect(name, comps, material="particles_blend"):
    d = {"format_version": "1.10.0", "particle_effect": {
        "description": {"identifier": f"starfall:{name}",
                        "basic_render_parameters": {"material": material, "texture": TEX}},
        "components": comps}}
    json.dump(d, open(os.path.join(OUT, f"{name}.json"), "w"), indent=2)

def fade(colors):
    """Tint gradient over the particle's life; colors are [r,g,b,a] 0-1."""
    n = len(colors) - 1
    hexc = lambda c: "#" + "".join(f"{round(v * 255):02X}" for v in [c[3], c[0], c[1], c[2]])  # #AARRGGBB
    return {"color": {"gradient": {f"{i / n:.2f}": hexc(c) for i, c in enumerate(colors)},
                      "interpolant": "variable.particle_age / variable.particle_lifetime"}}

GOLD = [[1, 0.98, 0.85, 1], [1, 0.85, 0.4, 0.9], [1, 0.55, 0.2, 0]]
ICE = [[0.9, 1, 1, 1], [0.55, 0.85, 1, 0.8], [0.3, 0.45, 1, 0]]
VIOLET = [[0.85, 0.6, 1, 1], [0.5, 0.25, 0.8, 0.7], [0.15, 0.05, 0.3, 0]]
SHRINK = "(1 - variable.particle_age / variable.particle_lifetime)"

# Trail left by a falling star: short-lived sparks that drift and shrink.
effect("star_trail", {
    "minecraft:emitter_rate_instant": {"num_particles": 5},
    "minecraft:emitter_lifetime_once": {"active_time": 0},
    "minecraft:emitter_shape_sphere": {"radius": 0.3, "direction": "outwards"},
    "minecraft:particle_lifetime_expression": {"max_lifetime": "math.random(0.8, 1.6)"},
    "minecraft:particle_initial_speed": "math.random(0.2, 0.8)",
    "minecraft:particle_motion_dynamic": {"linear_acceleration": [0, -0.6, 0], "linear_drag_coefficient": 1.5},
    "minecraft:particle_appearance_billboard": {"size": [f"0.35 * {SHRINK}", f"0.35 * {SHRINK}"],
                                                "facing_camera_mode": "rotate_xyz", "uv": uv_random([0, 1])},
    "minecraft:particle_appearance_tinting": fade(GOLD),
})

# Impact: a bright burst of sparks plus slower motes.
effect("star_impact", {
    "minecraft:emitter_rate_instant": {"num_particles": 48},
    "minecraft:emitter_lifetime_once": {"active_time": 0},
    "minecraft:emitter_shape_sphere": {"radius": 0.4, "direction": "outwards"},
    "minecraft:particle_lifetime_expression": {"max_lifetime": "math.random(0.8, 1.8)"},
    "minecraft:particle_initial_speed": "math.random(3, 8)",
    "minecraft:particle_motion_dynamic": {"linear_acceleration": [0, -4, 0], "linear_drag_coefficient": 3},
    "minecraft:particle_appearance_billboard": {"size": [f"0.3 * {SHRINK}", f"0.3 * {SHRINK}"],
                                                "facing_camera_mode": "rotate_xyz", "uv": uv_random([0, 1])},
    "minecraft:particle_appearance_tinting": fade(GOLD),
})

# Beacon: a thin column of light rising from a fallen star, visible from afar.
effect("star_beacon", {
    "minecraft:emitter_rate_instant": {"num_particles": 6},
    "minecraft:emitter_lifetime_once": {"active_time": 0},
    "minecraft:emitter_shape_box": {"half_dimensions": [0.08, 0.3, 0.08], "direction": [0, 1, 0]},
    "minecraft:particle_lifetime_expression": {"max_lifetime": "math.random(2.4, 3.2)"},
    "minecraft:particle_initial_speed": "math.random(5, 7)",
    "minecraft:particle_motion_dynamic": {"linear_drag_coefficient": 0.2},
    "minecraft:particle_appearance_billboard": {"size": [0.22, 0.22], "facing_camera_mode": "rotate_xyz", "uv": uv(1)},
    "minecraft:particle_appearance_tinting": fade([[1, 1, 0.9, 1], [0.7, 0.9, 1, 0.8], [0.4, 0.6, 1, 0]]),
})

# Glimmer dust: soft motes floating up (taming, pollinating, growing).
effect("glimmer_dust", {
    "minecraft:emitter_rate_instant": {"num_particles": 10},
    "minecraft:emitter_lifetime_once": {"active_time": 0},
    "minecraft:emitter_shape_sphere": {"radius": 0.5, "direction": [0, 1, 0]},
    "minecraft:particle_lifetime_expression": {"max_lifetime": "math.random(0.8, 1.4)"},
    "minecraft:particle_initial_speed": "math.random(0.4, 1.0)",
    "minecraft:particle_motion_dynamic": {"linear_drag_coefficient": 1.2},
    "minecraft:particle_appearance_billboard": {"size": [f"0.18 * {SHRINK}", f"0.18 * {SHRINK}"],
                                                "facing_camera_mode": "rotate_xyz", "uv": uv_random([1, 2])},
    "minecraft:particle_appearance_tinting": fade([[1, 1, 0.8, 1], [0.6, 0.95, 1, 0.8], [0.4, 0.7, 1, 0]]),
})

# Glimmer aura: a gentle looping sparkle around the spirit.
effect("glimmer_aura", {
    "minecraft:emitter_rate_steady": {"spawn_rate": 4, "max_particles": 10},
    "minecraft:emitter_lifetime_looping": {"active_time": 2},
    "minecraft:emitter_shape_sphere": {"radius": 0.35, "direction": "outwards"},
    "minecraft:particle_lifetime_expression": {"max_lifetime": "math.random(0.5, 1.0)"},
    "minecraft:particle_initial_speed": 0.2,
    "minecraft:particle_motion_dynamic": {"linear_acceleration": [0, 0.3, 0], "linear_drag_coefficient": 1},
    "minecraft:particle_appearance_billboard": {"size": [f"0.12 * {SHRINK}", f"0.12 * {SHRINK}"],
                                                "facing_camera_mode": "rotate_xyz", "uv": uv(2)},
    "minecraft:particle_appearance_tinting": fade(GOLD),
})

# Void Moth dust: dark violet scales drifting down.
effect("moth_dust", {
    "minecraft:emitter_rate_instant": {"num_particles": 8},
    "minecraft:emitter_lifetime_once": {"active_time": 0},
    "minecraft:emitter_shape_sphere": {"radius": 0.5, "direction": "outwards"},
    "minecraft:particle_lifetime_expression": {"max_lifetime": "math.random(1.0, 1.8)"},
    "minecraft:particle_initial_speed": "math.random(0.3, 0.9)",
    "minecraft:particle_motion_dynamic": {"linear_acceleration": [0, -0.8, 0], "linear_drag_coefficient": 1.4},
    "minecraft:particle_appearance_billboard": {"size": [f"0.2 * {SHRINK}", f"0.2 * {SHRINK}"],
                                                "facing_camera_mode": "rotate_xyz", "uv": uv(3)},
    "minecraft:particle_appearance_tinting": fade(VIOLET),
})

# Moth aura: looping trail of scales while flying.
effect("moth_aura", {
    "minecraft:emitter_rate_steady": {"spawn_rate": 3, "max_particles": 8},
    "minecraft:emitter_lifetime_looping": {"active_time": 2},
    "minecraft:emitter_shape_sphere": {"radius": 0.4, "direction": "outwards"},
    "minecraft:particle_lifetime_expression": {"max_lifetime": "math.random(0.8, 1.4)"},
    "minecraft:particle_initial_speed": 0.1,
    "minecraft:particle_motion_dynamic": {"linear_acceleration": [0, -0.5, 0], "linear_drag_coefficient": 1},
    "minecraft:particle_appearance_billboard": {"size": [f"0.14 * {SHRINK}", f"0.14 * {SHRINK}"],
                                                "facing_camera_mode": "rotate_xyz", "uv": uv(3)},
    "minecraft:particle_appearance_tinting": fade(VIOLET),
})

# Wish / collect burst: a rising swirl of gold and ice sparks.
effect("wish_burst", {
    "minecraft:emitter_rate_instant": {"num_particles": 36},
    "minecraft:emitter_lifetime_once": {"active_time": 0},
    "minecraft:emitter_shape_disc": {"radius": 0.7, "plane_normal": "y", "direction": "outwards"},
    "minecraft:particle_lifetime_expression": {"max_lifetime": "math.random(1.0, 2.0)"},
    "minecraft:particle_initial_speed": "math.random(0.6, 1.6)",
    "minecraft:particle_motion_dynamic": {"linear_acceleration": [0, 2.2, 0], "linear_drag_coefficient": 1.3},
    "minecraft:particle_appearance_billboard": {"size": [f"0.22 * {SHRINK}", f"0.22 * {SHRINK}"],
                                                "facing_camera_mode": "rotate_xyz", "uv": uv_random([0, 1])},
    "minecraft:particle_appearance_tinting": fade([[1, 1, 0.9, 1], [1, 0.85, 0.45, 0.9], [0.5, 0.75, 1, 0]]),
})
# Looping trail behind a thrown Shooting Star.
effect("shooting_star_trail", {
    "minecraft:emitter_rate_steady": {"spawn_rate": 30, "max_particles": 60},
    "minecraft:emitter_lifetime_looping": {"active_time": 1},
    "minecraft:emitter_shape_point": {},
    "minecraft:particle_lifetime_expression": {"max_lifetime": "math.random(0.4, 0.8)"},
    "minecraft:particle_initial_speed": 0.05,
    "minecraft:particle_motion_dynamic": {"linear_drag_coefficient": 2},
    "minecraft:particle_appearance_billboard": {"size": [f"0.2 * {SHRINK}", f"0.2 * {SHRINK}"],
                                                "facing_camera_mode": "rotate_xyz", "uv": uv_random([0, 1])},
    "minecraft:particle_appearance_tinting": fade(GOLD),
})
print("particles written")
