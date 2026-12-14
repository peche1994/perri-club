import React from "react";
import { createRoot } from "react-dom/client";
import { createClient } from "@supabase/supabase-js";
import "./style.css";

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY || import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;
const API = (import.meta.env.VITE_API_URL || "http://localhost:8000").replace(/\/$/, "");

const translations = {
  es: {
    navServices: "Servicios", navHow: "Cómo funciona", navBookings: "Mis reservas", navAdmin: "Administración",
    signIn: "Iniciar sesión", signOut: "Cerrar sesión", book: "Solicitar reserva",
    eyebrow: "SU LUGAR FELIZ, LEJOS DE CASA", hero1: "Un lugar para", hero2: "ser perro.",
    intro: "Días de juego, noches de descanso y mucho cariño. Porque tu mejor amigo merece sentirse como en casa.",
    discover: "Conoce Perri Club", heroBadge: "COLITAS FELICES", heroBadgeSub: "cuidado con mucho amor",
    trust1: "CUIDADO CON CARIÑO", trust2: "DÍAS DE JUEGO", trust3: "TRANQUILIDAD PARA TI",
    servicesLabel: "NUESTROS SERVICIOS", servicesTitle: "Grandes momentos para", servicesTitleAccent: "pequeños amigos.",
    servicesIntro: "Ya sea por unas horas o unos días, aquí siempre hay un lugar especial para tu compañero.",
    daycare: "Guardería", daycareDesc: "Un día lleno de juegos, compañía y atención para volver a casa con la cola feliz.",
    hotel: "Hotel", hotelDesc: "Un lugar cómodo y lleno de cariño para descansar mientras estás fuera.",
    days: "POR DÍA", nights: "POR NOCHE", learn: "Solicitar espacio",
    howLabel: "ASÍ DE FÁCIL", howTitle: "Más juegos. Menos preocupaciones.",
    step1: "Elige su aventura", step1Desc: "Selecciona guardería u hotel y las fechas que necesitas.",
    step2: "Cuéntanos de tu amigo", step2Desc: "Inicia sesión y envía los detalles de tu compañero.",
    step3: "Nosotros lo revisamos", step3Desc: "Revisaremos tu solicitud. Puedes consultar su estado aquí.",
    bookingLabel: "UN LUGAR PARA TU MEJOR AMIGO", bookingTitle: "Empecemos por sus próximas aventuras.",
    bookingIntro: "Envíanos una solicitud y la revisaremos. Las reservas están sujetas a aprobación.",
    dogName: "Nombre de tu perro", dogPlaceholder: "Ej. Bruno", service: "Servicio", start: "Fecha de entrada",
    myDogs: "Mis perros", dogSelect: "Selecciona un perro", noDogs: "Crea un perfil para poder reservar.",
    birthDate: "Fecha de nacimiento", conditions: "Condiciones especiales", conditionsPlaceholder: "Alergias, cuidados u otras condiciones (opcional)",
    addDog: "Agregar perro", editDog: "Editar", saveDog: "Guardar perfil", cancelEdit: "Cancelar edición", dogSaved: "Perfil guardado.",
    dogSaveFailed: "No pudimos guardar el perfil. Inténtalo de nuevo.", yearsOld: "años", underYear: "Menos de un año",
    dogMissing: "El perfil ya no está disponible. Actualiza la página.",
    home: "Inicio", menu: "Menú", openMenu: "Abrir menú", closeMenu: "Cerrar menú", workspace: "MI ESPACIO",
    welcome: "¡Qué bueno verte!", homeIntro: "Todo listo para sus próximas aventuras.", homeTag: "EL CLUB DE TU MEJOR AMIGO",
    homeTitle: "Más juegos. Más colitas felices.", homeDescription: "Un lugar seguro para disfrutar, descansar y sentirse como en casa.",
    dogsCount: "PERROS REGISTRADOS", bookingsCount: "RESERVAS ACTIVAS", pendingCount: "POR REVISAR",
    recentBookings: "Actividad reciente", seeAll: "Ver todas", getStarted: "¿Por dónde empezamos?",
    getStartedText: "Crea el perfil de tu perro y solicita su próxima visita.", newBooking: "Nueva reserva",
    account: "MI CUENTA", member: "Miembro del club", dogDescription: "Toda la información de tus compañeros en un solo lugar.",
    bookingDescription: "Consulta el estado de tus solicitudes y próximas visitas.", adminDescription: "Revisa las solicitudes de tus clientes.",
    noRecent: "Aún no tienes reservas. ¡Su próxima aventura empieza aquí!", retry: "Reintentar",
    currentBookings: "Actuales y próximas", pastBookings: "Reservas pasadas", noCurrent: "No tienes reservas actuales o próximas.", noPast: "Aún no tienes reservas pasadas.",
    startLabel: "Fecha de inicio", endLabel: "Fecha de fin", durationLabel: "Cantidad de días", nightsLabel: "Cantidad de noches",
    perDay: "Precio por día", perNight: "Precio por noche", totalPrice: "Precio total", unavailablePrice: "No disponible",
    prices: "Tarifas", pricesDescription: "Configura las tarifas para futuras reservas en colones. Las reservas existentes conservan su precio.",
    savePrice: "Guardar tarifa", priceSaved: "Tarifa actualizada.", priceError: "No pudimos actualizar la tarifa. Inténtalo de nuevo.",
    priceLoadingError: "No pudimos cargar las tarifas. Actualiza la página para volver a intentar.",
    pricesLoading: "Cargando tarifas...",
    priceChanged: "La tarifa cambió. Revisa el nuevo precio antes de enviar la solicitud de nuevo.",
    estimate: "Resumen de precio", estimateNote: "La tarifa se confirma al enviar la solicitud.", priceInCRC: "Precio en colones",
    endDaycare: "Último día de guardería", endHotel: "Fecha de salida", notes: "Algo más que debamos saber",
    notesPlaceholder: "Cuéntanos sobre tu perro (opcional)", submit: "Enviar solicitud", submitting: "Enviando...",
    available: "Hay espacio para las fechas seleccionadas.", unavailable: "No hay espacio en una o más fechas.",
    checking: "Consultando disponibilidad...", pendingNote: "Tu solicitud ocupará un espacio mientras la revisamos.",
    signedOutBooking: "Inicia sesión para enviar tu solicitud.", setup: "La autenticación aún no está configurada.",
    verifying: "Verificando tu sesión...",
    success: "¡Solicitud enviada! Puedes consultar su estado en Mis reservas.", error: "No pudimos completar la operación. Inténtalo de nuevo.",
    refreshError: "La solicitud se envió, pero no pudimos actualizar la lista. Actualízala para consultar su estado.",
    conflict: "El espacio ya no está disponible para esas fechas.", dateError: "Revisa las fechas seleccionadas.",
    myBookings: "Mis reservas", emptyBookings: "Todavía no tienes reservas.", adminTitle: "Solicitudes de reserva",
    emptyAdmin: "No hay solicitudes por revisar.", approve: "Aprobar", reject: "Rechazar", cancel: "Cancelar",
    pending: "Pendiente", approved: "Aprobada", rejected: "Rechazada", cancelled: "Cancelada",
    authTitle: "Qué bueno verte por aquí.", authSubtitle: "Inicia sesión para cuidar de sus próximas aventuras.",
    email: "Correo electrónico", password: "Contraseña", passwordHint: "Mínimo 6 caracteres",
    login: "Iniciar sesión", signup: "Crear cuenta", noAccount: "¿Eres nuevo?", hasAccount: "¿Ya tienes cuenta?",
    signupSuccess: "Revisa tu correo para confirmar tu cuenta antes de iniciar sesión.",
    authError: "No pudimos iniciar sesión. Revisa tus datos e inténtalo de nuevo.",
    close: "Cerrar", footerText: "Un lugar para ser perro.", footerNote: "Hecho para ellos, con cariño.",
    emailLabel: "Correo", notesLabel: "Notas", refresh: "Actualizar", from: "Del", to: "al",
  },
  en: {
    navServices: "Services", navHow: "How it works", navBookings: "My bookings", navAdmin: "Administration",
    signIn: "Sign in", signOut: "Sign out", book: "Request a booking",
    eyebrow: "THEIR HAPPY PLACE AWAY FROM HOME", hero1: "A place to", hero2: "be a dog.",
    intro: "Playful days, restful nights, and plenty of love. Because your best friend deserves to feel at home.",
    discover: "Discover Perri Club", heroBadge: "HAPPY TAILS", heroBadgeSub: "cared for with love",
    trust1: "LOVING CARE", trust2: "DAYS OF PLAY", trust3: "PEACE OF MIND",
    servicesLabel: "OUR SERVICES", servicesTitle: "Big moments for", servicesTitleAccent: "little friends.",
    servicesIntro: "Whether for a few hours or a few days, there is always a special place here for your companion.",
    daycare: "Daycare", daycareDesc: "A day full of play, company, and attention so they go home with a happy tail.",
    hotel: "Hotel", hotelDesc: "A comfortable place full of love to rest while you are away.",
    days: "PER DAY", nights: "PER NIGHT", learn: "Request a spot",
    howLabel: "AS EASY AS THAT", howTitle: "More play. Less worry.",
    step1: "Pick their adventure", step1Desc: "Choose daycare or hotel and the dates you need.",
    step2: "Tell us about your friend", step2Desc: "Sign in and send us your companion's details.",
    step3: "We'll review it", step3Desc: "We'll review your request. You can check its status here.",
    bookingLabel: "A PLACE FOR YOUR BEST FRIEND", bookingTitle: "Let's plan their next adventure.",
    bookingIntro: "Send us a request and we'll review it. Bookings are subject to approval.",
    dogName: "Your dog's name", dogPlaceholder: "e.g. Bruno", service: "Service", start: "Check-in date",
    myDogs: "My dogs", dogSelect: "Select a dog", noDogs: "Create a profile before requesting a booking.",
    birthDate: "Date of birth", conditions: "Special conditions", conditionsPlaceholder: "Allergies, care needs, or other conditions (optional)",
    addDog: "Add dog", editDog: "Edit", saveDog: "Save profile", cancelEdit: "Cancel editing", dogSaved: "Profile saved.",
    dogSaveFailed: "We couldn't save the profile. Please try again.", yearsOld: "years old", underYear: "Under one year old",
    dogMissing: "This profile is no longer available. Refresh the page.",
    home: "Home", menu: "Menu", openMenu: "Open menu", closeMenu: "Close menu", workspace: "MY SPACE",
    welcome: "Good to see you!", homeIntro: "Everything for their next adventure.", homeTag: "YOUR BEST FRIEND'S CLUB",
    homeTitle: "More play. More happy tails.", homeDescription: "A safe place to play, rest, and feel at home.",
    dogsCount: "DOG PROFILES", bookingsCount: "ACTIVE BOOKINGS", pendingCount: "AWAITING REVIEW",
    recentBookings: "Recent activity", seeAll: "See all", getStarted: "Where do we start?",
    getStartedText: "Create your dog's profile and request their next visit.", newBooking: "New booking",
    account: "MY ACCOUNT", member: "Club member", dogDescription: "Everything about your companions, all in one place.",
    bookingDescription: "Check the status of your requests and upcoming visits.", adminDescription: "Review your customers' requests.",
    noRecent: "No bookings yet. Their next adventure starts here!", retry: "Try again",
    currentBookings: "Current and upcoming", pastBookings: "Past bookings", noCurrent: "You have no current or upcoming bookings.", noPast: "You have no past bookings yet.",
    startLabel: "Start date", endLabel: "End date", durationLabel: "Number of days", nightsLabel: "Number of nights",
    perDay: "Price per day", perNight: "Price per night", totalPrice: "Total price", unavailablePrice: "Unavailable",
    prices: "Rates", pricesDescription: "Set rates for future bookings in colones. Existing bookings keep their original price.",
    savePrice: "Save rate", priceSaved: "Rate updated.", priceError: "We couldn't update the rate. Please try again.",
    priceLoadingError: "We couldn't load the rates. Refresh the page to try again.",
    pricesLoading: "Loading rates...",
    priceChanged: "The rate changed. Review the new price before sending your request again.",
    estimate: "Price summary", estimateNote: "The rate is confirmed when you submit your request.", priceInCRC: "Price in colones",
    endDaycare: "Last day of daycare", endHotel: "Check-out date", notes: "Anything else we should know",
    notesPlaceholder: "Tell us about your dog (optional)", submit: "Send request", submitting: "Sending...",
    available: "There is space for the selected dates.", unavailable: "There is no space on one or more dates.",
    checking: "Checking availability...", pendingNote: "Your request holds a spot while we review it.",
    signedOutBooking: "Sign in to send your request.", setup: "Authentication has not been configured yet.",
    verifying: "Checking your session...",
    success: "Request sent! You can check its status under My bookings.", error: "We couldn't complete the operation. Please try again.",
    refreshError: "Your request was sent, but the list could not be refreshed. Refresh it to check the status.",
    conflict: "The spot is no longer available for those dates.", dateError: "Please check your selected dates.",
    myBookings: "My bookings", emptyBookings: "You don't have any bookings yet.", adminTitle: "Booking requests",
    emptyAdmin: "There are no requests to review.", approve: "Approve", reject: "Reject", cancel: "Cancel",
    pending: "Pending", approved: "Approved", rejected: "Rejected", cancelled: "Cancelled",
    authTitle: "It's good to see you.", authSubtitle: "Sign in to plan their next adventures.",
    email: "Email address", password: "Password", passwordHint: "At least 6 characters",
    login: "Sign in", signup: "Create account", noAccount: "New here?", hasAccount: "Already have an account?",
    signupSuccess: "Check your email to confirm your account before signing in.",
    authError: "We couldn't sign you in. Check your details and try again.",
    close: "Close", footerText: "A place to be a dog.", footerNote: "Made for them, with love.",
    emailLabel: "Email", notesLabel: "Notes", refresh: "Refresh", from: "From", to: "to",
  },
};

async function request(path, token, options = {}) {
  const response = await fetch(`${API}${path}`, {
    ...options,
    headers: {
      ...(options.body ? { "Content-Type": "application/json" } : {}),
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });
  if (!response.ok) {
    const error = new Error(`API request failed: ${response.status}`);
    error.status = response.status;
    const body = await response.json().catch(() => null);
    error.detail = body?.detail;
    throw error;
  }
  return response.json();
}

function Logo() {
  return <a className="logo" href="#inicio" aria-label="Perri Club"><span className="logo-paw">✳</span> perri<span>club</span><i>.</i></a>;
}

function Icon({ name }) {
  const paths = {
    home: <><path d="M3 10.5 12 3l9 7.5" /><path d="M5.5 9.5V21h13V9.5M9.5 21v-6h5v6" /></>,
    dogs: <><circle cx="7" cy="7" r="2" /><circle cx="17" cy="7" r="2" /><circle cx="3.5" cy="12" r="1.5" /><circle cx="20.5" cy="12" r="1.5" /><path d="M7.5 15.5c1.2-1.6 2.7-3 4.5-3s3.3 1.4 4.5 3c1.7 2.2.3 5-2 4.4-1.7-.5-3.3-.5-5 0-2.3.6-3.7-2.2-2-4.4Z" /></>,
    bookings: <><rect x="3" y="5" width="18" height="16" rx="2" /><path d="M7 3v4M17 3v4M3 10h18M8 15h3M8 18h5" /></>,
    new: <><circle cx="12" cy="12" r="9" /><path d="M12 8v8M8 12h8" /></>,
    admin: <><path d="M12 3 20 6v5c0 5-3 8-8 10-5-2-8-5-8-10V6l8-3Z" /><path d="m9 12 2 2 4-4" /></>,
    logout: <><path d="M10 4H5v16h5M14 8l4 4-4 4M8 12h10" /></>,
  };
  return <svg className="ui-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>;
}

function AuthDialog({ t, onClose }) {
  const [signup, setSignup] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  async function emailAuth(event) {
    event.preventDefault();
    if (!supabase) return setMessage(t.setup);
    setBusy(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const credentials = { email: form.get("email"), password: form.get("password") };
    const { data, error } = signup
      ? await supabase.auth.signUp({ ...credentials, options: { emailRedirectTo: window.location.origin } })
      : await supabase.auth.signInWithPassword(credentials);
    setBusy(false);
    if (error) setMessage(t.authError);
    else if (data.session) onClose();
    else setMessage(t.signupSuccess);
  }
  return <div className="modal-backdrop" onMouseDown={onClose}>
    <div className="modal" role="dialog" aria-modal="true" aria-labelledby="auth-title" onMouseDown={(e) => e.stopPropagation()}>
      <button className="modal-close" onClick={onClose} aria-label={t.close}>×</button>
      <span className="section-label">{t.eyebrow}</span>
      <h2 id="auth-title">{t.authTitle}</h2><p>{t.authSubtitle}</p>
      <form onSubmit={emailAuth} className="form-grid">
        <label>{t.email}<input name="email" type="email" autoComplete="email" required /></label>
        <label>{t.password}<input name="password" type="password" autoComplete={signup ? "new-password" : "current-password"} minLength={6} required placeholder={t.passwordHint} /></label>
        <button className="button button-dark" disabled={busy}>{signup ? t.signup : t.login}</button>
      </form>
      {message && <p className="message" role="status">{message}</p>}
      <p className="auth-switch">{signup ? t.hasAccount : t.noAccount} <button onClick={() => { setSignup(!signup); setMessage(""); }}>{signup ? t.login : t.signup}</button></p>
    </div>
  </div>;
}

function formatPrice(value, language) {
  return value == null ? null : new Intl.NumberFormat(language === "es" ? "es-CR" : "en-US", {
    style: "currency", currency: "CRC", minimumFractionDigits: 2, maximumFractionDigits: 2,
  }).format(Number(value));
}

function ReservationList({ t, language, rows, admin, onAction, busy }) {
  if (!rows.length) return <p className="empty">{admin ? t.emptyAdmin : t.emptyBookings}</p>;
  return <div className="reservation-list">{rows.map((row) => <article className="reservation" key={row.id}>
    <div><span className={`status ${row.status}`}>{t[row.status]}</span><h3>{row.dog_name}</h3>
      <p>{t[row.service]}</p>
      <dl className="reservation-details">
        <div><dt>{t.startLabel}</dt><dd>{row.start_date}</dd></div>
        <div><dt>{t.endLabel}</dt><dd>{row.end_date}</dd></div>
        <div><dt>{row.service === "hotel" ? t.nightsLabel : t.durationLabel}</dt><dd>{row.duration ?? t.unavailablePrice}</dd></div>
        <div><dt>{row.service === "hotel" ? t.perNight : t.perDay}</dt><dd>{formatPrice(row.price_per_day, language) ?? t.unavailablePrice}</dd></div>
        <div><dt>{t.totalPrice}</dt><dd>{formatPrice(row.total_price, language) ?? t.unavailablePrice}</dd></div>
      </dl>
      {admin && <p>{t.emailLabel}: {row.customer_email}</p>}{row.notes && <p>{t.notesLabel}: {row.notes}</p>}
      {admin && row.birth_date && <p>{t.birthDate}: {row.birth_date}</p>}
      {admin && row.special_conditions && <p>{t.conditions}: {row.special_conditions}</p>}
    </div>
    <div className="reservation-actions">
      {admin && row.status === "pending" && <><button disabled={busy} onClick={() => onAction(row.id, "approved")}>{t.approve}</button><button disabled={busy} onClick={() => onAction(row.id, "rejected")}>{t.reject}</button></>}
      {!admin && ["pending", "approved"].includes(row.status) && <button disabled={busy} onClick={() => onAction(row.id, "cancel")}>{t.cancel}</button>}
    </div>
  </article>)}</div>;
}

function PriceSettings({ t, prices, loading, onSave }) {
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState("");
  async function save(event, service) {
    event.preventDefault();
    const price = new FormData(event.currentTarget).get("price");
    setBusy(true); setMessage("");
    try { await onSave(service, price); setMessage(t.priceSaved); }
    catch { setMessage(t.priceError); }
    finally { setBusy(false); }
  }
  return <section className="price-settings"><h3>{t.prices}</h3><p>{t.pricesDescription}</p>
    {loading ? <p role="status">{t.pricesLoading}</p> : !prices ? <p role="status">{t.priceLoadingError}</p> : <div className="price-grid">
      {["daycare", "hotel"].map((service) => <form key={`${service}-${prices[service]}`} onSubmit={(event) => save(event, service)}>
        <label>{t[service]} · {service === "hotel" ? t.perNight : t.perDay}
          <input name="price" type="number" min="0.01" max="99999999.99" step="0.01" required defaultValue={prices[service]} aria-label={`${t[service]} ${t.priceInCRC}`} />
        </label><button className="button button-dark" disabled={busy}>{t.savePrice}</button>
      </form>)}
    </div>}
    {message && <p className="message" role="status">{message}</p>}
  </section>;
}

function dogAge(birthDate, today) {
  const [year, month, day] = birthDate.split("-").map(Number);
  const [currentYear, currentMonth, currentDay] = today.split("-").map(Number);
  return currentYear - year - (currentMonth < month || (currentMonth === month && currentDay < day) ? 1 : 0);
}

function DogProfiles({ t, dogs, token, today, onSaved }) {
  const [editing, setEditing] = React.useState(null);
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  async function save(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true); setMessage("");
    try {
      const saved = await request(editing ? `/api/dogs/${editing.id}` : "/api/dogs", token, {
        method: editing ? "PUT" : "POST",
        body: JSON.stringify({ name: values.get("name"), birth_date: values.get("birth_date"), special_conditions: values.get("special_conditions") }),
      });
      onSaved(saved); setEditing(null); form.reset(); setMessage(t.dogSaved);
    } catch { setMessage(t.dogSaveFailed); }
    finally { setBusy(false); }
  }

  return <section className="section dashboard" id="mis-perros">
    <span className="section-label">PERRI CLUB / {t.myDogs}</span><h2>{t.myDogs}</h2><p className="page-description">{t.dogDescription}</p>
    <div className="reservation-list">{dogs.map((dog) => {
      const age = dogAge(dog.birth_date, today);
      return <article className="reservation" key={dog.id}>
        <div><h3>{dog.name}</h3><p>{t.birthDate}: {dog.birth_date} · {age < 1 ? t.underYear : `${age} ${t.yearsOld}`}</p>
          {dog.special_conditions && <p>{t.conditions}: {dog.special_conditions}</p>}</div>
        <div className="reservation-actions"><button type="button" onClick={() => { setEditing(dog); setMessage(""); }}>{t.editDog}</button></div>
      </article>;
    })}</div>
    <form className="booking-form dog-form" key={editing?.id || "new"} onSubmit={save}>
      <h3>{editing ? t.editDog : t.addDog}</h3>
      <div className="form-grid two-col">
        <label>{t.dogName}<input name="name" maxLength={80} required defaultValue={editing?.name || ""} placeholder={t.dogPlaceholder} /></label>
        <label>{t.birthDate}<input name="birth_date" type="date" max={today} required defaultValue={editing?.birth_date || ""} /></label>
        <label className="full">{t.conditions}<textarea name="special_conditions" maxLength={1000} rows="3" defaultValue={editing?.special_conditions || ""} placeholder={t.conditionsPlaceholder} /></label>
      </div>
      <div className="dog-form-actions"><button className="button button-dark" disabled={busy}>{t.saveDog}</button>
        {editing && <button type="button" className="text-link" onClick={() => { setEditing(null); setMessage(""); }}>{t.cancelEdit}</button>}</div>
    </form>
    {message && <p className="message" role="status">{message}</p>}
  </section>;
}

function App() {
  const [language, setLanguage] = React.useState(() => localStorage.getItem("perri-language") === "en" ? "en" : "es");
  const t = translations[language];
  const [session, setSession] = React.useState(null);
  const [user, setUser] = React.useState(null);
  const [userLoading, setUserLoading] = React.useState(false);
  const [authOpen, setAuthOpen] = React.useState(false);
  const [signOutError, setSignOutError] = React.useState(false);
  const [service, setService] = React.useState("daycare");
  const [start, setStart] = React.useState("");
  const [end, setEnd] = React.useState("");
  const [availability, setAvailability] = React.useState(null);
  const [checking, setChecking] = React.useState(false);
  const [busy, setBusy] = React.useState(false);
  const [message, setMessage] = React.useState("");
  const [rows, setRows] = React.useState([]);
  const [adminRows, setAdminRows] = React.useState([]);
  const [dogs, setDogs] = React.useState([]);
  const [prices, setPrices] = React.useState(null);
  const [pricesLoading, setPricesLoading] = React.useState(false);
  const [pricesError, setPricesError] = React.useState(false);
  const [page, setPage] = React.useState("home");
  const [menuOpen, setMenuOpen] = React.useState(() => window.innerWidth > 800);
  const [availabilityVersion, setAvailabilityVersion] = React.useState(0);
  const token = session?.access_token;
  const today = new Date().toISOString().slice(0, 10);
  const validRange = Boolean(start && end && end >= start && (service === "daycare" || end > start));

  React.useEffect(() => {
    document.documentElement.lang = language;
    localStorage.setItem("perri-language", language);
  }, [language]);
  React.useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);
  React.useEffect(() => {
    let active = true;
    setUser(null); setRows([]); setAdminRows([]); setDogs([]);
    if (token) {
      setUserLoading(true);
      Promise.all([request("/api/me", token), request("/api/reservations", token), request("/api/dogs", token)])
        .then(([me, bookings, profiles]) => {
          if (!active) return;
          setUser(me); setRows(bookings); setDogs(profiles);
          if (me.is_admin) request("/api/admin/reservations", token).then((result) => { if (active) setAdminRows(result); }).catch(() => { if (active) setMessage(t.error); });
        }).catch(() => { if (active) setMessage(t.error); }).finally(() => { if (active) setUserLoading(false); });
    } else setUserLoading(false);
    return () => { active = false; };
  }, [token, t.error]);
  React.useEffect(() => {
    let active = true;
    setAvailability(null);
    if (!validRange) { setChecking(false); return; }
    setChecking(true);
    const query = new URLSearchParams({ service, start_date: start, end_date: end });
    request(`/api/availability?${query}`).then((result) => {
      if (active) setAvailability(result.days.every((day) => day.remaining > 0));
    }).catch(() => { if (active) setMessage(t.error); }).finally(() => { if (active) setChecking(false); });
    return () => { active = false; };
  }, [service, start, end, validRange, t.error, availabilityVersion]);

  React.useEffect(() => {
    let active = true;
    if (!token || (page !== "new" && page !== "admin")) return;
    setPricesLoading(true); setPricesError(false);
    request("/api/service-prices").then((result) => {
      if (active) setPrices(Object.fromEntries(result.map((row) => [row.service, row.price_per_day])));
    }).catch(() => { if (active) { setPrices(null); setPricesError(true); } })
      .finally(() => { if (active) setPricesLoading(false); });
    return () => { active = false; };
  }, [page, token]);

  async function refresh() {
    const bookings = await request("/api/reservations", token);
    setRows(bookings);
    if (user?.is_admin) setAdminRows(await request("/api/admin/reservations", token));
    setAvailabilityVersion((version) => version + 1);
  }
  async function submit(event) {
    event.preventDefault();
    if (!token) { setAuthOpen(true); return; }
    if (!validRange) { setMessage(t.dateError); return; }
    const form = event.currentTarget;
    const values = new FormData(form);
    setBusy(true); setMessage("");
    try {
      await request("/api/reservations", token, { method: "POST", body: JSON.stringify({
        dog_id: Number(values.get("dog_id")), service, start_date: start, end_date: end, notes: values.get("notes"),
        expected_price_per_day: prices[service],
      }) });
      form.reset(); setStart(""); setEnd(""); setService("daycare");
      setMessage(t.success);
      try { await refresh(); } catch { setMessage(t.refreshError); }
    } catch (error) {
      if (error.status === 409 && error.detail === "price_changed") {
        try {
          const updated = await request("/api/service-prices");
          setPrices(Object.fromEntries(updated.map((row) => [row.service, row.price_per_day])));
          setMessage(t.priceChanged);
        } catch { setPrices(null); setPricesError(true); setMessage(t.priceLoadingError); }
      }
      else if (error.status === 409) { setMessage(t.conflict); setAvailabilityVersion((version) => version + 1); }
      else if (error.status === 404) setMessage(t.dogMissing);
      else setMessage(t.error);
    }
    finally { setBusy(false); }
  }
  async function action(id, status) {
    setBusy(true); setMessage("");
    try {
      await request(status === "cancel" ? `/api/reservations/${id}/cancel` : `/api/admin/reservations/${id}`, token,
        status === "cancel" ? { method: "POST" } : { method: "PATCH", body: JSON.stringify({ status }) });
      await refresh();
    } catch { setMessage(t.error); }
    finally { setBusy(false); }
  }
  async function signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) setSignOutError(true);
    else { setPage("home"); setMessage(""); setSignOutError(false); }
  }
  function navigate(next) {
    setPage(next);
    setMessage("");
    if (next !== page && (next === "new" || next === "admin")) {
      setPrices(null); setPricesLoading(true); setPricesError(false);
    }
    if (window.innerWidth <= 800) setMenuOpen(false);
    window.scrollTo(0, 0);
  }
  const chooseService = (value) => { setService(value); document.getElementById("reservar")?.scrollIntoView({ behavior: "smooth" }); };
  const duration = validRange ? (Date.parse(`${end}T00:00:00Z`) - Date.parse(`${start}T00:00:00Z`)) / 86400000 + (service === "daycare" ? 1 : 0) : null;
  const bookingForm = <form className="booking-form" onSubmit={submit}><div className="form-grid two-col">
    <label className="full">{t.dogSelect}<select name="dog_id" defaultValue="" required><option value="" disabled>{t.dogSelect}</option>{dogs.map((dog) => <option key={dog.id} value={dog.id}>{dog.name}</option>)}</select></label>
    {!dogs.length && <p className="form-note full">{t.noDogs} <button type="button" className="text-link" onClick={() => navigate("dogs")}>{t.addDog} →</button></p>}
    <label className="full">{t.service}<select value={service} onChange={(e) => setService(e.target.value)}><option value="daycare">{t.daycare}</option><option value="hotel">{t.hotel}</option></select></label>
    <label>{t.start}<input type="date" min={today} required value={start} onChange={(e) => setStart(e.target.value)} /></label>
    <label>{service === "hotel" ? t.endHotel : t.endDaycare}<input type="date" min={start || today} required value={end} onChange={(e) => setEnd(e.target.value)} /></label>
    <label className="full">{t.notes}<textarea name="notes" maxLength={1000} placeholder={t.notesPlaceholder} rows="3" /></label>
    </div>{checking && <p className="availability" role="status">{t.checking}</p>}{availability !== null && <p className={`availability ${availability ? "yes" : "no"}`} role="status">{availability ? t.available : t.unavailable}</p>}
    {pricesError && <p className="message" role="alert">{t.priceLoadingError}</p>}
    {prices?.[service] && <div className="price-summary"><strong>{t.estimate}</strong><p>{service === "hotel" ? t.perNight : t.perDay}: {formatPrice(prices[service], language)}</p>
      {duration !== null && <><p>{service === "hotel" ? t.nightsLabel : t.durationLabel}: {duration}</p><p>{t.totalPrice}: {formatPrice(Number(prices[service]) * duration, language)}</p></>}
      <small>{t.estimateNote}</small></div>}
    <p className="form-note">{t.pendingNote}</p>
    <button className="button button-dark full-button" disabled={busy || checking || availability === false || !dogs.length || pricesLoading || !prices?.[service]}>{busy ? t.submitting : t.submit} <span>↗</span></button>
    {message && <p className="message" role="status">{message}</p>}
  </form>;

  if (session) {
    const links = [
      { id: "home", label: t.home, icon: "home" },
      { id: "dogs", label: t.myDogs, icon: "dogs" },
      { id: "bookings", label: t.myBookings, icon: "bookings" },
      { id: "new", label: t.newBooking, icon: "new" },
      ...(user?.is_admin ? [{ id: "admin", label: t.navAdmin, icon: "admin" }] : []),
    ];
    const activeBookings = rows.filter((row) => row.end_date >= today && (row.status === "pending" || row.status === "approved")).length;
    const currentRows = rows.filter((row) => row.end_date >= today);
    const pastRows = rows.filter((row) => row.end_date < today);
    return <div className={`app-shell ${menuOpen ? "menu-open" : "menu-closed"}`}>
      {menuOpen && <button className="sidebar-backdrop" aria-label={t.closeMenu} onClick={() => setMenuOpen(false)} />}
      <aside className="sidebar" id="app-menu" aria-label={t.menu} hidden={!menuOpen}>
        <div className="sidebar-brand"><span className="brand-mark">✳</span><span className="brand-name">perri<span>club</span><i>.</i><small>HOTEL &amp; DAYCARE</small></span><button className="sidebar-close" aria-label={t.closeMenu} onClick={() => setMenuOpen(false)}>×</button></div>
        <div className="sidebar-content"><span className="sidebar-label">{t.workspace}</span>
          <nav aria-label={t.menu}>{links.map((link) => <button key={link.id} className={`sidebar-link ${page === link.id ? "selected" : ""}`} onClick={() => navigate(link.id)} aria-current={page === link.id ? "page" : undefined}><Icon name={link.icon} /><span>{link.label}</span>{page === link.id && <span className="active-dot" />}</button>)}</nav>
          <div className="sidebar-bottom"><span className="sidebar-label">{t.account}</span><button className="sidebar-link" onClick={signOut}><Icon name="logout" /><span>{t.signOut}</span></button></div>
        </div>
        <div className="sidebar-account"><span className="account-avatar">{(session.user?.email || "P").charAt(0).toUpperCase()}</span><div><strong>{t.member}</strong><small>{session.user?.email}</small></div></div>
      </aside>
      <div className="app-content">
        <header className="app-header">
          <div className="app-header-left"><button className="menu-toggle" aria-label={menuOpen ? t.closeMenu : t.openMenu} aria-expanded={menuOpen} aria-controls="app-menu" onClick={() => setMenuOpen(!menuOpen)}><span /><span /><span /></button><span className="header-divider" /><span className="header-breadcrumb">PERRI CLUB <span>/</span> <strong>{links.find((item) => item.id === page)?.label || t.home}</strong></span></div>
          <div className="app-header-right"><div className="language" aria-label="Language"><button className={language === "es" ? "active" : ""} onClick={() => setLanguage("es")}>ES</button><span>/</span><button className={language === "en" ? "active" : ""} onClick={() => setLanguage("en")}>EN</button></div><span className="header-avatar">{(session.user?.email || "P").charAt(0).toUpperCase()}</span></div>
        </header>
        <main className="app-main">
          {signOutError && <p className="message" role="alert">{t.error}</p>}
          {!user ? <div className="loading-panel"><p role="status">{userLoading ? t.verifying : t.error}</p>{!userLoading && <button className="button button-dark" onClick={() => window.location.reload()}>{t.retry}</button>}</div> :
          <>
            {page === "home" && <div className="home-page">
              <div className="page-intro"><div><span className="section-label">PERRI CLUB / {t.home}</span><h1>{t.welcome}</h1><p>{t.homeIntro}</p></div><button className="button button-dark" onClick={() => navigate("new")}><span>＋</span> {t.newBooking}</button></div>
              <div className="home-hero"><div className="home-hero-copy"><span className="hero-pill">✳ &nbsp; {t.homeTag}</span><h2>{t.homeTitle}</h2><p>{t.homeDescription}</p><button className="hero-cta" onClick={() => navigate("new")}>{t.book} <span>↗</span></button></div><div className="home-hero-image"><span className="hero-image-paw"><Icon name="dogs" /></span><span className="hero-image-label">GOOD DOG CLUB <span>✳</span></span></div></div>
              <div className="stat-grid"><button className="stat-card" onClick={() => navigate("dogs")}><span className="stat-icon"><Icon name="dogs" /></span><span><small>{t.dogsCount}</small><strong>{dogs.length}</strong></span><span className="stat-arrow">↗</span></button><button className="stat-card" onClick={() => navigate("bookings")}><span className="stat-icon"><Icon name="bookings" /></span><span><small>{t.bookingsCount}</small><strong>{activeBookings}</strong></span><span className="stat-arrow">↗</span></button><button className="stat-card" onClick={() => navigate("bookings")}><span className="stat-icon"><Icon name="new" /></span><span><small>{t.pendingCount}</small><strong>{rows.filter((row) => row.status === "pending").length}</strong></span><span className="stat-arrow">↗</span></button></div>
              <div className="home-bottom"><section className="home-panel"><div className="panel-heading"><div><span className="section-label">PERRI CLUB</span><h3>{t.recentBookings}</h3></div><button className="text-link" onClick={() => navigate("bookings")}>{t.seeAll} →</button></div>{rows.length ? <ReservationList t={t} language={language} rows={rows.slice(0, 2)} onAction={action} busy={busy} /> : <div className="home-empty"><span className="empty-icon"><Icon name="bookings" /></span><p>{t.noRecent}</p></div>}{message && <p className="message" role="status">{message}</p>}</section>
                <section className="home-tip"><span className="tip-star">✳</span><span className="section-label">{t.workspace}</span><h3>{t.getStarted}</h3><p>{t.getStartedText}</p><button className="text-link" onClick={() => navigate("dogs")}>{t.myDogs} →</button></section></div>
            </div>}
            {page === "dogs" && <DogProfiles key={user.id} t={t} dogs={dogs} token={token} today={today} onSaved={(saved) => setDogs((current) => [...current.filter((dog) => dog.id !== saved.id), saved])} />}
            {page === "new" && <section className="section booking-section" id="reservar"><div className="booking-copy"><span className="section-label">PERRI CLUB / {t.newBooking}</span><h2>{t.bookingTitle}</h2><p>{t.bookingIntro}</p><div className="booking-flower">✳</div></div>{bookingForm}</section>}
            {page === "bookings" && <section className="section dashboard" id="mis-reservas"><div className="dashboard-heading"><div><span className="section-label">PERRI CLUB / {t.myBookings}</span><h2>{t.myBookings}</h2><p className="page-description">{t.bookingDescription}</p></div><button className="text-link" onClick={() => refresh().catch(() => setMessage(t.error))}>{t.refresh} ↻</button></div>{message && <p className="message" role="status">{message}</p>}
              <h3 className="booking-group-title">{t.currentBookings}</h3>{currentRows.length ? <ReservationList t={t} language={language} rows={currentRows} onAction={action} busy={busy} /> : <p className="empty">{t.noCurrent}</p>}
              <h3 className="booking-group-title">{t.pastBookings}</h3>{pastRows.length ? <ReservationList t={t} language={language} rows={pastRows} onAction={action} busy={busy} /> : <p className="empty">{t.noPast}</p>}
            </section>}
            {page === "admin" && user.is_admin && <section className="section dashboard admin" id="administracion"><div className="dashboard-heading"><div><span className="section-label">PERRI CLUB / {t.navAdmin}</span><h2>{t.adminTitle}</h2><p className="page-description">{t.adminDescription}</p></div><button className="text-link" onClick={() => refresh().catch(() => setMessage(t.error))}>{t.refresh} ↻</button></div>{message && <p className="message" role="status">{message}</p>}
              <PriceSettings t={t} prices={prices} loading={pricesLoading} onSave={async (serviceName, price) => {
                const updated = await request(`/api/admin/service-prices/${serviceName}`, token, { method: "PUT", body: JSON.stringify({ price_per_day: price }) });
                setPrices((current) => ({ ...current, [serviceName]: updated.price_per_day }));
              }} />
              <h3 className="booking-group-title">{t.adminTitle}</h3><ReservationList t={t} language={language} rows={adminRows} admin onAction={action} busy={busy} /></section>}
          </>}
        </main>
      </div>
    </div>;
  }
  return <>
    <header className="site-header" id="inicio"><div className="nav-wrap">
      <Logo />
      <nav aria-label="Main"><a href="#servicios">{t.navServices}</a><a href="#como-funciona">{t.navHow}</a>{user && <a href="#mis-perros">{t.myDogs}</a>}{session && <a href="#mis-reservas">{t.navBookings}</a>}{user?.is_admin && <a href="#administracion">{t.navAdmin}</a>}</nav>
      <div className="nav-actions"><div className="language" aria-label="Language"><button className={language === "es" ? "active" : ""} onClick={() => setLanguage("es")}>ES</button><span>/</span><button className={language === "en" ? "active" : ""} onClick={() => setLanguage("en")}>EN</button></div>
        <button className="nav-login" onClick={() => setAuthOpen(true)}>{t.signIn}</button>
        <a className="button button-small button-dark nav-book" href="#reservar">{t.book} <span>↗</span></a>
      </div>
    </div></header>

    <main>
      <section className="hero"><div className="hero-content">
        <span className="section-label"><span className="sparkle">✳</span> {t.eyebrow}</span>
        <h1>{t.hero1}<br /><em>{t.hero2}</em></h1><p>{t.intro}</p>
        <div className="hero-actions"><a className="button button-dark" href="#reservar">{t.book} <span>↗</span></a><a className="text-link" href="#servicios">{t.discover} <span>↓</span></a></div>
        <div className="hero-foot"><span className="paw">✳</span><span>{t.heroBadge}<small>{t.heroBadgeSub}</small></span></div>
      </div><div className="hero-image" role="img" aria-label={language === "es" ? "Perro feliz al aire libre" : "Happy dog outdoors"}><div className="image-stamp">GOOD<br />DOG<br /><span>✳</span> CLUB</div><div className="image-caption">A LITTLE MORE WAG, A LOT MORE LOVE.</div></div></section>
      <div className="trust-bar"><span>✳ &nbsp; {t.trust1}</span><span>✳ &nbsp; {t.trust2}</span><span>✳ &nbsp; {t.trust3}</span></div>
      <section className="section services" id="servicios"><div className="section-heading"><div><span className="section-label">{t.servicesLabel}</span><h2>{t.servicesTitle}<br /><em>{t.servicesTitleAccent}</em></h2></div><p>{t.servicesIntro}</p></div>
        <div className="service-grid"><article className="service-card daycare-card"><div className="service-visual daycare-visual"><span className="service-tag">{t.days}</span><span className="service-doodle">✳</span></div><div className="service-copy"><div><h3>{t.daycare}</h3><p>{t.daycareDesc}</p></div><button onClick={() => chooseService("daycare")} aria-label={t.learn + " " + t.daycare}>↗</button></div></article>
          <article className="service-card hotel-card"><div className="service-visual hotel-visual"><span className="service-tag">{t.nights}</span><span className="service-doodle">☼</span></div><div className="service-copy"><div><h3>{t.hotel}</h3><p>{t.hotelDesc}</p></div><button onClick={() => chooseService("hotel")} aria-label={t.learn + " " + t.hotel}>↗</button></div></article></div>
      </section>
      <section className="section how" id="como-funciona"><span className="section-label">{t.howLabel}</span><h2>{t.howTitle}</h2><div className="steps">{[1, 2, 3].map((n) => <article key={n}><span className="step-number">0{n} <span>✳</span></span><h3>{t[`step${n}`]}</h3><p>{t[`step${n}Desc`]}</p></article>)}</div></section>
      <section className="section booking-section" id="reservar"><div className="booking-copy"><span className="section-label">{t.bookingLabel}</span><h2>{t.bookingTitle}</h2><p>{t.bookingIntro}</p><div className="booking-flower">✳</div></div>
        <div className="booking-form"><p>{t.signedOutBooking}</p><button className="button button-dark" onClick={() => setAuthOpen(true)}>{t.signIn} ↗</button></div></section>
    </main>
    <footer><Logo /><p>{t.footerText}</p><span>{t.footerNote} ✳</span></footer>
    {authOpen && <AuthDialog t={t} onClose={() => setAuthOpen(false)} />}
  </>;
}

createRoot(document.getElementById("root")).render(<App />);
