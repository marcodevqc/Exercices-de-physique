import { HttpClientModule, HttpClientXsrfModule, HTTP_INTERCEPTORS } from '@angular/common/http';
import { NgModule, LOCALE_ID } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { CalendarModule, DateAdapter } from 'angular-calendar';
import { adapterFactory } from 'angular-calendar/date-adapters/date-fns';
import { HighchartsChartModule } from 'highcharts-angular';
import { QuillModule } from 'ngx-quill';
import { ClipboardModule } from 'ngx-clipboard';

import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { EtudiantCardInfoComponent } from './components/etudiant/etudiant-card-info/etudiant-card-info.component';
import { QuestionCardComponent } from './components/question/question-card/question-card.component';
import { ReactiveFormsModule } from '@angular/forms';
import { AddEtudiantComponent } from './components/etudiant/add-etudiant/add-etudiant.component';
import { EnseignantCardComponent } from './components/enseignant/enseignant-card/enseignant-card.component';
import { AddEnseignantComponent } from './components/enseignant/add-enseignant/add-enseignant.component';
import { DetailsEtudiantComponent } from './components/etudiant/details-etudiant/details-etudiant.component';
import { AddQuestionComponent } from './components/question/add-question/add-question.component';
import { DeleteModalComponent } from './components/assets/delete-modal/delete-modal.component';
import { SucessModalComponent } from './components/assets/sucess-modal/sucess-modal.component';
import { DetailsModalComponent } from './components/assets/details-modal/details-modal.component';
import { FailedModalComponent } from './components/assets/failed-modal/failed-modal.component';
import { GroupeCoursListComponent } from './components/groupe-cours/groupe-cours-list/groupe-cours-list.component';
import { GroupeCoursFormComponent } from './components/groupe-cours/groupe-cours-form/groupe-cours-form.component';
import { GroupeCoursComponent } from './components/groupe-cours/groupe-cours/groupe-cours.component';
import { QuestionComponent } from './components/question/question/question.component';
import { QuestionListeComponent } from './components/question/question-liste/question-liste.component';
import { QuestionFormComponent } from './components/question/question-form/question-form.component';
//import { AssetsComponent } from './components/assets/assets.component';                            //Fichier inexistant?
import { ActiviteComponent } from './components/activite/activite/activite.component';
import { ActiviteListeComponent } from './components/activite/activite-liste/activite-liste.component';
import { ActiviteFormComponent } from './components/activite/activite-form/activite-form.component';
import { ExerciceComponent } from './components/exercice/exercice/exercice.component';
import { ExerciceListeComponent } from './components/exercice/exercice-liste/exercice-liste.component';
import { ExerciceFormComponent } from './components/exercice/exercice-form/exercice-form.component';
import { LoginComponent } from './components/auth/login/login.component';
import { RegisterComponent } from './components/auth/register/register.component';
import { ForgotPasswordComponent } from './components/auth/forgot-password/forgot-password.component';
import { DashboardComponent } from './components/dashboard/dashboard.component';
import { AccueilEnseignantComponent } from './components/enseignant/accueil-enseignant/accueil-enseignant.component';
import { NavBarComponent } from './components/layout/nav-bar/nav-bar.component';
import { DashboardEtudiantComponent } from './components/dashboards/dashboard-etudiant/dashboard-etudiant.component';
import { DiagrammeComponent } from './components/dashboards/diagramme/diagramme.component';
import { CalendrierCarteComponent } from './components/dashboards/calendrier-carte/calendrier-carte.component';
import { CalendrierComponent } from './components/calendrier/calendrier/calendrier.component';
import { AddQuestionDeroulantComponent } from './components/question/add-question-deroulant/add-question-deroulant.component';
import { ProfilComponent } from './components/profil/profil/profil.component';
import { LayoutEtudiantComponent } from './components/layout/layout-etudiant/layout-etudiant.component';
import { LayoutEnseignantComponent } from './components/layout/layout-enseignant/layout-enseignant.component';
import { LayoutAdminComponent } from './components/layout/layout-admin/layout-admin.component';
import { DetailsEnseignantComponent } from './components/enseignant/details-enseignant/details-enseignant.component';
import { GestionRolesComponent } from './components/admin/gestion-roles/gestion-roles.component';
import { EnseignantDtoFiltrePipe } from './pipes/enseignant/enseignantDto-filtre/enseignant-dto-filtre.pipe';

// Import locale data for French
import localeFr from '@angular/common/locales/fr';
import { registerLocaleData } from '@angular/common';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { DualActionModalComponent } from './components/assets/dual-action-modal/dual-action-modal.component';
import { NotificationsModalComponent } from './components/assets/notifications-modal/notifications-modal.component';
import { AddQuestionTexteTroueComponent } from './components/question/add-question-texte-troue/add-question-texte-troue.component';
import { AdminGroupeCoursCardInfoComponent } from './components/admin/groupe-cours/admin-groupe-cours-card-info/admin-groupe-cours-card-info.component';
import { AdminGroupeCoursListeComponent } from './components/admin/groupe-cours/admin-groupe-cours-liste/admin-groupe-cours-liste.component';
import { GroupeCoursFiltrePipe } from './pipes/groupe-cours/groupe-cours-filtre/groupe-cours-filtre.pipe';
import { GroupeCoursActivitesComponent } from './components/groupe-cours/groupe-cours-activites/groupe-cours-activites.component';
import { ActiviteArchiveCardComponent } from './components/activite/activite-archive-card/activite-archive-card.component';
import { ArchiveActiviteComponent } from './components/enseignant/archive-activite/archive-activite.component';
import { ActiviteAjoutAccordionComponent } from './components/activite/activite-ajout-accordion/activite-ajout-accordion.component';
import { ExerciceCarteComponent } from './components/exercice/exercice-carte/exercice-carte.component';
import { RichTextBoxComponent } from './components/assets/rich-text-box/rich-text-box.component';
import { BarDiagramComponent } from './components/assets/diagrams/bar-diagram/bar-diagram.component';
import { GroupeCoursExercicesComponent } from './components/groupe-cours/groupe-cours-exercices/groupe-cours-exercices.component';
import { AddQuestionChoixSimpleComponent } from './components/question/add-question-choix-simple/add-question-choix-simple.component';
import { DashboardEnseignantComponent } from './components/dashboards/dashboard-enseignant/dashboard-enseignant.component';
import { ActiviteAjoutGroupeComponent } from './components/activite/activite-ajout-groupe/activite-ajout-groupe.component';
import { MesGroupesComponent } from './components/enseignant/mes-groupes/mes-groupes.component';
import { ArchiveRecuperationModalComponent } from './components/assets/archive-recuperation-modal/archive-recuperation-modal.component';
import { AddQuestionGraphiqueComponent } from './components/question/add-question-graphique/add-question-graphique.component';
import { AdminActiviteComponent } from './components/admin/admin-activite/admin-activite.component';
import { QuestionNumeriqueComponent } from './components/question/question-numerique/question-numerique.component';
import { AjoutQuestionCarteComponent } from './components/question/ajout-question-carte/ajout-question-carte.component';
import { DashboardAdminComponent } from './components/dashboards/dashboard-admin/dashboard-admin.component';
import { GroupeRejoindreModalComponent } from './components/groupe-cours/groupe-rejoindre-modal/groupe-rejoindre-modal.component';
import { ActivitePageListeComponent } from './components/activite/activite-page-liste/activite-page-liste.component';
import { QuestionCarteAjoutQuestionComponent } from './components/question/question-carte-ajout-question/question-carte-ajout-question.component';
import { GroupeCoursArchiveListPipe } from './pipes/groupe-cours/groupe-cours-archive-list.pipe';
import { ModifierEnseignantComponent } from './components/enseignant/modifier-enseignant/modifier-enseignant.component';
import { NotificationSidebarComponent } from './components/layout/notification-sidebar/notification-sidebar.component';
import { ModalAddGraphiqueComponent } from './components/question/add-question-graphique/modal-add-graphique/modal-add-graphique.component';
import { QuestionNumeriqueEtudiantComponent } from './components/question/question-numerique-etudiant/question-numerique-etudiant.component';
import { AccordeonItemComponent } from './components/dashboards/accordeon-item/accordeon-item.component';
import { GroupeCarteComponent } from './components/dashboards/groupe-carte/groupe-carte.component';
import { ListeActiviteComponent } from './components/activite/liste-activite/liste-activite.component';
import { KeyboardLatexComponent } from './components/assets/keyboard-latex/keyboard-latex.component';
import { HistoriqueActiviteExerciceComponent } from './components/enseignant/historique-activite-exercice/historique-activite-exercice.component';
import { ShowEtudiantQuestionChoixComponent } from './components/question/show-etudiant-question-choix/show-etudiant-question-choix.component';
import { ShowEtudiantQuestionTroueComponent } from './components/question/show-etudiant-question-troue/show-etudiant-question-troue.component';
import { ShowEtudiantQuestionNumeriqueComponent } from './components/question/show-etudiant-question-numerique/show-etudiant-question-numerique.component';
import { ShowEtudiantQuestionDeroulanteComponent } from './components/question/show-etudiant-question-deroulante/show-etudiant-question-deroulante.component';
import { ShowEtudiantQuestionRepondreBoutonComponent } from './components/question/show-etudiant-question-repondre-bouton/show-etudiant-question-repondre-bouton.component';
import { ActiviteStatusBadgeComponent } from './components/activite/activite-status-badge/activite-status-badge.component';
import { BadgeNumeroterComponent } from './components/assets/badge-numeroter/badge-numeroter.component';
import { ApercuModalComponent } from './components/assets/apercu-modal/apercu-modal.component';
import { ShowEnseignantQuestionNumeriqueComponent } from './components/question/show-enseignant-question-numerique/show-enseignant-question-numerique.component';
import { AjoutActivitePipe } from './pipes/groupe-cours/ajout-activite/ajout-activite.pipe';
import { ModalComponent } from './components/assets/modal/modal.component';
import { ExerciceAjoutBanqueComponent } from './components/exercice/exercice-ajout-banque/exercice-ajout-banque.component';
import { ExerciceBanqueAccordionComponent } from './components/exercice/exercice-banque-accordion/exercice-banque-accordion.component';
import { ToastComponent } from '../app/components/assets/toast/toast.component';
import { ToastService } from '../app/services/toast/toast.service';
import { ConfirmationCourrielComponent } from './components/auth/confirmation-courriel/confirmation-courriel.component';
import { ImageModalComponent } from './components/assets/image-modal/image-modal.component';
import { UnauthorizedComponent } from './components/auth/unauthorized/unauthorized.component';
import { ConstantesUnitesComponent } from './components/assets/constantes-unites/constantes-unites.component';
import { IndicesModalComponent } from './components/assets/indices-modal/indices-modal.component';
import { ExerciceBanqueRecherchePipe } from './pipes/exercice/exercice-banque/exercice-banque-recherche.pipe';
import { CsrfInterceptor } from './services/csrf.interceptor';
registerLocaleData(localeFr);

@NgModule({
  declarations: [
    AppComponent,
    EtudiantCardInfoComponent,
    QuestionCardComponent,
    EnseignantCardComponent,
    AddEnseignantComponent,
    DetailsEtudiantComponent,
    AddEtudiantComponent,
    AddQuestionComponent,
    DeleteModalComponent,
    SucessModalComponent,
    DetailsModalComponent,
    FailedModalComponent,
    GroupeCoursComponent,
    GroupeCoursFormComponent,
    GroupeCoursListComponent,
    QuestionComponent,
    QuestionListeComponent,
    QuestionFormComponent,
    //AssetsComponent,
    ActiviteComponent,
    ActiviteListeComponent,
    ActiviteFormComponent,
    ExerciceComponent,
    ExerciceListeComponent,
    LoginComponent,
    RegisterComponent,
    ForgotPasswordComponent,
    DashboardComponent,
    ExerciceFormComponent,
    AccueilEnseignantComponent,
    NavBarComponent,
    DashboardEtudiantComponent,
    DiagrammeComponent,
    CalendrierCarteComponent,
    CalendrierComponent,
    DetailsEnseignantComponent,
    ProfilComponent,
    AddQuestionDeroulantComponent,
    LayoutEtudiantComponent,
    LayoutEnseignantComponent,
    LayoutAdminComponent,
    GestionRolesComponent,
    EnseignantDtoFiltrePipe,
    NotificationsModalComponent,
    DualActionModalComponent,
    AdminGroupeCoursCardInfoComponent,
    AdminGroupeCoursListeComponent,
    GroupeCoursFiltrePipe,
    DualActionModalComponent,
    AddQuestionTexteTroueComponent,
    GroupeCoursActivitesComponent,
    ActiviteArchiveCardComponent,
    ArchiveActiviteComponent,
    ActiviteAjoutAccordionComponent,
    ExerciceCarteComponent,
    BarDiagramComponent,
    GroupeCoursExercicesComponent,
    AddQuestionChoixSimpleComponent,
    BarDiagramComponent,
    RichTextBoxComponent,
    ActiviteAjoutGroupeComponent,
    MesGroupesComponent,
    ArchiveRecuperationModalComponent,
    DashboardEnseignantComponent,
    DiagrammeComponent,
    AddQuestionGraphiqueComponent,
    AdminActiviteComponent,
    QuestionNumeriqueComponent,
    AjoutQuestionCarteComponent,
    DashboardAdminComponent,
    GroupeRejoindreModalComponent,
    ActivitePageListeComponent,
    QuestionCarteAjoutQuestionComponent,
    GroupeCoursArchiveListPipe,
    ModifierEnseignantComponent,
    NotificationSidebarComponent,
    ModalAddGraphiqueComponent,
    QuestionNumeriqueEtudiantComponent,
    GroupeCarteComponent,
    ListeActiviteComponent,
    KeyboardLatexComponent,
    HistoriqueActiviteExerciceComponent,
    ShowEtudiantQuestionDeroulanteComponent,
    ShowEtudiantQuestionTroueComponent,
    ShowEtudiantQuestionNumeriqueComponent,
    ShowEtudiantQuestionChoixComponent,
    ShowEtudiantQuestionRepondreBoutonComponent,
    ActiviteStatusBadgeComponent,
    ApercuModalComponent,
    ShowEnseignantQuestionNumeriqueComponent,
    BadgeNumeroterComponent,
    AjoutActivitePipe,
    ModalComponent,
    ExerciceAjoutBanqueComponent,
    ExerciceBanqueAccordionComponent,
    ToastComponent,
    AccordeonItemComponent,
    GroupeCarteComponent,
    ConfirmationCourrielComponent,
    ImageModalComponent,
    UnauthorizedComponent,
    ConstantesUnitesComponent,
    IndicesModalComponent,
    ExerciceBanqueRecherchePipe,
  ],
  imports: [
    BrowserModule,
    HttpClientModule,
    AppRoutingModule,
    ReactiveFormsModule,
    FormsModule,
    RouterModule,
    CalendarModule.forRoot({
      provide: DateAdapter,
      useFactory: adapterFactory,
    }),
    NgbModule,
    HighchartsChartModule,
    QuillModule.forRoot(),
    ClipboardModule
  ],
  providers: [
    //{ provide: LOCALE_ID, useValue: 'fr-CA' }
    {
      provide: HTTP_INTERCEPTORS,
      useClass: CsrfInterceptor,
      multi: true
    }
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
