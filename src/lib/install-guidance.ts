export function installGuidance(userAgent: string, platform: string, touchPoints: number) {
  const ios = /iPhone|iPad|iPod/i.test(userAgent) || (platform === 'MacIntel' && touchPoints > 1);
  if (ios) {
    const safari = /Safari/i.test(userAgent) && !/CriOS|FxiOS|EdgiOS|OPiOS|DuckDuckGo/i.test(userAgent);
    return safari
      ? 'No Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.'
      : 'Abra este site no Safari. Toque em Compartilhar e depois em Adicionar à Tela de Início.';
  }
  if (/Android/i.test(userAgent)) return 'No menu do navegador, procure Instalar aplicativo ou Adicionar à tela inicial. Se essa opção não aparecer, abra este site no Chrome.';
  return 'No menu do Chrome ou Edge, procure Instalar este site como aplicativo. Se a opção não aparecer, você pode continuar acessando pelo navegador.';
}