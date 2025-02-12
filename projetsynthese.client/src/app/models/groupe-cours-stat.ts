import { SeriesDiagram } from "./seriesDiagram";
import { NombreStats } from "./status";

export interface GroupeCoursStat {
  id: number;
  groupeNom: string;
  stats: NombreStats;
  seriesData?: SeriesDiagram[];
}
