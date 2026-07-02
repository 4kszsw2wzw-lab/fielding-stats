from fielding_stats import fielding_percentage


def test_perfect_fielding():
    assert fielding_percentage(putouts=10, assists=5, errors=0) == 1.0


def test_with_errors():
    assert fielding_percentage(putouts=10, assists=5, errors=1) == 15 / 16
