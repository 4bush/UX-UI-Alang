import React, { useState, useEffect } from 'react';
import { createRoot } from 'react-dom/client';
import './style.css';
import pitchPhoto from './venue.png';

const venues = [
  { id: 'dostyk', name: 'Dostyk Arena', sport: 'Football', district: 'Bostandyk', court: 'Indoor · Artificial turf', rate: 12000 },
  { id: 'almaly', name: 'Almaly Hoops', sport: 'Basketball', district: 'Almaly', court: 'Indoor · Hardwood', rate: 10000 },
  { id: 'esentai', name: 'Esentai Volleyball', sport: 'Volleyball', district: 'Bostandyk', court: 'Indoor · Sport vinyl', rate: 9000 },
  { id: 'mede', name: 'Medeu Padel', sport: 'Padel', district: 'Medeu', court: 'Outdoor · Synthetic turf', rate: 16000 },
];
const sports = ['All', ...venues.map(venue => venue.sport)];
const times = ['18:00', '19:00', '20:00', '21:00'];
const money = value => '₸' + value.toLocaleString('en-US', { maximumFractionDigits: 2 });
const dates = Array.from({ length: 7 }, (_, index) => {
  const date = new Date();
  date.setDate(date.getDate() + index + 1);
  return {
    id: [date.getFullYear(), date.getMonth() + 1, date.getDate()].map(value => String(value).padStart(2, '0')).join('-'),
    label: new Intl.DateTimeFormat('en-GB', { day: '2-digit', month: '2-digit' }).format(date).replace('/', '.'),
  };
});
const dateLabel = value => value.split('-').slice(1).reverse().join('.');
function useStore(key) {
  const [value, set] = useState(() => {
    try {
      const data = JSON.parse(localStorage.getItem(key));
      return Array.isArray(data) ? data : [];
    } catch {
      return [];
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch { /* Demo still works in memory. */ }
  }, [key, value]);
  return [value, set];
}
function Button({ children, onClick, secondary, disabled }) {
  return <button type="button" className={secondary ? 'secondary' : 'primary'} onClick={onClick} disabled={disabled}>{children}</button>;
}
function App() {
  const [screen, go] = useState('Explore');
  const [favorites, setFavorites] = useStore('alang-favorites');
  const [bookings, setBookings] = useStore('alang-bookings');
  const [sport, setSport] = useState('All');
  const [query, setQuery] = useState('');
  const [venue, setVenue] = useState(venues[0]);
  const [date, setDate] = useState(dates[0].id);
  const [time, setTime] = useState('');
  const [bookingId, setBookingId] = useState('');
  const [players, setPlayers] = useState(10);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const booking = bookings.find(item => item.id === bookingId);
  const pickedVenue = booking && venues.find(item => item.id === booking.venueId);
  const nav = ['Explore', 'Bookings', 'Favorites', 'Profile'];
  const match = venues.filter(item => (sport === 'All' || item.sport === sport) && [item.name, item.district, item.sport].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  const isTaken = (slot, ignoredBookingId) => slot === '19:00' || bookings.some(item => item.id !== ignoredBookingId && !item.canceled && item.venueId === venue.id && item.date === date && item.time === slot);
  const change = next => { setError(''); setNotice(''); go(next); };
  const favorite = id => setFavorites(current => current.includes(id) ? current.filter(item => item !== id) : [...current, id]);
  const open = item => { setVenue(item); setTime(''); change('Venue details'); };
  const confirm = () => {
    if (!time || isTaken(time)) { setError('The slot is no longer available. Choose another time.'); return; }
    const id = crypto.randomUUID();
    setBookings(current => [...current, { id, venueId: venue.id, date, time, total: venue.rate, canceled: false }]);
    setBookingId(id);
    setPlayers(10);
    change('Booking confirmed');
  };
  const changeBooking = patch => setBookings(current => current.map(item => item.id === bookingId ? { ...item, ...patch } : item));
  const summary = (item, day, slot, total) => <section className="card detail"><h2>{item.name}</h2><p>{dateLabel(day)} · {slot} · 1 hour</p><strong>{money(total)}</strong></section>;
  const venueCard = item => <section className="card" key={item.id}>{item.id === "dostyk" ? <img className="venue-photo" src={pitchPhoto} alt="Illustration of an indoor football pitch" /> : <div className="pitch" aria-hidden="true"><span /></div>}<h2>{item.name}</h2><p>{item.district} · {item.court}</p><p><strong>{money(item.rate)} / hr</strong> · Demo availability</p><div className="row"><Button onClick={() => open(item)}>View venue</Button><Button secondary onClick={() => favorite(item.id)}>{favorites.includes(item.id) ? 'Unsave' : 'Save'}</Button></div></section>;
  const back = {
    'Venue details': 'Explore', 'Choose a time': 'Venue details', 'Booking summary': 'Choose a time',
    'Demo payment': 'Booking summary', 'Booking confirmed': 'Bookings', 'Split cost': 'Booking confirmed',
    'Booking details': 'Bookings', 'Cancel booking': 'Booking details', 'Reschedule booking': 'Booking details',
  };
  const demoRef = id => 'AL-' + id.slice(0, 6).toUpperCase();
  const share = async () => {
    const message = `Alang demo · ${pickedVenue.name} · ${dateLabel(booking.date)} ${booking.time} · ${money(booking.total / players)} per player · ${demoRef(booking.id)}`;
    try {
      await navigator.clipboard.writeText(message);
      setNotice('Booking summary copied.');
    } catch {
      setNotice(message);
    }
  };
  return <div className="app"><header><strong>Alang</strong>{back[screen] ? <Button secondary onClick={() => change(back[screen])}>‹ Back</Button> : <span>Almaty, KZ</span>}</header>
    <main><h1>{screen === 'Explore' ? 'Find your next game' : screen}</h1>
    {screen === 'Explore' && <><p>Almaty · Demo venues</p><label>Search venues<input value={query} onChange={event => setQuery(event.target.value)} placeholder="Venue, sport or district"/></label><div className="chips">{sports.map(value => <button type="button" key={value} aria-pressed={sport === value} onClick={() => setSport(value)}>{value}</button>)}</div><h2>Available venues</h2>{match.length ? match.map(venueCard) : <p>No matches. Try a different sport or search term.</p>}</>}
    {screen === 'Venue details' && <>{venueCard(venue)}<p>Parking · Changing rooms · Free cancellation before 18:00 on the booking day in the demo.</p><Button onClick={() => change('Choose a time')}>Choose time</Button></>}
    {(screen === 'Choose a time' || screen === 'Reschedule booking') && <><p>{venue.name} · {money(venue.rate)} / hr</p><div className="chips day">{dates.map(day => <button type="button" key={day.id} aria-pressed={date === day.id} onClick={() => { setDate(day.id); setTime(''); }}>{day.label}</button>)}</div><div className="chips">{times.map(slot => {
      const taken = isTaken(slot, screen === 'Reschedule booking' ? bookingId : '');
      return <button type="button" key={slot} disabled={taken} aria-pressed={time === slot} onClick={() => setTime(slot)}>{slot} · {taken ? 'Taken' : time === slot ? 'Selected' : 'Free'}</button>;
    })}</div><Button disabled={!time} onClick={() => {
      if (screen !== 'Reschedule booking') { change('Booking summary'); return; }
      if (!booking || booking.canceled || isTaken(time, bookingId)) { setError('Choose an available slot.'); return; }
      changeBooking({ date, time }); change('Booking details');
    }}>{screen === 'Reschedule booking' ? 'Save new time' : 'Continue'}</Button></>}
    {screen === 'Booking summary' && <>{summary(venue,date,time,venue.rate)}<p>Demo policy: free cancellation before 18:00 on the booking day.</p><Button onClick={() => change('Demo payment')}>Continue to payment</Button></>}
    {screen === 'Demo payment' && <><p>Demo card · •••• 4242. No money will be charged.</p><Button onClick={confirm}>Pay {money(venue.rate)}</Button><Button secondary onClick={() => setError('Demo payment failed. You can try again.')}>Simulate failure</Button></>}
    {screen === 'Booking confirmed' && booking && <><p>Reference {demoRef(booking.id)} · Demo booking</p>{summary(pickedVenue,booking.date,booking.time,booking.total)}<Button onClick={() => change('Split cost')}>Split cost</Button><Button secondary onClick={() => change('Bookings')}>My bookings</Button></>}
    {screen === 'Split cost' && booking && <><p>Total paid {money(booking.total)}</p><p>{money(booking.total / players)} per player</p><div className="row counter"><Button disabled={players <= 2} onClick={() => setPlayers(players - 1)} secondary>−</Button><strong aria-live="polite">{players} players</strong><Button disabled={players >= 14} onClick={() => setPlayers(players + 1)} secondary>+</Button></div><Button onClick={share}>Copy demo booking summary</Button></>}
    {screen === 'Bookings' && <>{bookings.length ? bookings.slice().reverse().map(item => <section className="card detail" key={item.id}><h2>{venues.find(entry => entry.id === item.venueId).name}</h2><p>{dateLabel(item.date)} · {item.time} · {item.canceled ? 'Canceled' : 'Confirmed'}</p><Button secondary onClick={() => { setBookingId(item.id); change('Booking details'); }}>Open booking</Button></section>) : <p>No bookings yet. Find a venue in Explore.</p>}</>}
    {screen === 'Booking details' && booking && <>{summary(pickedVenue,booking.date,booking.time,booking.total)}<p>{booking.canceled ? 'Canceled' : 'Confirmed'} · {demoRef(booking.id)}</p>{!booking.canceled && <><Button onClick={() => { setVenue(pickedVenue); setDate(dates.some(day => day.id === booking.date) ? booking.date : dates[0].id); setTime(''); change('Reschedule booking'); }}>Reschedule</Button><Button secondary onClick={() => change('Cancel booking')}>Cancel booking</Button></>}</>}
    {screen === 'Cancel booking' && booking && <><p>Your slot will be released. No real transaction takes place.</p><Button onClick={() => { changeBooking({ canceled: true }); change('Bookings'); }}>Confirm cancellation</Button></>}
    {screen === 'Favorites' && (favorites.length ? venues.filter(item => favorites.includes(item.id)).map(venueCard) : <p>Save a venue to find it here.</p>)}
    {screen === 'Profile' && <p>Alang demo account · Almaty</p>}
    {error && <p role="alert" className="error">{error}</p>}{notice && <p role="status">{notice}</p>}
    </main><nav aria-label="Main navigation">{nav.map(item => <button aria-current={screen === item ? 'page' : undefined} key={item} onClick={() => change(item)}>{item}</button>)}</nav></div>;
}
createRoot(document.getElementById('root')).render(<App />);
