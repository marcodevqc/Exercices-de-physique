export interface AdminStatistics {
  groupesCours: {
    total: number,
    actifs: number,
    archives: number;
  };
  enseignants: {
    total: number;
  };
  etudiants: {
    total: number;
  }
  administrateurs: {
    total: number;
  }
}
