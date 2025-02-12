// toast.service.ts
import { Injectable } from '@angular/core';
import * as bootstrap from 'bootstrap';

export interface Toast {
  message: string;
  titre?: string;
  type: 'success' | 'error';
  classname?: string; // Ajout de la propriété classname
}

@Injectable({ providedIn: 'root' })
export class ToastService {
  toasts: Toast[] = [];

  /**
   * Retire un toast de la liste
   * @param toast Le toast à retirer
   */
  remove(toast: Toast) {
    const index = this.toasts.indexOf(toast);
    if (index > -1) {
      this.toasts.splice(index, 1);
    }
  }

  /**
   * Affiche un message toast
   * @param message Le message à afficher
   * @param type Le type de toast ('success' ou 'error')
   */
  show(message: string, type: 'success' | 'error' = 'success') {
    const titre = type === 'success' ? 'Succès de l\'opération' : 'Erreur';

    // Créer l'élément toast
    const toastHTML = `
      <div class="toast-container position-fixed bottom-0 end-0 p-3">
        <div class="toast" role="alert" aria-live="assertive" aria-atomic="true">
          <div class="toast-header ${type === 'success' ? 'bg-success' : 'bg-danger'} text-light">
            <strong class="me-auto">${titre}</strong>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast" aria-label="Close"></button>
          </div>
          <div class="toast-body">
            ${message}
          </div>
        </div>
      </div>
    `;

    // Ajouter le toast au DOM
    const toastContainer = document.createElement('div');
    toastContainer.innerHTML = toastHTML;
    document.body.appendChild(toastContainer);

    // Initialiser et afficher le toast
    const toastElement = toastContainer.querySelector('.toast');
    if (toastElement) {
      const toast = new bootstrap.Toast(toastElement, {
        delay: 3000, // Disparaît après 3 secondes
        autohide: true
      });

      toast.show();

      // Nettoyer le DOM après la fermeture
      toastElement.addEventListener('hidden.bs.toast', () => {
        document.body.removeChild(toastContainer);
      });
    }
  }
}
