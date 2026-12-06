type InquiryNotification = {
  name: string;
  phone: string;
  packageTitle: string;
  guideName: string;
};

const RESEND_EMAILS_URL = "https://api.resend.com/emails";
const EMAIL_TIMEOUT_MS = 5_000;

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (character) => {
    switch (character) {
      case "&":
        return "&amp;";
      case "<":
        return "&lt;";
      case ">":
        return "&gt;";
      case '"':
        return "&quot;";
      default:
        return "&#39;";
    }
  });
}

export async function sendInquiryNotification(
  inquiry: InquiryNotification,
): Promise<void> {
  try {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.RESEND_FROM_EMAIL;
    const to = process.env.ADMIN_NOTIFY_EMAIL;

    if (!apiKey || !from || !to) {
      console.error(
        "Cannot send inquiry notification email: missing configuration",
        [
          !apiKey && "RESEND_API_KEY",
          !from && "RESEND_FROM_EMAIL",
          !to && "ADMIN_NOTIFY_EMAIL",
        ].filter(Boolean),
      );
      return;
    }

    const safeName = escapeHtml(inquiry.name);
    const safePhone = escapeHtml(inquiry.phone);
    const safePackage = escapeHtml(inquiry.packageTitle);
    const safeGuide = escapeHtml(inquiry.guideName);
    const callLink = `tel:${inquiry.phone}`;
    const response = await fetch(RESEND_EMAILS_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `অনুসন্ধান এসেছে: ${inquiry.name}`,
        html: [
          "<h1>নতুন অনুসন্ধান</h1>",
          `<p><strong>নাম:</strong> ${safeName}</p>`,
          `<p><strong>ফোন:</strong> <a href="${callLink}">${safePhone}</a></p>`,
          `<p><strong>প্যাকেজ:</strong> ${safePackage}</p>`,
          `<p><strong>গাইড:</strong> ${safeGuide}</p>`,
        ].join(""),
        text: [
          "নতুন অনুসন্ধান",
          `নাম: ${inquiry.name}`,
          `ফোন: ${inquiry.phone} (${callLink})`,
          `প্যাকেজ: ${inquiry.packageTitle}`,
          `গাইড: ${inquiry.guideName}`,
        ].join("\n"),
      }),
      signal: AbortSignal.timeout(EMAIL_TIMEOUT_MS),
    });

    if (!response.ok) {
      console.error(
        "Failed to send inquiry notification email",
        `Resend returned HTTP ${response.status}`,
      );
    }
  } catch (error) {
    console.error("Failed to send inquiry notification email", error);
  }
}
