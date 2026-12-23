package com.scholarship.backend.eligibility;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.IntNode;

import java.net.URI;
import java.time.LocalDate;
import java.time.Period;
import java.time.format.DateTimeParseException;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Locale;
import java.util.Objects;
import java.util.Set;

/**
 * Evaluates an SRS rule tree against the facts supplied for one profile.
 * Callers resolve source ownership and approval before evaluating published rules.
 * Parse fractional JSON numbers as BigDecimal to preserve their original precision.
 */
public final class EligibilityEngine {
    private static final int MAX_DEPTH = 5;
    private static final int MAX_NODES = 50;
    private static final Set<Operator> ORDERED = Set.of(
            Operator.EQ, Operator.NE, Operator.GT, Operator.GTE, Operator.LT, Operator.LTE, Operator.BETWEEN);
    private static final Set<Operator> CODE = Set.of(Operator.EQ, Operator.NE, Operator.IN, Operator.NOT_IN);

    public enum Outcome { PASS, FAIL, UNKNOWN, MANUAL }

    public enum Status {
        POTENTIALLY_ELIGIBLE, NOT_ELIGIBLE, MORE_INFORMATION_REQUIRED, MANUAL_VERIFICATION_REQUIRED
    }

    public enum Availability { UPCOMING, OPEN, CLOSED, UNKNOWN }

    public record Evaluation(LocalDate asOf, Status eligibilityStatus, Result resultTree,
                             List<String> missingProfileFields, List<String> manualChecks, String disclaimer) {}

    public record Result(String id, String operator, String field, String label, Outcome outcome,
                         JsonNode expected, JsonNode actual, LocalDate cutoffDate,
                         String explanation, JsonNode source, List<Result> children) {}

    private enum Operator {
        AND, OR, NOT, EQ, NE, GT, GTE, LT, LTE, BETWEEN, IN, NOT_IN, MANUAL, ALWAYS_TRUE
    }

    private enum ValueType { NUMBER, DATE, CODE, BOOLEAN }

    private record Rule(String id, Operator operator, List<Rule> children, String field, ValueType type,
                        JsonNode expected, String label, JsonNode source, LocalDate cutoffDate) {}

    public void validate(JsonNode rules) {
        parse(rules, new HashSet<>(), 1);
    }

    public Evaluation evaluate(JsonNode rules, JsonNode profile, LocalDate asOf) {
        Objects.requireNonNull(asOf, "Evaluation date is required");
        require(profile != null && profile.isObject(), "Profile facts must be an object");
        Result tree = evaluate(parse(rules, new HashSet<>(), 1), profile, asOf);
        Set<String> missing = new LinkedHashSet<>();
        List<String> manual = new ArrayList<>();
        collectUnresolved(tree, missing, manual);
        Status status = switch (tree.outcome()) {
            case PASS -> Status.POTENTIALLY_ELIGIBLE;
            case FAIL -> Status.NOT_ELIGIBLE;
            case UNKNOWN -> Status.MORE_INFORMATION_REQUIRED;
            case MANUAL -> Status.MANUAL_VERIFICATION_REQUIRED;
        };
        return new Evaluation(asOf, status, tree, List.copyOf(missing), List.copyOf(manual),
                "Potential eligibility is not official approval.");
    }

    public Availability availability(LocalDate start, LocalDate deadline, LocalDate asOf) {
        Objects.requireNonNull(asOf, "Evaluation date is required");
        require(start == null || deadline == null || !start.isAfter(deadline),
                "Application start must be on or before the deadline");
        if (deadline != null && asOf.isAfter(deadline)) return Availability.CLOSED;
        if (start != null && asOf.isBefore(start)) return Availability.UPCOMING;
        return start != null && deadline != null ? Availability.OPEN : Availability.UNKNOWN;
    }

    private Rule parse(JsonNode node, Set<String> ids, int depth) {
        require(depth <= MAX_DEPTH && ids.size() < MAX_NODES, "Rule tree exceeds depth or node limit");
        require(node != null && node.isObject(), "Each rule must be an object");
        String id = requiredText(node, "id");
        require(ids.add(id), "Duplicate rule ID: " + id);
        Operator operator;
        try {
            operator = Operator.valueOf(requiredText(node, "operator"));
        } catch (IllegalArgumentException exception) {
            throw new IllegalArgumentException("Invalid operator for rule " + id, exception);
        }
        if (operator == Operator.AND || operator == Operator.OR || operator == Operator.NOT) {
            onlyFields(node, Set.of("id", "operator", "conditions"));
            JsonNode conditions = node.path("conditions");
            require(conditions.isArray() && !conditions.isEmpty(), "Group requires conditions: " + id);
            require(operator != Operator.NOT || conditions.size() == 1, "NOT requires one condition: " + id);
            List<Rule> children = new ArrayList<>();
            conditions.forEach(child -> children.add(parse(child, ids, depth + 1)));
            return new Rule(id, operator, children, null, null, null, null, null, null);
        }

        String label = requiredText(node, "label");
        JsonNode source = node.path("source");
        validateSource(source);
        if (operator == Operator.MANUAL || operator == Operator.ALWAYS_TRUE) {
            onlyFields(node, Set.of("id", "operator", "label", "source"));
            return new Rule(id, operator, List.of(), null, null, null, label, source, null);
        }

        onlyFields(node, Set.of("id", "operator", "label", "source", "field", "value", "cutoffDate"));
        String field = requiredText(node, "field");
        ValueType type = fieldType(field);
        Set<Operator> allowed = switch (type) {
            case CODE -> CODE;
            case BOOLEAN -> Set.of(Operator.EQ);
            case NUMBER, DATE -> ORDERED;
        };
        require(allowed.contains(operator), "Operator does not support field: " + field);
        LocalDate cutoff = null;
        if (node.has("cutoffDate")) {
            require(field.equals("ageYears"), "Only ageYears supports cutoffDate");
            cutoff = date(node.get("cutoffDate"));
        }
        JsonNode expected = node.path("value");
        if (operator == Operator.IN || operator == Operator.NOT_IN || operator == Operator.BETWEEN) {
            require(expected.isArray() && !expected.isEmpty(), "Rule requires a nonempty value array: " + id);
            expected.forEach(value -> validateRuleValue(field, type, value));
            if (operator == Operator.BETWEEN) {
                require(expected.size() == 2 && compare(type, expected.get(0), expected.get(1)) <= 0,
                        "BETWEEN requires two ordered bounds: " + id);
            }
        } else {
            validateRuleValue(field, type, expected);
        }
        return new Rule(id, operator, List.of(), field, type, expected, label, source, cutoff);
    }

    private static ValueType fieldType(String field) {
        return switch (field) {
            case "dateOfBirth" -> ValueType.DATE;
            case "disabilityStatus", "receivesOtherScholarship" -> ValueType.BOOLEAN;
            case "ageYears", "annualFamilyIncome", "studyYear", "tenthPercent", "twelfthPercent",
                 "graduationPercent", "currentPercent", "currentCgpa", "cgpaScale" -> ValueType.NUMBER;
            case "fullName", "gender", "category", "residenceState", "domicileState", "educationLevel",
                 "courseCode", "institutionName", "institutionType", "academicYear", "applicationType" -> ValueType.CODE;
            default -> throw new IllegalArgumentException("Unsupported rule field: " + field);
        };
    }

    private static void validateSource(JsonNode source) {
        require(source.isObject(), "Rule requires a source");
        if (source.has("documentId")) {
            requiredText(source, "documentId");
            if (source.has("page")) {
                require(positiveInteger(source.path("page")) && !source.has("lineStart") && !source.has("lineEnd"),
                        "PDF sources require a positive page number");
            } else {
                JsonNode start = source.path("lineStart");
                JsonNode end = source.path("lineEnd");
                require(positiveInteger(start) && positiveInteger(end) && start.intValue() <= end.intValue(),
                        "TXT sources require an ordered positive line range");
            }
            return;
        }
        requiredText(source, "title");
        requiredText(source, "section");
        requiredText(source, "excerpt");
        if (source.path("demoReference").isBoolean() && source.path("demoReference").booleanValue()) {
            require(!source.has("url"), "Inline demo references do not use an external URL");
            return;
        }
        URI url = URI.create(requiredText(source, "url"));
        require(url.getHost() != null && ("https".equalsIgnoreCase(url.getScheme())
                || "http".equalsIgnoreCase(url.getScheme())), "Reference source requires an HTTP(S) URL");
    }

    private static boolean positiveInteger(JsonNode value) {
        return value.isIntegralNumber() && value.canConvertToInt() && value.intValue() > 0;
    }

    private static void validateRuleValue(String field, ValueType type, JsonNode value) {
        validateValue(type, value);
        Set<String> allowedCodes = switch (field) {
            case "gender" -> Set.of("FEMALE", "MALE", "OTHER");
            case "category" -> Set.of("GENERAL", "OBC", "SC", "ST", "EWS", "OTHER");
            case "educationLevel" -> Set.of("SECONDARY", "SENIOR_SECONDARY", "DIPLOMA", "UNDERGRADUATE",
                    "POSTGRADUATE", "DOCTORAL", "OTHER");
            case "institutionType" -> Set.of("GOVERNMENT", "GOVERNMENT_AIDED", "PRIVATE", "OTHER");
            case "applicationType" -> Set.of("FRESH", "RENEWAL");
            default -> Set.of();
        };
        require(allowedCodes.isEmpty() || allowedCodes.contains(normalize(value.textValue())),
                "Unsupported code for field: " + field);
    }

    private static void validateValue(ValueType type, JsonNode value) {
        boolean valid = switch (type) {
            case NUMBER -> value.isNumber()
                    && (!(value.isDouble() || value.isFloat()) || Double.isFinite(value.doubleValue()));
            case DATE -> date(value) != null;
            case CODE -> value.isTextual() && !value.textValue().isBlank();
            case BOOLEAN -> value.isBoolean();
        };
        require(valid, "Invalid " + type + " rule or profile value");
    }

    private static int compare(ValueType type, JsonNode left, JsonNode right) {
        return switch (type) {
            case NUMBER -> left.decimalValue().compareTo(right.decimalValue());
            case DATE -> date(left).compareTo(date(right));
            case CODE -> normalize(left.textValue()).compareTo(normalize(right.textValue()));
            case BOOLEAN -> Boolean.compare(left.booleanValue(), right.booleanValue());
        };
    }

    private Result evaluate(Rule rule, JsonNode profile, LocalDate asOf) {
        if (!rule.children().isEmpty()) {
            List<Result> children = rule.children().stream().map(child -> evaluate(child, profile, asOf)).toList();
            Outcome outcome = groupOutcome(rule.operator(), children);
            return new Result(rule.id(), rule.operator().name(), null, null, outcome, null, null,
                    null, null, null, children);
        }
        if (rule.operator() == Operator.MANUAL) return leaf(rule, Outcome.MANUAL, null, rule.label());
        if (rule.operator() == Operator.ALWAYS_TRUE) {
            return leaf(rule, Outcome.PASS, null, "The source defines no restriction for this condition.");
        }
        JsonNode actual = rule.field().equals("ageYears") ? age(profile.path("dateOfBirth"),
                rule.cutoffDate() == null ? asOf : rule.cutoffDate()) : profile.path(rule.field());
        if (absent(actual) || (("gender".equals(rule.field()) || "category".equals(rule.field()))
                && actual.isTextual() && normalize(actual.textValue()).equals("PREFER_NOT_TO_SAY"))) {
            return leaf(rule, Outcome.UNKNOWN, null, "Provide " + inputField(rule.field()) + " to check this condition.");
        }
        validateValue(rule.type(), actual);
        boolean matches = matches(rule, actual);
        return leaf(rule, matches ? Outcome.PASS : Outcome.FAIL, actual,
                matches ? "Your profile value satisfies this condition." : "Your profile value falls outside this condition.");
    }

    private static Result leaf(Rule rule, Outcome outcome, JsonNode actual, String explanation) {
        JsonNode expected = rule.expected() == null ? null : rule.expected().deepCopy();
        return new Result(rule.id(), rule.operator().name(), rule.field(), rule.label(), outcome,
                expected, actual, rule.cutoffDate(), explanation, rule.source().deepCopy(), List.of());
    }

    private static Outcome groupOutcome(Operator operator, List<Result> children) {
        if (operator == Operator.NOT) {
            return switch (children.getFirst().outcome()) {
                case PASS -> Outcome.FAIL;
                case FAIL -> Outcome.PASS;
                case UNKNOWN -> Outcome.UNKNOWN;
                case MANUAL -> Outcome.MANUAL;
            };
        }
        Set<Outcome> outcomes = new HashSet<>();
        children.forEach(child -> outcomes.add(child.outcome()));
        Outcome decisive = operator == Operator.AND ? Outcome.FAIL : Outcome.PASS;
        if (outcomes.contains(decisive)) return decisive;
        if (outcomes.contains(Outcome.UNKNOWN)) return Outcome.UNKNOWN;
        if (outcomes.contains(Outcome.MANUAL)) return Outcome.MANUAL;
        return operator == Operator.AND ? Outcome.PASS : Outcome.FAIL;
    }

    private static boolean matches(Rule rule, JsonNode actual) {
        JsonNode expected = rule.expected();
        if (rule.operator() == Operator.IN || rule.operator() == Operator.NOT_IN) {
            boolean contains = false;
            for (JsonNode value : expected) {
                if (compare(rule.type(), actual, value) == 0) {
                    contains = true;
                    break;
                }
            }
            return rule.operator() == Operator.IN ? contains : !contains;
        }
        if (rule.operator() == Operator.BETWEEN) {
            return compare(rule.type(), actual, expected.get(0)) >= 0
                    && compare(rule.type(), actual, expected.get(1)) <= 0;
        }
        int comparison = compare(rule.type(), actual, expected);
        return switch (rule.operator()) {
            case EQ -> comparison == 0;
            case NE -> comparison != 0;
            case GT -> comparison > 0;
            case GTE -> comparison >= 0;
            case LT -> comparison < 0;
            case LTE -> comparison <= 0;
            default -> throw new IllegalStateException("Unexpected comparison: " + rule.operator());
        };
    }

    private static void collectUnresolved(Result result, Set<String> missing, List<String> manual) {
        if (result.outcome() == Outcome.PASS || result.outcome() == Outcome.FAIL) return;
        if (!result.children().isEmpty()) {
            result.children().forEach(child -> collectUnresolved(child, missing, manual));
        } else if (result.outcome() == Outcome.UNKNOWN) {
            missing.add(inputField(result.field()));
        } else {
            manual.add(result.explanation());
        }
    }

    private static JsonNode age(JsonNode dateOfBirth, LocalDate cutoff) {
        if (absent(dateOfBirth)) return null;
        return IntNode.valueOf(Period.between(date(dateOfBirth), cutoff).getYears());
    }

    private static String inputField(String field) {
        return "ageYears".equals(field) ? "dateOfBirth" : field;
    }

    private static boolean absent(JsonNode value) {
        return value == null || value.isMissingNode() || value.isNull()
                || (value.isTextual() && value.textValue().isBlank());
    }

    private static String normalize(String value) {
        return value.strip().toUpperCase(Locale.ROOT);
    }

    private static LocalDate date(JsonNode value) {
        require(value.isTextual(), "Date must be an ISO date string");
        try {
            return LocalDate.parse(value.textValue());
        } catch (DateTimeParseException exception) {
            throw new IllegalArgumentException("Date must be a valid ISO date", exception);
        }
    }

    private static String requiredText(JsonNode node, String field) {
        JsonNode value = node.path(field);
        require(value.isTextual() && !value.textValue().isBlank(), "Required text field: " + field);
        return value.textValue();
    }

    private static void onlyFields(JsonNode node, Set<String> fields) {
        node.fieldNames().forEachRemaining(field -> require(fields.contains(field), "Unexpected rule field: " + field));
    }

    private static void require(boolean condition, String message) {
        if (!condition) throw new IllegalArgumentException(message);
    }
}
