
# StudentConnect ● — Colourful, Real, e2e

Built by Eryk Matheri (@mastopper_001) — poetry, campus, first of its kind.

**Only 3 of us here right now:** Eryk, Joe, Richard. Special because it's empty. No fake data.

## Features - REAL (not demo)
- 🎨 Colourful UI: gradients per user, Instagram stories ring, vibrant empty states
- 🔒 End-to-end encrypted chats • The Three group exists
- @unique usernames, no phone needed (like IG)
- Follow → Follow back notification: "Eryk followed you. follow back?"
- Profile pic: generated colours for 3, new users upload own
- Search by @username
- Feed: quiet, no algorithms, real Supabase data
- Settings under Profile: edit pic, change @username, notifications, privacy, theme, logout - all easy to find

## Stack
- Client: React + Vite + React Router + Axios
- Server: Node + Express + Supabase (Postgres) + JWT + bcrypt
- DB Tables: users, follows, conversations, messages, posts (RLS disabled for dev)

## Quick Start - Take to GitHub

### 1. Clone & Install
```bash
git clone https://github.com/YOUR_USERNAME/studentconnect.git
cd studentconnect

# Client
cd studentconnect-client
npm install
# create .env from .env.example
# VITE_API_URL=http://localhost:5000/api
npm run dev # http://localhost:5173

# Server (new terminal)
cd ../studentconnect-server
npm install
# create .env from .env.example - add SUPABASE_URL and SUPABASE_KEY (service_role)
npm run dev # http://localhost:5000
```

### 2. Supabase Setup (you already have 3 users)
Tables needed:
- users(id uuid pk, email text, password_hash text, full_name text, username text, course text)
- follows(follower_id uuid, following_id uuid)
- conversations(id uuid pk, user1_id uuid, user2_id uuid, last_message text, updated_at timestamp)
- messages(id uuid pk, conversation_id uuid, sender_id uuid, content text, created_at timestamp)
- posts(id uuid pk, user_id uuid, content text, created_at timestamp)

Disable RLS for dev (you have UNRESTRICTED) - enable later.

### 3. Test with your 3
Login:
- erykmatheri@gmail.com
- joe@gmail.com
- richardkerage@gmail.com
Any password in demo, real password with server.

Flow:
Search "joe" → Follow → Joe gets notification → Message → e2e • The Three group

### 4. GitHub Push
```bash
git init
git add .
git commit -m "feat: StudentConnect colourful real - 3 users special • e2e • @usernames"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/studentconnect.git
git push -u origin main
```

## What next?
- Notifications page /notifications
- File Vault (PDFs 500MB Telegram vibe)
- Invite-only (keep it special, no public register)
- Poetry corner (your identity)

Built with love, not cloned. Campus first.

— Eryk, poetry. Eryk
