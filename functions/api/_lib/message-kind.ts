type Message = { name?: string; email?: string; company?: string; message?: string };

/** Our own checks of the forms. They use addresses that can never belong to a customer. */
export function isTest({ name = "", email = "" }: Message) {
  return /@(?:[\w-]+\.)*(?:example\.(?:com|org|net)|test\.com)\s*$/i.test(email) || (/^website test$/i.test(name.trim()) && /@aicloudstrategist\.com$/i.test(email.trim()));
}

/** Mass advertising sent through the form. It is still shown, but in its own list, in case a real person ends up there. */
export function looksLikeJunk({ email = "", company = "", message = "" }: Message) {
  return /@aicloudstrategist\.com$/i.test(email.trim())
    || (/^google$/i.test(company.trim()) && !/@google\.com$/i.test(email.trim()))
    || /\bbange\b|dog harness|\b(just visited|quick look at) aicloudstrategist\.com/i.test(message);
}
