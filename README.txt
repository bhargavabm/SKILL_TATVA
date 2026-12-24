SKILL TATVA 8.2  /  Store and administration
==========================================
The four existing interactive models and static previews are included. All
purchases, stock, prices, payment statuses, delivery and refunds are demo data.
Hardware descriptions are proposals. Review the parts and kit contents before
offering anything for sale. A phone number is only for contact and delivery.

1. Try the whole workflow locally
--------------------------------
Extract the ZIP. On Windows with Python 3 installed run START_DEMO_WINDOWS.bat.
Alternatively run python -m http.server 8000 --bind 127.0.0.1 in this folder
and open http://localhost:8000/DEMO.html. Use one server at a time. Keep its
window open. If the first page loads too early, refresh. Direct file opening
is unreliable for storage across pages. Use localhost.

Click Start local demo. Use the same tab and fictional contact details.
The local demo uses browser storage, a sample identity and a simulated admin
role. It has no access to Supabase data. It never sends an enquiry email.
Use Demo controls to reset local data or exit demo mode.

Try this sequence
* Open Robo Flex, select Core electronics and Individual components. Pick
  Arduino Nano x 1 and N20 gear motor x 2. The example total is Rs 550.
  Save to bag, change a quantity, and proceed to checkout.
* Choose Sign in as demo customer. Add a fictional address and check Save
  to my account. Review the order. Try any simulated payment. No real
  banking details or payment links are used. Demo delivery costs zero.
* Under Account, open My Orders. Track an order or cancel before shipping.
  To test inventory restoration, cancel one order and inspect Inventory.
* Under Account, open Admin dashboard. Open Orders, update another order,
  add an estimated date, courier and tracking reference, and save.
  Check My Orders again. Active orders refresh every 15 seconds when open.
  The tracking panel also has a manual refresh. Status moves forward only.
* Under Products, edit specifications and upload a real model photo (JPG,
  PNG or WebP up to 500 KB). Leave empty to keep the photo space blank.
  New products use a generic product layout without a 3D model. The four
  original 3D scenes remain specific to their original kits.
* Under Inventory add a package or component for the relevant product.
  Set the unit price in whole rupees and units available. Stock belongs to
  each listing independently. A boxed kit does not consume loose parts.
  Remove hides a listing. Restore brings it back. Stock at or below 5 is
  flagged. Checkout snapshots prices and reduces inventory. Only confirmed
  cancellation restores it. Delivery closes the order.
* Submit a test institution enquiry, then open Admin dashboard > Enquiries.
  Review the details and simulate a reply. History stores outbound replies.
  Incoming email responses go to your email inbox outside this website.

2. Connect the shared test store
--------------------------------
Use a separate Supabase test project if possible. auth-config.js retains
the previous public project URL and publishable key. Replace both if using a
different project. Never add a service role key or email credential to JS.
Running the demo requires no Supabase project changes.

Review setup.sql before running it in the project's SQL Editor as owner.
It includes the account tables and policies from 7.5 plus the V8 tables,
catalog seed and database functions. Check for naming conflicts and back up
existing data. It leaves old ry_orders visible as Earlier orders. V8 uses
ry8_sales and ry8_tickets. Older local bags and optional ry_enquiries rows
aren't automatically imported. A new bag is kept per browser. Old files
and old database records stay intact.

Enable Google and email OTP sign-in in Supabase. The email template must
include {{ .Token }}. Allow your storefront's exact callback URLs for
index.html and the four robot pages, including your test origin. Disable
the Phone provider if previously enabled. Use HTTPS in production.
Start START_WINDOWS.bat or open http://localhost:8000/index.html in a tab
outside local demo mode. Sign in once with the intended admin account.
Copy the verified user UUID from Authentication > Users. As owner run

  insert into public.ry8_admins(user_id)
  values ('REPLACE-WITH-VERIFIED-USER-UUID'::uuid) on conflict do nothing;

Sign out and back in. Only allowlisted users see Account > Admin dashboard.
To revoke, delete the corresponding row in ry8_admins. Repeat tests using a
second non-admin account. Confirm that each user sees only their own orders
and that admin updates are visible. Catalog refresh is every 30 seconds while
the storefront is idle and again at checkout. A connected demo order changes
the shared test inventory. Do not use this flow to fulfil real purchases.

3. Enable actual email replies
------------------------------
The connected enquiry form accepts guest and signed-in submissions. A V8
database is required. For real outbound replies, configure a verified sender
in Resend and deploy supabase/functions/reply-enquiry/index.ts to the same
project as the store. Use Supabase's server-side secret manager to set
RESEND_API_KEY, REPLY_FROM (verified mailbox), and STORE_ORIGIN (one exact
origin with no trailing slash, such as http://localhost:8000). The function
also uses the project's SUPABASE_URL, SUPABASE_ANON_KEY and
SUPABASE_SERVICE_ROLE_KEY. Do not put these secrets into the public folder.

With the Supabase CLI authenticated, from this directory run
  supabase functions deploy reply-enquiry --project-ref YOUR_PROJECT_REF

The function checks the calling user's admin role and loads the recipient
from the stored ticket. Use a controlled test recipient. Only a provider
acceptance is recorded as Replied. Check actual inbox delivery separately.
For hosting, publish the HTML/CSS/JS and assets only. Exclude the SQL,
function sources, launchers and documentation. Add abuse controls for public
enquiries, review data retention and test access controls before public use.
The catalog and admin views target a small demo dataset. Large image
collections or high order volumes will need storage and pagination.

4. Robo Training
----------------
Use Robo Training in the navigation, or open a product first to preselect
its lessons. Filter by robot and topic. Choose a lesson and press Play.
YouTube thumbnails and playback require internet access. No login is required.
When opening HTML directly, Play opens YouTube in a new tab. Use the included
localhost launcher for embedded playback. If embedding is restricted, use
Watch on YouTube. These are third-party projects, not official kit manuals.

To change lessons edit lessons.js. Each entry uses a YouTube video ID, channel,
a short learning goal, a description, a topic and a robot key (flex, race,
craft or quest). Separate multiple robot keys with spaces. Keep at least one
lesson in each topic for every platform.

5. SKILL TATVA 8.2
-------------------
The existing catalog IDs, order references, storage keys and account settings
are preserved. If V8.1 is already connected, run rename-quest.sql once in
the Supabase SQL editor to update the catalog display name. New installations
only need setup.sql. Old order snapshots remain stored as originally placed.
Clear any CDN cache when deploying the new model files and product previews.
