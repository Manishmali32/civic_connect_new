package com.civicconnect.entity;

/**
 * The set of civic issue categories a citizen can report.
 */
public enum ComplaintCategory {
    ROAD_DAMAGE("Road Damage"),
    DRAINAGE("Drainage"),
    GARBAGE("Garbage"),
    WATER_LEAKAGE("Water Leakage"),
    STREET_LIGHT("Street Light"),
    TRAFFIC_SIGNAL("Traffic Signal"),
    OTHERS("Others");

    private final String displayName;

    ComplaintCategory(String displayName) {
        this.displayName = displayName;
    }

    public String getDisplayName() {
        return displayName;
    }
}
