# Portfolio status

Round 7 is on GitHub and Render deploys main. Review recordings and working files stay outside Git. The three case films remain on the existing Vercel media host.

Closing review · 14 December 2026

Contact — Set tarekemad73@gmail.com for the contact page, copy action, mail links and accessible label. Added the real address to clipboard and mailto checks.

1. Work — Snaps use the gesture’s starting row and keep the final category and preview aligned with the centered project. Long and short flicks, slow drags, momentum tails and repeated pushes passed the nine local replay checks. The hosted replay passed all nine checks as well.

2. About — Removed the negative overhang for chapters 02–05 without changing font sizes. Across 1920, 1024 and 390 px all 18 local chapter checks cleared the viewport and chapter rail. The Render Work recording now passes all nine gesture checks.

3. Cold entry — Count the server-rendered gate toward the animation, prefetch the two adjacent cases for keyboard navigation and avoid fetching all hidden cases. Five targeted tests passed without changing deadlines. About now passes all 18 checks on Render.

4. First hover — The five original cover thumbnails now travel with the Work page. SUBSC and UI/UX LAB keep their typographic cards. The production build and first-hover check passed. Render passed all 31 tests after the loading fix. All six sampled pages enabled ENTER within 1.56 s of DOM readiness, though one Render response took 9.30 s to deliver its first byte. The displayed contact address, both mail links and clipboard matched on Render.

5. Review archive — Linked 35 historical and current clips plus a 153-second timelapse. The evidence page includes the hosted test list, before and after recordings, Work data and cold visits. The final Render application run at ae31099 passed 31/31. All nine Work gestures aligned, both 352 px flicks settled in 78–82 ms and wheel tails settled in 295–320 ms. VIREX was visible at the first 40 ms hover check. Five of six fresh visits enabled ENTER within five seconds. About took 7.15 s including 5.36 s before the first byte. Owner review remains for physical input, lens, bloom and sound.

HOUSE OF HOR · Cut 240 frames from each end of the silent 24 fps walkthrough. The trimmed video runs 72.458333 s (1,739 frames). Decoded pixel checksums matched every retained original frame. Asset SHA-256 fbc71cfbcb36fd321b68ad80f8cb28532df3524308445e0a7338d5dce30e6cf8. The case now reads its duration directly from the film. The MP4 stays on the media host.

Home clock · Added Cairo time above the home navigation, aligned to each wall-clock second. Desktop and mobile checks in a Los Angeles browser saw four correct ticks each with zero movement in the clock, navigation or headline container. The clock disappears on Work.

Screensaver · Rewrote all 23 idle phrases as short, mixed-case JavaScript snippets in the site’s mono face. The existing slots, idle delays, beat and fade logic, camera, and particle layers are unchanged. The idle regression test now checks the visible snippets and typography.

Hosted checks · At f4f30db, both Render and Vercel displayed four consecutive Cairo seconds with zero measured layout movement on desktop and mobile. Home idle began after 45.007 s and 45.004 s respectively, with three initial rows, two further reveals and a moving background. Both hosts played the 72.458 s HOR cut. The complete isolated Render run passed 31/31 in 3 min 48 s after a concurrent recording run timed out in the privacy dialog test. The review archive now includes 40 recordings or historical slideshows plus a 168 s timelapse.

Strengthening · 15 December 2026

1. Lens and bloom · Applied radial displacement to the Work rows, increased curvature on display headings, added a highlight bloom pass and depth-dependent glows for near particles. Readable copy, media and chrome remain outside the lens. Baseline frames recorded on Render and the reference at 1920 × 959.

## Inner pages

1. Entry — Only the first Home entry in a tab requests ENTER. Other documents start with active content and no autoplay. Updated the old mandatory reload assertions and added a server HTML check for direct routes. The hosted Vercel baseline gated 20/20 visits, with 2.62–3.67 s on repeat navigations.

2. Covers — Prerendered matching stills under high-priority original images; VIREX and INK retain the full frame. Film posters are actual frames from VIREX (1.7 s), the HOR cut (7.5 s) and LUCÍR (76 s). Duration labels use measured lengths before metadata. No fictional screens for SUBSC or UI/UX LAB. Vercel entry spot check after 0398fba: Work 352 ms, About 140 ms, VIREX 274 ms warm; cold Work 7.25 s including 2.30 s TTFB.

3. Reading effects — About and case pages draw a static low-density field while reading and resume the moving field in idle. Work uses the smaller particle tier. Removed reading headline filters, scrambles and word-by-word fades. The native cursor handles reading text; controls retain their ring.

4. Work — One impulse per push with reverse jitter rejection and pointer capture cleanup. Added an index/grid choice, permanent preview, year and category, readable neighbours, independent preview space and phone thumbnails. SUBSC and UI/UX LAB use the existing project type treatments. Baseline Render replay passed 7/10.

5. About — Shared rail/kicker labels, separate Projects waypoint, progress from measured section bounds, compact continuous sections and space reserved above the footer. Four keyboard/touch disclosures link to real campaign, website, film and identity examples. Vercel 2468c52 replay passed 10/10, including four pushes 125 ms apart and inertia with reverse jitter.

6. Cases — Replaced static frames with a modal viewer, swipe/arrow browsing, zoom and focus return. A single custom playback bar supports seeking, sound and fullscreen. Added active chapter indicators and next-case shortcuts, limited reveal distance and reserved header/footer space on wide and narrow screens.

Hosted accessibility follow-up — The first phone audit caught a mismatch between the visible rail and its accessible names. Made the number/label separator visible. First focused Vercel run: 5/7; VIREX was also waiting for hydration, before any film interaction.

7. Navigation — Per-visit positions track About disclosures, Work grid/phase, case scroll and playback time. Paused film elements stay available for reuse across client-side navigation; cover originals can be cached between visits. Added a Back/Forward regression covering both pages, player identity and timestamp.

Hosted media checks — Vercel accessibility, gallery, entry and film passed. Two new checks initially clicked before hydration or sought while only metadata was loaded. After waiting for interactivity and playing the film before seeking, both passed, including Back/Forward, open service, same player and 2.25 s timestamp.

Hosted frame review — 34/34 Vercel tests passed at 670e402. Both recorded visits preserved VIREX playback without a second request on Forward. A slow first poster and a blank frame on the next mobile slide were visible despite those passes. Added small inline copies of each real image and poster and centred zoom.

Media follow-up — A recorded 390 px Vercel visit stalled after Play despite an HTTP 206; the 320 px and desktop runs succeeded. Trigger browser buffering when approaching the film or choosing its rail action. Lightbox now reuses the decoded gallery frame during original-size loading. At f98a04a, 18/20 repeat entries were under 1 s across both hosts, with two TTFB outliers.

Render first suite: 31/34. Home navigation and the social image each exceeded 40 s; ArrowLeft immediately after a chapter change exceeded 5 s. Bind keys during layout so there is no paint with the new heading before its shortcuts are active.

## Level-up

A1 · The first Home intro is interactive as soon as the client is ready and dismisses automatically. Enter or Escape skips it. A local flag suppresses repeat intros across tabs; arriving from inside the site also bypasses the gate. Music now starts only from Sound. Updated the gate and audio specifications to cover both paths. Baseline /missing → Work succeeded on both hosts; Render returned 503 for two initial phone visits. Hosted verification pending.

A1 hosted QA · Vercel 7/8 first pass. Holding the virtual clock also held Axe timers. The corrected check holds only page scripts for the intro scan, then reloads for keyboard and privacy. Passed in isolation on Vercel (3.4s).

A2 · Camera-linked syntax, typing file tabs, vector handles, floating tools and moving paths frame the headline. Added a Work CTA and three direct illustrated entrances. Breathe uses pointer capture with no selection, drag distance and cancel/blur cleanup. Motion pauses in idle and respects reduced motion.

A3 · Increased chrome contrast and type, removed navigation scramble and the delayed router callback, offset the cursor over actions and moved phone side controls into the footer. Not-found uses normal Link recovery, with a direct Work action.

A hosted review · Vercel desktop and Render 390×844 Home recorded; both returned 200, hold selected zero text. Offset the phone tab, corrected the INK reference number and use document navigation on 404 after the Vercel check remained on /missing at 800 ms. Added a destination assertion.

Owner correction · Home now has one Work action and rotating discipline tags. Removed the featured strip, project links and associated assets from the Home component.

Owner correction · First Home visit now waits for ENTER with a glowing name, code editor and skippable compile sequence. Enter starts the original credited Chillin Hard loop in the activation stack, tears the frame for 270 ms and staggers Home features. Inner pages stay direct. Reduced motion bypasses the tear, not the activation. Updated the audio and gate regressions.

Home input · A primary hold on the poster, text, navigation or background starts breathing; release, cancellation, window blur and visibility changes stop it. Keep short taps and keyboard actions, suppress long-press navigation and native selection.

Idle · The 23 existing phrases now type out over travelling file tabs, fading line numbers, syntax and vector paths. Preserve the 45/60-second triggers and slots. Wake immediately on mouse, keyboard, touch or other input.

B1 · Added a shared native-scroll reel: per-page moving world atmospheres, transform/opacity-only title/image/line motion, masked image parallax, and glow restored on About and case display type. Key handlers bind in layout before paint and transitions remain fast. Reduced-motion removes the transforms.

About · All seven project names and short briefs in Work order, no project links in the list. Reserve space for the labelled rail, portrait and code. Keep service examples expandable and focusable. Hosted verification follows the camera integration.

Camera · Wheel, keyboard and touch drive the same rightward camera. Content taller than the available frame has room to read, with rail anchors, native history and a vertical reduced-motion path. Keep unshipped review drafts out of the TypeScript build. Home recordings on Vercel desktop and Render 390×844 show Enter/tap activation, 279/287 ms tear, playing audio, no cards, hold/release, 45.16/45.09 s idle and no repeat gate.

SUBSC · Replaced the proposed 3D concept with six direct browser captures of subsc.tech, an unbroken 13-second store walkthrough, a matching poster and a live site link. No invented product imagery. Film served separately from Git.

UI/UX Lab · Labelled the source as HOUSE OF HOR, 2025, rather than presenting another client or inventing Figma screens. Four stills plus a 306-frame edit of the supplied showroom walkthrough show filters, comparison, payment and concierge. Require all seven decoded preview images in regression.

HOUSE OF HOR · Removed phone chrome from the walkthrough and stills. The existing 1,739-frame trim is retained (24 fps, 72.458 seconds, silent), recompressed for a 480 × 880 picture. Matched player dimensions to the source. Added a dedicated cover, poster, grid preview and four gallery views.

Work · A deliberate push needs a new burst or renewed acceleration; ignore tail noise and cap each drag. Keep the ring, previews and labels aligned. Larger previews use the fashion film for VIREX. A 3+4 desktop grid, touch thumbnails, dark scrollbar and per-visit card/scroll memory replace the empty grid slot. Hosted stress checks follow.

Contact · Put project choices under the headline with a scroll cue. Name, email, type, timing, budget and message compose a mailto draft, with a copyable fallback. No backend or fake submission. Kept direct copy, Instagram and privacy dialog.

LUCÍR · Replaced the monitor cover with fashion details from the supplied process footage. Seven perspective-corrected frame extracts, a Stories poster and eight playable chapter starts. Kept the full 126.458 s film. The extracts are limited by the original recording; no native collection exports were supplied.
