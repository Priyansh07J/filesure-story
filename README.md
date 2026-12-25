# A company's story

Turns a company's filings (JSON) into a short, readable story.

## Run
    python -m http.server 8000
Open http://localhost:8000

## Pipeline
load → validate → normalise → detect → story → render
All logic is in `src/lib`. `app.js` only draws the page.

## Choices
- Nothing is changed silently. Every change is listed under "Things to check".
- Missing years are shown as gaps, never estimated.
- The unit check needs a year on both sides, so it cannot catch a slip in the first or last year.
- Loans are matched by lender and amount, so part repayments are not supported.
- "Due by 30 October" is an approximation and ignores extensions.

## Test files
`demos/` holds made-up companies for testing. Pick them from the menu at the top.
