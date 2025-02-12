import { Component, OnInit, OnDestroy, ViewChild, ChangeDetectorRef } from '@angular/core';
import { GroupeCours } from '../../../models/groupe-cours';
import { Etudiant } from '../../../models/etudiant';
import { Activite } from '../../../models/activite';
import { map, Observable, Subscription } from 'rxjs';
import { GroupeCoursService } from '../../../services/groupe-cours/groupe-cours.service';
import { ActivatedRoute, Router } from '@angular/router';
import { DeleteModalComponent } from '../../assets/delete-modal/delete-modal.component';
import { KatexVariableRenderService } from '../../../services/katexVariableRender/katex-variable-render.service';
import { Exercice } from '../../../models/exercice';

@Component({
  selector: 'app-groupe-cours',
  templateUrl: './groupe-cours.component.html',
  styleUrls: ['./groupe-cours.component.css']
})
export class GroupeCoursComponent implements OnInit, OnDestroy {
  groupeCours!: GroupeCours; // The course group to manipulate
  currentUrl!: string;
  isLoading = false;
  private subscription!: Subscription;
  subscriptions: Subscription = new Subscription();
  liste_activite: Activite[] = [];
  listeActiviteOriginal: Activite[] = [];
  constants: Record<string, string> = {};
  exercices: Exercice[] = []

  showActivites = true;  // Activities are shown by default
  showEtudiants = false; // Étudiants section is hidden by default
  isEtudiantsActive = false;

  colonne = "nom";
  colonneOrdre = "ascendent";
  etudiants: Etudiant[] = [];

  EtudiantATraiter?: Etudiant; //Cela peut etre l'etudiant a bloquer ou celui d'on on souhaite voir les informations
  modalMessage!: string;
  modalButton!: string;
  @ViewChild(DeleteModalComponent) deleteModal!: DeleteModalComponent;

  etudiants$: any;
    etudiantsBloquer$: any;

  constructor(
    private groupeCoursService: GroupeCoursService,
    private route: ActivatedRoute,
    private router: Router,
    private katexVariableRenderService: KatexVariableRenderService,
    private changeDetectorRef: ChangeDetectorRef
  ) { }

  ngOnInit(): void {
    console.log(this.groupeCours);
    const id = Number(this.route.snapshot.paramMap.get('id'));

    // Fetch the group by id
    this.isLoading = true;
    this.subscription = this.groupeCoursService.getGroupeCoursById(id).subscribe(
      (data: GroupeCours) => {
        console.log('Data received', data);
        this.groupeCours = data; // Assign the fetched data to groupeCours
        this.isLoading = false;
        this.liste_activite = data.activities || []
        if (this.groupeCours.etudiants != null) {
          this.etudiants = this.groupeCours.etudiants;
        }
      },
      (error) => {
        console.error('Error fetching group course', error);
        this.isLoading = false;
      }
    );

    // Lire l'url
    if (this.router.url.startsWith("/etudiant")) {
      this.currentUrl = 'etudiant';
    }
    else if (this.router.url.startsWith("/enseignant")) {
      this.currentUrl = 'enseignant';
    }
    else if (this.router.url.startsWith("/admin")) {
      this.currentUrl = 'enseignant'; // la vue admin est similaire a la vue enseignant
    }

    // si c'est la vue enseignant qui est afficher montre la bonne liste au debut
    this.showActivites = true;

    if (this.currentUrl == 'enseignant') {
      this.etudiants$ = this.groupeCoursService.getGroupeCoursById(this.groupeCours.id).pipe(
        map((groupeCours) => groupeCours.etudiants)
      );
      this.etudiantsBloquer$ = this.groupeCoursService.getGroupeCoursById(this.groupeCours.id).pipe(
        map((groupeCours) => groupeCours.etudiantIdBloquer)
      )
    }

    this.subscriptions.add(
      this.katexVariableRenderService.constantes$.subscribe({
        next: (constantes) => {
          this.constants = constantes;
          console.log('Constants loaded:', this.constants);
        },
        error: (err) => {
          console.error('Error loading constants:', err);
        },
      })
    );
  }
  /**
   * Trigger re-rendering of activities manually if needed.
   */
  renderAll(): void {
    if (!this.groupeCours || !this.groupeCours.activities) {
      console.warn('GroupeCours or activities not available for rendering.');
      return;
    }

    console.log('Rendering all activities with constants:', this.constants);
    this.groupeCours.activities.forEach((activite) => {
      activite.exercices?.forEach((exercice) => {
        const variables = this.katexVariableRenderService.extractVariablesFromVariableList(exercice.variables || []);
        console.log('Exercice:', exercice);
        console.log('Extracted Variables:', variables);
        console.log('exercice.variables'+ exercice.variables)
        // Combine constants and exercise variables
        const combinedVariables = {
          ...this.constants,
          ...this.katexVariableRenderService.extractVariablesFromVariableList(exercice.variables || []),
        };

        // Render exercise enonce
        exercice.enonceAffichage = this.katexVariableRenderService.render(exercice.enonce || '', combinedVariables);

        // Render questions enonce
        exercice.questions?.forEach((question) => {
          question.enonceAffichage = this.katexVariableRenderService.render(question.enonce || '', combinedVariables);
        });
      });
    });

    this.changeDetectorRef.detectChanges(); // Ensure the UI updates
  }

  // Show Activités section and hide Étudiants section
  showActivitesSection(): void {
    this.isEtudiantsActive = false;
    this.showActivites = true;
    this.showEtudiants = false;
  }

  // Show Étudiants section and hide Activités section
  showEtudiantsSection(): void {
    this.isEtudiantsActive = true;
    this.showActivites = false;
    this.showEtudiants = true;
    this.renderAll();
  }

  //modification de l'ordre des etudiants - insparation du travail de william deduc
  /**
   * Recuperer l'icone necessaire
   * 
   * @param colonneATrier la colonne qu'on souhaite trier
   * @returns l'icone qui faut mettre
   */
  getSortIcon(colonneATrier: string): string {
    if (this.colonne === colonneATrier) {
      if (this.colonneOrdre === 'ascendent') return 'bi bi-chevron-up';
      else return 'bi bi-chevron-down';
    }
    return 'bi bi-chevron-expand';
  }

  /**
   * Fonction qui gere le trie de la colonne
   * 
   * @param colonneATrier la colonne qu'on souhaite trier
   * @returns le tri a effectuer
   */
  sort(colonneATrier: string) {
    //ordre du tri
    if (this.colonne === colonneATrier) {
      if (this.colonneOrdre === 'ascendent') { this.colonneOrdre = 'descendent'; }
      else { this.colonneOrdre = 'ascendent'; }
    }
    else {
      this.colonne = colonneATrier;
      this.colonneOrdre = 'ascendent';
    }

    //faire le tri
    this.etudiants.sort((a, b) => {

      //definir les elements a trier celon la colonne
      let valueA = "";
      let valueB = "";
      if (colonneATrier === "nom") {
        valueA = a.nom.toString().toLowerCase();
        valueB = b.nom.toString().toLowerCase();
      }
      else if (colonneATrier === "prenom") {
        valueA = a.prenom.toString().toLowerCase();
        valueB = b.prenom.toString().toLowerCase();
      }
      else if (colonneATrier === "numeroEtudiant") {
        valueA = a.numeroEtudiant.toString().toLowerCase();
        valueB = b.numeroEtudiant.toString().toLowerCase();
      }

      //gere le changement dans l'ordre avec les elements a trier
      if (valueA < valueB) {
        return this.colonneOrdre === 'ascendent' ? -1 : 1;
      } else if (valueA > valueB) {
        return this.colonneOrdre === 'ascendent' ? 1 : -1;
      } else {
        return 0;
      }
    });
  }

  //les modals a afficher liez a la liste des etudiants
  /**
   * traiter l'affichage d'un modal
   * 
   * @param etudiantId
   */
  modalDeSuppression(etudiantId: number) {
    //recupere le bon etudiant
    this.EtudiantATraiter = this.etudiants.find(etudiant => etudiant.id === etudiantId);

    if (this.EtudiantATraiter) {

      //adapter le message
      if (this.groupeCours.etudiantIdBloquer?.includes(this.EtudiantATraiter.id)) {
        this.modalMessage = `Êtes-vous sûr de vouloir debloquer l'étudiant(e): ${this.EtudiantATraiter.nom} ${this.EtudiantATraiter.prenom} ? Il pourra revoir le groupe et reacceder à ses exercices.`;
        this.modalButton = 'Débloquer';
      } else {
        this.modalMessage = `Êtes-vous sûr de vouloir bloquer l'étudiant(e): ${this.EtudiantATraiter.nom} ${this.EtudiantATraiter.prenom} ? L'etudiant ne pourra plus voir le groupe et ne pourra plus acceder au exercise. Ses reponse au exercice ne seront pas non plus accescible. Tout reviendra à la normal si vous debloquer l'etudiants'`;
        this.modalButton = "Bloquer";
      }
    }
  }

  /**
   * Traiter la validation de suppression
   *
   * @param etudiant 
   */
  blockEtudiant() {
    //if pour regler une erreur
    if (this.EtudiantATraiter) {
      //blocker ou debloquer l'etudiant
      this.groupeCoursService.BlocageEtudiantDeGroupe(this.groupeCours.id, this.EtudiantATraiter.id).subscribe();

      //update client
      this.groupeCoursService.getGroupeCoursById(this.groupeCours.id).subscribe(
        (data: GroupeCours) => {
          if (data.etudiants) {
            this.groupeCours.etudiantIdBloquer = data.etudiantIdBloquer
            this.etudiants = data.etudiants;
            this.changeDetectorRef.detectChanges();
          }
        }
      );
    }
  }

  /**
   * Méthode pour garder la liste d'activité à jour après une suppression
   * @param id
   */
  onSupprimerSuccess(id: number) {
    if (this.groupeCours) {
      // Fetch the group by id
      this.subscription = this.groupeCoursService.getGroupeCoursById(this.groupeCours.id).subscribe(
        (data: GroupeCours) => {
          this.groupeCours = data; // Assign the fetched data to groupeCours
          this.liste_activite = data.activities || [];
          if (this.groupeCours.etudiants != null) {
            this.etudiants = this.groupeCours.etudiants;
          }
        },
        (error) => {
          console.error('Error fetching group course', error);
        }
      );
    }
  }

  /**
   * Méthode pour filtrer la liste des activités
   * @param filtre
   */
  filtrerListe(filtre: string): void {
    // faire une copie de la liste par defaut
    if (this.listeActiviteOriginal.length <= 0) {
      this.listeActiviteOriginal = [...this.liste_activite]
    }
    // filtrer la liste
    switch (filtre) {
      case 'alpha-asc':
        this.filtrerOrdreAlphabetique('asc');
        break
      case 'alpha-desc':
        this.filtrerOrdreAlphabetique('desc');
        break
      case 'date-asc':
        this.filtrerParDate('asc');
        break;
      case 'date-desc':
        this.filtrerParDate('desc');
        break;
      case 'defaut':
        this.filtrerParDefaut();
        break
      default:
        break
    }
  }

  /**
   * Méthode pour filtrer la liste des activités par ordre de la date de publication
   * @param order
   */
  filtrerParDate(order: 'asc' | 'desc'): void {
    this.liste_activite.sort((a, b) => {
      // Si la date est null
      if (!a.datePublication && !b.datePublication) return 0;
      if (!a.datePublication) return -1;
      if (!b.datePublication) return 1;

      const dateA = new Date(a.datePublication).getTime();
      const dateB = new Date(b.datePublication).getTime();

      return order === 'asc' ? dateA - dateB : dateB - dateA;
    });
  }

  /**
   * Méthode pour filtrer la liste par ordre alphabétique
   * soit asc = croissant & desc = décroissant
   * @param ordre
   */
  filtrerOrdreAlphabetique(ordre: string): void {
    switch (ordre) {
      case 'asc':
        this.liste_activite.sort((a, b) => a.nom.localeCompare(b.nom));
        break
      case 'desc':
        this.liste_activite.sort((a, b) => b.nom.localeCompare(a.nom));
        break
      default:
        break
    }
  }

  /**
   * Méthode pour filtrer la liste par défaut avec les numéro des activités
   */
  filtrerParDefaut(): void {
    this.liste_activite = [...this.listeActiviteOriginal];
  }

  ngOnDestroy(): void {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
    this.subscriptions.unsubscribe();
  }

  // Gere la partie "Plus d'informations"

  // textes pour les diférent status
  private reussi = "Réussi"; // texte pour reussi
  private enCours = "En cours"; // texte pour en cours
  private aFaire = "À faire"; // texte pour à faire
  private expire = "Expiré" // texte pour expirée

  /**
   * Calcule les totals des status des exercices d'une ou de toutes les activité pour un utilisateur donné.
   * @param activiteId L'ID de l'exercice
   * @param userId L'ID de l'utilisateur
   * @param mode "f" pour faits, "a" à faire, "e" en cours ou "x" expire
   * @returns number
   */
  calcActiviteStatus(activiteId: number | null, userId: string, mode = "f"): number {
    let fait = 0;
    let afaire = 0;
    let enCours = 0;
    let expire = 0;

    this.groupeCours.activities?.forEach((activite) => {
      if (activite.id == activiteId || activiteId == null) {
        activite.exercices?.forEach((exercice) => {
          const result = this.calcExerciceStatus(exercice.id, userId)

          if (result == this.reussi)
            fait += 1
          else if (result == this.enCours)
            enCours += 1
          else if (result == this.aFaire)
            afaire += 1
          else if (result == this.expire)
            expire += 1
        });
      }
    });

    if (mode == "f")
      return fait
    else if (mode == "a")
      return afaire
    else if (mode == "e")
      return enCours
    else if (mode == "x")
      return expire
    return 0
  }

  /**
   * Détermine si un exercice est "À faire", "En cours", "Réussi" ou "Expiré" pour un utilisateur donné.
   * @param exerciceId L'ID de l'exercice
   * @param userId L'ID de l'utilisateur
   * @returns "À faire", "En cours", "Réussi" ou "Expiré"
   */
  public calcExerciceStatus(exerciceId: number, userId: string): string {
    let status = this.aFaire;

    this.groupeCours.activities?.some((activite) => {
      return activite.exercices?.some((exercice) => {
        if (exercice.id == exerciceId) {
          // Si la date d'échéance est passée
          if (activite.dateEcheance && new Date(activite.dateEcheance) < new Date()) {
            status = this.expire;
          }
          return exercice.exercicesInstance?.some((exerciceInstance) => {
            if (exerciceInstance.utilisateurId == userId) {
              // Si l'utilisateur a des réponses pour cet exercice
              if (status != this.expire && exerciceInstance.reponsesUtilisateur && exerciceInstance.reponsesUtilisateur.length > 0) {
                status = this.enCours; // Par défaut, "En cours" s'il y a au moins une réponse
              }

              // Vérifier si toutes les questions ont au moins une réponse correcte
              const allQuestionsCorrect = exercice.questions?.every((question) =>
                exerciceInstance.reponsesUtilisateur?.some((reponseUtilisateur) =>
                  reponseUtilisateur.questionId == question.id && reponseUtilisateur.isCorrect
                )
              );

              if (allQuestionsCorrect) {
                status = this.reussi;
              }

              return true; // Arrête les boucles dès qu'un exerciceInstance est trouvé pour cet utilisateur
            }
            return false;
          });
        }
        return false;
      })
    });

    return status;
  }

  /**
   * Détermine si une question est "À faire", "En cours", "Réussi" ou "Expiré" pour un utilisateur donné.
   * @param id l'id de la question
   * @param userId l'id de l'utilisateur
   * @returns "À faire", "En cours", "Réussi" ou "Expiré"
   */
  public calcQuestionStatus(id: number, userId: string): string {
    let status = this.aFaire;

    this.groupeCours.activities?.some((activite) => {
      return activite.exercices?.some((exercice) => {
        return exercice.exercicesInstance?.some((exerciceInstance) => {
          if (exerciceInstance.utilisateurId === userId) {
            return exerciceInstance.reponsesUtilisateur?.some((reponseUtilisateur) => {
              if (reponseUtilisateur.questionId === id) {
                if (reponseUtilisateur.isCorrect) {
                  status = this.reussi;
                  return true; // Arrête la boucle
                } else if (status != this.expire) {
                  status = this.enCours;
                }
              }
              return false;
            });
          }
          return false;
        });
      });
    });

    return status;
  }
}
