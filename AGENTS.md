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
  which are enabled; `add_connector` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Humanoid tracker rules
- Data lives in Lovable Cloud tables parts, plan_steps, joints, owner-only RLS; the browser client reads them directly (session is client-side), so no server functions are needed.
- AuthGate in __root wraps every page and seeds a new account from src/lib/seed.ts; keep starting content there.
- Torque and budget math stay pure in src/lib/calc.ts with tests in src/test/calc.test.ts.
- PDF export uses jspdf loaded with a dynamic import in the browser only.
- App is dark-only (html class "dark"); tokens in src/styles.css.
- Mobile-first: phones get a bottom tab bar + "More" sheet and card layouts; tables appear from md up via CSS breakpoints only (no JS width checks, avoids hydration flicker).
- Mutations in src/lib/data.ts are optimistic with rollback + toast; the header SaveStatus reads useIsMutating, so keep all writes going through those hooks.
- Tap targets are 44px on phones (fieldCls/selectCls in AppShell); numeric inputs set inputMode.
- Seeding is idempotent: unique keys (user_id+title/item/name) plus upsert ignoreDuplicates, because the auth effect can fire twice.
