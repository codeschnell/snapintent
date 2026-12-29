# Day 2 · Interim findings from three interviews

**People remember a detail about a screenshot even when they cannot remember where it is.** The three examples were a programming term, an element of a scene and an approximate payment amount. The shared need is a way to retrieve screenshots using those clues without organizing every image at capture time.

## What participants reported

| Pattern | Evidence so far |
| --- | --- |
| Frequent capture | All three save screenshots at least five times a week. Two described daily or nearly daily use. |
| Manual retrieval | All three search manually and struggle to find older screenshots. One uses date and time. Similar-looking payments and long gaps since capture made the task harder. |
| Follow-through | All three reported forgetting something. One described missing an organizing step and still finding the image at the last moment. These accounts do not establish that three deadlines were missed. |
| Automatic organization | All three welcomed classification. They described different signals for a useful match. |
| Privacy | Two raised specific concerns about credentials or sensitive payment details. One had no immediate concern. This is not consent to share images externally. |

These are self-reports from three of five planned interviews. No timed attempts are recorded. The sample cannot establish a success rate, a speed improvement or broad demand. No identifying details or raw transcripts are included.

## What to test next

| Remembered clue | Barrier | Product response and limitation |
| --- | --- | --- |
| A programming term | A large archive makes scrolling back months difficult. A tutorial mentioning a term can be irrelevant. | Filter imported code by language and term. Let people correct the language. This is a view inside SnapIntent, with no change to files on the device. |
| A bird, rain, tree or flower | One scene fits several categories. Filing it under just one loses useful ways to find it. | Compare on-device object detection, searching by example and manual tags for scene details the detector misses. Ask which results are helpful. |
| A rough amount, merchant or date | Similar payment confirmations are hard to distinguish. A public preview can expose details. | Search for nearby paid amounts and cover sensitive results until opened. Test whether the proposed ±10% window is useful. Merchant and date text still depend on OCR. |

## Day 3 comparison

Check two galleries with the same fictional files. Start with the standard [North Pier exercise](day-02-interviews.md) for baseline comparability. Then check the following cases separately, outside that baseline.

- Can someone isolate a Java declaration from a tutorial mentioning the same term?
- Can one image be found by different scene elements? Record whether the gallery recognizes them automatically or requires labels.
- Can someone retrieve two nearby payments while excluding a similarly priced product listing, without revealing the full receipts on the results screen?

Record gallery versions, platforms, privacy controls, reminder support and costs. Keep screenshots used for development separate from the frozen 40-image evaluation set.

## Complete the study

Use the same questions for two more people before showing the changes. Collect outcomes and times from all five where available, including stopped attempts. Ask about cases where the current gallery works well. Offer the optional Day 19 follow-up separately and record responses. Keep missing timings blank. Revisit the priorities after all five interviews.
