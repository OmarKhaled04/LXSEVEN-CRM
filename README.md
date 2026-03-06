# LxSeven Brand Management System

A production-ready SaaS application for managing startup tasks between founders. Built with **Next.js 14**, **Supabase**, and designed with a premium, customizable dark-themed UI.

100% Free Forever Stack:
- **Frontend / API:** Next.js (Vercel Free Tier)
- **Backend / DB / Auth:** Supabase (Free Tier)
- **UI:** Custom Vanilla CSS (Dark/Light mode)

## 🚀 Features
- **Auth:** Email/Password login, persistent sessions, auto-created user profiles.
- **Task Management:** Kanban board with drag-and-drop, sortable List View, full CRUD.
- **Collaboration:** Threaded comments, file attachments (up to 50MB).
- **History:** Full activity log tracking all changes and status updates.
- **Notifications:** In-app real-time notifications with unread counts.
- **Analytics:** Dashboard with charts (Recharts) showing workload, status distribution, and activity over time.
- **Theming:** Easily customizable primary/secondary variables, built-in light/dark modes.

---

## 🛠️ Step-by-Step Setup & Deployment (100% Free)

### 1. Supabase Setup
1. Go to [Supabase](https://supabase.com) and create a free account/project.
2. In your new project, go to the **SQL Editor**.
3. Open the file `supabase/schema.sql` from this repository.
4. Copy its entire content, paste it into the Supabase SQL Editor, and click **Run**.
   - *This creates all tables, RLS policies, triggers, and the storage bucket.*

### 2. Environment Variables
1. In Supabase, go to **Project Settings** -> **API**.
2. Copy the `Project URL` and `anon public` key.
3. In your local repository, create a file named `.env.local` based on `.env.local.example`:
   ```env
   NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your-long-anon-key
   ```

### 3. Run Locally
```bash
npm install
npm run dev
```
Open `http://localhost:3000` in your browser.

### 4. Vercel Deployment (Free Tier)
1. Push this code to a new GitHub repository.
2. Go to [Vercel](https://vercel.com) and sign in.
3. Click **Add New** -> **Project**.
4. Import your GitHub repository.
5. In the **Environment Variables** section, add your two Supabase keys:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
6. Click **Deploy**. Vercel will automatically detect Next.js and build your app.

### 5. Custom Domain (Optional & Free)
1. In your Vercel project dashboard, go to **Settings** -> **Domains**.
2. Enter your custom domain (e.g., `app.lxseven.com`) and click **Add**.
3. Vercel will give you DNS records (A record or CNAME).
4. Go to your domain registrar (e.g., Namecheap, Cloudflare) and add those DNS records.
5. Vercel handles the SSL certificate automatically.

---

## 🎨 Branding & Customization

The branding is completely driven by CSS variables. To change the theme, open `src/app/globals.css`:

```css
:root {
  /* Change these to match your new brand */
  --brand-primary: #1A1A1A;     /* Global dark standard */
  --brand-secondary: #5AD8BC;   /* Accent color */
  --brand-secondary-hover: #4CC5AA;
}
```

The logo is pure CSS text but can be replaced by an image tag or SVG inside `src/components/Sidebar.js`, `src/app/login/page.js`, and `src/app/signup/page.js`.

---

## 🔐 Security Considerations
- **Row Level Security (RLS)** is enabled on all tables in Supabase. By default, anything you create is viewable/editable by the whole team, but comments and notifications belong strictly to their creators.
- Authentication relies completely on Supabase's secure JWT cookies via `@supabase/ssr`.

## 📈 Scaling
- The Supabase free tier supports up to 500MB of database space (which is enough for ~1 million tasks/comments) and 1GB of file storage.
- Real-time subscriptions are enabled via Supabase channels for live UI updates.

## 💡 Future Expansion Ideas
- Webhook integrations (e.g., send a message to Slack/Discord when a task is moved to "Done").
- Multiple workspaces/teams (requires modifying the schema to include a `team_id` on all tables).
- Tagging system with custom colors.
