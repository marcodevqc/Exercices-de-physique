import { Component, OnDestroy, OnInit } from '@angular/core';
import { Utilisateur } from '../../../models/utilisateur';
import { EnseignantDtoFiltrePipe } from '../../../pipes/enseignant/enseignantDto-filtre/enseignant-dto-filtre.pipe';
import { Subscription } from 'rxjs';
import { EnseignantService } from '../../../services/enseignant/enseignant.service';
import { Enseignant } from '../../../models/enseignant';
import { AdminService } from '../../../services/admin/admin.service';
import { EnseignantDto } from '../../../models/DTOs/enseignant-dto';
import { UpdateAdminRoleDto } from '../../../models/DTOs/update-admin-role-dto';

@Component({
  selector: 'app-gestion-roles',
  templateUrl: './gestion-roles.component.html',
  styleUrls: ['./gestion-roles.component.css']
})
export class GestionRolesComponent implements OnInit, OnDestroy {
  subscription: Subscription | undefined;
  enseignants: EnseignantDto[] = [];

  administrateurTermeRecherche = '';
  enseignantTermeRecherche = '';

  enseignantsFiltrer: EnseignantDto[] = [];
  administrateursFiltrer: EnseignantDto[] = [];

  constructor(private adminService: AdminService) { }

  ngOnInit() {
    this.subscription = this.adminService.getEnseignants().subscribe(
      (data: EnseignantDto[]) => {
        this.enseignants = data;

        // Rafraichie la liste
        this.refreshEnseignantsFiltre();
        this.refreshAdministrateursFiltre();
      },
      (error) => {
        console.error('Error fetching entities', error);
      }
    );
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  // Filtre les enseignant
  refreshEnseignantsFiltre() {
    // Inclut seulement les enseignant sans rôle administrateur
    this.enseignantsFiltrer = this.enseignants?.filter(enseignants =>
      enseignants.utilisateur?.roles.includes('Enseignant') &&
      !enseignants.utilisateur?.roles.includes('Admin')
    );
    this.enseignantsFiltrer = new EnseignantDtoFiltrePipe().transform(this.enseignantsFiltrer, this.enseignantTermeRecherche);
  }

  // Filtre les administrateurs
  refreshAdministrateursFiltre() {
    this.administrateursFiltrer = this.enseignants.filter(enseignants => enseignants.utilisateur?.roles.includes('Admin'));
    this.administrateursFiltrer = new EnseignantDtoFiltrePipe().transform(this.administrateursFiltrer, this.administrateurTermeRecherche);
  }

  // Change le rôle d'un enseignant
  changeRole(enseignant: EnseignantDto, changeIsAdmin: boolean) {
    if (!enseignant.utilisateur || !enseignant.utilisateur.roles) {
      return;
    }

    // Prépare le dto
    const updateAdminRoledto: UpdateAdminRoleDto = {
      utilisateurId: enseignant.utilisateur.id,
      isAdmin: changeIsAdmin
    };

    // Appel le backend et modifie le role
    this.subscription = this.adminService.updateRoleAdministrateurEnseignant(updateAdminRoledto).subscribe({
      next: (response) => {
        if (changeIsAdmin && enseignant.utilisateur) {
          // Ajoute le rôle d'admin
          enseignant.utilisateur?.roles.push('Admin');
        } else if (enseignant.utilisateur) {
          // Enleve le rôle d'admin
          enseignant.utilisateur.roles = enseignant.utilisateur?.roles.filter(r => r !== 'Admin');
        }

        // Rafraichie la liste
        this.refreshEnseignantsFiltre();
        this.refreshAdministrateursFiltre();
      },
      error: (error) => {
        // Gère les erreurs
        console.error('Erreur durant le changement de rôle:', error);
      }
    });
  }
}
