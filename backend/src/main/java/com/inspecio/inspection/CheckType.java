package com.inspecio.inspection;

public enum CheckType {
    /** Move-in check: the baseline. */
    INITIAL,
    /** Move-out check: each reading is compared against its initial counterpart. */
    FINAL
}
