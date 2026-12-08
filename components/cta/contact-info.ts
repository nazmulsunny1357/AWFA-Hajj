export const CONTACT_PHONE = "01732548837";
export const CONTACT_PHONE_HREF = `tel:+880${CONTACT_PHONE.slice(1)}`;
export const WHATSAPP_NUMBER = `880${CONTACT_PHONE.slice(1)}`;
export const DEFAULT_WHATSAPP_MESSAGE =
  "আসসালামু আলাইকুম, হজ/উমরাহ সম্পর্কে জানতে চাই।";

export function getWhatsAppHref(message = DEFAULT_WHATSAPP_MESSAGE) {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export function getBookingWhatsAppHref({
  packageTitle,
  guideTitle,
  travelers,
  name,
}: {
  packageTitle: string;
  guideTitle: string;
  travelers: number;
  name: string;
}) {
  const message = [
    "আসসালামু আলাইকুম, বুকিং নিশ্চিত করতে চাই।",
    `প্যাকেজ/গ্রুপ: ${packageTitle}`,
    `গাইড: ${guideTitle}`,
    `যাত্রী: ${travelers} জন`,
    `নাম: ${name.trim()}`,
  ].join("\n");

  return getWhatsAppHref(message);
}
