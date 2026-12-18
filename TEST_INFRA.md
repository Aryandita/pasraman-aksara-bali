# E2E Test Infra: Aplikasi Pembelajaran Bahasa Bali & Studio Penulisan Aksara Bali

## Test Philosophy
- **Opaque-box, requirement-driven**: Tests derive strictly from `ORIGINAL_REQUEST.md` and user-facing specifications, with zero circular dependency on internal implementation designs.
- **Methodology**: Systematic 4-tier design:
  - **Tier 1 - Feature Coverage**: Category-Partition testing ensuring at least 5 isolated happy-path tests for each of the 24 features in `PROJECT.md`.
  - **Tier 2 - Boundary & Corner Cases**: Boundary Value Analysis (BVA) with at least 5 tests per feature targeting limits, empty states, extremes, and error-handling conditions.
  - **Tier 3 - Cross-Feature Combinations**: Pairwise Combinatorial Testing exercising interactions between features (e.g., keyboard shortcuts + modal state, canvas drawing + undo stack, orthographic rules + vowel stacking, layout resize + navigation state).
  - **Tier 4 - Real-World Application Scenarios**: Multi-feature end-to-end user workflows in authentic learning and orthographic practice contexts.

## Feature Inventory
| # | Feature | Source (Requirement) | Tier 1 (Min 5) | Tier 2 (Min 5) | Tier 3 (Pairwise) | Tier 4 (Workload) |
|---|---------|----------------------|:--------------:|:--------------:|:-----------------:|:-----------------:|
| 1 | Aksara Wreastra (18 Aksara) | ORIGINAL_REQUEST §R3 & Table 4.1.1 | 5 | 5 | ✓ | ✓ |
| 2 | Gantungan (16 Forms) | ORIGINAL_REQUEST §R3 & Table 4.1.2 | 5 | 5 | ✓ | ✓ |
| 3 | Gempelan (2 Forms) | ORIGINAL_REQUEST §R3 & Table 4.1.2 | 5 | 5 | ✓ | ✓ |
| 4 | Pangangge Suara | ORIGINAL_REQUEST §R3 & Table 4.1.3 | 5 | 5 | ✓ | ✓ |
| 5 | Pangangge Tengenan & Sigug | ORIGINAL_REQUEST §R3 & Table 4.1.3 | 5 | 5 | ✓ | ✓ |
| 6 | Angka Bali & Carik Siki | ORIGINAL_REQUEST §R3 & Table 4.1.4 | 5 | 5 | ✓ | ✓ |
| 7 | Balinese Language Syllabus | ORIGINAL_REQUEST §R3 & Syllabus 4.2 | 5 | 5 | ✓ | ✓ |
| 8 | Tata Bahasa & Sor Singgih | ORIGINAL_REQUEST §R3 & Syllabus 4.2 | 5 | 5 | ✓ | ✓ |
| 9 | High-DPI Nyurat Canvas | ORIGINAL_REQUEST §R1 & Spec 4.3 | 5 | 5 | ✓ | ✓ |
| 10 | Multi-level Stroke Undo | ORIGINAL_REQUEST §R1 & Spec 4.3 | 5 | 5 | ✓ | ✓ |
| 11 | Lontar Alignment Guides | ORIGINAL_REQUEST §R4 & Spec 4.3 | 5 | 5 | ✓ | ✓ |
| 12 | Custom Pengrupak Cursor | ORIGINAL_REQUEST §R1 & Spec 4.3 | 5 | 5 | ✓ | ✓ |
| 13 | Desktop Sidebar & Multi-Column | ORIGINAL_REQUEST §R1 & Spec 4.4 | 5 | 5 | ✓ | ✓ |
| 14 | Wide Studio Split Layout | ORIGINAL_REQUEST §R1 & Spec 4.4 | 5 | 5 | ✓ | ✓ |
| 15 | Desktop Keyboard Shortcuts | ORIGINAL_REQUEST §R1 & Spec 4.4 | 5 | 5 | ✓ | ✓ |
| 16 | Smart Android Back Button | ORIGINAL_REQUEST §R1 & Spec 4.4 | 5 | 5 | ✓ | ✓ |
| 17 | Capacitor Haptics Feedback | ORIGINAL_REQUEST §R1 & Spec 4.4 | 5 | 5 | ✓ | ✓ |
| 18 | Authentic Lontar Bali Theme | ORIGINAL_REQUEST §R4 & Spec 4.5 | 5 | 5 | ✓ | ✓ |
| 19 | Serene Cultural Copywriting | ORIGINAL_REQUEST §R4 & Spec 4.5 | 5 | 5 | ✓ | ✓ |
| 20 | Electron Windows Packaging | ORIGINAL_REQUEST §R2 & Spec 1.1 | 5 | 5 | ✓ | ✓ |
| 21 | Android APK Assembly | ORIGINAL_REQUEST §R2 & Spec 1.1 | 5 | 5 | ✓ | ✓ |
| 22 | iOS Configuration Validation | ORIGINAL_REQUEST §R2 & Spec 1.1 | 5 | 5 | ✓ | ✓ |
| 23 | E2E Automated Test Suite | ORIGINAL_REQUEST §R3 & Spec 5.1 | 5 | 5 | ✓ | ✓ |
| 24 | Final Milestone E2E & Hardening | Acceptance Criteria & Spec 5.2 | 5 | 5 | ✓ | ✓ |

## Test Architecture
- **Test Runner**: Vitest (`vitest run`)
- **Environment**: jsdom (for DOM, Event, and Canvas emulation)
- **Invocation Command**: `npm test` or `npx vitest run tests/e2e`
- **Pass/Fail Semantics**: 100% of tests must pass with exit code 0.
- **Directory Layout**:
  ```
  tests/e2e/
  ├── helpers/
  │   └── e2eHarness.js           # Shared test fixtures, mock environments, oracles
  ├── tier1-feature-coverage.test.js # Tier 1: 120+ happy path tests across 24 features
  ├── tier2-boundary-corner.test.js  # Tier 2: 120+ edge/boundary/error tests across 24 features
  ├── tier3-cross-feature.test.js    # Tier 3: 24+ pairwise combinatorial integration tests
  └── tier4-real-world.test.js       # Tier 4: 5 comprehensive end-to-end user journeys
  ```

## Real-World Application Scenarios (Tier 4)
| # | Scenario | Features Exercised | Complexity | Description |
|---|----------|--------------------|------------|-------------|
| 1 | Balinese Language Beginner Journey | F1, F7, F9, F10, F11, F12, F15, F18, F19 | High | Student greets with *Om Swastyastu*, browses Cakepan, inspects Aksara Ha, enters Studio Nyurat, uses Pengrupak cursor along Lontar guides, performs stroke and `Ctrl+Z` undo. |
| 2 | Pasang Aksara Scholar Orthography Validation | F1, F2, F3, F4, F5, F6, F8, F19 | High | Transliteration and validation of multi-consonant clusters (Gantungan, Gempelan Sa/Pa, Tengenan Cecek/Surang/Bisah), strict rejection of Tengenan Sigug violations, and formatted Angka Bali. |
| 3 | Interactive Sesana Quiz & Tactile Feedback | F7, F8, F15, F17, F18, F19 | Medium | User enters ChallengeView, answers multiple-choice quiz questions using keyboard numbers `1-4` on desktop or touch on mobile, triggers haptic feedback, verifies score calculation. |
| 4 | Adaptive Multiplatform Layout & State Navigation | F13, F14, F15, F16, F18 | High | Viewport transitions between Desktop (sidebar, multi-column, wide studio) and Mobile (bottom nav, stacked studio), user opens modal and triggers Back button / `Escape`, verifying back button state machine and double-tap exit safeguard. |
| 5 | Antislop & Cultural Asset Integrity Audit | F18, F19, F20, F21, F22, F23, F24 | High | Comprehensive scan across all datasets, UI strings, theme color tokens, and packaging configs to verify 0 em-dashes, 0 AI buzzwords, WCAG AA compliance, and build configs. |

## Coverage Thresholds
- **Tier 1**: ≥ 5 tests per feature (≥ 120 tests total)
- **Tier 2**: ≥ 5 tests per feature (≥ 120 tests total)
- **Tier 3**: ≥ 24 major pairwise feature interactions
- **Tier 4**: ≥ 5 realistic application-level scenarios
- **Total Suite Minimum**: ≥ 269 test assertions across all 4 tiers
