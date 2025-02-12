import { Component, EventEmitter, Input, OnChanges, OnDestroy, OnInit, Output, SimpleChanges } from '@angular/core';
import { Indice } from '../../../models/indice';
import { Subscription } from 'rxjs';
import { KatexVariableRenderService } from '../../../services/katexVariableRender/katex-variable-render.service';

@Component({
  selector: 'app-indices-modal',
  templateUrl: './indices-modal.component.html',
  styleUrl: './indices-modal.component.css'
})
export class IndicesModalComponent implements OnInit, OnDestroy, OnChanges {
  @Input() indices: Indice[] | undefined;
  @Input() dictVariables: Record<string, string> = {};
  @Output() close = new EventEmitter<void>();


  private constantesSubscription: Subscription | null = null;

  constructor(private katexVariableRenderService: KatexVariableRenderService) { }

  ngOnInit(): void {
    this.subscribeToConstantesAndRender();
  }

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['dictVariables'] && changes['dictVariables'].currentValue) {
      this.subscribeToConstantesAndRender();
    }
  }

  ngOnDestroy(): void {
    this.constantesSubscription?.unsubscribe();
  }

  /**
   * Subscribes to constantes and updates rendered indices.
   */
  private subscribeToConstantesAndRender(): void {
    if (!this.indices || this.indices.length === 0) {
      console.warn('No indices provided for rendering.');
      return;
    }

    this.constantesSubscription?.unsubscribe();

    this.constantesSubscription = this.katexVariableRenderService.getConstantes().subscribe({
      next: () => {
        this.indices!.forEach((indice) => {
          if (indice.indiceText) {
            indice.indiceTextAffichage = this.katexVariableRenderService.render(
              indice.indiceText,
              this.dictVariables // `render` will handle combining constants internally
            );
          }
        });

        console.log('Rendered Indices:', this.indices);
      },
      error: (err) => {
        console.error('Error loading constants for indices rendering:', err);
      }
    });
  }




  closeModal(): void {
    this.close.emit();
  }
}
