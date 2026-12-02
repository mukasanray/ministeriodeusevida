<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Keep public leaf routes, SiteShell and CSS tokens; recursive shared navigation uses accessible desktop menus and mobile groups without duplicating destinations.
- Use Lovable Cloud for all member data, requests and editable content, with owner-scoped RLS; browser storage is not a database.
- Pastoral operations require the separately assigned admin role and an aal2 session at both server and database boundaries; public registration never grants authority.
- Only configured public institutional values belong in site_settings; its public SELECT policy allowlists supported keys so future settings fail closed; sensitive requests use a validated, rate-limited server function and are never publicly selectable.
- Home-screen installability stays manifest-only; a separate push-only messaging worker never caches pages or private data.
- Read all metric-source pages under the pastoral user's RLS before calculating totals; API row caps must not silently distort membership or finance indicators.
- Translate stored enum and audit values through a shared display-label module; presentation changes must not alter stored values or permissions.
- Render the official wordmark as one shared image in SiteShell; never reconstruct its lettering with CSS fonts, so all pages preserve the supplied identity.
- Keep self-declared ministry and baptism information in an owner-scoped questionnaire, separate from confirmed membership and authority; this permits progressive registration without privilege escalation.
- Birthday calendar links contain only a generic recurring reminder, never member names or birth dates; this avoids transferring sensitive records to a third party.
- Keep period aggregation and hypothetical cell scenarios in separate pure modules; projections must never write membership metrics.
- Action-plan mutations use authenticated server functions plus pastoral RLS and audit triggers; editable plan fields remain durable in Cloud.
- Department visual settings contain only public symbol and semantic color choices in site_settings; all department displays share the same renderer.
- Financial verification changes are blocked for browser roles by a database trigger; manual accounting never proves provider settlement.
- Institutional content reuses content_items and public site_settings, with validated pastoral server functions; this preserves existing URLs and avoids competing content stores.
- Gallery videos reuse gallery rows with media_type; editorial files stay private with consent/publication-scoped signed reads and reference-safe cleanup.
- Keep submitted testimonies owner-scoped and publish a separate consent-checked projection; public readers must never receive private submission identities.
- Calendar recurrence and calendar links use a shared pure module with America/Sao_Paulo dates; undated events never offer registration or agenda creation.
- Catalog searches use bounded Worker-compatible functions; credentials stay server-only. Shared gospel themes combine terms and categories; ignore stale responses. Louvores uses official search and video embeds, not generic external search.
- Demonstration CRUD requires pastoral authorization before accessing isolated synthetic tables and its HttpOnly capability cookie; no demonstration endpoint reads or writes official membership records.
- Public communications reuse content_items with publication-consent validation, expiry policies and a unique active principal campaign; received unreviewed media remains nonpublic.
- Native pastoral video playback uses loaded metadata to size a shared player; original aspect ratios remain independent of the surrounding publication layout.
- Contribution pages show a centered reserved frame until the leadership publishes a validated official QR Code; a generic or simulated code is never presented as functional.
- Location controls share ChurchMapProvider and preserve the validated destination; external routes are secondary so navigation stays in the app.
- Published notice banners share a consent-aware selector and duplicated CSS track; empty data must not create fictional notices.
- Confirmed ministries, performed baptisms and attendance use separate pastoral-only tables and audited server mutations; self-declarations and registrations never count as confirmations.
- Pastoral report exports require AAL2 authorization and a database audit record before returning data; CSV formulas are neutralized and printed reports exclude surrounding page content.
- Deliver generated files through a shared click-time helper with delayed blob URL cleanup and optional mobile file sharing; browser requests are not proof that a file was saved.

- Pastoral authorization requires a separately provisioned protected pastoral identity matching the verified email in addition to the admin role and AAL2; absence fails closed.
- Profile photos live in an owner-scoped private bucket with short-lived signed URLs; provider metadata supplies display names, never authority.
- Install controls reuse manifest, native prompts and pure device guidance; resolve auth before clicks to preserve native user activation, serialize prompts, and confirm installation only via system events or standalone mode. No cache or fake links.
- Auth intent uses a private-path allowlist, never an access grant; keep the managed gate, one root session subscriber and a public recovery page.
- New passwords (signup, reset) go through server functions that re-run the shared passwordSchema before calling Auth; login never applies length rules so existing accounts keep working.
- Home media preserves assets, ratios and dates; videos never autoplay. HomeHighlights repositions the first image to loop without clones; keep pause and reduced motion.
- Weekly AI summaries use service-only aggregate RPCs behind managed cron auth, durable leases and circuit breakers; reads/resume require pastoral AAL2, and no personal records reach AI.
- Seven Errors uses one proportional scene coordinate system for art and hit targets; Coloring renders landscape before props and supports scrollable enlargement so small regions remain reachable without changing drawings; image-based sheets paint on a canvas layer under the untouched artwork, with flood fill bounded by dark lines in a pure module, so supplied art is never redrawn or distorted.
- Armor of God has 8 interactive elements: pixel-exact layers cut from one equipped master (each boot separate) over a base clipped to the master silhouette, plus a prayer element (prayer flag) with no armor layer; touch targets stay at least 44px.
- Quiz result inserts are service-only through a public server function that validates answer transcripts and computes scores; visitors retain account-free play without arbitrary database writes.
- Daily scripture uses a source-verified immutable collection and a date-seeded shuffle with a seven-day exclusion window; recalculate on local midnight/focus so all visitors share the day's passage without storage or AI-generated scripture.
- Weekly sermon polls are created once per São Paulo week by the idempotent ensure_weekly_sermon_poll RPC from pastor-approved active themes (least recently used first); live option swaps go through the pastoral replace RPC, which discards that option's votes, and finished polls stay immutable history.
- Service rotation uses immutable Cloud revisions and date-based occurrence identities; resolve each occurrence against its effective revision so future edits never rewrite past schedules. Pastoral saves are serialized and reject stale revisions.
- The donation launcher retains a sized layout anchor and follows the viewport after passing the sticky header; this preserves its initial position without constraining scrolling to the voting section.
- Quiz Show uses exact text codes, atomic state RPCs, frozen round questions and HttpOnly reconnection capabilities; this prevents ambiguous entry, duplicate scoring and identity takeover.
- An empty rotation renders an unpublished preview; nullable first-save revisions retain serialized concurrency.
- getPublicMinistry returns empty data on backend failure; a paused backend must not blank pages.
