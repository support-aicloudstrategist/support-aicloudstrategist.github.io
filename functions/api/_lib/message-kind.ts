type Message = { name?: string; email?: string; company?: string; message?: string };

/** Our own checks of the forms. They use addresses that can never belong to a customer. */
export function isTest({ name = "", email = "" }: Message) {
  return /@(?:[\w-]+\.)*(?:example\.(?:com|org|net)|test\.com)\s*$/i.test(email) || (/^website test$/i.test(name.trim()) && /@aicloudstrategist\.com$/i.test(email.trim()));
}

/** Newsletters, offers and sign-up codes in the mailbox. A real customer writes a plain email to us alone. */
export function looksLikeBulkMail({ email = "", subject = "", preview = "", headers = [] }: { email?: string; subject?: string; preview?: string; headers?: Array<{ name?: string; value?: string }> }) {
  return headers.some((header) => /^(list-unsubscribe|list-id)$/i.test(header.name || "") || (/^precedence$/i.test(header.name || "") && /bulk|list|junk/i.test(header.value || "")))
    // Newsletters fill the preview line with characters nobody can see.
    || /(?:[\u034f\u200b-\u200d\u2060\ufeff]\s*){4}/.test(preview)
    || /@(?:[\w-]+\.)*(?:linkedin\.com|facebookmail\.com|tiktok-for-business\.com|hunter\.io)$/i.test(email)
    || /\b(?:confirm|verify) your\b.*\b(?:email|account)\b|verification code/i.test(subject)
    || /congratulations on (?:earning|achieving|receiving|getting)[^.]{0,40}\b(?:DPIIT|startup india)\b/i.test(preview)
    || looksLikeJunk({ email, message: `${subject} ${preview}` });
}

/** Mass advertising sent through the form. It is still shown, but in its own list, in case a real person ends up there. */
export function looksLikeJunk({ email = "", company = "", message = "" }: Message) {
  return /@aicloudstrategist\.com$/i.test(email.trim())
    || (/^google$/i.test(company.trim()) && !/@google\.com$/i.test(email.trim()))
    || /\bbange\b|dog harness|\b(just visited|quick look at) aicloudstrategist\.com|\bwe send emails like this\b/i.test(message)
    || /@(?:[\w-]+\.)*(?:lessstrict\.com|trysemly\.com)$/i.test(email.trim());
}
