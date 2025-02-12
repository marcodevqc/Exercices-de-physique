import { ActiviteStats } from './activite-stats';

export interface GroupeStats {
  groupeId: number;
  groupeNom: string;
  stats: ActiviteStats
}
