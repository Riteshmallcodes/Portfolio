export const CONTACT_EMAIL = 'rmall8726@gmail.com';

export function buildMailto({ name = '', email = '', projectType = '', budget = '', message = '' } = {}) {
  const cleanName = name.trim();
  const subject = cleanName
    ? `New project enquiry from ${cleanName}`
    : 'New project enquiry from your portfolio';
  const body = [
    message.trim(),
    '',
    '—',
    `Name: ${cleanName}`,
    `Email: ${email.trim()}`,
    `Project type: ${projectType}`,
    `Budget: ${budget}`,
  ].join('\n');
  return `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
