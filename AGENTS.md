<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- Object detection runs only in the browser. Load `@tensorflow/tfjs` and `@tensorflow-models/coco-ssd` solely through the dynamic imports in `src/lib/vision/detector.ts`; a static import breaks SSR and the published worker.
- The camera screen is the `live` search param on `/`, entered only from a button press. Why: the phone's Back gesture must stop the camera, and browsers need a press to allow speech.
- Alert, priority and wording rules live in `src/lib/vision/speech.ts` as pure functions (`chooseAlert`, `describeScene`), covered by `src/test/speech.test.ts`. UI code never re-implements them.
- One dark theme; all colors are oklch tokens in `src/styles.css`. Hero 3D is CSS-only (no WebGL library) so the GPU stays free for detection.
- Keep the Start and Stop buttons very large and status text in `role="status"`: the app is used with screen readers.
