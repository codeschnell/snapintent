# Day 3 · Finding a payment without opening every receipt

**The problem to test** is whether someone can find a saved payment by its approximate amount while keeping receipt previews covered until they choose one.

All three [interviewees](day-02-findings.md) described manually searching old screenshots. Their clues differed. The developer remembered a symbol, the photographer remembered a scene and the third person remembered roughly how much they paid. Two raised privacy concerns. The payment case gives us a clear way to check both retrieval and privacy. Only one interviewee requested amount ranges, so this is a provisional choice.

## What existing galleries offer

This is a review of official documentation on 29 December 2026. It covers Google Photos on Android and Apple Photos on iPhone. No device or app version was tested. Availability can vary by device, region, language and backup settings.

| Question | Google Photos | Apple Photos |
| --- | --- | --- |
| Can I find text in a screenshot? | [Search](https://support.google.com/photos/answer/15235862?hl=en) supports exact text in quotes. [Document groups](https://support.google.com/photos/answer/14187361?hl=en) include receipts and require backup. | [Photos search](https://support.apple.com/guide/iphone/iph392d77d5f/ios) includes visible text, dates, captions and scene categories. |
| What happens to private images? | [Locked Folder](https://support.google.com/photos/answer/10694388?hl=en) excludes its contents from ordinary search results. Backup for the folder is optional. | [Hide](https://support.apple.com/guide/iphone/iphb4defbde9/ios) moves items out of the library view. Opening the Hidden collection normally requires unlocking it. |
| How could I follow up? | [Google Tasks](https://support.google.com/tasks/answer/7675838?hl=en) supports a dated task. This is a separate workflow. | [Apple Reminders](https://support.apple.com/en-us/102484) supports photo attachments and timed alerts. |
| What can I use for free? | Standard personal accounts have [up to 15 GB shared storage](https://support.google.com/accounts/answer/9312312?hl=en). Extra storage is optional. | Photos comes with the iPhone. The [free iCloud allowance](https://support.apple.com/en-us/108047) is 5 GB. Extra storage is optional. |

Both galleries already support text search. The reviewed guides do not establish whether either can combine an approximate outgoing-payment amount, exclusion of advertised prices and concealed but searchable results. That combination needs a device test. SnapIntent's cover prevents a casual preview. It does not authenticate the viewer, and even a covered result reveals a match exists.

## A reproducible comparison

1. **Baseline.** Use the [Day 2 North Pier prompt](day-02-interviews.md) unchanged before the product demo. Record gallery version, device, search steps, time, success and any help. Keep the 90-second stop rule. Record deviations separately.
2. **Payment challenge.** In a separate fictional album, mix two payments of ₹37,500 and ₹41,800 with a ₹40,000 advert, a ₹40,000 incoming transfer and a ₹49,000 payment. Ask for payments of around ₹40,000. The prototype uses ±10%, so the expected set is ₹36,000 through ₹44,000 in outgoing payments. Do not show participants the answer.
3. **Score separately.** Record whether both correct items appear, how many wrong items appear and how many sensitive thumbnails, amounts or merchant names appear before deliberate opening. Repeat with privacy features enabled. A hidden item that disappears from search counts as a miss. Record the need for backup or a second app. Ask whether the person can distinguish covered matches.
4. **Decision.** Keep the workflow only if it improves retrieval without exposing previews. If covered matches are indistinguishable, test a user-chosen neutral label before adding more automation.

## Baseline status

`node scripts/day-02.mjs --report` returned zero timed attempts. The median successful time and completion rate are unknown. Three interviews are available. Two interviews and the five planned timing observations remain open. The [40-image benchmark](../../evaluations/dataset/README.md) is for classification and must stay separate from both exercises.
