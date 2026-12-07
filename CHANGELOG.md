# Changelog

All notable changes to Plain Week are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project adheres to
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.8.8] - 2026-12-07

- On phones, pressing and holding a task's text (Week days, Someday and named lists) now opens inline editing
  with the caret where the text was pressed, so the text can be edited right at that spot; a short tap still
  opens the task card and a double tap opens it too. A hold that moves the finger more than about 10 pixels is
  not a hold: the swipe, tap or scroll goes on as before. The hold does not start a drag (dragging is via move
  mode) and does not open the task menu or the browser's text-selection menu.

## [0.8.7] - 2026-12-07

- On phones, pressing and holding a task's ⋮ button (Week days, Someday and named lists) now starts move
  mode, the same as tapping the header's ⠿ button: the ⋮ buttons become grips and the tasks can be dragged.
  A short tap on ⋮ still opens the task menu, and letting go of the hold does not open it. A hold that moves
  the finger more than about 10 pixels counts as a swipe, not a hold. Tapping ⠿/✓ ends move mode as before.

## [0.8.6] - 2026-12-03

- Fixed: on phones, move mode on the Lists page now really reorders lists. In move mode a list's ⋮ button (on a
  collapsed chip and on an expanded list's header) turns into its grip, as on the Week page; dragging by it moves the
  list, and a tap still opens the menu. The grip no longer lets the phone take the drag for a page scroll, which is why
  nothing moved before.
- Reordering is animated on desktop and phones: after a drop (or a move from a menu or another device) the tasks,
  lists and list chips around it slide into their new places instead of jumping. Turned off when the device asks for
  reduced motion.

## [0.8.5] - 2026-12-03

- On phones, the Move tasks ⠿ button on the Lists page now works on the collapsed list chips as well: in move
  mode each chip shows a grip, and dragging a chip by its grip reorders that whole list among the others, just
  like the Week page's tasks; tapping the button again (✓) ends move mode. Expanded lists and dragging a list
  by its header grip work as before.

## [0.8.4] - 2026-12-02

- In the Lists view, a list's completed tasks now fold away behind a "Completed (n)" toggle that is collapsed
  by default each time the list is shown, so the list's open tasks stay visible; tap or click the toggle to
  show or hide them, and Clear completed still works while they are folded. A list with no completed tasks
  looks exactly as before.

## [0.8.3] - 2026-12-02

- On phones, note text now wraps to the card's width, so long words and URLs no longer run past the
  card's edge or make the screen scroll sideways.

## [0.8.2] - 2026-12-02

- On phones, the task's three-dot menu opens with a single tap again; pressing and holding a task row still
  drags it, and in Move tasks mode the three-dot button still works as the drag handle, with a plain tap on
  it opening the menu.

## [0.8.1] - 2026-12-02

- In a note, the completed tasks written by "Convert to note" fold away behind a "Completed (n)" line that is
  collapsed by default, so the note's open text stays visible; tap it to show or hide the completed tasks. The
  stored note is unchanged, and a note without a completed section looks exactly as before.

## [0.8.0] - 2026-11-30

- Paste rich text into notes with its formatting — bold, italic, underline, strikethrough, and bullet and numbered
  lists — and see it again when you reopen the note. Existing plain-text notes are unchanged, and copying, searching
  and converting a note to tasks still see its plain text.

## [0.7.0] - 2026-11-30

- Paste clipboard images directly into notes, including while offline.

## [0.6.0] - 2026-11-29

- On phones, list chips in the Lists view expand in place, pushing the lists below down, instead of the opened list jumping to the bottom of the stack.
- New "Clear all completed" button beside Collapse all clears completed tasks from every list at once, with one Undo for the whole action.

## [0.5.2] - 2026-11-28

- Replace the expanded list header's horizontal menu with a single vertical ⋮ menu, so every list option stays available whether the list is expanded or collapsed.

## [0.5.1] - 2026-11-28

- Preserve scheduled Someday tasks on sync and restore previously synced schedules from the server.
- Open the chosen day directly from the scheduling confirmation.
- Show the floating Today button on mobile Lists and Notes.

## [0.5.0] - 2026-11-28

- Schedule Someday tasks with Today or Pick a date and share completion between Someday and the week.
- Open task colors from the Labels submenu and keep the color marker on task cards.
- Reorder collapsed lists from their headers on phones.
- Show Light, Dark and System as one row of icons in the planner account menu.
- Move the planner's mobile app install action to Settings › Agents and apps.
- Show the floating Today button whenever today's column is off screen on phones.
- Open the task menu with a stationary press and hold on phones.

## [0.4.53] - 2026-11-28

- Add Light, Dark and System with icons to the planner account menu for guests and signed-in users.

## [0.4.52] - 2026-11-27

- Add three matching dots to the task menu in phone Move tasks mode so the same button supports dragging and tapping.
- Open task details when tapping task text outside Move tasks mode to avoid opening the keyboard.

## [0.4.51] - 2026-11-27

- Move the phone week swipe control into the header and tap its dates to jump to a nearby week or day.
- Float Today in the bottom corner while another week is shown.

## [0.4.50] - 2026-11-27

- Put phone week arrows and the week swipe area in a bottom navigation control.
- Keep phone task swipes separate from week navigation and offer completion in the task menu.
- Keep desktop week buttons the same size and in fixed positions, with a calendar jump across weeks.
- Outline day panels, shade alternating ruled lines, and give weekdays and weekend days equal height.
- Remove the Enter badge from task and add-task rows.

## [0.4.49] - 2026-11-27

- Week swipes follow your finger and animate to the adjacent week or back into place.
- Phone Move tasks mode pauses week and task swipes and shows drag handles.
- Task swipes show a green Done action on the left swipe and a red trash action on the right swipe.

## [0.4.48] - 2026-11-27

- Add Someday tasks and individual subtasks to a weekday while keeping completion shared.
- Undo recent task creations, completions, moves and deletions after the toast closes.
- Show the task actions menu and labelled week navigation on desktop.
- Swipe across the phone week heading or planner background to change weeks. Swipe left to complete
  and right to delete tasks in list cards.

## [0.4.47] - 2026-11-27

### Changed

- Desktop list cards follow their task text, wrap like Notes, and start at a wider
  minimum where space permits. List fly-outs use the same larger desktop layout as notes.

## [0.4.46] - 2026-11-27

### Changed

- Desktop Lists packs cards into the space below shorter lists, so a tall card no longer
  pushes the entire next row down. Short Notes take less vertical space, and long notes
  can use more room when there are only one or two cards.
- Desktop note fly-outs have a wider editor, more usable height, and a close button.

## [0.4.45] - 2026-11-27

### Changed

- **Desktop Notes sizing (F58).** Note cards follow their text width and wrap into rows, with
  a maximum size that leaves space for three cards at 16:9 or five at 21:9. Pictures scale
  to the card.

## [0.4.44] - 2026-11-27

### Changed

- **Offline recovery and backups (F65, F74).** The account menu explains when local changes are
  waiting to sync. Backup previews show lists, notes and label names alongside tasks, and Data
  explains that note picture files are stored separately from the JSON.

### Fixed

- Planners and backup files containing notes, lists or label names can be exported and imported
  even when they have zero tasks.
- The cached planner refreshes after a session change even if the service worker has yet to
  take control of the page.

## [0.4.43] - 2026-11-27

### Added

- **Phone setup and account version (F67, F72, F73).** The account menu shows the running
  client version and offers installation in the phone browser. Notification setup links
  to install help, and two-factor codes support phone autofill.

### Changed

- **Mobile settings (F66).** A section menu shows the current page and replaces the
  horizontally scrolling settings links. The account menu explains how guest data and sync work.

## [0.4.42] - 2026-11-27

### Added

- **Planner search and archives (F63, F64).** Offline search finds note text and list names alongside
  tasks, including archived items. Lists and Notes each have a shortcut to their archive.
- List and note conversions offer a link to the destination view and Undo.

## [0.4.41] - 2026-11-27

### Added

- **Phone Week navigation (F68, F69).** The header shows the date range and a day picker
  that jumps to any day or Someday. Swipe horizontally on the date heading or blank week
  space to move between weeks.

### Changed

- **Planner menus and view switch (F60, F61).** Task details appears first in task menus, and
  move actions stay together. The selected view is clearer, and the phone header names the
  Lists or Notes view in place of Week controls.

## [0.4.40] - 2026-11-27

### Changed

- **Mobile editing and navigation (F70, F71).** The planner remembers the scroll position of
  each view and returns to the same search after opening a result. Editor controls stay in
  reach while scrolling, and Back closes the task picker or note menu before the card.

### Fixed

- Notes save pending text when the editor closes or the app is backgrounded. A failed save
  keeps the draft in the editor and offers Retry save.

## [0.4.39] - 2026-11-27

### Changed

- **Notes and creation controls (F57, F59, F62).** On phones, note rows stay compact and open a card
  with a note actions menu. New notes open ready to type. Notes use note-specific copy, archive and
  delete labels, Lists and Notes have named creation buttons, and Week shows an add-task prompt.

## [0.4.38] - 2026-11-27

### Fixed

- **Reordering the Notes list (F56).** In the phone Notes list (F55), dragging a note row (or its
  handle) to a new spot among the notes now lands it where the insertion bar showed, on collapsed
  and expanded rows alike. The reorder resolved the drop against the lists on screen instead of the
  full order that stores the position, so a note could land in the wrong place whenever task lists
  or archived lists sat between notes in the saved order. Notes now reorder against the full order —
  the same one `moveList` writes — and the ⋮ "Move up / Move down" items keep working as the
  keyboard/touch fallback; the order persists across reload, syncs and exports like any list order.

## [0.4.37] - 2026-11-27

### Added

- **Notes list on phones (F55).** Below the desktop breakpoint, the Notes view is now a single vertical list with one
  note per row. Each note is collapsed to its heading (name and notebook icon); tapping the heading expands the note's
  text and pictures in place, pushing the next note down, and tapping again collapses it. The expanded note is
  remembered per device, and a note's title no longer opens the fly-out card on phones. The desktop multi-column grid
  of notes is unchanged.

## [0.4.36] - 2026-11-27

### Changed

- Notes share the wider desktop columns, spacing, and lightly tinted outlines used by Lists.

## [0.4.35] - 2026-11-27

### Changed

- Named task lists have wider desktop columns and individual lightly tinted outlines on desktop and phones.
  Each list ends with its content and has a visible **+ Add task** prompt. Select a list title to open its card.

## [0.4.34] - 2026-11-26

### Changed

- **Collapsed lists on phones (F52).** In the Lists and Notes views, collapsed lists now stack as full-width rows at
  the top of the view — directly under the Add / Expand all bar, above the grid — instead of wrapping into chips
  after the grid. Each row keeps the list's name, open-task count and title color; tapping it still opens the list
  card and its chevron still expands it. Desktop keeps the wrapping chip row.

## [0.4.33] - 2026-11-26

### Changed

- **Today / Pick a date in the task menu.** The ⋮ menu on a task (day or Someday) now offers **Today** (moves it to
  today) and **Pick a date** (opens a date picker, then moves it to the chosen day) instead of "Tomorrow" and "Next
  week". The `>` (next day) and `w` (next week) keyboard moves are unchanged.

## [0.4.32] - 2026-11-26

### Changed

- Add on the Lists tab makes a list and Add on the Notes tab makes a note straight away: the dialog only asks for the
  name (the List / Note choice is gone).

## [0.4.31] - 2026-11-26

### Fixed

- On a day (or list) with completed tasks, an open task can be dragged to the end of the open tasks again: the drop
  line shows above Completed and the task lands last among the open ones, instead of the line jumping into the
  Completed section.

## [0.4.30] - 2026-11-26

### Fixed

- **Updates now apply on their own.** A phone that kept running an older version of the app (for example after the
  server was unreachable for a while) could show Someday and named lists empty or missing after a reload, because the
  old app cannot read the newer local data. A new version now takes over as soon as the app opens, or the next time it
  is put in the background, instead of waiting for "Update available" to be tapped.

## [0.4.29] - 2026-11-26

### Added

- **Collapse all / Expand all.** Lists and Notes have a button next to Add that collapses every list of the view into
  chips at once, or expands them all again.

### Removed

- The open-task count next to a list's name in its header. Collapsed chips still show it ("Shed · 7").

## [0.4.28] - 2026-11-26

### Added

- **Calendar feed card in Settings › Integrations.** The card for the v0.4.27 feed: turn it on and off, copy the URL,
  open it in the calendar app (`webcal://`), make a new URL (which stops the old one), and see how to subscribe from
  each app. Settings › Integrations is now always there; the Google Calendar card shows only when the instance has its
  keys.

### Changed

- **Upstream sync (upstream fdc38be, upstream v0.4.4).** Merged upstream PR #125 (the calendar feed card) and PR #126
  (the upstream v0.4.4 release commit — version bookkeeping only on upstream).

## [0.4.27] - 2026-11-26

### Added

- **Calendar feed (ICS), server side.** Each account can turn on a private `.ics` subscription URL
  (`/calendar/<token>.ics`) for Apple Calendar, Outlook and other calendar apps: the same events as the Google Calendar
  sync (dated tasks from 30 days ago on, recurring occurrences from 7 days ago to 60 days ahead, notes and a link to
  the task), refreshed every 15 minutes. A new URL can be made at any time, which stops the old one. It needs nothing
  configured on self-hosted instances; in SaaS mode it needs a plan. The settings card comes in a follow-up.

### Changed

- **Upstream sync (upstream c8223e1).** Merged upstream PR #124, which adds the server side of the ICS
  subscription feed: `ics_feeds` table + IcsFeed model, IcsFeedController/IcsCalendar/IcsWriter,
  PlannerEvent/CalendarWindow, settings routes + IntegrationsController, docs and PHP tests.

## [0.4.26] - 2026-11-26

### Changed

- **Upstream sync (upstream v0.4.3).** Merged the release commit for upstream v0.4.3 (8e4420b). It releases the
  color labels (Settings › Labels, `#label` shortcut, label sync) and OIDC login, which the fork already ships
  (v0.4.23–v0.4.25 and v0.4.0–v0.4.2 respectively) — so this update contains no app changes.

## [0.4.25] - 2026-11-26

### Added

- **`#label` in a new task.** Type `#` and a label anywhere in a new task's title ("Gym #pink now") to give it that
  color; the color id always works (`#green`), and so does a renamed label's name (`#deep-work`). Only the first label
  applies, and a `#word` that names no label stays in the text. While typing, the row marks the date, time and label it
  recognized in place, previews them in small chips under the row, and suggests labels as you type `#` (↑ ↓ to move,
  Enter or Tab to pick, Esc to close).

## [0.4.24] - 2026-11-26

### Added

- **Settings › Labels.** A new settings page to name each task color (for example Pink → "Deep work"): it shows the
  `#tag` each name gives, saves as you type, offline, and refuses a name another label or color already has. A custom
  name can be reset to the color name. The color pickers (task menu and task dialog) now name each color after its
  label.

## [0.4.23] - 2026-11-26

### Added

- **Label names for task colors (data layer).** Each task color can carry a name that is stored on the device and synced
  with the account (sync format 3: `labels` on push and pull, in a new `task_labels` table). Clients and native apps on
  an older sync format keep working and never see labels; an updated client pulls everything once to pick them up.
  Guests keep their names locally and push them when they sign in, and exports include them. The settings page and the
  `#label` shortcut come next.

## [0.4.22] - 2026-11-26

### Fixed

- Behind nginx (including Nginx Proxy Manager) the planner returned 502 Bad Gateway since 0.4.19: the preload `Link`
  header listed every script chunk and outgrew nginx's default 4 KB header buffer. It now lists only the first eight;
  the page itself still preloads the rest.

## [0.4.21] - 2026-11-26

### Added

- **Striped rows.** Every other task row is tinted so rows are easier to follow: grey on days, a soft wash of the title
  colour on coloured lists, and a tint of today's colour on today. On by default; Settings › Preferences › Striped rows
  turns it off on this device.
- **Today colour.** Settings › Preferences › Today colour picks the colour of today's column from the task palette
  (blue by default), per device.

## [0.4.20] - 2026-11-26

### Added

- **Add a list or note from Lists and Notes.** An Add button at the top of the Lists and Notes views asks for a name and
  whether it is a list or a note (it defaults to the view you are on).

### Changed

- "Add picture" is now in a note's ⋮ menu (and an icon in the note's card) instead of under the note's text.

### Removed

- The + on Someday's header in the Week view; new lists are added from Lists or Notes.

## [0.4.19] - 2026-11-26

### Added

- **Notes view.** The view switch has a third tab, Notes, where lists converted to notes live; Lists now shows task
  lists only.

### Changed

- On phones the Week / Lists / Notes switch is part of the header, stays at the top while you scroll and fills the
  width in equal thirds. Undo and Search sit next to it.
- The previous and next week arrows (and their shortcuts) are greyed out on Lists and Notes.

### Fixed

- On phones the month and week title no longer gets squeezed to a sliver when another week is shown.

## [0.4.18] - 2026-11-26

### Added

- **Week and Lists views.** A Week / Lists switch above the planner. Week shows the days and Someday; Lists gives your
  named lists the whole screen (as many columns as fit on desktop, stacked on phones). The planner opens on Week, and
  each device remembers the last choice.
- **Move to list.** The task ⋮ and right-click menu moves a task to Someday or any named list, so a task can go between
  a day and a list that is not on screen. "Tomorrow" and "Next week" move a list's task onto the week.

### Changed

- Named lists no longer show in the Week view; open Lists to see them.

## [0.4.17] - 2026-11-26

### Added

- **Pictures in notes.** A note (a list converted to a note) has "Add picture" for a photo or image file. Pictures are
  scaled down to at most 1600 pixels on their longest side, show at once from this device (offline too), and, when you
  are signed in, upload to your server in the background so your other devices show them. Up to 20 per note.
  Exports keep which pictures a note has but not the pictures themselves, so keep the storage volume backup in
  DEPLOY.md for them.

### Upgrade notes

- Adds the `note_images` table and the `someday_lists.images` column; pictures are stored under
  `storage/app/private/note-images`, on the `plainweek-storage` volume. The container runs the migrations on start.

## [0.4.16] - 2026-11-26

### Fixed

- Logging in, and other page changes made while a card is open, no longer bounce back to the previous page (a
  regression from the Back-closes-cards change in 0.4.11). Back still closes the open card.

## [0.4.15] - 2026-11-25

### Added

- **Turn a list into a note.** "Convert to note" in a named list's ⋮ menu replaces its tasks with free text you can
  write anything in: the tasks become lines of text (sub-tasks indented, completed ones under "Completed"), and Undo
  brings them back. "Convert to tasks" turns each line back into a task. Notes sync across devices, are kept in
  exports, and "Copy all tasks" copies the note's text.

### Upgrade notes

- Adds a database column (`someday_lists.note`). The container runs the migration on start.

## [0.4.14] - 2026-11-25

### Added

- **Archive a named list.** "Archive list" in a list's ⋮ menu hides a parked list from the planner and keeps its tasks.
  Someday's header gets an archive button while any list is archived; it shows the archived lists, opens each one's
  card and restores them. Archiving syncs across devices and is kept in exports. Search still finds their tasks.

### Upgrade notes

- Adds a database column (`someday_lists.archived`). The container runs the migration on start; take the usual
  backup first (DEPLOY.md cautious path).

## [0.4.13] - 2026-11-25

### Added

- **Search all tasks.** The search button in the header (or `/` on desktop) finds tasks by their text, notes or
  sub-tasks in every day, Someday and named list, collapsed lists included. It searches this device's copy, so it works
  offline. Pick a result, or press Enter for the first one, to open its task card. A repeating task shows once and opens
  its next occurrence.

## [0.4.12] - 2026-11-25

### Added

- **Collapse Someday lists.** The chevron on a Someday or named list header collapses it into a chip with its name and
  open-task count (for example "Shed · 7"), in the list's title color, after the expanded lists. A collapsed list gives
  its grid space back. Tap the chip to open the list card, or its chevron to expand the list. Remembered per device.
- **Open-task counts.** Someday and every named list show how many open tasks they hold next to their name.
- **Overflow cue.** A list that runs past its cell on desktop fades out at the bottom (and at the top once scrolled), so
  hidden tasks are obvious. Taps and drops still reach the faded rows.
- **Compact rows.** Settings › Preferences › Compact rows makes task rows shorter and shows at most two lines per task in
  Someday and the named lists. Applies to this device only.

### Changed

- Days before today show their completed tasks folded under "Completed (n)"; tap it to show them. The fold resets when
  the planner reloads. Today and later days are unchanged.

## [0.4.11] - 2026-11-25

### Fixed

- **Back closes the open card.** On Android (installed app or browser) the back gesture or button, and the browser's
  Back elsewhere, closes the open card or dialog instead of leaving the planner. Closing a card with X or Esc does not
  leave an extra Back press behind.

## [0.4.10] - 2026-11-25

### Added

- **Add sub-tasks and Copy text in the task menu.** The task's ⋮ and right-click menu open the task card from "Add
  sub-tasks" and copy the task's text with "Copy text".
- **Copy all tasks.** A named list's ⋮ menu and every list card copy the list's tasks as plain text: open tasks one per
  line with their sub-tasks indented under them (`  - text`, done ones marked ✓), then the completed tasks under
  "Completed".
- Tasks with sub-tasks show a small checklist marker with how many are done (for example 1/3).

### Changed

- **Tap a task's text to edit it in place.** A single tap or click puts the caret where you tapped; Enter or tapping
  away saves and Esc cancels. Double tap or double click opens the task card. Drag and swipe work as before.

## [0.4.9] - 2026-11-23

### Fixed

- Someday list title colors stay visible after sync and appear on other signed-in devices.

## [0.4.8] - 2026-11-22

### Added

- **Someday list title colors.** Choose a task palette color for each named Someday list from its overflow menu.
  The color appears in the planner and list card, syncs across devices, and is kept in exports.

## [0.4.7] - 2026-11-22

### Changed

- Completed task rows now follow your finger during a swipe, slide away when deleted, and slide back when the
  swipe is cancelled.

## [0.4.6] - 2026-11-22

### Added

- **Swipe to delete a completed task.** On touch screens, swipe a completed task toward the start of its row to delete
  it individually. Undo restores it, and swiping a recurring task leaves the rest of the series intact.

## [0.4.5] - 2026-11-22

### Removed

- Removed the inline delete X from completed tasks in day and Someday lists, including list cards. The task
  menu still offers Delete, and Someday lists still offer Clear completed.

## [0.4.4] - 2026-11-22

### Added

- **Clear completed in Someday lists.** Clear the completed tasks shown in a Someday list from its column or list
  card. A single Undo restores the cleared tasks.

## [0.4.3] - 2026-11-22

The first numbered Docker release of the SkimmedBeans fork, including the changes below.

### Added

- **Named Someday lists.** Someday can hold named lists: a "New list" button in the Someday header adds one,
  and each named list's header has a menu to rename it or delete it (its tasks move to Someday). Named lists
  stand as their own ruled columns after Someday, each with its name, and a task can be typed into, dropped
  into or moved into any of them; the keyboard cursor walks past Someday through the named lists in column
  order.
- **Clear done tasks in one click.** A ticked task shows an × just left of its tick that deletes it (a repeating
  task still asks "this one or all"), with the usual "Undo" toast. Handy for done Someday tasks, which otherwise stay
  until their week is over.
- **Undo delete in the header.** An undo button next to the account button restores the last deleted task, newest
  first, even after its toast has gone (up to 20, until the page reloads). It refuses, and says so, when the task was
  changed or restored since.
- **Completed subtasks section.** In a task, ticked subtasks move to a "Completed" section below the open ones;
  unticking one puts it back in its place.
- **Reorder named lists.** A named list's menu has Move left and Move right (Move up and Move down on phones); the
  order syncs across devices, and the keyboard cursor follows it. New lists are added at the end.
- **Completed section in every list.** In days, Someday and named lists, ticked tasks move below the open ones under a
  "Completed (n)" label; unticking one puts it back in its place. Only the view changes, not the stored order.
- **Named lists in export and import.** The export file now carries the named lists, and import accepts them:
  lists keep their names, get fresh ids and columns on this device, and a task whose list is missing from the
  file lands in Someday. Import files without lists still import.
- **Log in with your identity provider (OIDC).** Self-hosted instances can let users log in with an existing account at
  an OpenID Connect IdP (Pocket ID, Authentik, Keycloak...) by setting `OIDC_ISSUER`, `OIDC_CLIENT_ID` and
  `OIDC_CLIENT_SECRET` (redirect URI `APP_URL/auth/oidc/callback`); `OIDC_LABEL` sets the button text. Existing accounts
  are linked by email only when the IdP has verified it, new accounts are created while sign-up is open, and two-factor
  still applies. Accounts created this way have no password: they confirm sensitive settings by logging in at the IdP
  again, and can set a password in Settings › Security. `OIDC_ONLY=true` makes the IdP the only way in, and
  `OIDC_ENABLED=false` turns it off (off by default in SaaS mode). See docs/self-hosting.md.
- **Drag to reorder named lists.** A named Someday list can be dragged by its header (left/right on desktop,
  up/down on phones) to move it among the named lists; the base Someday column stays first and is not draggable.
  Keyboard and screen-reader users drag it the same way as a task row, and the order persists and syncs like the
  menu moves.
- **List card for every list.** Clicking a day's, Someday's or a named list's header opens a card with the list's
  full task list — add, complete, delete and reorder tasks in the card, exactly as on the page. The card scrolls for
  long lists, and closing it returns focus to the opened header (the day and Someday headers are now buttons). A named
  list's card keeps the rename and delete on top (the same confirm as the list menu, its tasks move to Someday); the
  ⋮ menu keeps working in parallel, and a list deleted while the card is open closes it.

### Changed

- **Weekday first in day headers.** Each day's header shows the weekday in bold at the start and the date, muted, at
  the end.
- **Someday as wide as a day.** In every desktop window shape the Someday column is now exactly one track wide, the
  same as a day's column (it spanned up to three tracks before). The shapes re-derived around it: wide windows keep
  Monday to Friday on top with Saturday, Sunday and Someday below, near square ones the 4x2 grid, tall ones a 2x4
  grid.
- **New-task row above the Completed section.** In every list, the empty new-task row now sits between the open and
  done tasks, just above the "Completed (n)" label, so a new task is always added to the open group; the keyboard
  cursor stops there between the open and done tasks.

## [0.4.2] - 2026-11-20

### Added

- **Today button.** When the planner shows another week, a "Today" pill next to the week number brings you back to the
  current week (same as pressing `t`). On phones, opening the planner (or going back to the current week) scrolls
  straight to today instead of starting on Monday.

## [0.4.1] - 2026-11-20

### Added

- **Translations.** Every text of the app can now be translated. Plain Week still ships in English, and self-hosted
  instances can add languages or reword English by dropping one JSON file per language into
  `/app/storage/translations` (`TRANSLATIONS_PATH`); the server's messages, emails and push notifications use the same
  files. The app follows the browser's language, and when the instance offers more than English, **Settings ›
  Preferences** has a Language picker that applies to all your devices. Translations keep working offline.
  `APP_LOCALE` sets the language for browsers that ask for none the instance offers.
- **Close sign-up on private instances.** `REGISTRATION_ENABLED=false` turns off sign-up: the sign-up page answers `404`,
  the login page has no "Sign up" link and the planner's "Sync your week" leads to the login page. Existing users log in
  and reset their password as before. A fresh instance with no users stays open until its first account is created.
- **A ⋮ button on task rows on touch screens.** It opens the task menu (colors, Tomorrow, Next week, Someday,
  Duplicate, Delete) that a right click opens on desktop.

### Changed

- **Moving tasks on a phone is easier** ([#85](https://github.com/victor-falcon/plain-week/issues/85)). Press and
  hold a task and it lifts at once; then move it, however long you held it. A long press no longer opens the task
  menu instead, and a little jitter while holding no longer turns the press into a scroll.

- **"Install mobile app" moved to the account menu.** It now sits right below "Send feedback" in the account menu
  (signed in or not) instead of in the planner header, which keeps the header for the week. It still shows the QR code
  of your Plain Week, and is left out on touch screens and on `localhost`.

## [0.4.0] - 2026-11-20

### Added

- **MCP connector: let AI agents manage your planner.** Plain Week is now an MCP server at `/mcp`, so an AI agent such
  as Claude can read and manage your planner. Agents can do what you do in the planner: read a range of days, Someday,
  one task or a search; create tasks in batches, edit, check off, change subtasks, move, duplicate, repeat, delete and
  restore them, move unfinished tasks to today, and export or import a backup. Their changes are made on the server
  and reach your browsers on their next sync.
- **Settings › Agents & apps.** The new settings page walks you through each client: add Plain Week to claude.ai or
  Claude Desktop as a custom connector and approve it on a Plain Week page (OAuth), or create a personal token for
  Claude Code and other headless agents; an "Apps" tab has the API URL, the Bearer header and the OAuth metadata. It
  lists your tokens and the agents and apps you connected, with when each was last used, so you can revoke them, and the
  agent activity log: what agents changed in your planner, newest first, with the agent, the time and a short summary
  such as "Created 3 tasks on Mon 23 Nov". Entries are kept for 90 days.
- **API for native apps.** `GET /api/v1/me` (the account and its plan, so an app can show the paywall) and
  `POST /api/v1/sync/push` + `GET /api/v1/sync/pull`, the exact web sync contract (`X-Sync-Format` and `X-Timezone`
  included) for Bearer tokens; in SaaS mode a planless account gets `402`. Apps use the same tokens as agents: they
  sign in with OAuth 2.1 and PKCE (redirecting to a loopback address or a `plainweek://` URL), or you paste a personal
  token. There is no email-and-password login for apps. Groundwork for the desktop and mobile apps (#98); the rate
  limits, the raw sync strings and the API tests build on #99 by @tuuuniSnowfield.
- **AI agents, announced.** The landing page shows what an AI agent can do with your planner, with an FAQ item, and
  signed-in users see a one-time "New" card that leads to Settings › Agents & apps (or to the plans without one).
- **Availability.** On plainweek.eu the connector and the app API need a paid plan. Self-hosted they are on by default,
  and the Docker image creates the key pair that signs tokens in its storage volume. `MCP_ENABLED=false` removes only
  `/mcp`: OAuth (`/oauth/*`, the `.well-known/oauth-*` metadata and client registration), the app API and Settings ›
  Agents & apps (without its MCP part) stay.

### Changed

- **Settings is a plain full-screen page.** The collapsible sidebar and the header bar around Settings are gone. A
  "Back to planner" button sits at the top and another at the end of the page, the sections are a column on desktop
  and a row that scrolls sideways on phones, and Send feedback, Repository, Documentation and Log out moved to the
  footer.

### Fixed

- **Rate-limited sync.** `/sync/push` and `/sync/pull` (and the API's) allow 120 requests a minute per account
  instead of being unlimited.

## [0.3.19] - 2026-11-19

### Security

- **PHP 8.5.13.** The Docker image pins FrankenPHP to the exact `php8.5.13` release, the 19 November PHP security
  release that fixes several critical bugs, among them a PHP-FPM request smuggling flaw (CVE-2026-129289).

## [0.3.18] - 2026-11-17

### Changed

- **The week fills the window.** On desktop the week takes all the room below the header, with no empty space under
  it, and picks its grid from the window's shape: Monday to Friday over the weekend and Someday on wide windows, four
  columns on near square ones, three on tall ones. Each day's ruled lines run to the bottom of its cell (click them to
  add a task, drop a task on them to put it last), and a day with more tasks than fit scrolls on its own.

## [0.3.17] - 2026-11-12

### Fixed

- **Evenly padded task pills.** A colored task pill has more room at its sides and a radius that fits its height, so a
  title that wraps no longer sits tight against the rounded corners, and a one-line pill stays a capsule.

## [0.3.16] - 2026-11-11

### Changed

- **Wider weekdays, wrapping titles.** Task titles wrap up to three lines instead of being cut off with "…"; the
  weekend and Someday move below Monday to Friday (Saturday, Sunday, then Someday as one list) so the weekdays get
  wider columns on desktop.

## [0.3.15] - 2026-11-08

### Added

- **Type a date first.** A new task that starts with a date in "DD MMM" form ("31 Dec Gym", "5 ene. Dentist") is
  created on that day, the next one to come, with the date taken out of the text, like a leading time. Months can be
  English or Spanish, short or full, and date and time combine in either order ("31 Dec 17:30 Gym"). A toast says
  where the task went when it leaves the list you typed in. The onboarding demo has a task that shows it.

### Changed

- **Deploy on release.** Once a release image is published, CI restarts the Coolify service so it pulls the new
  `latest`, when the `COOLIFY_URL`, `COOLIFY_TOKEN` and `COOLIFY_SERVICE_UUID` secrets are set. The self-hosting guide
  now notes that a plain Coolify restart keeps the cached image.

## [0.3.14] - 2026-11-07

### Added

- **Launch code and sold-out founder code.** A featured promotion code that is not free (e.g. `EARLY75`, 75% off) now
  gives Lifetime its "Launch −75%" badge on the landing card and the plan choice by itself, so the automatic launch
  coupon can be removed. The new `SAAS_SOLD_OUT_PROMOTION_CODE` (e.g. `FOUNDER20`) keeps a used-up code on the landing
  card's Lifetime plan, struck through with a "Sold out" badge and "Free for our first founders.", never copyable.

## [0.3.13] - 2026-11-06

### Added

- **Install the mobile app.** On desktop, "Install mobile app" in the header shows a QR code of your Plain Week and the
  steps to add it to your phone's home screen on iPhone (Safari) and Android (Chrome), where it opens like an app and
  works offline. It also shows up once by itself on your first visit from a computer.
- **Founder code on the landing.** While the promotion code in `SAAS_FEATURED_PROMOTION_CODE` (e.g. `FOUNDER20`) can
  still be used, the landing card shows Lifetime at its price with the code (free for the first founders, "Use code
  FOUNDER20"), the code copyable, and the plan choice after sign-up comes with the code already typed in and applied. Stripe is asked at most
  every 10 minutes, so once the code is used up, expired or deactivated the landing goes back to the usual prices on
  its own. How many uses are left is never shown.

## [0.3.12] - 2026-11-03

### Fixed

- **No more gaps in Someday.** Someday is now a single list, shown on desktop as three columns filled top to bottom and
  then left to right; empty rows always come after the last task, on phones too. Dragging anywhere in Someday
  reorders that one list, and `j` / `k` walk it across the columns. Existing tasks keep their order (column 1, then 2,
  then 3) with nothing to migrate, but they are re-flowed over the three columns: a column is no longer a group of
  its own.

## [0.3.11] - 2026-11-03

### Added

- **Clickable links in tasks.** Web links (`https://…`, `http://…`, `www.…`) in a task's title or notes open in a new
  tab. In the task dialog they show as links until you click elsewhere in the text to edit it; in the week, a click
  on a link in a task opens the link instead of the task.
- **GitHub releases from tags.** Pushing a `vX.Y.Z` tag now also publishes its GitHub release, with that version's
  CHANGELOG section as the notes.

## [0.3.10] - 2026-11-03

### Added

- **A promo video.** `video/` is a Remotion project that tells Plain Week's story in about 35 seconds with pieces of
  the real UI (fast entry, the task dialog, drag and drop, repeats, offline, dark mode, self-hosting), over a
  soundtrack synthesized from code. It renders a landscape and a square MP4 and a short loop GIF; see
  `video/README.md`.

### Changed

- **Done Someday tasks are archived when their week is over.** A Someday task you complete stays there, ticked, for
  the rest of that week, and is gone from the following weeks; browse back to that week and it is still there, done.
  Nothing is deleted: undoing the task brings it back.
- **A README for first-time visitors.** It opens with a short pitch, the promo loop and three ways to get started
  (plainweek.eu with no sign-up, one `docker run` line, the Coolify template), links to machine translations in eight
  languages through zdoc.app, and points to GitHub Discussions for ideas and feedback. Development and self-hosting
  details moved further down.
- **A GitHub social preview.** `bun scripts/marketing-images.ts` also renders `docs/images/social-preview.png`
  (1280×640), with a crop of the real week view, for the repository's social preview.

### Fixed

- **Legacy time zone aliases.** A time zone a browser reports as a legacy alias, such as `Asia/Calcutta`, is stored
  again under its canonical name (`Asia/Kolkata`), even on servers whose tzdata no longer ships the alias, so its
  notifications and calendar events use the right local time. UTC offsets and abbreviations are still ignored. The
  PHP `intl` extension is now a declared requirement (the Docker image already has it).

## [0.3.9] - 2026-11-02

### Added

- **A welcome note on plainweek.eu.** The first time an account gets a plan (weekly or lifetime), it gets one short,
  plain email from Víctor, in Spanish or English, asking what you used to plan your week before and what made you try
  Plain Week. Replying reaches him directly. Self-hosted instances never send it.

### Fixed

- **Email from Coolify and Docker Compose.** The Coolify template and `deploy/docker-compose.yml` now pass the SMTP
  settings (`MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_SCHEME`, `MAIL_FROM_ADDRESS`,
  `MAIL_FROM_NAME`), so an instance can actually send verification and password reset emails. The self-hosting guide
  has an example with Resend.

## [0.3.8] - 2026-11-02

### Added

- **Send feedback.** The account menu (also for guests in the planner) and the settings sidebar have a "Send feedback"
  link. On plainweek.eu it opens an email to the contact address (`SAAS_CONTACT_EMAIL`); on a self-hosted instance it
  opens the project's GitHub Discussions.
- **"How did you hear about Plain Week?"** The sign-up card on plainweek.eu asks, optionally, where you found Plain
  Week (X, Substack, Reddit, Hacker News, a friend or other). Self-hosted instances don't ask.
- **Account language.** New accounts remember whether their browser prefers Spanish or English, for emails in that
  language later on.

### Changed

- **README.** It now says plainly that Plain Week is free and open source with every feature, and points to
  [plainweek.eu](https://plainweek.eu) for anyone who'd rather not run a server. Sync there is a paid plan.

## [0.3.7] - 2026-10-31

### Changed

- **One morning notification for the whole day.** At your morning time you now get a single notification listing the
  day's tasks that have no time and aren't done yet ("3 tasks today: Buy bread · Call mom · Gym"), instead of one per
  task. With a single task it still shows that task and opens it. Phones that are asleep at that time now have four
  hours to receive it instead of one, so it no longer gets lost; reminders before timed tasks are unchanged.

## [0.3.6] - 2026-10-30

### Changed

- **Morning notifications are for tasks without a time.** At your morning time (08:00 by default, in your time zone)
  you get one notification for each task of the day that has no time and isn't done yet. A task with a time no longer
  gets one in the morning: its reminder 5 minutes before it starts is enough.
- **Longer Google Calendar events for timed tasks.** A task with a time now becomes a 20-minute event in Google
  Calendar instead of a 15-minute one. Events already in the calendar get the new length on the next sync (at the
  latest the daily one), except those dated more than 30 days ago.

## [0.3.5] - 2026-10-29

### Fixed

- **Room between the time and a colored task.** A colored task with a time (or a repeat icon) no longer sits flush
  against it: a small gap now separates them.

## [0.3.4] - 2026-10-28

### Changed

- **A quieter weekend.** Saturday and Sunday headers use softer grey text and a lighter rule, so the weekend stands
  apart from the work week at a glance. When today falls on the weekend it keeps its usual highlight.

## [0.3.3] - 2026-10-27

### Fixed

- **Push notifications on Android.** They are sent with high urgency, so they arrive on time while the phone is idle
  instead of only when it wakes up or the app is opened.

## [0.3.2] - 2026-10-26

### Added

- **Google Calendar sync.** Settings › Integrations connects a Google account and creates a "Plain Week" calendar in
  it, where every dated task shows up as an event: all day, or 15 minutes at its time in your time zone, with 🎯 in the
  title (✅ once done), your notes and a link that opens the task. Recurring tasks get one event per occurrence for the
  next 60 days. Edits, moves and deletes follow within seconds of syncing, in the background; changes go one way (Plain
  Week → Google). The page shows when it last synced and the last problem, if any, and asks you to reconnect if Google
  stops accepting the access. Disconnecting deletes that calendar and revokes the access. Self-hosted instances turn it
  on with `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` (see docs/self-hosting.md); without them it stays hidden. It
  needs the queue worker and scheduler, which the Docker image already runs.
- **Push notifications.** Settings › Notifications turns them on per device: every morning (08:00 by default, at the
  time you choose there, in your time zone) one notification for each task planned that day that isn't done, and one 5
  minutes before a task with a time, recurring ones included. Opening one opens its task. Nothing is sent twice, and
  browsers that unsubscribed are forgotten. On iPhone and iPad they work in the app added to the Home Screen
  (iOS 16.4+). Self-hosted instances turn them on with `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT` (see
  docs/self-hosting.md); without them they stay off and hidden.
- **Task links.** `/?task=<id>` opens the planner on that task's week with its dialog open, also for a task that only
  arrives with the first sync after the page loads (an unknown task is ignored). Closing the dialog drops `?task=` from
  the address. Calendar events and notifications link here.
- **Your time zone on the server.** Sync requests send the browser's time zone, and the server keeps it on the account
  so scheduled work can happen at your local time. Nothing to set.
- **Background work in the Docker image.** The container now runs the Laravel scheduler and a database queue worker
  next to the server, supervised and stopped together with it (`tini` is PID 1). No configuration needed; `composer dev`
  runs the scheduler too. Without Docker, add the scheduler to cron and run a queue worker (see docs/stack.md).
- **Google and push settings in the Coolify template.** `deploy/coolify/plain-week.yaml` lists `GOOGLE_CLIENT_ID`,
  `GOOGLE_CLIENT_SECRET`, `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and `VAPID_SUBJECT`, empty by default, so they can be
  set from Coolify's Environment Variables. Left empty, both features stay off.

## [0.3.1] - 2026-10-21

### Security

- **PHP 8.5.12.** The Docker image pins FrankenPHP to the exact `php8.5.12` release, which fixes two critical
  remote code execution bugs (GHSA-w8hw-w9fx-j79w and GHSA-6wmf-4rv5-p3rp), so a cached base image can't keep
  shipping the vulnerable build.

## [0.3.0] - 2026-10-17

### Added

- **Unfinished tasks move to today.** When the planner opens and when the day changes, tasks from earlier days that
  are not done move to the end of today, in the order they had, subtasks included. Recurring and Someday tasks stay
  where they are. On by default; turn it off in the new Settings › Preferences page (stored per device; guests always
  get it).

### Changed

- **Enter opens a task; `o` is gone.** Enter opens the task under the cursor (or the mouse) and starts typing on an
  empty row, under the mouse too. Both rows hint `⏎`; `a` and `i` still start a new task.
- **A quieter keyboard cursor.** The cursor's row gets a faint full-row tint and a 2px bar on its start edge (mirrored
  in RTL) instead of a rounded box with a ring; a focused task shows the same bar. Mouse hover shows only the hint.

### Removed

- **The "? Keyboard shortcuts" button at the end of the planner.** The account menu item and the `?` key open the
  shortcuts dialog.

### Fixed

- **The planner moves on to the new day without a reload.** It used to stay on yesterday after midnight when the laptop
  had slept or the tab never became hidden. It now also checks the date on focus, on wake, when coming back online and
  every 30 seconds, and if the current week was on screen it follows into the new week.
- **Sync heals by itself.** A failed sync is retried on its own, with exponential backoff and jitter (2 s up to 5 min,
  honouring `Retry-After`), and at once when the device comes back online, the window gets focus or the tab is shown
  again. Server hiccups read as "Syncing…" and only turn red once they have lasted 2 minutes; "Retry sync" still runs at
  once and resets the backoff. A `402` still pauses sync until the plan changes.
- **A bad connection never makes anything hang.** Every sync request gives up after 20 s (it used to be 30 s, and a
  stuck request could hold the cross-tab sync lock), logout waits at most 10 s for pending changes before asking about
  them, and Settings › Data waits at most 3 s for a fresh sync. A retry while offline no longer flashes the dot green.
  The periodic pull only runs while the tab is visible.

## [0.2.0] - 2026-10-16

### Added

- **Keyboard shortcuts for the whole planner, vim style.** A keyboard cursor over the tasks (`h` / `j` / `k` / `l`,
  arrows, `g g` / `G`, Esc), task actions on it (`o` / Enter open, `x` / Space done, `J` / `K` reorder, `<` / `>`
  previous / next day, `w` next week, `s` Someday, `y` duplicate, `d d` / Delete delete, `m` menu, `a` / `i` new task),
  weeks (`H` / `L`, ← / →, `t`), `u` undo, `,` settings and a `?` dialog listing them all (also in the account menu).
  Mirrored in RTL, never while typing, with a dialog open or while dragging, and hidden from mouse users.
- **Key hints for mouse and trackpad users.** Hovering a task shows `o`, an empty row `a`; the header tooltips show
  `t`, `H` / `←` and `L` / `→`; the task menu and the task dialog's More menu show each item's key (which also picks
  the item while the menu is open); a quiet "? Keyboard shortcuts" button sits at the end of the planner. All read
  from the shortcut list, and never shown on touch screens. With no keyboard cursor, `o` and `a` act on the row under
  the mouse.
- **Task dialog keys.** With focus in the dialog but not in a text field: `d` date, `t` time, `r` repeat, `c` color,
  `m` More, `e` title, `n` notes, `a` add a subtask, `x` done, `>` next day, `w` next week, `s` Someday, `y`
  duplicate, Delete delete, Esc close. They show in the toolbar tooltips and in a "Task dialog" group of the `?`
  dialog. The date pickers open on the task's day, so the arrow keys pick a day at once.
- **`h` / `l` remember the row in each day.** Going back to a day puts the cursor on the row it left there.

### Changed

- **The "current week" shortcut is lowercase `t`.** Shortcuts are case-sensitive now; Shift+T no longer goes to the
  current week.

## [0.1.1] - 2026-10-16

### Changed

- **Landing self-hosting block.** "Prefer your own server?" drops the `docker run` command and the GitHub link and
  keeps a single "Self-hosting guide →" link to the self-hosting docs, opening in a new tab.

## [0.1.0] - 2026-10-16

### Added

- **SaaS mode (`SAAS_ENABLED`, off by default).** For the hosted service: accounts need a paid plan to sync, a Weekly
  subscription or a one-time Lifetime purchase (with an optional launch coupon), paid through Stripe Checkout with
  Stripe Tax (Laravel Cashier). An account without a plan sees a paywall and the sync API answers `402`; the client
  then stops syncing, keeps its local data and shows the paywall. Adds Settings › Billing (plan, renewal, Stripe
  portal, upgrade to lifetime), Terms of Service and Privacy Policy pages, Stripe webhooks (refunds revoke lifetime)
  and `php artisan plainweek:grant-lifetime`. Self-hosted instances are unchanged: free accounts, no billing, and the
  new routes are `404`. See [docs/saas.md](docs/saas.md).
- **Promotion codes (SaaS mode).** The plan choice has a "Have a code?" field: a code created in the Stripe Dashboard
  is checked for the chosen plan, shows the price it gives and replaces the launch coupon at Checkout. A 100% code on
  Lifetime makes a no-cost order (no card) that grants lifetime like a paid one.

- **Landing card (SaaS mode).** A guest's first visit shows a floating card over the planner (a bottom sheet on
  phones): what Plain Week is, product shots, the Weekly and Lifetime prices from Stripe (with the launch discount),
  self-hosting and a FAQ. "Start now" (or Esc) closes it for good on that device, "Log in" opens the log in card, and a
  plan picked there is preselected on the plan choice after signing up. Self-hosted instances never show it. The
  prices come from the new public `GET /billing/prices`.

### Changed

- **Sync status dot and "Sync your week".** The account avatar always shows a sync status dot at its corner: green
  synced, pulsing indigo syncing (no pulse with reduced motion), amber offline, red error (with "Retry sync" in the
  menu) and grey when a SaaS plan ended. Guests get a "Sync your week" pill to sign-up, with Log in in a small menu.

- **Log in, sign up and the plan choice float over the planner.** `/login`, `/register`, the password reset pages,
  email verification, two-factor and password confirmation are now floating cards over the dimmed planner (a bottom
  sheet on phones) instead of separate pages; closing one (close button or Esc) goes back to the planner. Sign-up asks
  for the password once (it can be shown). In SaaS mode sign-up is step 1 of 2 and `/plans` is step 2: Lifetime or
  Weekly as radio cards, the amount due today and "Continue to payment".

### Fixed

- **Logging out leaves nothing behind and shows the demo again.** Logout wipes every local table and flag, so the
  planner starts over like a first-time guest with the demo tasks. When sync finds the session gone (`401`, or a `419`
  confirmed by a `401`) or a guest page finds a signed-out user's data, the device is wiped the same way instead of
  keeping it visible, asking first if some changes never synced. Other open tabs reload into the guest state. A guest's own tasks are never wiped.

## [0.0.6] - 2026-10-16

### Added

- **Link previews.** Every page carries Open Graph and X/Twitter card tags (title, description, a 1200×630 image), so a
  shared link shows a card. URLs come from `APP_URL`, so self-hosted instances point at themselves; `APP_NOINDEX` only
  affects robots, not the previews.

### Changed

- **README.** A header image (light and dark), badges, a shorter pitch and a feature list that matches the current
  app, with fresh screenshots of the new logo, today's tint, the repeat options, the context menu and Settings › Data.
  The marketing images and the screenshots are generated by scripts (`bun scripts/marketing-images.ts`,
  `bun scripts/screenshots.ts`).
- **New logo: a single line drawing "pw".** One thick continuous line with round ends writes a lowercase "pw", the p's
  stem dropping below the baseline. It replaces the seven bars in the sidebar and on the auth pages. The browser tab
  shows it in white on a black rounded tile, and the installed app icons in white on black over a faint grid.

## [0.0.5] - 2026-10-16

### Changed

- **Today stands out.** Today's day, header and rows, now sits on a soft accent tint with rounded top corners, so it is
  easy to spot at a glance. Its weekday label is a touch darker to keep its contrast on the tint.

### Fixed

- In dark mode, hovering a task no longer draws a gray box behind it.

## [0.0.4] - 2026-10-15

### Added

- **Repeat every N days.** The repeat picker has a "Daily" option with a number of days from 1 to 365 ("Every day",
  "Every 21 days"), counted from the task's date. Like the other rules it can end on a date, and single occurrences can
  be changed, moved or deleted, or the rule changed for this and all future occurrences. Export and import carry it.

### Changed

- **New logo, favicon and app icons.** The Laravel starter-kit mark is replaced by Plain Week's own: seven bars for the
  days of the week, Monday to Friday in ink and the weekend in indigo. It shows in the sidebar, the auth pages, the
  browser tab (with a dark variant) and the installed app icons.
- **Narrower task context menu.** Its nine color swatches sit in two rows of five and four, like the task dialog's color
  picker, so the menu is as wide as that grid instead of one long row.
- Sync requests send `X-Sync-Format: 2`. Clients without it (v0.0.3 and older) receive "every N days" series as
  deleted, since they cannot show them, and cannot overwrite them; after updating, a client pulls everything once to
  get them back.

## [0.0.3] - 2026-10-15

### Added

- **Guest onboarding.** A first-time guest finds a few demo tasks in the current week that show how the planner works.
  They stay on the device: the untouched ones are dropped when the guest creates an account or logs in, the ones the
  guest changed are kept and synced. They never come back once seeded.
- **Export and import** in Settings › Data (registered users). "Export data" downloads all your tasks, recurring ones
  included, as a JSON backup (`plain-week-export-YYYY-MM-DD.json`). "Import data…" previews a backup and adds its tasks
  next to the ones you have, leaving those unchanged. Both run in the browser on your local data; imported tasks sync
  like any other change.
- **Docker image.** `ghcr.io/victor-falcon/plain-week` (amd64 and arm64): one FrankenPHP container on port 8080 running
  as a non-root user, with SQLite on the `/app/storage` volume. It migrates on start, refuses to start without a valid
  `APP_KEY` and trusts the reverse proxy's forwarded headers. CI publishes `X.Y.Z`, `X.Y` and `latest` on release tags
  and `edge` on `main`.
- **Coolify one-click template** (`deploy/coolify/plain-week.yaml`), a `docker-compose.yml` example and a self-hosting
  guide (`docs/self-hosting.md`).
- **`APP_NOINDEX`.** When `true`, every response carries `X-Robots-Tag: noindex, nofollow`, the page has a robots meta
  tag and `/robots.txt` disallows all crawlers.

### Changed

- `/robots.txt` is served by the app instead of a static file (same content unless `APP_NOINDEX` is on).
- The guest "save your tasks" button uses a cloud upload icon instead of a download icon.

## [0.0.2] - 2026-10-15

### Added

- **Recurring tasks.** Repeat a task weekly on any weekdays or monthly on a day (the last day in shorter months), with
  an optional end date, from the new Repeat button in the task dialog. Recurring tasks show a repeat icon with the rule
  in a tooltip. Changing one asks "Only this task" or "This and all future" (once per dialog for typing), and so does
  changing its repeat from any but the first occurrence ("Only this task" starts a series of its own); completing or
  moving one only ever affects that one.
- **Undo for quick moves.** Tomorrow, Next week and Someday, from the context menu or the task dialog, say where the
  task went ("Moved to Tue 13 Oct.") with an Undo.
- **Recurring tasks: sync.** Tasks carry `recurrence`, `series_id` and `occurrence_date`, validated and synced by the
  server so recurring tasks and their per-day changes reach every device.
- **Task context menu.** Right click a task (or press Shift+F10 / the context menu key on it) to change its color, move
  it to tomorrow, next week or Someday, duplicate it or delete it with undo. On touch screens, press and hold still to
  open it; press, hold and move still drags the task.

## [0.0.1] - 2026-10-15

The first release: a minimal, offline-first weekly planner you can use as a guest or with an account that syncs
between devices.

### Added

- **Week view.** Monday to Friday side by side, Saturday stacked over Sunday, and three Someday columns below for
  everything without a date. ISO week number in the header, today highlighted, a single-column layout on phones.
- **Fast task entry.** Type in any empty row and press Enter to keep going. A leading time becomes the task's time
  ("17:30 Gym"); timed tasks are listed first in their day.
- **Complete and reopen tasks** from the row's check button.
- **Task dialog.** Edit the title, date (calendar), time, color (nine colors), plain-text notes and subtasks. Move a
  task to tomorrow, next week or Someday, duplicate it, or delete it with undo. Everything saves as you type.
- **Drag and drop.** Reorder tasks within a day, move them across days and Someday columns, or drop them on the screen
  edges to move them to the previous or next week. Works with mouse, touch (long press) and keyboard.
- **Keyboard shortcuts.** ← / → for the previous and next week (mirrored in RTL), T for the current week; clicking the
  title also returns to today.
- **Offline-first.** Tasks live in the browser (IndexedDB). The app renders and every action applies instantly without
  waiting for the network.
- **Installable PWA.** A service worker keeps the app shell available offline after the first visit, with an "Update
  available" prompt on new deploys.
- **Accounts and sync.** Use it as a guest with no account. Register to sync between devices: guest work is uploaded,
  changes sync in the background (last write wins), and logging out wipes the local copy. Login, registration, password
  reset, optional email verification, two-factor authentication and passkeys via Laravel Fortify.
- **Look and feel.** shadcn/ui (radix-luma, stone, Inter), light and dark mode, RTL support.
- **Self-hostable.** A plain Laravel 13 app with SQLite and no external services; email verification never blocks the
  app, so an instance without mail works.
- **Documentation** for contributors and coding agents in `docs/` and `AGENTS.md`.

[Unreleased]: https://github.com/SkimmedBeans/plain-week/compare/v0.8.8...HEAD
[0.8.8]: https://github.com/SkimmedBeans/plain-week/compare/v0.8.7...v0.8.8
[0.8.7]: https://github.com/SkimmedBeans/plain-week/compare/v0.8.6...v0.8.7
[0.8.6]: https://github.com/SkimmedBeans/plain-week/compare/v0.8.5...v0.8.6
[0.8.5]: https://github.com/SkimmedBeans/plain-week/compare/v0.8.4...v0.8.5
[0.8.4]: https://github.com/SkimmedBeans/plain-week/compare/v0.8.3...v0.8.4
[0.8.3]: https://github.com/SkimmedBeans/plain-week/compare/v0.8.2...v0.8.3
[0.8.2]: https://github.com/SkimmedBeans/plain-week/compare/v0.8.1...v0.8.2
[0.8.1]: https://github.com/SkimmedBeans/plain-week/compare/v0.8.0...v0.8.1
[0.8.0]: https://github.com/SkimmedBeans/plain-week/compare/v0.7.0...v0.8.0
[0.7.0]: https://github.com/SkimmedBeans/plain-week/compare/v0.6.0...v0.7.0
[0.6.0]: https://github.com/SkimmedBeans/plain-week/compare/v0.5.2...v0.6.0
[0.5.2]: https://github.com/SkimmedBeans/plain-week/compare/v0.5.1...v0.5.2
[0.5.1]: https://github.com/SkimmedBeans/plain-week/compare/v0.5.0...v0.5.1
[0.5.0]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.53...v0.5.0
[0.4.53]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.52...v0.4.53
[0.4.52]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.51...v0.4.52
[0.4.51]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.50...v0.4.51
[0.4.50]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.49...v0.4.50
[0.4.49]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.48...v0.4.49
[0.4.48]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.47...v0.4.48
[0.4.47]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.46...v0.4.47
[0.4.46]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.45...v0.4.46
[0.4.45]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.44...v0.4.45
[0.4.44]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.43...v0.4.44
[0.4.43]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.42...v0.4.43
[0.4.42]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.41...v0.4.42
[0.4.41]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.40...v0.4.41
[0.4.40]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.39...v0.4.40
[0.4.39]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.38...v0.4.39
[0.4.38]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.37...v0.4.38
[0.4.37]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.36...v0.4.37
[0.4.36]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.35...v0.4.36
[0.4.35]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.34...v0.4.35
[0.4.34]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.33...v0.4.34
[0.4.33]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.32...v0.4.33
[0.4.32]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.31...v0.4.32
[0.4.31]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.30...v0.4.31
[0.4.30]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.29...v0.4.30
[0.4.29]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.28...v0.4.29
[0.4.28]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.27...v0.4.28
[0.4.27]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.26...v0.4.27
[0.4.26]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.25...v0.4.26
[0.4.25]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.24...v0.4.25
[0.4.24]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.23...v0.4.24
[0.4.23]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.22...v0.4.23
[0.4.22]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.21...v0.4.22
[0.4.21]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.20...v0.4.21
[0.4.20]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.19...v0.4.20
[0.4.19]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.18...v0.4.19
[0.4.18]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.17...v0.4.18
[0.4.17]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.16...v0.4.17
[0.4.16]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.15...v0.4.16
[0.4.15]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.14...v0.4.15
[0.4.14]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.13...v0.4.14
[0.4.13]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.12...v0.4.13
[0.4.12]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.11...v0.4.12
[0.4.11]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.10...v0.4.11
[0.4.10]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.9...v0.4.10
[0.4.9]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.8...v0.4.9
[0.4.8]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.7...v0.4.8
[0.4.7]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.6...v0.4.7
[0.4.6]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.5...v0.4.6
[0.4.5]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.4...v0.4.5
[0.4.4]: https://github.com/SkimmedBeans/plain-week/compare/v0.4.3...v0.4.4
[0.4.3]: https://github.com/SkimmedBeans/plain-week/compare/victor-falcon:plain-week:v0.4.2...SkimmedBeans:plain-week:v0.4.3
[0.4.2]: https://github.com/victor-falcon/plain-week/compare/v0.4.1...v0.4.2
[0.4.1]: https://github.com/victor-falcon/plain-week/compare/v0.4.0...v0.4.1
[0.4.0]: https://github.com/victor-falcon/plain-week/compare/v0.3.19...v0.4.0
[0.3.19]: https://github.com/victor-falcon/plain-week/compare/v0.3.18...v0.3.19
[0.3.18]: https://github.com/victor-falcon/plain-week/compare/v0.3.17...v0.3.18
[0.3.17]: https://github.com/victor-falcon/plain-week/compare/v0.3.16...v0.3.17
[0.3.16]: https://github.com/victor-falcon/plain-week/compare/v0.3.15...v0.3.16
[0.3.15]: https://github.com/victor-falcon/plain-week/compare/v0.3.14...v0.3.15
[0.3.14]: https://github.com/victor-falcon/plain-week/compare/v0.3.13...v0.3.14
[0.3.13]: https://github.com/victor-falcon/plain-week/compare/v0.3.12...v0.3.13
[0.3.12]: https://github.com/victor-falcon/plain-week/compare/v0.3.11...v0.3.12
[0.3.11]: https://github.com/victor-falcon/plain-week/compare/v0.3.10...v0.3.11
[0.3.10]: https://github.com/victor-falcon/plain-week/compare/v0.3.9...v0.3.10
[0.3.9]: https://github.com/victor-falcon/plain-week/compare/v0.3.8...v0.3.9
[0.3.8]: https://github.com/victor-falcon/plain-week/compare/v0.3.7...v0.3.8
[0.3.7]: https://github.com/victor-falcon/plain-week/compare/v0.3.6...v0.3.7
[0.3.6]: https://github.com/victor-falcon/plain-week/compare/v0.3.5...v0.3.6
[0.3.5]: https://github.com/victor-falcon/plain-week/compare/v0.3.4...v0.3.5
[0.3.4]: https://github.com/victor-falcon/plain-week/compare/v0.3.3...v0.3.4
[0.3.3]: https://github.com/victor-falcon/plain-week/compare/v0.3.2...v0.3.3
[0.3.2]: https://github.com/victor-falcon/plain-week/compare/v0.3.1...v0.3.2
[0.3.1]: https://github.com/victor-falcon/plain-week/compare/v0.3.0...v0.3.1
[0.3.0]: https://github.com/victor-falcon/plain-week/compare/v0.2.0...v0.3.0
[0.2.0]: https://github.com/victor-falcon/plain-week/compare/v0.1.1...v0.2.0
[0.1.1]: https://github.com/victor-falcon/plain-week/compare/v0.1.0...v0.1.1
[0.1.0]: https://github.com/victor-falcon/plain-week/compare/v0.0.6...v0.1.0
[0.0.6]: https://github.com/victor-falcon/plain-week/compare/v0.0.5...v0.0.6
[0.0.5]: https://github.com/victor-falcon/plain-week/compare/v0.0.4...v0.0.5
[0.0.4]: https://github.com/victor-falcon/plain-week/compare/v0.0.3...v0.0.4
[0.0.3]: https://github.com/victor-falcon/plain-week/compare/v0.0.2...v0.0.3
[0.0.2]: https://github.com/victor-falcon/plain-week/compare/v0.0.1...v0.0.2
[0.0.1]: https://github.com/victor-falcon/plain-week/releases/tag/v0.0.1
