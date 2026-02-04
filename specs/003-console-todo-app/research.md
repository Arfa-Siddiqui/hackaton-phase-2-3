# Research: Phase I Console Todo App

**Feature**: 003-console-todo-app
**Date**: 2026-01-31
**Status**: Complete -- no unknowns found

## Summary

Phase I is a deliberately simple application. The constitution and spec fully constrain all technical decisions. No external research was needed because:

1. **Language**: Python 3.8+ (mandated by constitution P1-TECH-001)
2. **Dependencies**: None (mandated by constitution P1-TECH-001)
3. **Storage**: In-memory list of dicts (mandated by constitution P1-TECH-002)
4. **Entry point**: `python src/todo.py` (mandated by constitution P1-TECH-003)

## Decisions

### D1: ID Generation Strategy

- **Decision**: Use `max(t["id"] for t in tasks) + 1` if tasks exist, else `1`
- **Rationale**: Simple, correct, handles deletion gaps. Constitution P1-DATA-002 requires IDs never be reused. This guarantees monotonically increasing IDs even after deletions.
- **Alternatives considered**:
  - Counter variable: Simpler but could desync if tasks list is manipulated directly. Rejected.
  - UUID: Overkill for Phase I integer IDs. Reserved for Phase II PostgreSQL.

### D2: Input Parsing Strategy

- **Decision**: Split user input on first whitespace. First token is command (lowercased), remainder is arguments.
- **Rationale**: Simple, handles `delete 5`, `update 3`, and bare commands like `add` or `list`. Case-insensitive per spec assumption.
- **Alternatives considered**:
  - Regex-based parser: Unnecessary complexity for 7 simple commands. Rejected.
  - argparse: Would change the interaction model from interactive prompts to CLI flags. Rejected.

### D3: Table Display Strategy

- **Decision**: Manual string formatting with fixed-width columns using Python f-strings and str.ljust().
- **Rationale**: Standard library only. Clean output. Handles truncation of long titles/descriptions.
- **Alternatives considered**:
  - tabulate library: External package, forbidden by P1-TECH-001. Rejected.
  - CSV-style output: Less readable than aligned columns. Rejected.

### D4: Timestamp Format

- **Decision**: Use `datetime.datetime.now().isoformat()` (produces ISO 8601 without timezone).
- **Rationale**: Constitution P1-DATA-001 specifies ISO 8601 format. `isoformat()` is standard library and produces the exact format required (e.g., "2025-12-12T10:15:30").
- **Alternatives considered**:
  - `strftime`: More verbose, same result. No advantage.
  - UTC timestamps: Would require timezone awareness. Overkill for local-only Phase I.

### D5: Error Handling Strategy

- **Decision**: All error messages are exact strings defined in the constitution (P1-ERR-001 through P1-ERR-005). No custom exceptions. Return values signal success/failure.
- **Rationale**: Simple, testable, constitution-compliant. CRUD functions return None or False on failure; main loop checks and prints the appropriate message.
- **Alternatives considered**:
  - Custom exception classes: Unnecessary abstraction for a single-file app. Rejected.
  - Error codes: Less readable than descriptive return values. Rejected.

## Unresolved Items

None. All technical decisions are fully resolved.
