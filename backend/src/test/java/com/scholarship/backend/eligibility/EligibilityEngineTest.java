package com.scholarship.backend.eligibility;

import com.fasterxml.jackson.databind.DeserializationFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.CsvSource;
import org.junit.jupiter.params.provider.ValueSource;

import java.time.LocalDate;

import static com.scholarship.backend.eligibility.EligibilityEngine.Availability.CLOSED;
import static com.scholarship.backend.eligibility.EligibilityEngine.Availability.OPEN;
import static com.scholarship.backend.eligibility.EligibilityEngine.Availability.UPCOMING;
import static com.scholarship.backend.eligibility.EligibilityEngine.Outcome.*;
import static com.scholarship.backend.eligibility.EligibilityEngine.Status.*;
import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatIllegalArgumentException;

class EligibilityEngineTest {
    private static final LocalDate TODAY = LocalDate.of(2026, 12, 23);
    private final ObjectMapper mapper = new ObjectMapper().enable(DeserializationFeature.USE_BIG_DECIMAL_FOR_FLOATS);
    private final EligibilityEngine engine = new EligibilityEngine();

    @ParameterizedTest
    @CsvSource({"LTE,250000,PASS", "LT,250000,FAIL", "LTE,0,PASS", "LTE,250000.00000000001,FAIL",
            "LTE,null,UNKNOWN"})
    void evaluatesIncomePrecisely(String operator, String income, EligibilityEngine.Outcome expected) throws Exception {
        var result = engine.evaluate(rule("income", "annualFamilyIncome", operator, "250000"),
                json("{\"annualFamilyIncome\":" + income + "}"), TODAY);
        assertThat(result.resultTree().outcome()).isEqualTo(expected);
        if (expected == UNKNOWN) assertThat(result.missingProfileFields()).containsExactly("annualFamilyIncome");
    }

    @Test
    void keepsNonpassingAlternativesInTheTreeWithoutMakingThemBlockers() throws Exception {
        var rules = group("root", "OR", rule("marks", "currentPercent", "GTE", "60"),
                rule("income", "annualFamilyIncome", "LTE", "200000"));
        var result = engine.evaluate(rules, json("{\"currentPercent\":70}"), TODAY);
        assertThat(result.eligibilityStatus()).isEqualTo(POTENTIALLY_ELIGIBLE);
        assertThat(result.missingProfileFields()).isEmpty();
        assertThat(result.resultTree().children()).extracting(EligibilityEngine.Result::outcome)
                .containsExactly(PASS, UNKNOWN);
        assertThat(result.resultTree().children().getFirst().source().get("page").intValue()).isEqualTo(2);
    }

    @Test
    void reportsRelevantUnknownAndManualConditionsTogether() throws Exception {
        var rules = group("root", "AND", rule("income", "annualFamilyIncome", "LTE", "200000"),
                leaf("manual", "MANUAL"));
        var result = engine.evaluate(rules, json("{}"), TODAY);
        assertThat(result.eligibilityStatus()).isEqualTo(MORE_INFORMATION_REQUIRED);
        assertThat(result.missingProfileFields()).containsExactly("annualFamilyIncome");
        assertThat(result.manualChecks()).containsExactly("Check manual");
        assertThat(engine.evaluate(rules, json("{\"annualFamilyIncome\":1000}"), TODAY).eligibilityStatus())
                .isEqualTo(MANUAL_VERIFICATION_REQUIRED);
    }

    @Test
    void stopsReportingUnresolvedConditionsWhenAnAndGroupFails() throws Exception {
        var rules = group("root", "AND", rule("income", "annualFamilyIncome", "LTE", "200000"),
                rule("marks", "currentPercent", "GTE", "60"), leaf("manual", "MANUAL"));
        var result = engine.evaluate(rules, json("{\"currentPercent\":50}"), TODAY);
        assertThat(result.eligibilityStatus()).isEqualTo(NOT_ELIGIBLE);
        assertThat(result.missingProfileFields()).isEmpty();
        assertThat(result.manualChecks()).isEmpty();
    }

    @Test
    void handlesFailingAndManualOrBranches() throws Exception {
        var marks = rule("marks", "currentPercent", "GTE", "60");
        var profile = json("{\"currentPercent\":50,\"studyYear\":1}");
        assertThat(engine.evaluate(group("root", "OR", marks, leaf("manual", "MANUAL")), profile, TODAY)
                .eligibilityStatus()).isEqualTo(MANUAL_VERIFICATION_REQUIRED);
        assertThat(engine.evaluate(group("root", "OR", marks, rule("year", "studyYear", "GT", "2")),
                profile, TODAY).eligibilityStatus()).isEqualTo(NOT_ELIGIBLE);
    }

    @Test
    void preservesDeclinedAttributeThroughNotAndNotIn() throws Exception {
        var rules = group("root", "NOT", rule("category", "category", "NOT_IN", "[\" obc \", \"SC\"]"));
        assertThat(engine.evaluate(rules, json("{\"category\":\" prefer_not_to_say \"}"), TODAY).missingProfileFields())
                .containsExactly("category");
        assertThat(engine.evaluate(rules, json("{\"category\":\"OBC\"}"), TODAY).eligibilityStatus())
                .isEqualTo(POTENTIALLY_ELIGIBLE);
    }

    @Test
    void resultEvidenceAndExpectedValuesDoNotShareMutableRuleNodes() throws Exception {
        var rule = rule("category", "category", "IN", "[\"OBC\"]");
        var profile = json("{\"category\":\"OBC\"}");
        var result = engine.evaluate(rule, profile, TODAY).resultTree();
        ((ObjectNode) result.source()).put("page", 5);
        ((ArrayNode) result.expected()).removeAll();
        var reevaluated = engine.evaluate(rule, profile, TODAY).resultTree();
        assertThat(reevaluated.outcome()).isEqualTo(PASS);
        assertThat(reevaluated.source().path("page").intValue()).isEqualTo(2);
    }

    @Test
    void usesAgeCutoffAndChecksCompletedYears() throws Exception {
        ObjectNode rule = rule("age", "ageYears", "BETWEEN", "[18, 22]");
        rule.put("cutoffDate", "2026-06-01");
        assertThat(engine.evaluate(rule, json("{\"dateOfBirth\":\"2008-06-02\"}"), TODAY)
                .resultTree().outcome()).isEqualTo(FAIL);
        assertThat(engine.evaluate(rule, json("{\"dateOfBirth\":\"2008-06-01\"}"), TODAY)
                .resultTree().actual().intValue()).isEqualTo(18);
        assertThat(engine.evaluate(rule, json("{}"), TODAY).missingProfileFields()).containsExactly("dateOfBirth");
    }

    @Test
    void reevaluatesFactsAndRequiresTheSpecifiedCgpaScale() throws Exception {
        var rules = group("root", "OR", rule("marks", "graduationPercent", "GTE", "60"),
                group("alternative", "AND", rule("scale", "cgpaScale", "EQ", "10"),
                        rule("grade", "currentCgpa", "GTE", "6.5")));
        var profile = json("{\"graduationPercent\":55,\"cgpaScale\":7,\"currentCgpa\":6.5}");
        assertThat(engine.evaluate(rules, profile, TODAY).eligibilityStatus()).isEqualTo(NOT_ELIGIBLE);
        profile.put("cgpaScale", 10);
        assertThat(engine.evaluate(rules, profile, TODAY).eligibilityStatus()).isEqualTo(POTENTIALLY_ELIGIBLE);
    }

    @Test
    void evaluatesExplicitFalseAndAnInclusiveDateRange() throws Exception {
        var rules = group("root", "AND", rule("other", "receivesOtherScholarship", "EQ", "false"),
                rule("birth", "dateOfBirth", "BETWEEN", "[\"2000-01-01\",\"2008-06-01\"]"),
                rule("fresh", "applicationType", "EQ", "\"FRESH\""));
        var profile = json("{\"receivesOtherScholarship\":false,\"dateOfBirth\":\"2008-06-01\"}");
        assertThat(engine.evaluate(rules, profile, TODAY).missingProfileFields()).containsExactly("applicationType");
        profile.put("applicationType", "fresh");
        assertThat(engine.evaluate(rules, profile, TODAY).eligibilityStatus()).isEqualTo(POTENTIALLY_ELIGIBLE);
    }

    @Test
    void keepsWindowStatusIndependentAndHandlesMissingDates() throws Exception {
        LocalDate yesterday = TODAY.minusDays(1);
        LocalDate tomorrow = TODAY.plusDays(1);
        assertThat(engine.evaluate(leaf("unconditional", "ALWAYS_TRUE"), json("{}"), TODAY)
                .eligibilityStatus()).isEqualTo(POTENTIALLY_ELIGIBLE);
        assertThat(engine.availability(null, yesterday, TODAY)).isEqualTo(CLOSED);
        assertThat(engine.availability(tomorrow, null, TODAY)).isEqualTo(UPCOMING);
        assertThat(engine.availability(TODAY, TODAY, TODAY)).isEqualTo(OPEN);
        assertThat(engine.availability(yesterday, null, TODAY))
                .isEqualTo(EligibilityEngine.Availability.UNKNOWN);
        assertThat(engine.availability(null, tomorrow, TODAY))
                .isEqualTo(EligibilityEngine.Availability.UNKNOWN);
        assertThatIllegalArgumentException().isThrownBy(() -> engine.availability(tomorrow, yesterday, TODAY));
    }

    @ParameterizedTest
    @CsvSource(value = {"annualFamilyIncome|EVAL|1", "bankAccount|EQ|1", "annualFamilyIncome|EQ|null",
            "annualFamilyIncome|EQ|\"10\"", "annualFamilyIncome|BETWEEN|[2,1]",
            "category|IN|[]", "category|IN|[null]", "disabilityStatus|NE|true",
            "dateOfBirth|EQ|\"2026-02-30\"", "applicationType|EQ|\"NEW\""}, delimiter = '|')
    void rejectsUnsupportedRules(String field, String operator, String value) throws Exception {
        var rules = rule("invalid", field, operator, value);
        assertThatIllegalArgumentException().isThrownBy(() -> engine.validate(rules));
    }

    @Test
    void rejectsMalformedStructureAndSource() throws Exception {
        var leaf = leaf("condition", "MANUAL");
        assertThatIllegalArgumentException().isThrownBy(() -> engine.validate(group("empty", "AND")));
        assertThatIllegalArgumentException().isThrownBy(() -> engine.validate(group("condition", "OR", leaf)));
        assertThatIllegalArgumentException().isThrownBy(() -> engine.validate(group("not", "NOT", leaf, leaf)));
        leaf.remove("source");
        assertThatIllegalArgumentException().isThrownBy(() -> engine.validate(leaf));
    }

    @ParameterizedTest
    @ValueSource(ints = {5, 6})
    void enforcesDepthLimit(int depth) throws Exception {
        ObjectNode tree = leaf("condition", "MANUAL");
        for (int level = 1; level < depth; level++) tree = group("level" + level, "NOT", tree);
        ObjectNode rules = tree;
        if (depth == 5) engine.validate(rules);
        else assertThatIllegalArgumentException().isThrownBy(() -> engine.validate(rules));
    }

    @Test
    void enforcesNodeLimit() {
        ObjectNode rules = group("root", "AND");
        for (int count = 1; count < 50; count++) rules.withArray("conditions").add(leaf("node" + count, "MANUAL"));
        engine.validate(rules);
        rules.withArray("conditions").add(leaf("overflow", "MANUAL"));
        assertThatIllegalArgumentException().isThrownBy(() -> engine.validate(rules));
    }

    private ObjectNode rule(String id, String field, String operator, String value) throws Exception {
        ObjectNode rule = leaf(id, operator).put("field", field);
        rule.set("value", mapper.readTree(value));
        return rule;
    }

    private ObjectNode group(String id, String operator, ObjectNode... children) {
        ObjectNode group = mapper.createObjectNode().put("id", id).put("operator", operator);
        var conditions = group.putArray("conditions");
        for (ObjectNode child : children) conditions.add(child);
        return group;
    }

    private ObjectNode leaf(String id, String operator) {
        ObjectNode leaf = mapper.createObjectNode().put("id", id).put("operator", operator).put("label", "Check " + id);
        leaf.putObject("source").put("documentId", "demo-guideline").put("page", 2);
        return leaf;
    }

    private ObjectNode json(String value) throws Exception {
        return (ObjectNode) mapper.readTree(value);
    }
}
