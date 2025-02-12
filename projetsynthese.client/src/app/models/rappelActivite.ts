export interface RappelActivite {
  id: number;
  activiteId: number;
  utilisateurId: number;
  notificationId: number;
  time: number | null;
  timeFrame: TimeFrame | null;
}

export enum TimeFrame {
  Minute = 'Minute',
  Heure = 'Heure',
  Jour = 'Jour'
}
