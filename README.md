# Offset Ledger

[Study website](https://harsh23kashyap.github.io/offset-ledger/)

An event-order review application inspired by EtherTime. Inspect whether two observed device timestamps retain their order under explicit clock-error, drift and sample-age bounds.

This is a separate authored finite diagnostic, not a replay of EtherTime traces, a reproduction of its hardware evaluation, or a new synchronization algorithm. All 202 released baseline objects were Git LFS pointers; actual pinned payload access failed (media 404; LFS disabled 403). See analysis/ACQUISITION_FAILURE.json.

## Result

1,008 authored scenarios, 9,072 diagnostic worlds. The bounded rule and conventional interval control agree in every case; 638 directions are certified, with zero contradictory worlds under the supplied assumptions. Point correction decides 936 cases, 298 of which admit an adverse world. This is a correctness/tradeoff result for an explicit model; it does not establish safety or empirical error rates on real clocks. No population confidence interval is appropriate for this finite constructed census.

## Run and verify

Python 3.12+ and Node 18+; no additional packages required.

```sh
python3 scripts/check_release.py
python3 scripts/collect.py --out /tmp/offset-ledger-repeat
python3 scripts/check.py /tmp/offset-ledger-repeat/study.json
node --check site/app.mjs
python3 scripts/build_site.py
python3 -m http.server 8000 --directory _site
```

Open http://localhost:8000. Browser verifies the data SHA256 before revealing evidence. Use controls or saved-case number to inspect every scenario; choose one of nine exact witnesses; save/export a separate review note. Data remains local to the browser; no telemetry or account required. Full protocol and limitations: PROTOCOL.md, FINDINGS.md, PAPER_NOTES.md, UI_QA.md.

## Source and licensing

Vincent Bode, William Shen, Arpan Gujarati. EtherTime: Cross-vendor Evaluation of PTP/NTP on Ethernet-based COTS Embedded Platforms, RTCSA 2025. https://arpangujarati.github.io/pdfs/rtcsa2025_paper.pdf

Contains metadata information from the EtherTime Dataset, https://github.com/caps-tum/EtherTime-Dataset , made available under the Open Database License 1.0. Full license in site/ODbL-1.0.txt. No unavailable trace payload or unlicensed upstream program is included. Own application, authored census and original scripts are MIT licensed. Paper PDF, private notes, outreach and source caches are excluded from this release. No affiliation or endorsement implied.
