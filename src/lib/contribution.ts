export type ContributionData = { verified?: boolean; pix?: string; recipient?: string; qr_url?: string };

// A área de contribuição só mostra um código quando a liderança publicou e validou
// o QR Code oficial. Sem isso, permanece um espaço reservado — nunca um código genérico.
export function contributionState(payment?: ContributionData) {
  const officialQr = Boolean(payment?.verified && payment.qr_url?.startsWith('https://'));
  const officialPix = Boolean(payment?.verified && payment.pix);
  return { qr: officialQr ? ('oficial' as const) : ('reservado' as const), pix: officialPix };
}
