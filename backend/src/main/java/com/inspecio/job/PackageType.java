package com.inspecio.job;

import java.math.BigDecimal;
import java.util.List;

/** Inspection packages. This is the single source of truth for pricing; clients never send a price. */
public enum PackageType {

    BASIC("Basic", "Essential walkthrough of the main living areas.",
            new BigDecimal("500"), BigDecimal.ZERO, false,
            List.of("Living room, bedrooms and kitchen", "Walls, floors and ceilings", "Photo evidence for each item")),

    STANDARD("Standard", "Comprehensive review of critical infrastructure.",
            new BigDecimal("2500"), BigDecimal.ZERO, false,
            List.of("Everything in Basic", "Plumbing, electrics and fixtures", "Appliances and fittings")),

    PREMIUM("Premium", "Tailored inspection covering the exact places you choose.",
            new BigDecimal("6000"), new BigDecimal("250"), true,
            List.of("Everything in Standard", "Custom list of places to inspect", "Priority matching with inspectors"));

    public static final int MAX_PLACES = 30;

    private final String displayName;
    private final String description;
    private final BigDecimal basePrice;
    private final BigDecimal pricePerPlace;
    private final boolean customPlaces;
    private final List<String> features;

    PackageType(String displayName, String description, BigDecimal basePrice, BigDecimal pricePerPlace,
            boolean customPlaces, List<String> features) {
        this.displayName = displayName;
        this.description = description;
        this.basePrice = basePrice;
        this.pricePerPlace = pricePerPlace;
        this.customPlaces = customPlaces;
        this.features = features;
    }

    public BigDecimal priceFor(int placeCount) {
        return basePrice.add(pricePerPlace.multiply(BigDecimal.valueOf(customPlaces ? placeCount : 0)));
    }

    public String displayName() {
        return displayName;
    }

    public String description() {
        return description;
    }

    public BigDecimal basePrice() {
        return basePrice;
    }

    public BigDecimal pricePerPlace() {
        return pricePerPlace;
    }

    public boolean customPlaces() {
        return customPlaces;
    }

    public List<String> features() {
        return features;
    }
}
