import { parseReport, type Report } from './parse';

const LOGIN_URL = 'https://api.ceiti.md/date/login';

export class GradesError extends Error {}

/** Logs in from the phone, straight to the college. The IDNP goes nowhere else. */
export async function fetchReport(idnp: string): Promise<Report> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 20000);
  let html: string;
  try {
    const response = await fetch(LOGIN_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: `idnp=${encodeURIComponent(idnp)}`,
      signal: controller.signal,
    });
    if (!response.ok) throw new GradesError('Serverul colegiului nu răspunde. Încearcă mai târziu.');
    html = await response.text();
  } catch (error) {
    if (error instanceof GradesError) throw error;
    throw new GradesError('Nu am putut ajunge la api.ceiti.md. Verifică internetul.');
  } finally {
    clearTimeout(timeout);
  }

  if (/window\._cf_chl_opt\s*=/.test(html)) {
    throw new GradesError('Colegiul cere o verificare în browser. Încearcă mai târziu.');
  }
  if (!html.includes('id="date-personale"')) {
    throw new GradesError('IDNP-ul nu a fost acceptat. Verifică cele 13 cifre.');
  }
  try {
    return parseReport(html);
  } catch {
    throw new GradesError('Pagina colegiului s-a schimbat și nu o pot citi.');
  }
}
