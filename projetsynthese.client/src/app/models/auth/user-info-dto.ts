export interface UserInfoDto {
  id?: string;
  role: string; // admin, enseignant, etudiant
  nom: string;
  prenom: string;
  courriel: string;
}
