# Day 19 · Facilitator guide

Allow 10–15 minutes per person. Run five individual sessions, P01 through P05. Previous interviewees can participate. Record prior familiarity as a possible bias and avoid demonstrating the app before either timed search.

## Before people arrive

1. Open [the local scorecard](day-19-scorecard.html) in a browser you control. Keep the screen with answers and notes away from the participant. The page keeps results in memory only. Use **Copy report** after every session and keep an anonymous copy in a private note. Do not refresh the form. OneDrive may sync local files.
2. In File Explorer open `private\day-19\Gallery` from the SnapIntent project. Choose large icons, sorted by name, with the preview pane off. Check for exactly 12 fictional images. Open `private\day-19\Upload` in a separate window for the later task. Hide recent files, notifications, personal tabs and other personal content.
3. In the VS Code terminal at the project root run `node scripts/day-19.mjs` once for each participant. Wait for **READY**. The launcher starts a separate local copy of the exported app in a temporary browser profile and loads the same 12 posters. Keep the terminal open. No login, installation or personal phone is needed. On a fresh checkout run `npm.cmd ci` and `npm.cmd run build` first. These are already set up in the current workspace.
4. Have a stopwatch ready. Set both galleries to the top with no selection or query. Use the same computer, screen size, ordering within each gallery and instructions for everyone. Start in File Explorer. No participant should see another person's notes.

## Read aloud

> Would you try a screenshot app for about ten minutes? We’re testing how easy the app is to use. You’ll only see fictional images. May I time the searches and take anonymous notes? You can skip any step or stop whenever you want.

Proceed only with consent. Do not record video, audio, names, contact details or real screenshots. If consent is withdrawn, discard the entire slot and any saved copy.

### 1. Time two searches

Start on “Go”. Stop when the right poster is open and they give the correct deadline, when they stop, or at 90 seconds. Count every wrong open. Give no hints. If you do help, record that separately. Do not include setup, switching windows or OCR preparation.

**File Explorer**

> You saved a design internship poster from North Pier. Please open it and tell me the application deadline. Use any tools in this gallery. Say when you’d like to stop. Ready? Go.

**SnapIntent**

> You saved a design internship poster from Cedar Lab. Please open it and tell me the application deadline. Use any tools in this gallery. Say when you’d like to stop. Ready? Go.

The answer keys are collapsed on the scorecard. Different targets reduce recall. The fixed order and different filenames can affect results. The earlier Day 2 log contained no participant times, so use only this paired exercise to describe timing differences.

### 2. Watch the upload and follow-up

Return to Gallery, close any open image and clear the search. Show them the one fictional file in the Upload folder. They may drag it into the app or use the file picker. Give one instruction at a time without pointing to buttons.

> 1. Please save IMG_13.png in SnapIntent.
> 2. Find and open the Willow Studio screenshot you just saved.
> 3. You want to use it for learning photography. Change its category to Learning and save it.
> 4. Create a task called “Pack camera” for that image. Leave the deadline blank.
> 5. Refresh the page. Please find that task again and open it.

Record each step separately. If they cannot proceed, mark that step Stopped. You can set up the next step for them and note the intervention. If the upload already has their chosen category, record the deviation rather than counting a correction you did not see.

### 3. Check payment privacy separately

Return to the VS Code terminal and press Enter once. The launcher replaces the test gallery with a fresh window containing five covered fictional images. Wait for **READY** and start a separate 90-second timer.

> Which outgoing payments did you make for around ₹40,000? Please find them, open them and tell me the merchants and amounts. Ready? Go.

Record both correct outgoing payments with no extras as success. Count covers opened and wrong opens. Record any item that exposed a picture, amount or merchant before deliberate opening. Do not tell them the target range. Note whether the covers were hard to distinguish or another tool was needed. The proposed target is at least four of five unaided successes and zero early disclosures. Stop if real content appears.

### 4. Debrief and reset

Ask “What was hardest?”, “What did you expect to happen?” and “Did anything feel too visible?” Record one specific observed obstacle and a brief anonymous explanation. Ask if they would be willing to retry a revised step later. Keep any arrangements separate from the scorecard.

Press Enter in the terminal to close the temporary session. Copy the report, select the next unused slot and rerun the launcher. Never clear your regular browser data. If interrupted, close the temporary windows and start a new session.

## Send back

Paste the scorecard’s anonymous **Copy report** output into the chat. Add any setup deviations or technical failures. Do not send raw photos, participant identities, recordings or contact details.

Report unaided completions out of attempts and missing attempts separately. Calculate time only for unaided successes. The paired median uses each person’s File Explorer time minus their SnapIntent time when both succeeded unaided. A positive value means less time in SnapIntent for those pairs. Report early disclosures even if the payment search succeeded. Five people using fictional data cannot establish general performance.

Count the people affected by each blocker. Prioritize any privacy or data-loss issue first, then the most common obstacle. After a focused fix, ask a willing tester to retry with equivalent fictional data. Record the original and revised behavior, assistance, time and remaining difficulty separately. Keep the original results unchanged.
