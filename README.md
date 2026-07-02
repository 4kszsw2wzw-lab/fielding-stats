# Fielding Stats

A small command-line tool for calculating cricket fielding percentages.

## Overview

Given the number of putouts, assists, and errors for a fielder, this tool
computes their fielding percentage, a common metric used to evaluate
defensive performance.

## Usage

```bash
python fielding_stats.py --putouts 10 --assists 5 --errors 1
```

## Formula

```
fielding_percentage = (putouts + assists) / (putouts + assists + errors)
```
