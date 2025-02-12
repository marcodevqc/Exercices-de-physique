import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
//import { QuestionCardComponent } from "./components/question/question-card/question-card.component";
import { EtudiantCardInfoComponent } from "./components/etudiant/etudiant-card-info/etudiant-card-info.component";
import { AddEtudiantComponent } from './components/etudiant/add-etudiant/add-etudiant.component';
import { EnseignantCardComponent } from "./components/enseignant/enseignant-card/enseignant-card.component";
import { ModifierEnseignantComponent } from "./components/enseignant/modifier-enseignant/modifier-enseignant.component";
import { AddEnseignantComponent } from "./components/enseignant/add-enseignant/add-enseignant.component";
import { AddQuestionComponent } from './components/question/add-question/add-question.component';
import { AddQuestionDeroulantComponent } from './components/question/add-question-deroulant/add-question-deroulant.component';
import { DetailsEtudiantComponent } from './components/etudiant/details-etudiant/details-etudiant.component';
import { GroupeCoursListComponent } from './components/groupe-cours/groupe-cours-list/groupe-cours-list.component';
import { GroupeCoursFormComponent } from './components/groupe-cours/groupe-cours-form/groupe-cours-form.component';
import { GroupeCoursComponent } from './components/groupe-cours/groupe-cours/groupe-cours.component';
import { GroupeCoursActivitesComponent } from './components/groupe-cours/groupe-cours-activites/groupe-cours-activites.component';

//import { DiagrammeComponent } from './components/dashboards/diagramme/diagramme.component'
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { AccueilEnseignantComponent } from './components/enseignant/accueil-enseignant/accueil-enseignant.component';
import { DashboardEtudiantComponent } from './components/dashboards/dashboard-etudiant/dashboard-etudiant.component'
import { DashboardEnseignantComponent } from './components/dashboards/dashboard-enseignant/dashboard-enseignant.component'
import { DashboardAdminComponent } from './components/dashboards/dashboard-admin/dashboard-admin.component'

// import { AppComponent } from './app.component';

import { ActiviteFormComponent } from './components/activite/activite-form/activite-form.component';
import { ActiviteListeComponent } from './components/activite/activite-liste/activite-liste.component';
import { ActiviteComponent } from './components/activite/activite/activite.component';

import { ExerciceFormComponent } from './components/exercice/exercice-form/exercice-form.component';
import { ExerciceListeComponent } from './components/exercice/exercice-liste/exercice-liste.component';
//import { ExerciceComponent } from './components/exercice/exercice/exercice.component';

//import { QuestionListeComponent } from './components/question/question-liste/question-liste.component'
import { QuestionFormComponent } from './components/question/question-form/question-form.component';
import { QuestionComponent } from './components/question/question/question.component';

import { GestionRolesComponent } from './components/admin/gestion-roles/gestion-roles.component';
import { AdminGroupeCoursListeComponent } from './components/admin/groupe-cours/admin-groupe-cours-liste/admin-groupe-cours-liste.component';

import { LoginComponent } from './components/auth/login/login.component';
import { RegisterComponent } from './components/auth/register/register.component';
import { ConfirmationCourrielComponent } from './components/auth/confirmation-courriel/confirmation-courriel.component';
import { ForgotPasswordComponent } from './components/auth/forgot-password/forgot-password.component';
import { LayoutEtudiantComponent } from './components/layout/layout-etudiant/layout-etudiant.component';
import { LayoutEnseignantComponent } from './components/layout/layout-enseignant/layout-enseignant.component';
import { LayoutAdminComponent } from './components/layout/layout-admin/layout-admin.component';
import { QuestionCardComponent } from './components/question/question-card/question-card.component';
import { ProfilComponent } from './components/profil/profil/profil.component';
import { CalendrierComponent } from './components/calendrier/calendrier/calendrier.component';
import { DetailsEnseignantComponent } from './components/enseignant/details-enseignant/details-enseignant.component';
import { ArchiveActiviteComponent } from './components/enseignant/archive-activite/archive-activite.component';
import { AdminActiviteComponent } from './components/admin/admin-activite/admin-activite.component';
import { AddQuestionTexteTroueComponent } from './components/question/add-question-texte-troue/add-question-texte-troue.component';
import { AddQuestionChoixSimpleComponent } from './components/question/add-question-choix-simple/add-question-choix-simple.component';
import { ActiviteAjoutGroupeComponent } from './components/activite/activite-ajout-groupe/activite-ajout-groupe.component';
import { MesGroupesComponent } from './components/enseignant/mes-groupes/mes-groupes.component';
import { AddQuestionGraphiqueComponent } from './components/question/add-question-graphique/add-question-graphique.component';
import { GroupeCoursExercicesComponent } from './components/groupe-cours/groupe-cours-exercices/groupe-cours-exercices.component';
import { ActivitePageListeComponent } from './components/activite/activite-page-liste/activite-page-liste.component';
import { HistoriqueActiviteExerciceComponent } from './components/enseignant/historique-activite-exercice/historique-activite-exercice.component';
import { ExerciceAjoutBanqueComponent } from './components/exercice/exercice-ajout-banque/exercice-ajout-banque.component';
import { routeGuard } from './guards/route-guard.guard';
import { UnauthorizedComponent } from './components/auth/unauthorized/unauthorized.component';
import { ConstantesUnitesComponent } from './components/assets/constantes-unites/constantes-unites.component';

const routes: Routes = [
  { path: 'login', component: LoginComponent },
  { path: 'register', component: RegisterComponent },
  { path: 'confirmation-courriel', component: ConfirmationCourrielComponent },
  { path: 'forgot-password', component: ForgotPasswordComponent },
  { path: 'unauthorized', component: UnauthorizedComponent},
  // @todo Supprimer les routes en trops
  {
    path: 'etudiant',
    component: LayoutEtudiantComponent,
    canActivate: [routeGuard], data: {roles: ['Etudiant', 'Admin']},
    children: [
      { path: '', component: DashboardEtudiantComponent },
      { path: 'calendrier', component: CalendrierComponent },
      { path: 'question', component: QuestionCardComponent },
      { path: 'etudiants', component: EtudiantCardInfoComponent },
      { path: 'addetudiant', component: AddEtudiantComponent },
      { path: 'addquestion', component: AddQuestionComponent },
      { path: 'etudiant/:id', component: DetailsEtudiantComponent },
      { path: 'groupecours/liste', component: GroupeCoursListComponent },
      { path: 'groupecours/afficher/:id', component: GroupeCoursComponent },
      { path: 'groupecours/form', component: GroupeCoursFormComponent },
      { path: 'accueil-enseignant', component: AccueilEnseignantComponent },
      // View activites details (Read One - activité)
      { path: 'activite/:activiteId', component: ActiviteComponent },
      //{ path: 'activite/:activiteId/exercice/:exerciceId', component: ActiviteComponent },//pointe sur une exercice spécifique  //TODO: voir utilité si non l'effacer 
      //pour un enseignant la page doit afficher tous les activiter(maitre)
      //pour un étudiant/enseignant la page doit afficher tous ses groupes et les activité associée a chaque
      { path: 'activite', component: ActivitePageListeComponent }, // Liste d'actvitie (Read all - activité)
      { path: 'dashboardetudiant', component: DashboardEtudiantComponent }, //Affiche le dashboard de l'étudiant (WM)
      // route du profil
      //{ path: 'profil/:id', component: ProfilComponent },
    ]
  },
  // @todo Supprimer les routes en trops
  {
    path: 'enseignant',
    component: LayoutEnseignantComponent,
    canActivate: [routeGuard], data: { roles: ['Enseignant', 'Admin'] },
    children: [
      { path: '', component: DashboardEnseignantComponent },
      { path: 'mesgroupes', component: MesGroupesComponent },
      { path: 'mon-historique', component: HistoriqueActiviteExerciceComponent },
      { path: 'question', component: QuestionCardComponent },
      { path: 'add-question-deroulant', component: AddQuestionDeroulantComponent },
      { path: 'add-question-graphique', component: AddQuestionGraphiqueComponent },
      { path: 'addquestion', component: AddQuestionComponent },
      { path: 'add-question-texte-troue', component: AddQuestionTexteTroueComponent },
      { path: 'add-question-choix-simple', component: AddQuestionChoixSimpleComponent },
      { path: 'etudiant/:id', component: DetailsEtudiantComponent },
      { path: 'groupecours/afficher/:id', component: GroupeCoursComponent },
      { path: 'groupecours/form', component: GroupeCoursFormComponent },
      { path: 'groupecours/form/:id', component: GroupeCoursFormComponent },
      { path: 'accueil-enseignant', component: AccueilEnseignantComponent },
      //Activités
      { path: 'activite', component: ActiviteListeComponent }, // Liste d'actvitie (Read all - activité)
      { path: 'activite/creer/:groupeId', component: ActiviteAjoutGroupeComponent }, // créer une nouvelle activité (Create - activité)
      { path: 'activite/modifier/:groupeId/:activiteId', component: ActiviteAjoutGroupeComponent },
      { path: 'activite/modifier/:activiteId', component: ActiviteAjoutGroupeComponent },
      { path: 'groupecours/ajouter/activite/:id', component: GroupeCoursActivitesComponent },
      { path: 'archive-activite', component: ArchiveActiviteComponent },
      { path: 'groupecours/ajouter/activite/:groupeId/:activiteId', component: ActiviteAjoutGroupeComponent },
      { path: 'groupecours/:groupeId/activite/:id/exercices', component: GroupeCoursExercicesComponent },
      { path: 'groupecours/activite/:id/exercices', component: GroupeCoursExercicesComponent },
      // View activites details (Read One - activité)
      { path: 'activite/:activiteId', component: ActiviteComponent },
      //{ path: 'activite/:activiteId/exercice/:exerciceId', component: ActiviteComponent },//pointe sur une exercice spécifique //TODO: voir utilité si non l'effacer 
      //Exercices
      { path: 'exercice/creer', component: ExerciceFormComponent },
      { path: 'exercice/ajouter/:groupeId/:activiteId', component: ExerciceAjoutBanqueComponent },
      { path: 'exercice/creer/:activiteId', component: ExerciceFormComponent },
      { path: 'exercice/modifier/:exerciceId', component: ExerciceFormComponent },
      { path: 'constante', component: ConstantesUnitesComponent },

      // route du profil
      //{ path: 'profil/:id', component: ProfilComponent },
    ]
  },
  // @todo Supprimer les routes en trops
  {
    path: 'admin',
    component: LayoutAdminComponent,
    canActivate: [routeGuard], data: { roles: ['Admin'] },
    children: [
      { path: '', component: DashboardAdminComponent },
      //section question ()
      { path: 'question/creer', component: QuestionFormComponent },  //vue prof seulement (Create - question)
      { path: 'question/:id', component: QuestionComponent },  //probablemet que cette page va être deleter car il va y avoir plusieur type de question (Read One - question)
      { path: 'question/modifier/:id', component: QuestionFormComponent },  //vue professeur seulement, pour etudiant une question est seulement vue dans une activité ( Update activité)
      { path: 'add-enseignant', component: AddEnseignantComponent },

      { path: 'enseignants', component: EnseignantCardComponent }, // Liste des enseignants
      { path: 'enseignant/modifier/:id', component: ModifierEnseignantComponent }, // Modifier un enseignant
      { path: 'enseignant/:id', component: DetailsEnseignantComponent }, // Détails d'un enseignant

      { path: 'etudiants', component: EtudiantCardInfoComponent },
      { path: 'etudiant/:id', component: DetailsEtudiantComponent },
      { path: 'addetudiant', component: AddEtudiantComponent },

      { path: 'addquestion', component: AddQuestionComponent },

      { path: 'groupecours', component: AdminGroupeCoursListeComponent },

      { path: 'groupecours/liste', component: GroupeCoursListComponent },
      { path: 'groupecours/afficher/:id', component: GroupeCoursComponent },
      { path: 'groupecours/form', component: GroupeCoursFormComponent },
      { path: 'groupecours/form/:id', component: GroupeCoursFormComponent },

      { path: 'accueil-enseignant', component: AccueilEnseignantComponent },
      { path: 'calendrier', component: CalendrierComponent },



      { path: 'exercice', component: ExerciceListeComponent },
      //ne devrai plus exister car maintenant elle est afficher dans le component d'activité details --A CLEAN UP
      //{ path: 'exercice/:id', component: ExerciceComponent }, 
      { path: 'exercice/modifier/:id', component: ExerciceFormComponent },
      { path: 'gestionroles', component: GestionRolesComponent },

      //Activités
      /* Enlever car pas programmer
      { path: 'activite/creer', component: ActiviteFormComponent }, // créer une nouvelle activité (Create - activité)
      { path: 'activite/:id/exercices', component: GroupeCoursExercicesComponent },
      { path: 'activite/:activiteId', component: ActiviteComponent },//va pointer sur la premier exercice
      { path: 'activite/:activiteId/exercice/:exerciceId', component: ActiviteComponent },//pointe sur une exercice spécifique  
      { path: 'activite/modifier/:id', component: ActiviteFormComponent }, // modifier une activité (Update - activité)
      { path: 'groupecours/ajouter/activite/:id', component: GroupeCoursActivitesComponent },
      { path: 'archive-activite', component: ArchiveActiviteComponent },
      { path: 'groupecours/ajouter/activite/:groupeId/:activiteId', component: ActiviteAjoutGroupeComponent },
      */
      // route du profil
      //{ path: 'profil/:id', component: ProfilComponent },
      
    ]
  },

  // route de base
  { path: '', redirectTo: 'login', pathMatch: 'full' },

  // rediriger tous les non connecter sur une page login
  { path: '**', redirectTo: 'login' }
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }


