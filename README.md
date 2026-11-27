## ABOUT DLMODERNE
A Bayong Tasche Collection Website that shows users different bayong bags that are crafted from natural materials in the Philippines, which are sabutan, pandan and banig.

**TECH STACK**

The following are the technologies that I have used

### Core Framework & Runtime

* **Next.js 14+ (App Router):** Full-stack framework handling page routing, server-side rendering (SSR), static site generation (SSG), and server-side backend logic (Server Actions / API Routes).
* **Node.js:** Server runtime environment executing JavaScript/TypeScript code on the backend and running your local development tools.
* **TypeScript:** Type-safe programming language used across both frontend and backend to eliminate bugs and provide auto-completion.

### Styling, UI & Assets

* **Tailwind CSS:** Utility-first CSS framework for rapid responsive styling, dark/light mode themes, and layout building.
* **Google Fonts (`Handlee` & `Nanum Pen Script`):** Native Next.js font optimization (`next/font/google`) for headers and supporting text.
* **Lucide React (`lucide-react`):** Modern, lightweight icon library for navigation, buttons, and layout controls.
* **Next Themes (`next-themes`):** Lightweight theme provider for toggling between Dark Mode and Light Mode with Tailwind CSS.

### Database, Auth & Storage (BaaS)

* **Supabase:** Backend-as-a-Service providing:
* **PostgreSQL:** Relational database storing recipes, ingredients, instructions, and user data.
* **Supabase Auth:** Built-in authentication service for user Log In / Sign Up.
* **Row Level Security (RLS):** Database-level security enforcing privacy per user.
* **Supabase Storage:** Blob storage for user-uploaded recipe images.
* **`@supabase/ssr` & `@supabase/supabase-js`:** Official Supabase client libraries for Next.js App Router server and client components.

### Development & Workspace Environment

* **Visual Studio Code (VS Code):** Primary code editor.
* **npm:** Node Package Manager for managing dependencies.

**FEATURES**

***Common Features***
1. Search and Filter (Sort Date, Alphabet, etc.)
2. Dark Mode & Light Mode (Optional)
3. Product size, material, and how many left

***Special Features***
1. User can email directly to Tita Lapel
2. Whats App directly to Tita Lapel
3. Language change (German & English) 

Systems that could possibly help Tita Lapel for customer support/service
- Chatting Function
- Checkout Function

### Cart order requests

The cart is stored in the visitor's browser. Sending an order request requires a Supabase project and a verified Resend sender domain. The form creates a private `order_requests` row and the Edge Function emails the shop; it does not take payment or confirm stock.

1. Copy `.env.example` to `.env.local` and set the Supabase project URL and publishable/anon key.
2. Link the Supabase CLI to the project and apply the database migration with `npx supabase db push`.
3. Verify a sender domain with Resend, then set the Edge Function secrets:
	```sh
	npx supabase secrets set RESEND_API_KEY=... ORDER_TO_EMAIL=... ORDER_FROM_EMAIL=...
	e.g. npx supabase secrets set ORDER_TO_EMAIL=zevtorrentira@gmail.com
	dl-moderne-bayong@gmx.de
	```
4. The customer confirmation is rendered from `src/emails/order-confirmation.tsx`, and the seller notification design is rendered from `src/emails/order-request.tsx`. The checkout function sends the seller notification to `ORDER_TO_EMAIL` and requires both `ORDER_TO_EMAIL` and `ORDER_FROM_EMAIL`. Email templates run inside the Supabase Edge Function, not in the static website build: after changing a template, deploy it with `npx supabase functions deploy submit-order`. The `<Preview>` component only supplies the inbox snippet; the rendered HTML body is sent as the email design.
5. Rebuild and upload the static `out/` directory to IONOS after setting the public environment values.

The order function keeps order data behind row-level security, validates submissions, limits each IP hash to five requests per 15 minutes, and stores whether the email was sent. The contact form uses the same rate limit. Never put a Supabase service-role key or Resend API key in `.env.local` or frontend code.

**PAGES**

Pages expected to be in DLModerne
1. Home Page (Introduce the product, have redirect links (About Page, Material Used Pages, and Products Page))
2. About Page (Introduce the website in detail, What materials are used and give detail, Dive deep on how it is processed I guess in another page)
3. Products Page
4. Admin Page (Items they want to put, remove, change for easy product changes)

**OTHERS**

***Color Pallet***

Text

- #222222 //paragraph
- #1E3A27 //For Important Text such as title 

Button

- #132E1D //Background Color
- #FFFFFF //Button Text Color

Main Colors

- #FFFDFB
- #FFF4E9

***Font Styles***
Playfair Display SC - Titles
EB Garamond - Subtext
Montserrat - Buttons