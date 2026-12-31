export const STARTER_MESSAGES: readonly string[] = [
  'Yo !',
  'T’es là ?',
  'On joue ?',
  'C’est parti',
];

export const CHAT_MESSAGES: readonly string[] = [
  'Saluutt',
  'Wesh',
  'Mdrrr',
  'Attends…',
  'Bien vu',
  'Propre !',
  'Pas mal',
  'Bien joué',
  'Chaud !',
  'Encore !',
  'GG',
  'Easy',
  'J’avoue',
  'Presque',
  'Allez !',
  'Pile poil',
  'Sérieux ?',
  'Ohhh',
  'Nice',
  'Nickel',
  'Oula',
  'Sympa',
  'Tout pile',
  'Solide',
  'On monte',
  'Plus haut',
  'Concentre',
  'Bien !',
  'Proprement',
  'Incroyable',
  'Trop fort',
  'Carrément',
  'C’est chaud',
  'J’suis là',
  'À toi',
  'Vas-y',
  'En vrai…',
  'Non mais',
  'Ok ok',
  'Re-yo',
  'Bim !',
  'Propre ça',
  'Ça grimpe',
  'Tu gères',
  'Masterclass',
  'Légende',
  'Intouchable',
  'Tout droit',
];

export function pickChatMessage(index: number): string {
  if (index < 0) return CHAT_MESSAGES[0];
  return CHAT_MESSAGES[(index * 7 + Math.floor(index / 3)) % CHAT_MESSAGES.length];
}

export function buildShareMessage(score: number, height: number, bestCombo: number): string {
  const formattedScore = score.toLocaleString('fr-FR');
  if (bestCombo >= 3) {
    return `J'ai empilé ${height} bulles sur Rchat Pile (${formattedScore} pts, combo ×${bestCombo}). Qui bat mon record ?`;
  }
  return `J'ai empilé ${height} bulles sur Rchat Pile (${formattedScore} pts). Qui bat mon record ?`;
}
