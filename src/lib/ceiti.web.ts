// The web app never talks to the college: the grades are pasted in (see paste.web.ts).
import type { Report } from './parse';

export class GradesError extends Error {}

export async function fetchReport(_idnp: string): Promise<Report> {
  throw new GradesError('Pe web, notele se adaugă prin lipire.');
}
