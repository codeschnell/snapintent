# Day 2 · Five screenshot interviews

**Research question** — Can someone who remembers a company find the right poster and read the correct deadline? Measure this in an ordinary gallery before showing SnapIntent.

## Before the first session

Use the same device, gallery, thumbnail size and filename order for all five people. Put only the 12 fictional PNGs from `private/day-02/album/` in a separate album. On Windows, File Explorer with large icons and the default image viewer works. Keep the facilitator's notes and answer off screen. Let any indexing finish first. Have a stopwatch ready.

The files are already prepared locally. On a fresh checkout, run `npm ci` and then `node scripts/day-02.mjs` from the project root. Existing files are preserved. Keep these images separate from the Day 3 evaluation set.

**Invitation draft**

> Would you have 10 minutes to help me understand how people find saved screenshots? You’ll use fictional images on my device. You won’t need to show me your photos or install anything.

## Repeat for each person

1. Ask permission. “I’m testing the exercise, not you. May I time one search and take anonymous notes? You can skip a question or stop at any time.” Proceed only with consent. Use the next blank slot P01–P05. Never collect real screenshots.
2. Reset to the top of the album with no item selected, no search query, and the viewer closed. Read the same prompt each time.

   > You saved a design internship poster from North Pier. Please open it and tell me the application deadline. Use any tools in this gallery. Say when you’d like to stop. Ready? Go.

3. Start on “Go”. No hints. End at the first correct answer with the correct image open, when they stop, or at 90 seconds. Wrong opens count as observations. Let the clock run while they correct mistakes. If consent is withdrawn, discard the session.
4. **Facilitator key** — IMG_07.png, 18 February 2027. The other North Pier dates are events. Record elapsed seconds, search steps, wrong opens, blockers and any help given. Note deviations separately.
5. Ask these questions after the timer stops. Avoid suggesting product features.

   - Think about the last screenshot you saved. Why did you save it?
   - When you wanted one again, what did you remember and where did you look first?
   - What, if anything, did you forget to do afterward? When does your current approach work well?
   - What kinds of screenshot content would you keep private? What would you be comfortable letting an app read or store?

6. Offer the optional Day 19 follow-up. “Would you like to try a prototype later using other fictional images? It’s fine to decline.” Record only the response in the notes. Arrange any follow-up separately.

## Record and summarize

Use `private/day-02/notes.md` for anonymized observations. In `private/day-02/attempts.csv` fill the matching slot with outcome and positive elapsed seconds. Use `success` for a correct answer with the poster open, `stopped` for giving up early, or `timeout` at 90 seconds. Leave unused rows blank after the slot ID. Keep the CSV comma-delimited. Do not enter formulas, names or contact details.

Run `node scripts/day-02.mjs --report` for counts, completion percentage and median seconds among successful attempts. A null result means there is no denominator or no successful time. Keep private files out of Git. OneDrive may sync this folder, so avoid identifiable details.

Use the [Day 2 log](../../evidence/daily-logs/day-02.md) for aggregate findings only. Count people, not repeated mentions. Separate observed actions from what people said. Report disagreement and exceptions alongside recurring patterns. For Days 12 and 19, match the album size, task, starting conditions, timing and success rules with a different fictional target to reduce recall. A small synthetic album cannot establish real-world time savings.
