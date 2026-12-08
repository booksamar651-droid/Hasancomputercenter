# Hasan Computer Center — Islamic & Bengali Calendar, Design Store & Courses

**Director:** Mufti Abdulla Hasan  
**Mobile / WhatsApp:** +91 9153308908

A production-ready, fully client-side React + TypeScript + Vite web application featuring:
- **Location-Aware Islamic (Hijri) & Bengali Calendar Studio** (West Bengal Panjika, Bangla Academy Revised, Umm al-Qura & Tabular Hijri, GPS & Timezone auto-detection, `-2` to `+2` day offset, 4-way mode switcher: All 3 / English / বাংলা / العربية)
- **1-Click Copy Month Dates** (Bengali, English & Arabic 7-column calendar grids ready for Excel, Word, CorelDRAW & Photoshop)
- **Calendar Exports** in styled Excel (`.xlsx`), Print PDF (`.pdf`), and Vector SVG (`.svg`)
- **Design Store & Cart** with instant WhatsApp Checkout & Free/VIP downloads
- **Website Buyer VIP Package** (`HASAN-VIP`) and **Owner Control Panel** (toggle any Design, Website Add-on, or Course between **Free** and **Paid**)
- **Computer Center Courses & Full Syllabus** with WhatsApp admission inquiry

---

## Netlify Deployment Guide (নেটলিফাই পাবলিশ করার নিয়ম)

This site is 100% static after build — **no backend server, Firebase credentials, or secret API keys are required** for Netlify deployment. All owner customizations, events, and preferences persist safely in the browser (`localStorage`) with JSON Backup/Restore.

### Method 1: Instant Drag & Drop (সবচেয়ে সহজ — Netlify Drop)
1. Run the production build locally (or use the pre-built `dist/` folder):
   ```bash
   npm install
   npm run build
   ```
2. Open [https://app.netlify.com/drop](https://app.netlify.com/drop) in your browser and sign in to Netlify.
3. Drag and drop the **`dist`** folder directly onto the Netlify Drop area.
4. Your website will be live immediately with HTTPS and working page refreshes (`dist/_redirects` is included automatically).

### Method 2: GitHub → Netlify Continuous Deployment (Recommended)
1. Push this entire project folder to a GitHub repository.
2. Log in to [https://app.netlify.com](https://app.netlify.com) → **Add new site** → **Import an existing project** → **GitHub**.
3. Select your repository. Netlify will automatically read `netlify.toml`:
   - **Build command:** `npm run build`
   - **Publish directory:** `dist`
   - **Node version:** `22`
4. Click **Deploy site**. Every future push to GitHub will auto-rebuild and deploy.

### Method 3: Netlify CLI
```bash
npm install
npm run build
npx netlify-cli deploy --prod --dir=dist
```

---

## Custom Domain & HTTPS
1. In Netlify Dashboard, go to **Site configuration → Domain management → Add custom domain**.
2. Point your domain's DNS (`A` record / `CNAME`) to Netlify as shown in the dashboard.
3. Netlify automatically provisions a free Let's Encrypt SSL certificate (required for GPS Geolocation `"আমার লোকেশন দিন"` to work in browsers).

---

## Local Development Commands
```bash
npm install       # Install dependencies
npm run dev       # Start local dev server on http://localhost:3000
npm run lint      # Run TypeScript type check (tsc --noEmit)
npm run build     # Build production files into dist/
npm run preview   # Preview production dist/ build locally
```
