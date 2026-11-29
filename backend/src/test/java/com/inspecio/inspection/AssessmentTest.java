package com.inspecio.inspection;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.api.Test;

class AssessmentTest {

    @ParameterizedTest
    @CsvSource({
            "GOOD, GOOD, MAINTAINED, UNCHANGED",
            "GOOD, FAIR, WORN, DETERIORATED",
            "GOOD, POOR, DAMAGED, DETERIORATED",
            "FAIR, GOOD, IMPROVED, IMPROVED",
            "FAIR, FAIR, UNCHANGED, UNCHANGED",
            "FAIR, POOR, DETERIORATED, DETERIORATED",
            "POOR, GOOD, REPAIRED, IMPROVED",
            "POOR, FAIR, PARTIALLY_RESTORED, IMPROVED",
            "POOR, POOR, UNRESOLVED, UNCHANGED"
    })
    void comparesEveryConditionPair(Condition initial, Condition last, Assessment expected,
            Assessment.Outcome outcome) {
        Assessment result = Assessment.compare(initial, last);
        assertThat(result).isEqualTo(expected);
        assertThat(result.outcome()).isEqualTo(outcome);
    }

    @Test
    void handlesMissingSides() {
        assertThat(Assessment.compare(null, Condition.POOR)).isEqualTo(Assessment.NEW_FINDING);
        assertThat(Assessment.compare(Condition.GOOD, null)).isEqualTo(Assessment.NOT_RECHECKED);
        assertThatThrownBy(() -> Assessment.compare(null, null)).isInstanceOf(IllegalArgumentException.class);
    }
}
