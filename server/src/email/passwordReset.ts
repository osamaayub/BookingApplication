import type { Email } from './mailer'

// Names are typed by users, so they must not be able to add HTML.
const escape = (text: string): string =>
    text.replace(/[&<>"']/g, char => `&#${char.charCodeAt(0)};`)

export const passwordResetEmail = (to: string, name: string, link: string, minutes: number): Email => ({
    to,
    subject: 'Choose a new password',
    text: `Hello ${name},\n\nOpen this link to choose a new password. It works once, for ${minutes} minutes:\n${link}\n\nIf you did not ask for this, ignore this email. Your password stays the same.`,
    html: `<div style="max-width:480px;font-family:Arial,sans-serif;font-size:16px;line-height:1.5;color:#2b1f2f">
<p>Hello ${escape(name)},</p>
<p>Choose a new password with this button. It works once, for ${minutes} minutes.</p>
<p><a href="${escape(link)}" style="display:inline-block;padding:12px 20px;border-radius:6px;background:#4a2c50;color:#ffffff;font-weight:bold;text-decoration:none">Choose a new password</a></p>
<p style="color:#665c69">If you did not ask for this, ignore this email. Your password stays the same.</p>
</div>`
})
