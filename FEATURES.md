# pnkt-web — Feature map

Everything the original mockup (`../ticket-details.html`) does from a frontend perspective,
where it lives in the Vue app, and what backs it in `pnkt-api`.

Legend — **API**: persisted through `pnkt-api` · **UI**: frontend-only behaviour · **Mock**: present
in the mockup but not wired to anything (kept as a placeholder).

## 1. Page & layout

| Feature | Details | Backing | Vue |
|---|---|---|---|
| Top bar | A dark bar across the top of every page, old Basecamp style: slate in the light theme, a shade below the page in the dark one. One link, "Boards" (highlighted while on the list); the day/night switch sits at its right end. | UI | `TopBar.vue` |
| Theme | Warm cream page, white cards with soft shadows, blue underlined title/links, green action buttons. CSS custom properties in `:root`. | UI | `assets/main.css` |
| 16-column grid | 1248px container, 24px gutters, 40px sides, 8px vertical rhythm. To Do = 6 cols, In Progress = 6, Done = 4. | UI | `assets/main.css` |
| Stable scrollbar | Scrollbar always reserved so expanding cards never shift layout; board scroll is locked while a ticket page is open (`html.locked`). | UI | `TicketPage.vue` |
| Day / night switch | Sun/moon pill fixed in the top-right corner, faded (45%) until hovered or focused, then it glows (warm for the sun, lavender for the moon). Light = the original theme; dark = Catppuccin Mocha. Remembered per browser, applied before first paint, colours ease over on switch. | UI | `ThemeSwitch.vue`, `useTheme.ts` |
| Responsive | Under 860px the columns stack in one column and the ticket page uses the full width. | UI | `assets/main.css` |

## 2. Board header

| Feature | Details | Backing | Vue |
|---|---|---|---|
| Board title | Large blue underlined title. | API `GET /api/boards/{id}` | `BoardHeader.vue` |
| Rename in place | Title is `contenteditable`; Enter commits (no line breaks), blur saves. Empty title reverts. | API `PATCH /api/boards/{id}` | `BoardHeader.vue` |
| Board description | The line under the title is the board's description, edited in place like the title: Enter saves, Esc puts the old text back, saving an empty line clears it (max 500 characters). With no description it shows a grey placeholder ("Add a short description of this board"). Replaces the mockup's fixed help text. | API `PATCH /api/boards/{id}` (`description`) | `BoardHeader.vue` |
| Board bootstrap | Opens the first board. With no board yet, `/` shows only a big (48px, bold, centred) input in the title's place, already focused, with the placeholder "Create a new board". Type the name and press Enter to create the board, which then replaces the screen; a "Press Enter to create it" hint fades in once something is typed, Esc clears, an empty name does nothing (max 255 characters). *(not in mockup — needed because the API starts empty)* | API `GET/POST /api/boards` | `NewBoard.vue`, `App.vue` |
| Boards list | `/boards` shows every board as a box (4 grid columns wide, one per row on small screens) with its name in blue, its description (2 lines at most) and "n to do · n in progress". Clicking a box opens that board. | API `GET /api/boards` (`todo_count`, `progress_count`) | `BoardList.vue` |
| Create a board | The last box on the boards list is a dashed ghost "+ New board" box, like the ghost ticket. Click it and it becomes a name input ("Name the new board"); Enter creates the board and opens it, Esc (or leaving it empty) puts the ghost back. An API error shows in red in the box and keeps the name. | API `POST /api/boards` | `BoardList.vue` |
| Board addresses | Each board has its own address (`/boards/3`); `/` opens the first board. A ticket (`/tickets/9`) opens on top of its own board, and "back to the board" returns to that board. An unknown board shows "This board doesn't exist" with a link to the list. | UI (vue-router) | `router.ts`, `App.vue`, `useBoard.ts` |

## 3. Columns

| Feature | Details | Backing | Vue |
|---|---|---|---|
| Three columns | To Do · In Progress · Done, each with a heading and a count pill (no rule under the heading). | API (board `columns`) | `BoardColumn.vue` |
| WIP limit | In Progress shows `n / 3`; over the limit the pill turns amber with a tooltip ("finish something first"). | API (`wip_limit`, `over_limit`) | `BoardColumn.vue` |
| Empty state | Dashed "Drop a ticket here" box (To Do shows the create card instead). | UI | `BoardColumn.vue` |
| Arrival order | A ticket moved into a column goes to the bottom. | API (ordered by `status_changed_at`) | — |
| Done shows last 3 | Only the 3 most recently completed tickets, plus a "Done archive (n) →" link. | UI · link is **Mock** | `BoardColumn.vue` |
| Backlog link | "Backlog" link at the bottom of To Do. | **Mock** | `BoardColumn.vue` |
| Drop target | Column highlights (yellow + green inset ring) while a ticket is dragged over it. | UI | `BoardColumn.vue` |

## 4. Ticket cards (To Do / In Progress)

| Feature | Details | Backing | Vue |
|---|---|---|---|
| Card content | Ticket ID (`TCK-001`), tag pill, title, description clamped to 2 lines, assignee avatar, time in column. | API | `TicketCard.vue` |
| AI badge | Robot icon + "AI" next to the ID for tickets created by AI. | API (`ai`) | `AiBadge.vue` |
| Time in column | `just now` / `5m` / `3h` / `2d`, tooltip "In To Do for 2d", refreshes every minute. | API (`status_changed_at`) + UI | `useNow.ts`, `format.ts` |
| Hover expand | After resting 1s on a card it grows (22px text, 8-line description, darker glow). Never while the cursor is on an action; leaving the action restarts the wait. | UI | `useHoverExpand.ts` |
| Hover lift | Card rises 2px with a bigger shadow. | UI | CSS |
| To Do action | "Start →" link moves to In Progress. | API `PUT /api/tickets/{id}/status` | `MoveControls.vue` |
| In Progress actions | Green ← / → buttons move back to To Do / on to Done. | API | `MoveControls.vue` |
| Drag & drop | Drag any card into another column to move it (semi-transparent while dragging). | API | `TicketCard.vue`, `BoardColumn.vue` |
| Click opens the ticket | Clicking a card (not its actions) opens its ticket page. | UI | `TicketCard.vue` |
| Create a ticket | A ghost ticket (dashed, with faint "Tag" and "Something to do…" placeholders) at the bottom of To Do. The placeholders are the real inputs (the tag autocompletes inline, see below): click or start typing and it becomes a real ticket with the owner and Cancel / Add ticket, quickly growing to the size of an expanded ticket (22px). Enter or "Add ticket" creates it and opens its ticket page with the description editor ready to type in, and "or create a new ticket" next to the back link. A missing title/tag (or an API error) shows a red label on the ticket's top edge that fades away after ~3s, and focuses the missing field. Cancel or Esc clears it back to a ghost; a draft stays real if you click away. | API `POST /api/boards/{id}/tickets` | `NewTicketCard.vue`, `App.vue` |

## 5. Done cards

| Feature | Details | Backing | Vue |
|---|---|---|---|
| Flat, muted design | Grey background, no lift, muted title/tag, no description. | UI | `DoneCard.vue` |
| Finished info | "Done on **Dec 1, 4:10 PM**", "2d ago · OC", grey avatar, tooltip with full date. | API (`status_changed_at`) | `DoneCard.vue` |
| Bring back | "← Bring back" link moves the ticket to In Progress. | API | `MoveControls.vue` |

## 6. Ticket page

| Feature | Details | Backing | Vue |
|---|---|---|---|
| A page on top of the board | Opening a ticket lays it on the board as a sheet of paper (Basecamp 3 style), with two more sheets peeking out underneath; the board stays faintly visible around it. Fades in and slides up. | UI | `TicketPage.vue` |
| Own address | Each ticket has its own URL (`/tickets/9`): back button, reload and shared links work. | UI (vue-router) | `router.ts` |
| Grid-aligned | The sheet spans the board's 16-column grid; its content sits on columns 2–15 (one empty cell each side), in a single column. Full width on small screens. | UI | `assets/main.css` |
| Tag autocomplete | No dropdown: while typing a tag, the rest of the first matching existing tag is filled in and selected inside the field, in that tag's spelling. Keep typing to ignore it, Tab or → to accept, Backspace to drop it. Used on the ghost ticket and the new ticket page. | UI (tags from the board) | `TagInput.vue` |
| Create another | After a ticket is created, the top line reads "← Back to the board or create a new ticket". The second link opens a blank sheet (`/tickets/new`) asking for the title and the tag; Enter / "Create ticket" creates it and continues to its page the same way, so tickets can be added one after another. | API `POST /api/boards/{id}/tickets` | `NewTicketPage.vue`, `TicketPage.vue` |
| Back to the board | A quiet "← Back to the board" link at the top left inside the sheet (Basecamp 3 style), Escape, or a click beside the sheet. The day/night switch stays usable. | UI | `TicketPage.vue` |
| Header | Ticket ID, tag and "Created by AI" badge. | API `GET /api/tickets/{id}` | `TicketPage.vue` |
| Title & meta | Large (48px) title, then one row of key facts at 20px: status pill + how long it has been in that column, "Assigned to" with the assignee's 44px avatar (name on hover), "Created" date. Tight spacing between sections. | API | `TicketPage.vue` |
| Description | Full text at 21px using the full content width, paragraph breaks kept. Click it (or "Add a description" when empty) to edit in a large box; Save or Ctrl/⌘+Enter saves, Cancel or Esc leaves the editor. Saving logs "edited the description". | API `PATCH /api/tickets/{id}` | `TicketPage.vue` |
| Delete | Discreet grey "Delete this ticket" link at the bottom of the page (turns red on hover). Asks inline before deleting; removes the ticket with its comments and history, then returns to the board. No permissions yet. | API `DELETE /api/tickets/{id}` | `TicketPage.vue` |
| Missing ticket | A deleted or unknown ticket shows "This ticket doesn't exist anymore" with a link back. | UI | `TicketPage.vue` |
| Tabs | "Comments" and "Audit & logs", each with a count; ARIA tablist; Comments selected on open. | UI | `TicketPage.vue` |

## 7. Comments

| Feature | Details | Backing | Vue |
|---|---|---|---|
| List | Avatar, name, date, text (safe — rendered as text, paragraph breaks kept). Oldest first. | API (`comments`) | `CommentsPanel.vue` |
| Empty state | "No comments yet. Be the first to add one." | UI | `CommentsPanel.vue` |
| Composer | Textarea + green "Add comment"; Ctrl/⌘ + Enter submits; blank text is ignored. | API `POST /api/tickets/{id}/comments` | `CommentsPanel.vue` |
| New highlight | A just-added comment flashes yellow. | UI | `CommentsPanel.vue` |
| Side effect | Adding a comment also adds a "left a comment" audit entry. | API | — |

## 8. Audit & logs

| Feature | Details | Backing | Vue |
|---|---|---|---|
| Timeline | Newest first, avatar (robot for AI), connecting line, "**OC** moved this ticket", change chip (`To Do → In Progress`), date. | API (`events`) | `AuditLog.vue` |
| Event types | created · added/changed the tag · renamed · edited the description · moved · left a comment. | API (`action`) | `format.ts` |
| New highlight | Entries created during this session flash yellow. | UI | `AuditLog.vue` |

## 9. People

| Feature | Details | Backing | Vue |
|---|---|---|---|
| Two members | **OC** (you) and the **AI assistant** (robot avatar). Tickets have an assignee, comments an author, audit entries an actor — all default to OC. The AI works through the API (`"actor": "AI"`, `"author": "AI"`, `"assignee": "AI"`). | API | `UserAvatar.vue` |
| Assignment | Changing the assignee logs "assigned" (`OC → AI`). Not editable in the UI yet. | API `PATCH /api/tickets/{id}` | — |

## Not carried over from the mockup

- Mock seed data (8 tickets, fake history, due-date changes, several people) — the API is the source of truth now.
- "Assigned to" changes and due dates — no backing fields in the API yet.

## Ideas for later

Edit tickets from the UI, the Done archive page, Backlog,
keyboard shortcuts (TCK-003), multiple boards, real users.
