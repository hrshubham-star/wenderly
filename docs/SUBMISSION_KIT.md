# Submission kit – Wanderly

## ✅ Checklist (deadline 6 Dec 2026)
- [ ] Push code to GitHub (see DEPLOYMENT.md step 2)
- [ ] Deploy: MongoDB Atlas → Render (API) → Vercel (client), then `npm run seed` once
- [ ] Put live + GitHub links in README.md and on the DOCX cover page (fill in your name/roll no.)
- [ ] Record 2-minute demo video (script below) → upload (YouTube unlisted / Google Drive "anyone with link")
- [ ] Publish LinkedIn post (below) with video or screenshots
- [ ] Submit: GitHub link, live link, DOCX, LinkedIn post link, video link

---

## 💼 LinkedIn post

🌍 **Introducing Wanderly – my MERN Stack Capstone Project!**

Planning a trip usually means juggling five different apps. So I built **Wanderly**, a full-stack Travel Planning & Booking platform where you can discover destinations, plan your trip day by day and book travel packages – all in one place.

✨ **Key features**
🔐 Secure JWT authentication with 3 roles – Traveller, Travel Partner & Admin
🗺️ Destination & package discovery with search, filters, sorting and pagination
📅 Day-wise trip planner and itinerary editor
🎟️ Booking workflow with live seat availability, booking reference and mock payment
✅ Partners confirm / reject / complete bookings from their dashboard
⭐ Reviews after completed trips, in-app notifications and analytics dashboards
📱 Fully responsive UI

🛠️ **Tech stack:** MongoDB · Express.js · React · Node.js · Tailwind CSS · JWT · bcrypt · Vercel · Render · MongoDB Atlas

💡 **Biggest learnings:** preventing overbooking with MongoDB aggregations, handling dates across time zones, and enforcing role-based access on the backend – not just hiding buttons in the UI.

🔗 Live demo: [your Vercel link]
💻 GitHub: [your GitHub link]

Thanks to my mentors for the guidance! Feedback is welcome 🙌

#MERNStack #WebDevelopment #ReactJS #NodeJS #MongoDB #ExpressJS #FullStackDeveloper #CapstoneProject #JavaScript #StudentProject

---

## 🎬 2-minute demo video script

Tip: log in as each role in a different browser / incognito window before recording, and open the Render API URL a minute early (free tier wakes up slowly).

| Time | Show on screen | Say |
|---|---|---|
| 0:00–0:15 | Home page | "Hi, I'm ___. This is Wanderly, a travel planning and booking platform built with the MERN stack. It has three roles: traveller, travel partner and admin." |
| 0:15–0:35 | Destinations → Packages, use search/filter, open a package | "Travellers can explore destinations and packages with search, filters and sorting. Each package shows inclusions, reviews and live seat availability for the chosen date." |
| 0:35–1:00 | Log in as traveller → pick a date → checkout → mock payment → booking reference | "I'll book this package. The backend checks the date, duplicates and available seats, creates a booking reference, and then I complete a clearly-labelled test payment." |
| 1:00–1:15 | Trip planner → add activity → reorder | "Travellers can also plan trips day by day – add, edit and reorder activities." |
| 1:15–1:35 | Log in as provider → dashboard → booking → Confirm → Mark completed | "The travel partner gets a notification, sees revenue and pending requests, and confirms the booking. After the trip they mark it completed." |
| 1:35–1:45 | Traveller → notification → write review | "The traveller is notified and can now leave a review, which updates the package rating." |
| 1:45–2:00 | Admin dashboard → users page | "Admins see platform analytics and manage users, destinations, packages, bookings and reviews. All permissions are enforced on the backend with JWT and role middleware. Thank you!" |

---

## 🎤 Viva preparation – questions you will likely be asked

**Q. Explain the folder structure.**
`server/src`: `models` (Mongoose schemas) → `controllers` (logic) → `routes` (URLs) → `middleware` (auth & errors) → `utils`. `client/src`: `pages`, reusable `components`, `context/AuthContext` (logged-in user), `services/api.js` (Axios).

**Q. How does login work? (authController.js → login)**
1. Find user by email, `select('+password')` because password is hidden by default.
2. `bcrypt.compare` entered password with the stored hash (`user.matchPassword`).
3. If it matches and the account is active, sign a JWT with `{ id, role }` using `JWT_SECRET`, expiring in 7 days.
4. Client stores the token in localStorage; the Axios interceptor sends it as `Authorization: Bearer <token>`.

**Q. How are passwords stored?**
Never in plain text. The `pre('save')` hook in `User.js` hashes with bcrypt (10 salt rounds) only when the password changed. `toJSON` removes the password from every response.

**Q. How do you protect routes / roles? (middleware/auth.js)**
`protect` reads the Bearer token, verifies it with `jwt.verify`, loads the user and attaches `req.user` (401 if missing/invalid, 403 if deactivated). `authorize('admin','provider')` returns 403 if `req.user.role` is not in the list. Controllers also check ownership, e.g. `booking.provider.equals(req.user._id)`. The React `ProtectedRoute` only improves UX – security is on the server.

**Q. Explain three important API routes.**
1. `POST /api/bookings` – validates fields, package active, date not past and inside window, no duplicate open booking, enough seats (`seatsBooked` aggregation sums travellers of pending+confirmed bookings that day); creates booking with `total = price × travellers`; notifies provider.
2. `PATCH /api/bookings/:id/status` – provider/admin only; allowed transitions `pending → confirmed/rejected`, `confirmed → completed/cancelled`; confirm requires payment; paid + rejected/cancelled → refunded; notifies traveller.
3. `POST /api/reviews` – only the owner, only completed bookings, only once (booking unique in Review + `reviewed` flag); then `Review.updatePackageRating` recalculates the average with `$group` / `$avg`.

**Q. Why MongoDB references instead of embedding?**
Packages, bookings and reviews are queried independently and grow without limit, so they are separate collections linked by ObjectId and joined with `populate()`. Small fixed lists (images, inclusions) are embedded arrays.

**Q. How is error handling done?**
`asyncHandler` forwards rejected promises to `next()`. Controllers throw `new ApiError(status, message)`. `middleware/error.js` converts ValidationError → 400, CastError → 400, duplicate key 11000 → 409, and sends `{ success: false, message }`.

**Q. How is validation done?**
Frontend: checks in each form before submit (email format, password length, dates, required fields) with inline error messages. Backend: `requireFields`, Mongoose schema rules (required, min, max, enum, match), custom checks in controllers. Only whitelisted fields are accepted (`pick`).

**Q. How does the mock payment work? Is it safe?**
No card data is ever collected. `POST /bookings/:id/pay` just marks the booking paid and stores a fake transaction id like `TEST-UPI-1A2B3C4D`. Sending `simulate: "fail"` returns 402 to demo a failed payment.

**Q. How does forgot password work?**
A random token is created with `crypto.randomBytes`; only its SHA-256 hash is saved with a 15-minute expiry. In demo mode the token is shown on screen (no email server). Reset finds the user by hashed token + unexpired, sets the new password (re-hashed by the pre-save hook).

**Q. What is CORS and why did you configure it?**
The browser blocks requests from the Vercel domain to the Render domain unless the API allows that origin. `CLIENT_URL` lists allowed origins.

**Q. What would you improve?**
Real payment sandbox, email notifications, Cloudinary image upload, maps, drag-and-drop itinerary.

**Demo checkpoints the evaluator will check:** log in as each role; try opening `/admin/users` as traveller (Access denied, API returns 403); create something, refresh – still there; show an invalid form error; show an API call in Postman (e.g. `GET /api/packages?search=goa`).
