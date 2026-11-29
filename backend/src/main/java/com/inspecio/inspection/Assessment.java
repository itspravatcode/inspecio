package com.inspecio.inspection;

/** The verdict for one item when comparing its move-in and move-out condition. */
public enum Assessment {
    MAINTAINED("Maintained", Outcome.UNCHANGED),
    UNCHANGED("Unchanged", Outcome.UNCHANGED),
    UNRESOLVED("Still poor", Outcome.UNCHANGED),
    WORN("Worn", Outcome.DETERIORATED),
    DAMAGED("Damaged", Outcome.DETERIORATED),
    DETERIORATED("Deteriorated", Outcome.DETERIORATED),
    IMPROVED("Improved", Outcome.IMPROVED),
    PARTIALLY_RESTORED("Partially restored", Outcome.IMPROVED),
    REPAIRED("Repaired", Outcome.IMPROVED),
    NEW_FINDING("New finding", Outcome.NEW_FINDING),
    NOT_RECHECKED("Not re-checked", Outcome.UNCHANGED);

    public enum Outcome {
        IMPROVED,
        UNCHANGED,
        DETERIORATED,
        NEW_FINDING
    }

    private final String label;
    private final Outcome outcome;

    Assessment(String label, Outcome outcome) {
        this.label = label;
        this.outcome = outcome;
    }

    public String label() {
        return label;
    }

    public Outcome outcome() {
        return outcome;
    }

    public static Assessment compare(Condition initial, Condition last) {
        if (initial == null && last == null) {
            throw new IllegalArgumentException("At least one condition is required");
        }
        if (last == null) {
            return NOT_RECHECKED;
        }
        if (initial == null) {
            return NEW_FINDING;
        }
        return switch (initial) {
            case GOOD -> switch (last) {
                case GOOD -> MAINTAINED;
                case FAIR -> WORN;
                case POOR -> DAMAGED;
            };
            case FAIR -> switch (last) {
                case GOOD -> IMPROVED;
                case FAIR -> UNCHANGED;
                case POOR -> DETERIORATED;
            };
            case POOR -> switch (last) {
                case GOOD -> REPAIRED;
                case FAIR -> PARTIALLY_RESTORED;
                case POOR -> UNRESOLVED;
            };
        };
    }
}
