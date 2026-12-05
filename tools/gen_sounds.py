"""Synthesizes Starfall's sound effects (bell/chime tones, shimmer, flutter)
with numpy and encodes them to OGG Vorbis with ffmpeg."""
import numpy as np, os, subprocess, tempfile, wave
SR = 44100
OUT = os.path.join(os.path.dirname(__file__), "../packs/StarfallRP/sounds/starfall")
rng = np.random.default_rng(7)

def t(d): return np.arange(int(SR * d)) / SR
def env(n, a=0.005, r=0.5, shape=4.0):
    x = np.arange(n) / SR
    e = np.minimum(1, x / max(a, 1e-4)) * np.exp(-shape * x / max(r, 1e-4))
    return e
def bell(f, d, decay=1.0, amp=1.0):
    x = t(d)
    # Inharmonic partials give a glassy, bell-like tone.
    s = sum(a * np.sin(2 * np.pi * f * m * x) for m, a in [(1, 1), (2.76, 0.35), (5.4, 0.18), (8.93, 0.08)])
    return amp * s * env(len(x), 0.004, decay, 3)
def noise(d): return rng.standard_normal(int(SR * d))
def lowpass(s, k):
    # Simple one-pole lowpass; k in (0,1], smaller = darker.
    out = np.empty_like(s); acc = 0.0
    for i, v in enumerate(s): acc += k * (v - acc); out[i] = acc
    return out
def mix(*parts, d=None):
    n = max(len(p) for p in parts) if d is None else int(SR * d)
    o = np.zeros(n)
    for p in parts: o[:min(n, len(p))] += p[:n]
    return o
def at(s, sec):
    return np.concatenate([np.zeros(int(SR * sec)), s])
def norm(s, peak=0.85):
    m = np.max(np.abs(s)) or 1
    return s / m * peak
def write(name, s):
    os.makedirs(os.path.dirname(os.path.join(OUT, name)), exist_ok=True)
    s = norm(s)
    fade = int(SR * 0.02); s[-fade:] *= np.linspace(1, 0, fade)
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as f: tmp = f.name
    with wave.open(tmp, "wb") as wv:
        wv.setnchannels(1); wv.setsampwidth(2); wv.setframerate(SR)
        wv.writeframes((s * 32767).astype(np.int16).tobytes())
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", tmp, "-c:a", "libvorbis", "-q:a", "4",
                    os.path.join(OUT, name + ".ogg")], check=True)
    os.remove(tmp)

PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.7, 1318.5, 1568.0]

# Falling star: a shimmering whoosh that sweeps down in pitch.
d = 2.6; x = t(d)
f = 2400 * np.exp(-x * 1.1) + 300
sweep = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25
whoosh = lowpass(noise(d), 0.08) * np.sin(np.pi * x / d) ** 1.5
sparkles = mix(*[at(bell(rng.choice(PENTA) * 2, 0.4, 0.15, 0.15), rng.uniform(0, 2.0)) for _ in range(10)], d=d)
write("star/fall", (sweep + whoosh * 1.2) * np.sin(np.pi * x / d) + sparkles)

# Impact: soft thump plus a bright chord of bells.
thump = np.sin(2 * np.pi * 70 * t(0.6) * np.exp(-t(0.6) * 3)) * env(int(SR * 0.6), 0.002, 0.25, 4)
crack = lowpass(noise(0.3), 0.3) * env(int(SR * 0.3), 0.001, 0.08, 4)
chord = mix(bell(659.25, 1.6, 1.2), bell(987.77, 1.6, 1.1, 0.7), bell(1318.5, 1.6, 1.0, 0.5))
write("star/impact", mix(thump * 1.4, crack * 0.6, chord * 0.7))

# Collect: quick rising arpeggio.
write("star/collect", mix(*[at(bell(f, 0.7, 0.45, 0.8), i * 0.06) for i, f in enumerate([783.99, 987.77, 1174.7, 1568.0])]))

# Cooling at dawn: a sizzle settling into a low hum.
d = 1.4; x = t(d)
sizzle = lowpass(noise(d), 0.5) * np.exp(-x * 3) * 0.6
hum = np.sin(2 * np.pi * 196 * x) * np.exp(-x * 2) * 0.5
write("star/cool", sizzle + hum)

# Glimmer chirps (two variants), hurt and death.
def chirp(f0, f1, d=0.18):
    x = t(d); f = np.linspace(f0, f1, len(x))
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(x), 0.01, d, 2)
write("glimmer/ambient1", mix(chirp(1800, 2600), at(chirp(2200, 3000, 0.12), 0.16)))
write("glimmer/ambient2", mix(bell(1568, 0.5, 0.3, 0.6), at(bell(2093, 0.4, 0.25, 0.4), 0.1)))
write("glimmer/hurt", chirp(2600, 1400, 0.22))
write("glimmer/death", mix(*[at(bell(f, 0.8, 0.5, 0.7), i * 0.09) for i, f in enumerate([1568, 1174.7, 880, 659.25])]))

# Void Moth: wingbeat flutter, chitter, death, and devouring a star.
d = 1.2; x = t(d)
flutter = lowpass(noise(d), 0.12) * (0.5 + 0.5 * np.sin(2 * np.pi * 22 * x)) ** 2 * np.sin(np.pi * x / d)
write("moth/ambient", flutter)
def chitter(d=0.35, f=90):
    x = t(d)
    return lowpass(noise(d), 0.4) * (np.sin(2 * np.pi * f * x) > 0.3) * env(len(x), 0.005, d, 2)
write("moth/hurt", chitter())
write("moth/death", mix(chitter(0.5, 60), np.sin(2 * np.pi * np.cumsum(np.linspace(300, 80, int(SR * 0.8))) / SR) * env(int(SR * 0.8), 0.01, 0.8, 2) * 0.5))
d = 1.3; x = t(d)
munch = lowpass(noise(d), 0.35) * (np.sin(2 * np.pi * 7 * x) > 0.2) * 0.7
fade_tone = np.sin(2 * np.pi * np.cumsum(np.linspace(1318, 330, len(x))) / SR) * np.exp(-x * 2.2) * 0.5
write("moth/devour", munch + fade_tone)

# Wishing Altar: a swelling chord with a sparkle on top.
d = 2.4; x = t(d)
swell = sum(np.sin(2 * np.pi * f * x) * a for f, a in [(261.63, 0.5), (329.63, 0.4), (392.0, 0.35), (523.25, 0.3)])
swell *= np.minimum(1, x / 0.6) * np.exp(-np.maximum(0, x - 0.6) * 1.8)
write("altar/wish", mix(swell, at(mix(*[at(bell(f, 1.0, 0.6, 0.5), i * 0.07) for i, f in enumerate(PENTA[3:])]), 0.5)))

# Meteor shower: rising magical chord.
d = 3.2; x = t(d)
rise = sum(np.sin(2 * np.pi * f * (1 + 0.04 * x) * x) * a for f, a in [(220, 0.4), (277.18, 0.35), (329.63, 0.35), (440, 0.3)])
rise *= np.minimum(1, x / 1.2) * np.exp(-np.maximum(0, x - 1.5) * 1.5)
write("shower/start", mix(rise, *[at(bell(rng.choice(PENTA) * 2, 0.6, 0.4, 0.3), rng.uniform(0.6, 2.6)) for _ in range(14)]))

# Starbloom growth: a soft pluck.
write("bloom/grow", mix(bell(1046.5, 0.6, 0.35, 0.8), at(bell(1568, 0.5, 0.3, 0.4), 0.05)))
print("sounds written")

# ---- v1.1 expansion ----
# Comet: a long, deep roar sweeping down with crackling sparks.
d = 4.0; x = t(d)
f = 900 * np.exp(-x * 0.7) + 60
roar = np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.35 + lowpass(noise(d), 0.04) * 1.4
roar *= np.sin(np.pi * x / d) ** 1.2
write("comet/fall", mix(roar, *[at(bell(rng.choice(PENTA) * 2, 0.3, 0.1, 0.2), rng.uniform(0, 3.5)) for _ in range(18)], d=d))
# Matriarch roar: low growl with a chorus of chitters.
d = 2.0; x = t(d)
growl = (np.sin(2 * np.pi * 55 * x) + 0.5 * np.sin(2 * np.pi * 82 * x)) * (0.6 + 0.4 * np.sin(2 * np.pi * 9 * x))
growl = growl * np.minimum(1, x / 0.2) * np.exp(-x * 1.2) + lowpass(noise(d), 0.15) * np.exp(-x * 1.5) * 0.8
write("matriarch/roar", mix(growl, at(chitter(0.6, 70), 0.3) * 0.6))
# Eclipse pulse: a whoomp that drains away.
d = 1.6; x = t(d)
pulse = np.sin(2 * np.pi * np.cumsum(np.linspace(220, 40, len(x))) / SR) * np.exp(-x * 2.5) + lowpass(noise(d), 0.05) * np.exp(-x * 3)
write("matriarch/pulse", pulse)
# Constellation unlocked: bright ascending chime.
write("ui/constellation", mix(*[at(bell(f, 1.2, 0.8, 0.8), i * 0.08) for i, f in enumerate([659.25, 783.99, 987.77, 1318.5, 1568.0])]))
# Staff cast: quick zap with a sparkle.
d = 0.5; x = t(d)
zap = np.sin(2 * np.pi * np.cumsum(np.linspace(400, 1800, len(x))) / SR) * np.exp(-x * 8) * 0.6
write("staff/cast", mix(zap, at(bell(1568, 0.4, 0.25, 0.5), 0.05)))
print("expansion sounds written")
