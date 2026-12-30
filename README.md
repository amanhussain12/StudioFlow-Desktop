# StudioFlow Desktop — Windows Edition

A Windows desktop application built with Tauri 2 and React/TypeScript. The original StudioFlow dashboard is retained. All lead accounts and project records are stored in Supabase, and Row Level Security keeps each lead's records private. This is an online desktop app: network access is required to sign in and load/sync projects.

## Features

- Separate email/password sign-in for each team lead.
- First-launch configuration of the Supabase connection (only the project URL and public client key are needed).
- Project status, progress, priorities, deadline tracking, notes, designer assignments, monthly reporting and List/Board views.
- Native Save As dialog for CSV export.
- Private project data backed by Supabase; no separate Vercel deployment needed.

## A. Configure Supabase (once for all team leads)

1. Finish creating your existing StudioFlow project at https://supabase.com/dashboard. Enable Data API and RLS. Disable automatic table grants if the creation form offers the option.
2. Open SQL Editor and run the included `supabase/schema.sql` file. It creates the projects table and per-user access policies. If the same schema is already installed, no new table is needed.
3. Under Authentication, allow email/password sign-in and disable public signup. In Authentication → Users, create and confirm a different email/password account for each lead. Never share account passwords.
4. Copy the Project URL and **publishable key** from the Connect/API settings. A legacy anon key is also accepted. Never use a secret key, service-role key, or database password in the desktop app.

## B. Generate the Windows installer through GitHub — recommended

No Vercel account or Windows developer tools are required on your own machine for this build route.

1. Make a new private GitHub repository.
2. Extract this ZIP. Upload/push the contents of the `studioflow-desktop` folder as the root of that repository, including hidden files and the `.github/workflows/windows-installer.yml` workflow.
3. Open GitHub → Actions → **Build Windows installer** → Run workflow → Run workflow. (Enable GitHub Actions if the repository prompts you.)
4. Wait for the Windows build job to succeed. Download the **StudioFlow-Windows-x64-Installer** artifact from the workflow run. Extract the artifact ZIP; it contains the Windows NSIS `.exe` installer.
5. Install the resulting EXE on each Windows PC. This is an unsigned private/internal build; use only the artifact from your own verified build. No automatic updates or code-signing certificate are included.

This workflow runs on a Windows GitHub-hosted runner and compiles Tauri, bundles an NSIS installer, and uploads it as a private repository artifact. GitHub Actions usage is subject to the account's available minutes/limits.

## C. Alternative: build on your Windows computer

Install:
- Node.js 22 LTS (22.12+) or newer.
- Rust stable from https://rustup.rs/ with the MSVC toolchain.
- Visual Studio Build Tools with **Desktop development with C++**, Windows SDK.
- Microsoft Edge WebView2 Runtime (typically installed on Windows 10/11).

Then open a terminal in the extracted project folder:

```powershell
npm ci
npm run desktop:build
```

The installer is generated in `src-tauri/target/release/bundle/nsis/`. The included `build-windows.cmd` runs the same commands on Windows. For development, run `npm run desktop:dev`.

Official Windows prerequisites: https://v2.tauri.app/start/prerequisites/

## D. First launch

Open StudioFlow from the Start menu. Enter the Supabase URL and publishable key, click Save connection, then sign in using the lead's existing account. Repeat the first-run setup on each lead's computer using the same project URL/key but different account credentials. Each sees only that account's projects.

The app stores the public connection details and the signed-in session in the local WebView profile. Sign out before another lead uses the same Windows account. You can change your workspace connection from the sign-in page; this desktop app intentionally rejects service-role keys and non-Supabase-hosted endpoints.

## E. Test before storing client projects

1. Login as Lead A, add a test project, set progress and priority, quit/reopen, and verify persistence.
2. Sign out and login as Lead B. Lead A's project must not appear. Add B's test record, and then confirm A cannot see it after signing back in.
3. Test completion, notes, deadlines, List/Board views, and the native CSV Save As dialog. Delete only your test records afterward.
4. Confirm in Supabase that RLS is enabled and all four policies restrict access using user_id = auth.uid(). Do not disable RLS.

## Build status

React/TypeScript production build and Tauri config were validated in the development environment. The native installer has **not** been compiled or tested in that environment: it is Linux and lacks Rust and Windows tooling. Run the provided Windows GitHub Actions workflow or build locally to obtain the executable. Real login and account isolation need your Supabase configuration. No existing project records are migrated from the original ChatGPT-hosted Site.

The source is organized into `src` (frontend), `src-tauri` (native shell), `supabase` (SQL database), and `.github/workflows` (Windows installer build).
