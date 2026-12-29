/* GENERATED from deck-data.json by tools/build-data.ps1. Edit the JSON, not this file. */
window.DECK_DATA = {
  "meta": {
    "title": "Two futures for the harvest",
    "note": "Illustrative data for design demonstration only. Not real measurements.",
    "source": "Demo dataset · LEDGER design system",
    "locale": "en-GB"
  },

  "opener": {
    "yearFrom": 2025,
    "yearTo": 2050,
    "fork": {
      "history": [62, 66, 64, 70, 73, 71, 78, 82, 80, 86, 90, 100],
      "a": [100, 96, 91, 88, 85, 82],
      "b": [100, 101, 103, 104, 105, 106]
    }
  },

  "trend": {
    "unit": "Yield index (2024 = 100)",
    "baseYear": 2024,
    "history": [
      [2000, 71], [2001, 72], [2002, 75], [2003, 74], [2004, 77], [2005, 79],
      [2006, 80], [2007, 83], [2008, 82], [2009, 85], [2010, 87], [2011, 88],
      [2012, 90], [2013, 91], [2014, 92], [2015, 81], [2016, 86], [2017, 91],
      [2018, 93], [2019, 94], [2020, 95], [2021, 97], [2022, 96], [2023, 99], [2024, 100]
    ],
    "event": { "year": 2015, "label": "Drought year", "detail": "−12% in one season" },
    "scenarios": {
      "a": {
        "label": "Business as usual",
        "points": [[2024, 100], [2030, 97], [2035, 93], [2040, 89], [2045, 85], [2050, 82]]
      },
      "b": {
        "label": "With adaptation",
        "points": [[2024, 100], [2030, 101], [2035, 102], [2040, 104], [2045, 105], [2050, 106]]
      }
    }
  },

  "hero": {
    "measure": "Change in average maize yield, 2024 → 2050",
    "scale": { "min": -25, "max": 10 },
    "states": [
      { "key": "a", "label": "Business as usual", "value": -18, "caption": "Hotter nights and erratic rains cut yields by almost a fifth." },
      { "key": "b", "label": "With adaptation", "value": 6, "caption": "Drought-tolerant seed, water harvesting and shifted planting dates." }
    ],
    "gapLabel": "points between the two futures"
  },

  "bars": {
    "measure": "Change in yield by 2050, %",
    "crops": [
      { "name": "Maize",      "a": -18, "b": 6 },
      { "name": "Beans",      "a": -22, "b": -4 },
      { "name": "Rice",       "a": -9,  "b": 3 },
      { "name": "Cassava",    "a": -4,  "b": 9 },
      { "name": "Coffee",     "a": -26, "b": -11 },
      { "name": "Vegetables", "a": -12, "b": 2 }
    ],
    "domain": [-30, 12]
  },

  "waffle": {
    "unitLabel": "Each square is one smallholder farm",
    "total": 100,
    "atRisk": 64,
    "protected": 41,
    "statement": "lose more than a tenth of their income by 2050",
    "statementAfter": "still lose it, once adaptation reaches them"
  }
}
;
