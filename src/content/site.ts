import duelFaceOff from "@/assets/photos/duel-face-off.jpg";
import plaza from "@/assets/photos/plaza.jpg";
import portraitSmile from "@/assets/photos/portrait-smile.jpg";
import sparks from "@/assets/photos/sparks.jpg";
import stageCrowd from "@/assets/photos/stage-crowd.jpg";
import venue from "@/assets/photos/venue.jpg";

// Single source of truth for the site's copy.
// TODO: replace the placeholder name, bands and dates with the artist's real data.

export const artist = {
  name: "Memo Ramírez",
  firstName: "Memo",
  lastName: "Ramírez",
  tagline: "El fuelle que hace temblar los escenarios",
  bio: "Desde niño el acordeón fue su voz. Hoy es a quien las bandas más prestigiosas llaman cuando el escenario exige fuego, precisión y sentimiento. Cada nota es una historia de carretera, de fiestas que no terminan y de un estilo que no se copia.",
  email: "booking@example.com",
  phone: "+52 000 000 0000",
};

// Welcome message on the entry screen.
export const intro = {
  kicker: "Bienvenidos",
  title: "Sube el volumen",
  message:
    "Estás a punto de entrar a un lugar donde el fuelle manda. Prepárate para sentirlo.",
  enter: "Entrar",
  enterLoading: "Cargando…",
  enterStarting: "Entrando…",
  enterError: "La música no arrancó. Toca Entrar otra vez.",
  enterMuted: "Entrar sin sonido",
};

export const stats = [
  { value: 20, suffix: "+", label: "Años de trayectoria" },
  { value: 1500, suffix: "+", label: "Presentaciones en vivo" },
  { value: 12, suffix: "", label: "Bandas de primer nivel" },
  { value: 3, suffix: "", label: "Países en gira" },
];

// Bands and artists he has played with. Add `years` / `note` when confirmed.
export const bands: { name: string; years?: string; note?: string }[] = [
  { name: "Banda MS" },
  { name: "Remmy Valenzuela" },
  { name: "Alfredo Olivas" },
  { name: "Gerardo Ortiz" },
  { name: "Edén Muñoz" },
  { name: "Calibre 50" },
];

export const duel = {
  title: "El Duelo",
  rival: "Alfredo Olivas",
  headline: "Frente a frente con Alfredo Olivas",
  body: "Una noche que quedó en la memoria del regional mexicano: el acordeón contra una de las voces más fuertes del género. Nadie se movió de su lugar hasta la última nota.",
};

export const photos = {
  hero: { src: stageCrowd, alt: "Memo Ramírez tocando el acordeón en un escenario frente al público" },
  about: { src: portraitSmile, alt: "Retrato de Memo Ramírez sonriendo con su acordeón" },
  faceOff: {
    src: duelFaceOff,
    alt: "Alfredo Olivas y Memo Ramírez frente a frente con sus acordeones en un escenario lleno",
  },
  duel: { src: sparks, alt: "Memo Ramírez cantando con el acordeón entre chispas en el escenario" },
};

export const music = {
  src: "/audio/pasion-de-acero.mp3",
  title: "Pasión de Acero",
};

export const video = {
  src: "/videos/memo-en-vivo.mp4",
  poster: "/videos/memo-en-vivo-poster.jpg",
  label: "Memo Ramírez tocando el acordeón en vivo",
  title: "En vivo",
  headline: "Así suena el fuelle",
};

export const gallery = [
  { title: "En vivo", caption: "Escenarios grandes y público entregado", photo: photos.hero },
  { title: "Plaza", caption: "Plazas llenas de norte a sur", photo: { src: plaza, alt: "Memo Ramírez en una plaza con la banda detrás" } },
  { title: "Fuego", caption: "Con todo en cada presentación", photo: photos.duel },
  { title: "Fiesta", caption: "Bailes que no terminan", photo: { src: venue, alt: "Memo Ramírez tocando en un salón lleno" } },
  { title: "Pasión", caption: "Cada nota desde el corazón", photo: photos.about },
];
