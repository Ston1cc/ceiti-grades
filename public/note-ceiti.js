// Note CEITI, script for the free Scriptable app (iPhone).
// It gets your grade page over your own connection and opens it in the web app.
const SITE = "https://ceiti-grades.vercel.app";
const KEY = "note-ceiti-idnp";

async function say(title, message) {
  const alert = new Alert();
  alert.title = title;
  alert.message = message;
  alert.addAction("OK");
  await alert.presentAlert();
}

async function askIdnp() {
  const alert = new Alert();
  alert.title = "IDNP";
  alert.message = "Rămâne în Keychain pe acest telefon.";
  alert.addTextField("13 cifre").setNumberPadKeyboard();
  alert.addAction("Salvează");
  alert.addCancelAction("Anulează");
  if ((await alert.presentAlert()) === -1) return null;
  const value = alert.textFieldValue(0).trim();
  if (/^\d{13}$/.test(value)) return value;
  await say("IDNP greșit", "Trebuie să aibă 13 cifre.");
  return null;
}

async function main() {
  const idnp = Keychain.contains(KEY) ? Keychain.get(KEY) : await askIdnp();
  if (!idnp) return;

  const request = new Request("https://api.ceiti.md/date/login");
  request.method = "POST";
  request.headers = { "Content-Type": "application/x-www-form-urlencoded" };
  request.body = "idnp=" + idnp;

  let html;
  try {
    html = await request.loadString();
  } catch (error) {
    return say("Fără conexiune", "Nu am putut ajunge la api.ceiti.md.");
  }
  if (!html.includes('id="date-personale"')) {
    if (Keychain.contains(KEY)) Keychain.remove(KEY);
    return say("Nu am găsit notele", "Verifică IDNP-ul și încearcă din nou.");
  }
  Keychain.set(KEY, idnp);

  const view = new WebView();
  await view.loadURL(SITE + "/#d=" + Data.fromString(html).toBase64String());
  await view.present(true);
}

if (config.runsInWidget) {
  const widget = new ListWidget();
  const title = widget.addText("Note CEITI");
  title.font = Font.boldSystemFont(18);
  widget.addText("Apasă pentru note").font = Font.systemFont(13);
  Script.setWidget(widget);
} else {
  await main();
}
Script.complete();
