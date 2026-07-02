import argparse


def fielding_percentage(putouts: int, assists: int, errors: int) -> float:
    chances = putouts + assists + errors
    if chances == 0:
        return 0.0
    return (putouts + assists) / chances


def main() -> None:
    parser = argparse.ArgumentParser(description="Calculate a fielding percentage.")
    parser.add_argument("--putouts", type=int, required=True)
    parser.add_argument("--assists", type=int, required=True)
    parser.add_argument("--errors", type=int, required=True)
    args = parser.parse_args()

    pct = fielding_percentage(args.putouts, args.assists, args.errors)
    print(f"Fielding percentage: {pct:.3f}")


if __name__ == "__main__":
    main()
