# LESSONS - Ripple
- Mutant "MAX_FILES = 1e9" reported as surviving -> an old test builds MAX_FILES+N items and the suite died out of memory, printing no FAIL line -> mutation harness must treat a non-zero exit as detection.
- A race test that waited 6 s "passed" on broken code -> the slow load had not finished yet -> wait for the slow request to complete before asserting.
