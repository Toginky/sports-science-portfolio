"""Run with: python -m pytest examples"""
import numpy as np
from methods import against_expected, expected_rate, fill_gap, jump_height, repeat_bouts


def test_bouts_need_three_efforts_close_together():
    assert repeat_bouts([0, 10, 20, 60, 70, 200, 215, 230]) == [[0, 10, 20], [200, 215, 230]]


def test_jump_height_from_a_known_push():
    hz, weight = 1000, 95 * 9.81
    force = np.full(1001, weight)
    force[200:501] = weight * 2          # +1 g for 0.3 s
    assert abs(jump_height(force, hz, weight) - (9.81 * 0.301) ** 2 / 19.62) < 0.002


def test_only_the_tired_player_stands_out():
    jumps = np.tile([[40.0], [44.0], [36.0], [48.0]], (1, 5))
    jumps[:, -1] *= 0.95                 # whole squad down 5%
    jumps[2, -1] *= 0.85                 # one player down much more
    assert np.allclose(against_expected(jumps), [0, 0, -15, 0])


def test_recent_uses_count_for_more():
    assert expected_rate([90, 90, 110]) > np.mean([90, 90, 110])


def test_fill_meets_real_readings_at_both_edges():
    real = 140 + 15 * np.sin(np.arange(60) / 6)
    gap = real.copy()
    gap[21:40] = np.nan
    assert np.allclose(fill_gap(gap, real - 8, 20, 40), real)
