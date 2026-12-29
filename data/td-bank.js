/* GENERATED from td-bank.json by tools/build-data.ps1. Edit the JSON, not this file. */
window.DECK_DATA = {
  "meta": {
    "title": "The IT Audit Files — The TD Bank Case",
    "sources": "US Department of Justice press release, 10 Oct 2024 · OCC news release 2024-116 · TD Bank Group Form 6-K, 10 Oct 2024 · CTV News on TD FY2025 results"
  },

  "opener": {
    "yearFrom": 2014,
    "yearTo": 2024,
    "unmonitoredPct": 92
  },

  "coverage": {
    "unmonitoredPct": 92,
    "period": "Jan 2018 – Apr 2024",
    "unmonitoredUsd": 18.3e12
  },

  "magnitude": {
    "points": [
      { "value": 57000,   "plus": true,  "label": "Gift cards given to bank employees by one network",  "short": "Gift cards to staff" },
      { "value": 670e6,   "plus": true,  "label": "Laundered by three networks through TD accounts, 2019–2023", "short": "Laundered, 3 networks" },
      { "value": 5e9,     "plus": true,  "label": "Moved through accounts after the bank decided to close them", "short": "After closure decision" },
      { "value": 18.3e12, "plus": false, "label": "Transaction activity that went unmonitored, Jan 2018 – Apr 2024", "short": "Unmonitored activity" }
    ],
    "domain": [1e4, 1e14]
  },

  "fines": {
    "authorities": [
      { "name": "US Department of Justice", "short": "DOJ",     "value": 1.89e9,   "note": "US$452.4m forfeiture + US$1.43bn criminal fine" },
      { "name": "FinCEN",                   "short": "FinCEN",  "value": 1.3e9,    "note": "Largest FinCEN civil penalty to date" },
      { "name": "OCC",                      "short": "OCC",     "value": 0.45e9,   "note": "Civil money penalty + cease-and-desist order" },
      { "name": "Federal Reserve",          "short": "Fed",     "value": 0.1235e9, "note": "Credited by DOJ against its forfeiture" }
    ],
    "headline": 3.09e9,
    "setAside": 3.05e9
  },

  "aftermath": {
    "assetCap": 434e9,
    "remediation": { "fy2025": 561e6, "guide2026": [350e6, 400e6] },
    "monitorYears": 3
  },

  "timeline": {
    "domain": [2013.5, 2026.5],
    "rows": [
      { "label": "Regulators and internal audit raise concerns", "from": 2014, "to": 2024, "tone": "context", "value": "≈10 years" },
      { "label": "No new monitoring scenarios added",            "from": 2014, "to": 2022, "tone": "a",       "value": "8 years" },
      { "label": "≈92% of transaction volume unmonitored",        "from": 2018, "to": 2024.33, "tone": "a",    "value": "6 yrs 4 mo" },
      { "label": "Three networks launder US$670m+",              "from": 2019, "to": 2023, "tone": "a",       "value": "5 years" },
      { "label": "Guilty plea · US$3.09bn penalty",              "from": 2024.78, "to": 2024.78, "tone": "ink", "value": "10 Oct 2024" },
      { "label": "Remediation spend, FY2025",                    "from": 2025, "to": 2026, "tone": "b",       "value": "US$561m" }
    ]
  },

  "closing": [
    { "value": 3.09e9, "format": "money", "label": "The cost",    "text": "Record Bank Secrecy Act penalty, plus a US$434bn asset cap and a three-year monitor." },
    { "value": 92,     "format": "pct",   "label": "The gap",     "text": "Share of transaction volume that went unmonitored for over six years." },
    { "value": 10,     "format": "years", "label": "The warning", "text": "Regulators and internal audit raised concerns. The bank did not act appropriately." }
  ]
}
;
