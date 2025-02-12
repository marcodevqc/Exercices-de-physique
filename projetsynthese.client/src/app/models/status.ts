export interface StatusActivite {
  activiteId: number,
  activiteStatus: InstanceStatus,
  nbQuestionReussi: number,
  nbQuestionTotal: number,
  exercicesStatus: StatusExercice[]
}

export interface StatusExercice {
  exerciceId: number,
  exerciceStatus: InstanceStatus,
  nbQuestionReussi: number,
  nbQuestionTotal: number
}

export interface NombreStats {
  nonCommence: number,
  enCours: number,
  termine: number
}

export enum InstanceStatus {
  AFaire = 'AFaire',
  Reussi = 'Reussi',
  EnCours = 'EnCours',
}
