# Offset Ledger — prospective authored diagnostic

Frozen before generating any authored outcomes. The released EtherTime baseline traces could not be acquired: all 202 base objects are Git LFS pointers; the pinned media route returns 404 and the batch API reports LFS disabled (403). This study is NOT a replay of those traces or a reproduction of the hardware evaluation.

## Question
Can a review tool distinguish an observed event order from an order guaranteed by an explicitly bounded clock-error model, while showing exactly what sampling age and uncertain offset measurements cost?

The application is a two-device event-order review, motivated by EtherTime's discussion of observability, outliers, reconvergence and applications consuming clocks. It does not improve PTP, estimate real hardware error, or establish reliability in deployment. Interval arithmetic is conventional; the intended contribution is an inspectable application and a finite diagnostic, not a new algorithm.

## Model and fixed census
All values are microseconds, except sample age in seconds. For device i, offset observation z_i is a measurement of the clock error at sample time with absolute measurement error at most m_i. From sample to event, absolute error can change at rate at most r_i microseconds/second. Thus event-time clock error belongs to [z_i-m_i-r_i*a_i,z_i+m_i+r_i*a_i]. These are assumptions supplied to the tool, not verified from EtherTime or any trace.

Observed event timestamp difference is d = timestamp_B - timestamp_A. True event difference is d - (error_B-error_A). Strictly positive means B after A; strictly negative means B before A; zero is unresolved.

Full Cartesian census (1008 cases):
- offset pairs (A,B): (0,0), (20,-20), (-20,20), (100,100).
- sample-age pairs: (0,0), (1,1), (10,2), (60,60).
- drift-bound pairs: (0,0), (1,1), (5,2).
- measurement-error pairs: (0,0), (1,1), (10,3).
- observed event gaps: -100,-20,-1,0,1,20,100.

No data-dependent sampling, threshold selection, fitting, or census expansion. IDs follow nested-loop order. Nine diagnostic worlds per case take each endpoint's error at lower bound, midpoint and upper bound (9072 total). This finite world's correctness is checked independently; the certificate follows the full rectangular interval, not just these nine worlds.

## Methods
1. Raw timestamp order: sign(d), zero unresolved.
2. Point-corrected order: sign(d-(z_B-z_A)), zero unresolved.
3. Radius certificate: center c=d-(z_B-z_A), radius q=m_A+m_B+r_A*a_A+r_B*a_B. Certify after only if c-q>0, before only if c+q<0; otherwise abstain.
4. Conventional endpoint interval control: enumerate the four endpoint combinations and take minimum/maximum true gap. Certify with identical strict sign rule. This is the strong ordinary control, expected algebraically equivalent to method3.

## Primary and secondary outputs
Primary: exact number of certificate/control disagreements across all1008 cases and false certified directions over all9072 diagnostic worlds. Pass criterion: both zero. An exact tie is a correctness result, not an advance over interval arithmetic. No population confidence interval for this authored census.
Secondary: certificate coverage (cases with a direction), point/raw unsafe decisions (at least one diagnostic world contradicts a claimed direction, including zero), individual world errors, and coverage by age group. Costs are arithmetic only; no runtime superiority claim. Every abstention and counterexample remains in saved outputs.

Invalid-input checks: missing offset, missing age, unknown drift, negative age, negative measurement bound, negative drift, nonfinite scalar. Each must return unavailable, never a numerical certificate. Unknown assumptions are not zero. These fixtures are separate from the primary census.

## Validation and stop rule
Implement original own-code collector and a separately coded standard-library checker using Decimal arithmetic and direct endpoint enumeration. Check all formulas, all world directions, all aggregate counts, IDs and source projection. Fresh rerun must reproduce saved JSON bytes exactly. Freeze protocol, source/input inventory and implementation before first collection. Any failure is retained; corrections require a separate version before rerun. No real-world generalization, paper improvement, empirical detector gain, external-time ground truth, or hardware execution claim.

## Public artifacts
Own scripts, fixed census and results; derivative EtherTime metadata where used under ODbL with attribution and full license, but no unavailable trace payload, private intake/outreach, source paper PDF, or unlicensed upstream implementation. Website opens with question, actual finding and a working event-order example. Full assumptions and negative outcomes stay visible in disclosures. No email sent.
