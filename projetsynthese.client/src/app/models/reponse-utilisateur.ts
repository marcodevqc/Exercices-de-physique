export interface ReponseUtilisateur {
  id: number;
  exerciceInstanceId: number;
  questionId: number;
  valeur: string;
  position?: number;
  isCorrect?: boolean;
  dateRepondu: Date;
}
