LOST & FOUND SMART CAMPUS - PROJECT FILES

1) lost-and-found-website-single-file.html
   Complete working demo. Open in any browser (needs internet for CDN files).
   Demo logins: student@demo.com / student123 , admin@demo.com / admin123

2) lost-and-found/  (full-stack version, Part 1 only)
   backend/   Node.js + Express + MongoDB: server, models, JWT auth, role check
   frontend/  React + Vite + Tailwind: home, login/register, routing, layout, student dashboard shell

   Still to be built in the full-stack version: item APIs, search, claims, admin APIs, seed data, README.

Open the lost-and-found folder in VS Code.

Backend:
   cd backend
   copy .env.example to .env and set JWT_SECRET
   npm install
   npm run dev          (needs MongoDB running locally)

Frontend:
   cd frontend
   npm install
   npm run dev          (open http://localhost:5173)
