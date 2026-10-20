export type ContributionData = { verified?: boolean; pix?: string; recipient?: string; qr_url?: string };

// Endereços aceitos para o QR oficial: https:// ou o CDN de assets do projeto
// (/__l5e/assets-v1/...). Qualquer outro endereço não é apresentado.
function isOfficialQrUrl(url?: string) {
  return Boolean(url && (url.startsWith('https://') || url.startsWith('/__l5e/assets-v1/')));
}

// A área de contribuição só mostra um código quando a liderança publicou e validou
// o QR Code oficial. Sem isso, permanece um espaço reservado — nunca um código genérico.
export function contributionState(payment?: ContributionData) {
  const officialQr = Boolean(payment?.verified && isOfficialQrUrl(payment.qr_url));
  const officialPix = Boolean(payment?.verified && payment.pix);
  return { qr: officialQr ? ('oficial' as const) : ('reservado' as const), pix: officialPix };
}
