type SendEmailInput = {
  to: string | string[];
  subject: string;
  html: string;
  replyTo?: string;
};

type SendEmailResult = {
  sent: boolean;
  id?: string;
  skipped?: boolean;
  error?: string;
};

function getEmailFrom(): string {
  return (
    process.env.EMAIL_FROM?.trim() ||
    "Electronic Point <onboarding@resend.dev>"
  );
}

export async function sendEmail(input: SendEmailInput): Promise<SendEmailResult> {
  const apiKey = process.env.RESEND_API_KEY?.trim();

  if (!apiKey) {
    const recipients = Array.isArray(input.to) ? input.to.join(", ") : input.to;
    console.warn(
      `[email] RESEND_API_KEY no configurada — email omitido: "${input.subject}" → ${recipients}`,
    );
    return { sent: false, skipped: true, error: "RESEND_API_KEY no configurada" };
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: getEmailFrom(),
      to: Array.isArray(input.to) ? input.to : [input.to],
      subject: input.subject,
      html: input.html,
      reply_to: input.replyTo,
    }),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Resend error ${response.status}: ${body}`);
  }

  const data = (await response.json()) as { id?: string };
  return { sent: true, id: data.id };
}
