#!/usr/bin/env python3
"""Render the Happy Birthday music-box cue played when the birthday card opens.

The melody is the traditional "Happy Birthday to You" (public domain) in G major,
arranged here as an original procedural music-box / celesta piece: melody with
waltz accompaniment, a fuller second pass with octave doubling and glockenspiel
sparkles, and a ringing final chord. Output: assets/music/birthday.mp3.

Usage: python3 scripts/make-birthday-music.py [output.mp3]
Requires: numpy, ffmpeg (with libmp3lame).
"""
import re
import subprocess
import sys
import tempfile
import wave
from pathlib import Path

import numpy as np

SR = 44100
BPM = 92.0
BEAT = 60.0 / BPM
TARGET_LUFS = -17.5
RNG = np.random.default_rng(20261230)

# Tempo map: (start beat, seconds per beat). The E on beat 25 / 49 is a fermata,
# and the final G in the second pass gets a gentle ritardando.
SEGMENTS = [
    (0.0, BEAT),
    (25.0, BEAT * 2.3),
    (26.0, BEAT),
    (49.0, BEAT * 2.6),
    (50.0, BEAT),
    (54.0, BEAT * 1.18),
    (56.0, BEAT),
]
_seg_starts = [b for b, _ in SEGMENTS]
_seg_times = [0.0]
for _i in range(1, len(SEGMENTS)):
    _seg_times.append(_seg_times[-1] + (SEGMENTS[_i][0] - SEGMENTS[_i - 1][0]) * SEGMENTS[_i - 1][1])


def at(beat):
    """Seconds at a (possibly fractional) beat position."""
    idx = max(i for i, start in enumerate(_seg_starts) if beat >= start)
    return _seg_times[idx] + (beat - _seg_starts[idx]) * SEGMENTS[idx][1]


def hz(midi):
    return 440.0 * 2.0 ** ((midi - 69) / 12.0)


# ---------------------------------------------------------------- instruments

def bell(freq, dur, vel, decay=1.15, brightness=1.0, tail=2.6):
    """Music-box / celesta tine: bright attack, inharmonic shimmer, long ring."""
    n = int((dur + tail) * SR)
    t = np.arange(n) / SR
    partials = [(1.0, 1.0, 1.0), (2.0, 0.36, 0.55), (3.0, 0.15, 0.38),
                (4.07, 0.075, 0.26), (5.43, 0.04, 0.18)]
    y = np.zeros(n)
    for ratio, amp, dscale in partials:
        f = freq * ratio
        if f > 9500:
            continue
        y += amp * brightness * np.sin(2 * np.pi * f * t) * np.exp(-t / (decay * dscale))
    # Slight detuned twin on the fundamental for a warmer, twinkling beat.
    y += 0.35 * np.sin(2 * np.pi * freq * 1.0025 * t + 0.6) * np.exp(-t / (decay * 0.9))
    y *= 1.0 - np.exp(-t / 0.0028)
    fade = min(n, int(0.06 * SR))
    y[-fade:] *= np.linspace(1.0, 0.0, fade)
    return y * vel


def harp(freq, dur, vel, decay=0.8, tail=1.8):
    """Soft plucked harp / marimba used for the waltz arpeggios."""
    n = int((dur + tail) * SR)
    t = np.arange(n) / SR
    partials = [(1.0, 1.0, 1.0), (2.0, 0.30, 0.6), (3.0, 0.10, 0.42), (4.0, 0.04, 0.3)]
    y = np.zeros(n)
    for ratio, amp, dscale in partials:
        f = freq * ratio
        if f > 7000:
            continue
        y += amp * np.sin(2 * np.pi * f * t) * np.exp(-t / (decay * dscale))
    y *= 1.0 - np.exp(-t / 0.004)
    fade = min(n, int(0.05 * SR))
    y[-fade:] *= np.linspace(1.0, 0.0, fade)
    return y * vel


def bass(freq, dur, vel):
    """Warm round bass pluck with a touch of saturation."""
    n = int((dur + 1.3) * SR)
    t = np.arange(n) / SR
    y = (np.sin(2 * np.pi * freq * t)
         + 0.38 * np.sin(2 * np.pi * 2 * freq * t)
         + 0.14 * np.sin(2 * np.pi * 3 * freq * t)) * np.exp(-t / 0.95)
    y *= 1.0 - np.exp(-t / 0.008)
    y = np.tanh(y * 1.2) / 1.2
    fade = min(n, int(0.08 * SR))
    y[-fade:] *= np.linspace(1.0, 0.0, fade)
    return y * vel


def pad(freq, dur, vel, attack=0.45, release=1.3):
    """Mellow sustained pad: two detuned voices of rolled-off harmonics."""
    n = int((dur + release) * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for detune in (0.997, 1.003):
        f = freq * detune
        for h in range(1, 6):
            if f * h > 5000:
                break
            y += (1.0 / h ** 1.9) * np.sin(2 * np.pi * f * h * t + h * 0.4 * detune)
    env = np.ones(n)
    a = min(n, int(attack * SR))
    r = min(n - a, int(release * SR)) if n > a else 0
    env[:a] = np.linspace(0.0, 1.0, a, endpoint=False) ** 1.5
    if r > 0:
        env[n - r:] = np.linspace(1.0, 0.0, r) ** 1.4
    return y * env * (vel / 2.4)


def glock(freq, vel, decay=0.75):
    """Tiny high glockenspiel ping."""
    n = int(2.4 * SR)
    t = np.arange(n) / SR
    y = np.zeros(n)
    for ratio, amp, dscale in [(1.0, 1.0, 1.0), (2.76, 0.22, 0.5), (5.4, 0.08, 0.3)]:
        f = freq * ratio
        if f > 10000:
            continue
        y += amp * np.sin(2 * np.pi * f * t) * np.exp(-t / (decay * dscale))
    y *= 1.0 - np.exp(-t / 0.002)
    fade = min(n, int(0.05 * SR))
    y[-fade:] *= np.linspace(1.0, 0.0, fade)
    return y * vel


# ---------------------------------------------------------------- mixing

class Mix:
    def __init__(self, seconds):
        self.buf = np.zeros((int(seconds * SR), 2))

    def add(self, signal, when, gain=1.0, pan=0.0):
        start = int(when * SR)
        if start < 0:
            signal = signal[-start:]
            start = 0
        end = min(len(self.buf), start + len(signal))
        if end <= start:
            return
        angle = (pan + 1.0) * np.pi / 4.0
        self.buf[start:end, 0] += signal[:end - start] * gain * np.cos(angle) * np.sqrt(2)
        self.buf[start:end, 1] += signal[:end - start] * gain * np.sin(angle) * np.sqrt(2)


def jitter(amount):
    return float(RNG.uniform(-amount, amount))


def vel_jitter(vel):
    return vel * float(RNG.uniform(0.94, 1.06))


# ---------------------------------------------------------------- score

CHORDS = {
    'G': {'bass': 43, 'arp': [55, 59, 62, 67, 71, 67, 62, 59], 'pad': [55, 59, 62, 67]},
    'D7': {'bass': 50, 'arp': [57, 60, 62, 66, 69, 66, 62, 60], 'pad': [57, 60, 62, 66]},
    'C': {'bass': 48, 'arp': [60, 64, 67, 72, 67, 64, 60, 64], 'pad': [48, 52, 55, 60]},
}

# Melody as (offset in beats from the first downbeat, midi, duration in beats).
MELODY = [
    (-1.0, 62, 0.75), (-0.25, 62, 0.25),          # pickup: D D
    (0.0, 64, 1.0), (1.0, 62, 1.0), (2.0, 67, 1.0),   # E D G
    (3.0, 66, 2.0),                                    # F#
    (5.0, 62, 0.75), (5.75, 62, 0.25),                 # pickup: D D
    (6.0, 64, 1.0), (7.0, 62, 1.0), (8.0, 69, 1.0),   # E D A
    (9.0, 67, 2.0),                                    # G
    (11.0, 62, 0.75), (11.75, 62, 0.25),               # pickup: D D
    (12.0, 74, 1.0), (13.0, 71, 1.0), (14.0, 67, 1.0),  # D5 B G
    (15.0, 66, 1.0), (16.0, 64, 1.0),                  # F# E (fermata on E)
    (17.0, 72, 0.75), (17.75, 72, 0.25),               # pickup: C C
    (18.0, 71, 1.0), (19.0, 67, 1.0), (20.0, 69, 1.0),  # B G A
    (21.0, 67, 3.0),                                   # G (final)
]


def pass_chords(t0):
    """(start, end, chord, arp_level) segments for one pass starting at downbeat t0."""
    return [
        (t0 - 1, t0 + 0, 'D7', 0.0),
        (t0 + 0, t0 + 3, 'G', 1.0),
        (t0 + 3, t0 + 6, 'D7', 1.0),
        (t0 + 6, t0 + 9, 'D7', 1.0),
        (t0 + 9, t0 + 11, 'G', 1.0),
        (t0 + 11, t0 + 12, 'D7', 0.55),
        (t0 + 12, t0 + 15, 'G', 1.0),
        (t0 + 15, t0 + 17, 'D7', 0.8),
        (t0 + 17, t0 + 18, 'C', 0.55),
        (t0 + 18, t0 + 20, 'G', 1.0),
        (t0 + 20, t0 + 21, 'D7', 0.55),
        (t0 + 21, t0 + 23, 'G', 1.0),
    ]


def schedule_accompaniment(mix, segments, level):
    """level: dict of gains for the current pass."""
    for start, end, name, arp_level in segments:
        chord = CHORDS[name]
        span = end - start
        if span >= 2.0 - 1e-9:
            # Sustained pad for full chords.
            for i, note in enumerate(chord['pad']):
                pan = (-0.32, 0.32, -0.16, 0.16)[i % 4]
                mix.add(pad(hz(note), at(end) - at(start), level['pad'],
                            attack=0.4, release=0.7), at(start), pan=pan)
        else:
            # Brief chord changes get a soft harp brush instead of a pad.
            for i, note in enumerate(chord['arp'][:3]):
                mix.add(harp(hz(note), 0.4, vel_jitter(level['arp'] * 0.95)),
                        at(start + i * 0.06) + jitter(0.004), pan=-0.2 + 0.2 * i)
        # Bass at the segment start when it lands on a bar downbeat.
        if abs(start % 3) < 1e-9:
            mix.add(bass(hz(chord['bass']), (at(end) - at(start)) * 0.9, level['bass']),
                    at(start) + jitter(0.004), pan=0.0)
        # Eighth-note waltz arpeggio.
        if arp_level > 0:
            steps = int(round((end - start) / 0.5))
            notes = chord['arp']
            for step in range(steps):
                beat = start + step * 0.5
                note = notes[step % len(notes)]
                vel = vel_jitter(level['arp'] * arp_level * (1.0 if step % 3 == 0 else 0.82))
                pan = (-0.3, 0.3, -0.15, 0.15)[step % 4]
                mix.add(harp(hz(note), 0.55, vel), at(beat) + jitter(0.006), pan=pan)


def schedule_pass(mix, t0, second):
    if second:
        level = {'pad': 0.21, 'bass': 0.50, 'arp': 0.30}
        melody_vel, melody_bright = 0.86, 1.08
    else:
        level = {'pad': 0.15, 'bass': 0.44, 'arp': 0.25}
        melody_vel, melody_bright = 0.82, 1.0
    schedule_accompaniment(mix, pass_chords(t0), level)

    for offset, note, dur in MELODY:
        beat = t0 + offset
        when = at(beat)
        length = max(0.12, at(beat + dur) - when)
        # The fermata E rings longer; the final G rings longest.
        if offset == 16.0:
            length = at(beat + 1) - when
        if offset == 21.0:
            length = at(beat + 3) - when
        mix.add(bell(hz(note), length, vel_jitter(melody_vel), decay=1.25,
                     brightness=melody_bright), when + jitter(0.003), pan=0.0)
        if second:
            # Soft octave-below warmth and a twinkling octave-above echo.
            mix.add(harp(hz(note - 12), length, vel_jitter(0.30), decay=1.0, tail=2.2),
                    when + jitter(0.004), pan=-0.12)
            if offset in (0.0, 6.0, 12.0, 18.0, 21.0):
                mix.add(glock(hz(note + 12), vel_jitter(0.16)), when + 0.01, pan=0.3)

    if second:
        # Harp-like rising roll leading into the last line.
        roll_start = t0 + 17.0
        for i, note in enumerate([72, 76, 79, 84]):
            mix.add(glock(hz(note), 0.11 + 0.02 * i, decay=0.6),
                    at(roll_start + i * 0.25) - 0.02, pan=0.25 - 0.1 * i)


def build():
    # Absolute timeline: intro (bars 0-1 + pickup bar), pass 1 at t0=9,
    # pass 2 at t0=33, then a ringing outro.
    t0_1 = 9.0
    t0_2 = 33.0
    end_beat = 59.0
    mix = Mix(at(end_beat) + 3.4)

    # Intro: two bars of gentle arpeggio + pad.
    intro_segments = [
        (0.0, 3.0, 'G', 1.15),
        (3.0, 6.0, 'D7', 1.15),
        (6.0, 9.0, 'D7', 0.0),
    ]
    schedule_accompaniment(mix, intro_segments, {'pad': 0.17, 'bass': 0.46, 'arp': 0.30})
    # A quiet bell motif to announce the card opening.
    for i, (note, beat) in enumerate([(79, 0.0), (74, 0.5), (71, 1.0), (67, 1.5), (74, 2.0)]):
        mix.add(bell(hz(note), 0.6, 0.36 - 0.025 * i, decay=0.9), at(beat) + jitter(0.004), pan=0.12 - 0.08 * i)
    for i, note in enumerate([74, 69, 66, 62]):
        mix.add(harp(hz(note), 0.4, 0.22), at(4.0 + i * 0.5) + jitter(0.005), pan=-0.15 + 0.1 * i)

    schedule_pass(mix, t0_1, second=False)
    schedule_pass(mix, t0_2, second=True)

    # Outro: sparkle arpeggio over the held final chord, plus a crossfading
    # pad tail so the last note rings out instead of stopping.
    for i, (note, beat) in enumerate([(74, 54.5), (79, 55.0), (83, 55.5), (86, 56.5), (91, 57.5)]):
        mix.add(glock(hz(note), 0.13 - 0.012 * i, decay=0.95), at(beat) + 0.03, pan=0.15 - 0.08 * i)
    for i, note in enumerate([55, 59, 62, 67, 71, 79]):
        mix.add(pad(hz(note), at(58.0) - at(56.0), 0.085, attack=0.5, release=1.1),
                at(56.0), pan=(-0.3, 0.3)[i % 2])

    return mix.buf, at(end_beat) + 3.0


# ---------------------------------------------------------------- reverb & master

def make_ir(seconds, decay, rng):
    """Smooth hall impulse: decaying noise, high-passed and lightly damped,
    normalised so its gain at 500 Hz is exactly 1 (keeps tonal mixes balanced)."""
    n = int(seconds * SR)
    t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t / decay)
    spec = np.fft.rfft(ir)
    f = np.fft.rfftfreq(n, 1.0 / SR)
    weight = 1.0 / np.sqrt(1.0 + (140.0 / np.maximum(f, 1.0)) ** 4)
    weight /= np.sqrt(1.0 + (f / 4200.0) ** 2)
    spec *= weight
    spec[0] = 0.0
    ir = np.fft.irfft(spec, n)
    ir[: int(0.004 * SR)] *= np.linspace(0.0, 1.0, int(0.004 * SR))
    resp = abs(np.dot(ir, np.exp(-2j * np.pi * 500.0 * t)))
    return ir / (resp or 1.0)


def convolve(x, h):
    size = len(x) + len(h) - 1
    n = 1 << (size - 1).bit_length()
    return np.fft.irfft(np.fft.rfft(x, n) * np.fft.rfft(h, n), n)[:size]


def apply_reverb(dry):
    out = dry.copy()
    rng = np.random.default_rng(7)
    ir_l = make_ir(2.4, 0.5, rng)
    ir_r = make_ir(2.4, 0.5, rng)
    left = convolve(dry[:, 0] * 0.75 + dry[:, 1] * 0.25, ir_l)[: len(dry)]
    right = convolve(dry[:, 1] * 0.75 + dry[:, 0] * 0.25, ir_r)[: len(dry)]
    # Normalise each side's wet signal against the dry mix so the random IRs
    # cannot skew the stereo balance or swamp the mix.
    wet = 0.27
    target = wet * np.sqrt(np.mean(dry ** 2))
    left *= target / (np.sqrt(np.mean(left ** 2)) or 1.0)
    right *= target / (np.sqrt(np.mean(right ** 2)) or 1.0)
    out[:, 0] = dry[:, 0] * 0.92 + left
    out[:, 1] = dry[:, 1] * 0.92 + right
    return out


def write_wav(path, data):
    pcm = np.clip(data, -1.0, 1.0)
    pcm = (pcm * 32767.0).astype('<i2')
    with wave.open(str(path), 'wb') as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def measure_lufs(wav_path):
    result = subprocess.run(
        ['ffmpeg', '-hide_banner', '-nostats', '-i', str(wav_path),
         '-af', 'ebur128=peak=true', '-f', 'null', '-'],
        capture_output=True, text=True, check=True)
    match = re.findall(r'I:\s+(-?[\d.]+)\s+LUFS', result.stderr)
    return float(match[-1])


def soft_limit(y, threshold=0.82, ceiling=0.96):
    mag = np.abs(y)
    over = mag > threshold
    if not np.any(over):
        return y
    out = y.copy()
    span = ceiling - threshold
    out[over] = np.sign(y[over]) * (threshold + span * np.tanh((mag[over] - threshold) / span))
    return out


def master(data, duration):
    data = data[: int(duration * SR)].copy()
    # Gentle fade-out on the tail.
    fade = int(1.6 * SR)
    data[-fade:] *= np.linspace(1.0, 0.0, fade)[:, None] ** 1.5
    # Trim the stereo image so left and right carry equal energy.
    rms_l = np.sqrt(np.mean(data[:, 0] ** 2)) or 1.0
    rms_r = np.sqrt(np.mean(data[:, 1] ** 2)) or 1.0
    trim = np.sqrt(rms_l / rms_r)
    data[:, 0] /= trim
    data[:, 1] *= trim
    # Normalise loudness to the target using a first-pass measurement.
    peak = float(np.max(np.abs(data))) or 1.0
    data *= 0.8 / peak
    with tempfile.TemporaryDirectory() as tmp:
        probe = Path(tmp) / 'probe.wav'
        write_wav(probe, data)
        lufs = measure_lufs(probe)
    data *= 10.0 ** ((TARGET_LUFS - lufs) / 20.0)
    data = soft_limit(data)
    peak = float(np.max(np.abs(data))) or 1.0
    if peak > 0.95:
        data *= 0.95 / peak
    return data


def main():
    out_path = Path(sys.argv[1]) if len(sys.argv) > 1 else Path(__file__).resolve().parent.parent / 'assets' / 'music' / 'birthday.mp3'
    out_path.parent.mkdir(parents=True, exist_ok=True)
    dry, duration = build()
    wet = apply_reverb(dry)
    final = master(wet, duration)
    with tempfile.TemporaryDirectory() as tmp:
        wav_path = Path(tmp) / 'birthday.wav'
        write_wav(wav_path, final)
        subprocess.run([
            'ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(wav_path),
            '-c:a', 'libmp3lame', '-b:a', '160k', '-ar', str(SR),
            '-metadata', 'title=Happy Birthday (Music Box)', '-metadata', 'artist=nu-birthday',
            '-id3v2_version', '3', str(out_path),
        ], check=True)
    info = subprocess.run(
        ['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'default=nw=1:nk=1', str(out_path)],
        capture_output=True, text=True, check=True).stdout.strip()
    print(f'wrote {out_path} ({info}s)')
    with tempfile.TemporaryDirectory() as tmp:
        decoded = Path(tmp) / 'decoded.wav'
        subprocess.run(['ffmpeg', '-y', '-hide_banner', '-loglevel', 'error', '-i', str(out_path),
                        '-c:a', 'pcm_s16le', str(decoded)], check=True)
        print(f'loudness: {measure_lufs(decoded):.1f} LUFS')


if __name__ == '__main__':
    main()
