# Alang — Sports Venue Booking Demo

Alang is a React demo for finding and booking sports venues in Almaty. It was created for the UX/UI exam project at Narxoz University (CSS3006-ENG-2) by Mansur Abushakhman and Tastan Asylkhan.

## Tech stack

- React 19
- Vite 7
- CSS
- Browser `localStorage` for demo bookings and favorites

## Features

- Browse and search venues by name, district, or sport: football, basketball, volleyball, and padel.
- View venue details and choose a date and available time slot.
- Complete a simulated payment and view booking confirmation.
- Split the booking cost between 2 and 14 players.
- View, reschedule, and cancel bookings.
- Save favorite venues; bookings and favorites persist in the browser after refresh.

## Run locally

Use Node.js 22.12 or newer. From the project folder, run:

```bash
npm install
npm run dev
```

Open the local URL printed by Vite in your browser. To create a production build, run `npm run build`.

All venues, availability, and payments are simulated. No real payment is made, and no backend or account is required.

[Editable Figma design](https://www.figma.com/design/M7BUitlyaUzxmSzNSCHoYF)
