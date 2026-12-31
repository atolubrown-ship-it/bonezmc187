import type { SiteText } from "@/lib/text";

export const DE: Record<string, string> = {
  "Show all reviews": "Alle Stimmen anzeigen", "Cancel": "Abbrechen", "Home": "Start", "About": "Über uns", "Make a Wish": "Wünsch dir was", "Make a wish": "Wünsch dir was", "Contact": "Kontakt", "Reviews": "Stimmen",
  "Watch": "Ansehen", "Pause": "Pause", "Read more": "Mehr lesen", "Show less": "Weniger anzeigen", "Follow us": "Folge uns",
  "Goal": "Unser Ziel", "Registered members": "Registrierte Mitglieder", "Wishes received": "Eingegangene Wünsche", "Ongoing wishes": "Wünsche in Arbeit",
  "Send us a message.": "Schreib uns eine Nachricht.", "Privacy Policy": "Datenschutzerklärung", "Terms and Conditions": "Nutzungsbedingungen",
  "Name": "Name", "Email": "E-Mail", "Message": "Nachricht", "Send message": "Nachricht senden", "Message sent.": "Deine Nachricht ist angekommen.",
  "Your message wasn’t sent. Try again.": "Das hat nicht geklappt. Bitte versuch es noch einmal.",
  "The contact form isn’t connected yet.": "Das Kontaktformular ist gerade nicht verfügbar.",
  "Registration isn’t connected yet.": "Die Registrierung ist gerade nicht verfügbar.",
  "Checking your progress…": "Dein Stand wird geladen …", "Email verified. Your username is": "E-Mail bestätigt. Dein Benutzername lautet",
  "Copy username": "Benutzernamen kopieren", "Username copied.": "Benutzername kopiert.", "Copy activation code": "Aktivierungscode kopieren", "Code copied.": "Code kopiert.",
  "Press and hold the code to copy it.": "Halte den Code gedrückt, um ihn zu kopieren.", "Press and hold the username to copy it.": "Halte den Benutzernamen gedrückt, um ihn zu kopieren.",
  "Save this activation code now. It is shown only once.": "Speichere deinen Aktivierungscode jetzt. Er wird nur einmal angezeigt.",
  "Get a new activation code (the old one stops working)": "Neuen Aktivierungscode erstellen (der alte wird ungültig)",
  "Registered": "Registriert am", "Account status": "Kontostatus", "Registration complete": "Registrierung abgeschlossen",
  "Latest notification": "Neueste Mitteilung", "No notifications yet.": "Noch keine Mitteilungen.",
  "Sign out on this device": "Auf diesem Gerät abmelden", "Sign out": "Abmelden", "Try again": "Erneut versuchen",
  "We couldn’t load your progress.": "Dein Stand konnte nicht geladen werden.", "Code sent to": "Code gesendet an", "Resend in": "Erneut in",
  "We couldn’t send the code. Wait a minute and try again.": "Der Code konnte nicht gesendet werden. Versuch es in einer Minute noch einmal.",
  "That code is wrong or has expired. Check it or request a new one.": "Der Code ist falsch oder abgelaufen. Prüf ihn oder fordere einen neuen an.",
  "We couldn’t save that. Try again.": "Das konnte nicht gespeichert werden. Bitte versuch es noch einmal.",
  "We couldn’t create a new code. Try again.": "Es konnte kein neuer Code erstellt werden. Bitte versuch es noch einmal.",
  "Invalid agent referral ID.": "Diese Empfehlungs-ID ist ungültig.", "Too many attempts. Please contact us.": "Zu viele Versuche. Bitte melde dich bei uns.",
};

export const tr = (lang: string, s: string) => lang !== "de" ? s : s.startsWith("Details:") ? "" : DE[s] ?? s;

export const TEXT_DE: Partial<SiteText> = {
  reviews_more: "", reviews_empty: "",
  form_title: "Bestätige deine E-Mail-Adresse *", form_email: "E-Mail-Adresse", form_request: "Code anfordern", form_resend: "Code erneut senden",
  form_code: "Code eingeben", form_verify: "Bestätigen", form_expiry: "Der Code ist 10 Minuten gültig.",
  form_agent: "Empfehlungs-ID deines Agenten *", form_continue: "Weiter zu deinem Stand",
  email_verify_subject: "Bestätige deine E-Mail-Adresse", email_signin_subject: "Dein Anmeldecode",
  email_verify_line: "Gib diesen Code ein, um deine E-Mail-Adresse zu bestätigen.", email_signin_line: "Schön, dass du wieder da bist. Gib diesen Code ein, um weiterzumachen.",
  email_expiry_line: "Der Code ist 10 Minuten gültig. Gib ihn an niemanden weiter.",
};

export const CONTENT_DE = {
  description: "Registriere dich, sichere dir deinen Aktivierungscode und verfolge deinen Stand.",
  about: "Hier kannst du dich registrieren, deinen eigenen Benutzernamen erhalten und deinen Stand verfolgen. Bestätige deine E-Mail-Adresse, bewahre deinen Aktivierungscode gut auf und schau jederzeit wieder vorbei.",
  privacy: "Wir speichern deine E-Mail-Adresse, deinen Benutzernamen, den Stand deiner Registrierung und deine Nachrichten an uns. Ein Cookie mit einer zufälligen Kennung merkt sich, ob du unser Video schon angesehen hast. Wenn deine Daten gelöscht werden sollen, melde dich bei uns.",
  terms: "Eine Registrierung garantiert nicht, dass ein Wunsch erfüllt wird.",
  email_footer: "Falls du diese E-Mail nicht angefordert hast, kannst du sie einfach ignorieren.",
  reviews_label: "Stimmen", policy_label: "Datenschutz",
};
