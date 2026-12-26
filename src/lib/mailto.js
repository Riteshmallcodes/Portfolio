export const CONTACT_EMAIL = 'rmall8726@gmail.com';

/**
 * Build a mailto: link that opens the visitor's email app with the
 * subject and body already filled in from the contact form.
 * No backend, no database — the email goes straight from the visitor.
 */
export function buildMailto({ name, email, projectType, budget, message }) {
  const clean = (value) => String(value ?? '').trim();
  const subject = `New project enquiry from ${clean(name) || 'your portfolio'}`;
  const lines = [
    `Hi Ritesh,`,
    ``,
    clean(message),
    ``,
    `---`,
    `Name: ${clean(name)}`,
    `Email: ${clean(email)}`,
    `Project type: ${clean(projectType)}`,
    `Budget: ${clean(budget)}`,
  ];
  const body = lines.join('\n');
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
