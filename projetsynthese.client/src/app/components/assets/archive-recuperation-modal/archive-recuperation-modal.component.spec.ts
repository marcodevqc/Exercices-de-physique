import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArchiveRecuperationModalComponent } from './archive-recuperation-modal.component';

describe('ArchiveRecuperationModalComponent', () => {
  let component: ArchiveRecuperationModalComponent;
  let fixture: ComponentFixture<ArchiveRecuperationModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ArchiveRecuperationModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ArchiveRecuperationModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
