package com.inspecio.inspection;

public enum Condition {
    GOOD(3),
    FAIR(2),
    POOR(1);

    private final int rank;

    Condition(int rank) {
        this.rank = rank;
    }

    public int rank() {
        return rank;
    }
}
