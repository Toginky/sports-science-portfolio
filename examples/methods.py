"""Core methods behind the portfolio demos. Made-up data only."""
import numpy as np


def repeat_bouts(starts, max_gap=21, min_efforts=3):
    """Group hard efforts (start times in seconds) into bouts."""
    bouts, run = [], []
    for t in sorted(starts):
        if run and t - run[-1] >= max_gap:
            if len(run) >= min_efforts:
                bouts.append(run)
            run = []
        run.append(t)
    if len(run) >= min_efforts:
        bouts.append(run)
    return bouts


def jump_height(force, hz, body_weight):
    """Height (m) from force (N), standing still up to take-off."""
    mass = body_weight / 9.81
    accel = (np.asarray(force) - body_weight) / mass
    takeoff_speed = np.sum((accel[1:] + accel[:-1]) / 2) / hz
    return takeoff_speed ** 2 / (2 * 9.81)


def against_expected(jumps):
    """jumps: players x days, today last. % away from expected."""
    usual = np.nanmean(jumps[:, :-1], axis=1)
    today = jumps[:, -1] / usual
    squad_shift = np.nanmedian(today)
    return (today / squad_shift - 1) * 100


def expected_rate(rates, half_life=3):
    """Newest rate last. Weight halves every half_life uses."""
    n = len(rates)
    weights = [0.5 ** ((n - 1 - i) / half_life) for i in range(n)]
    return sum(r * w for r, w in zip(rates, weights)) / sum(weights)


def fill_gap(hr, model_hr, start, end):
    """Fill hr[start+1:end] from a model, pinned to real HR at both edges."""
    hr = np.array(hr, float)
    idx = np.arange(start, end + 1)
    miss = np.interp(idx, [start, end],
                     [hr[start] - model_hr[start], hr[end] - model_hr[end]])
    hr[start + 1:end] = (np.asarray(model_hr)[idx] + miss)[1:-1]
    return hr
