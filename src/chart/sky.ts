// Where the Sun, Moon and planets were at a given moment, and the horizon for a given place.
//
// The source framework works these out with the Swiss Ephemeris. This uses astronomy-engine instead, a
// pure JavaScript library under the MIT licence, accurate to about one arcminute. That is far
// finer than anything here depends on: a zodiac sign spans 30 degrees, a Human Design gate
// 5.625 degrees and a line 0.9375 degrees. A result can differ from the source framework's only when a
// body sits within about an arcminute of a boundary.
//
// One body the source framework lists is not here: Chiron. Its orbit is not in this library.

import * as Astronomy from "astronomy-engine";

export const ZODIAC_SIGNS = ["Aries", "Taurus", "Gemini", "Cancer", "Leo", "Virgo", "Libra", "Scorpio", "Sagittarius", "Capricorn", "Aquarius", "Pisces"] as const;

export type Birth = {
  /** The date of birth, YYYY-MM-DD. */
  date: string;
  /** The local time of birth, HH:MM in 24-hour time. Without it, noon is used and some results are marked uncertain. */
  time?: string;
  /** The time zone of the birthplace as an IANA name, such as America/Vancouver. Needed to use a birth time. */
  timezone?: string;
  /** Latitude of the birthplace, north positive. */
  lat?: number;
  /** Longitude of the birthplace, east positive. */
  lng?: number;
  /** The full name given at birth. Only numerology uses it. */
  name?: string;
};

export type Position = { name: string; longitude: number; sign: string; signIndex: number; degree: number; retrograde: boolean };

export const norm = (deg: number) => ((deg % 360) + 360) % 360;
const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;

export function parseDate(date: string): { year: number; month: number; day: number } {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date.trim());
  if (!m) throw new Error(`Birth date must look like 1990-05-15, not "${date}".`);
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) throw new Error(`${date} is not a real date.`);
  if (year < 1900 || year > 2100) throw new Error("Birth years from 1900 to 2100 are supported.");
  return { year, month, day };
}

/** How far a time zone was from UTC at a given instant, in minutes. */
function offsetMinutes(timezone: string, instant: Date): number {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: timezone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" }).formatToParts(instant);
  const get = (type: string) => Number(parts.find((p) => p.type === type)?.value);
  return (Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second")) - instant.getTime()) / 60000;
}

export type Moment = { instant: Date; timeKnown: boolean; note: string | null };

/** The instant of birth in UTC. With no usable birth time, noon UTC on the date stands in, as the source framework does. */
export function moment(birth: Birth): Moment {
  const { year, month, day } = parseDate(birth.date);
  const noon = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
  if (!birth.time) return { instant: noon, timeKnown: false, note: "No birth time was given, so noon was used." };
  const t = /^(\d{1,2}):(\d{2})(?::(\d{2}))?$/.exec(birth.time.trim());
  if (!t || Number(t[1]) > 23 || Number(t[2]) > 59) throw new Error(`Birth time must look like 05:43 in 24-hour time, not "${birth.time}".`);
  if (!birth.timezone) return { instant: noon, timeKnown: false, note: "A birth time was given without a time zone, so it could not be used and noon was used instead." };
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: birth.timezone });
  } catch {
    throw new Error(`"${birth.timezone}" is not a time zone name. Use an IANA name such as America/Vancouver or Europe/London.`);
  }
  // find the UTC instant whose local time in that zone is the birth time
  const wall = Date.UTC(year, month - 1, day, Number(t[1]), Number(t[2]), Number(t[3] ?? 0));
  let instant = new Date(wall - offsetMinutes(birth.timezone, new Date(wall)) * 60000);
  instant = new Date(wall - offsetMinutes(birth.timezone, instant) * 60000);
  return { instant, timeKnown: true, note: null };
}

const BODIES: [string, Astronomy.Body][] = [
  ["Mercury", Astronomy.Body.Mercury], ["Venus", Astronomy.Body.Venus], ["Mars", Astronomy.Body.Mars], ["Jupiter", Astronomy.Body.Jupiter],
  ["Saturn", Astronomy.Body.Saturn], ["Uranus", Astronomy.Body.Uranus], ["Neptune", Astronomy.Body.Neptune], ["Pluto", Astronomy.Body.Pluto],
];

/** The Moon's ascending node as it truly was at that instant, from the plane of the Moon's motion. */
function trueNode(time: Astronomy.AstroTime): number {
  const s = Astronomy.GeoMoonState(time);
  const toEcliptic = Astronomy.Rotation_EQJ_ECT(time);
  const r = Astronomy.RotateVector(toEcliptic, new Astronomy.Vector(s.x, s.y, s.z, time));
  const v = Astronomy.RotateVector(toEcliptic, new Astronomy.Vector(s.vx, s.vy, s.vz, time));
  // the orbit's axis; the node lies where the orbit's plane crosses the ecliptic going north
  const hx = r.y * v.z - r.z * v.y, hy = r.z * v.x - r.x * v.z;
  return norm(deg(Math.atan2(hx, -hy)));
}

function longitudes(instant: Date): Record<string, number> {
  const time = Astronomy.MakeTime(instant);
  const out: Record<string, number> = { Sun: Astronomy.SunPosition(time).elon, Moon: Astronomy.EclipticGeoMoon(time).lon };
  for (const [name, body] of BODIES) out[name] = Astronomy.Ecliptic(Astronomy.GeoVector(body, time, true)).elon;
  out.NorthNode = trueNode(time);
  return out;
}

/** Tropical positions of the Sun, Moon, eight planets and the Moon's north node. */
export function positions(instant: Date): Position[] {
  const now = longitudes(instant);
  const later = longitudes(new Date(instant.getTime() + 3600_000));
  return Object.entries(now).map(([name, longitude]) => {
    let moved = later[name] - longitude;
    if (moved > 180) moved -= 360;
    if (moved < -180) moved += 360;
    const signIndex = Math.floor(norm(longitude) / 30);
    return { name, longitude: norm(longitude), sign: ZODIAC_SIGNS[signIndex], signIndex, degree: norm(longitude) % 30, retrograde: moved < 0 };
  });
}

export const sunLongitude = (instant: Date) => Astronomy.SunPosition(Astronomy.MakeTime(instant)).elon;

/** The gap between the tropical and sidereal zodiacs (Lahiri), in degrees. */
export function ayanamsa(instant: Date): number {
  const centuries = (instant.getTime() - Date.UTC(2000, 0, 1, 12)) / (36525 * 86400_000);
  // 23 deg 51' 11" at the start of 2000, growing with the precession of the equinoxes
  return 23.85306 + 1.396972 * centuries + 0.000308 * centuries * centuries;
}

/** The tilt of the Earth's axis, in degrees. */
function obliquity(instant: Date): number {
  const t = (instant.getTime() - Date.UTC(2000, 0, 1, 12)) / (36525 * 86400_000);
  return 23.4392911 - 0.0130042 * t - 1.64e-7 * t * t + 5.04e-7 * t * t * t;
}

export type Houses = { cusps: number[]; ascendant: number; midheaven: number; system: "Placidus" | "Porphyry" };

/** The rising degree, the midheaven and the twelve house cusps for a place and moment. Placidus houses, as the source framework uses. */
export function houses(instant: Date, lat: number, lng: number): Houses {
  const e = rad(obliquity(instant));
  const ramc = norm(Astronomy.SiderealTime(Astronomy.MakeTime(instant)) * 15 + lng);
  const phi = rad(lat);
  const midheaven = norm(deg(Math.atan2(Math.sin(rad(ramc)), Math.cos(rad(ramc)) * Math.cos(e))));
  const ascendant = norm(deg(Math.atan2(Math.cos(rad(ramc)), -(Math.sin(rad(ramc)) * Math.cos(e) + Math.tan(phi) * Math.sin(e)))));

  // Placidus divides each planet's time above or below the horizon into thirds. Each cusp is found by repeating the estimate until it settles.
  const placidus = (offset: number, fraction: number, above: boolean): number | null => {
    let ra = norm(ramc + offset);
    for (let i = 0; i < 60; i++) {
      const dec = Math.atan(Math.tan(e) * Math.sin(rad(ra)));
      const x = Math.tan(phi) * Math.tan(dec);
      if (Math.abs(x) > 1) return null;
      const arc = deg(Math.asin(x));
      const next = norm(above ? ramc + (90 + arc) * fraction : ramc + 180 - (90 - arc) * fraction);
      if (Math.abs(next - ra) < 1e-7) { ra = next; break; }
      ra = next;
    }
    return norm(deg(Math.atan2(Math.sin(rad(ra)), Math.cos(rad(ra)) * Math.cos(e))));
  };

  const c11 = placidus(30, 1 / 3, true), c12 = placidus(60, 2 / 3, true), c2 = placidus(120, 2 / 3, false), c3 = placidus(150, 1 / 3, false);
  const cusps = new Array<number>(12);
  let system: Houses["system"] = "Placidus";
  cusps[0] = ascendant;
  cusps[9] = midheaven;
  if (c11 === null || c12 === null || c2 === null || c3 === null) {
    // near the poles some degrees never rise, and Placidus has no answer; split the quadrants evenly instead
    system = "Porphyry";
    const span = (from: number, to: number) => norm(to - from);
    cusps[10] = norm(midheaven + span(midheaven, ascendant) / 3);
    cusps[11] = norm(midheaven + (2 * span(midheaven, ascendant)) / 3);
    const ic = norm(midheaven + 180);
    cusps[1] = norm(ascendant + span(ascendant, ic) / 3);
    cusps[2] = norm(ascendant + (2 * span(ascendant, ic)) / 3);
  } else {
    cusps[10] = c11; cusps[11] = c12; cusps[1] = c2; cusps[2] = c3;
  }
  cusps[3] = norm(midheaven + 180);
  for (const [a, b] of [[4, 10], [5, 11], [6, 0], [7, 1], [8, 2]]) cusps[a] = norm(cusps[b] + 180);
  return { cusps, ascendant, midheaven, system };
}

/** Which house a degree of the zodiac falls in. */
export function houseOf(longitude: number, cusps: number[]): number {
  for (let i = 0; i < 12; i++) {
    const here = cusps[i], next = cusps[(i + 1) % 12];
    if (here < next ? longitude >= here && longitude < next : longitude >= here || longitude < next) return i + 1;
  }
  return 1;
}

export const signOf = (longitude: number) => ({ sign: ZODIAC_SIGNS[Math.floor(norm(longitude) / 30)], degree: Math.round((norm(longitude) % 30) * 100) / 100 });
