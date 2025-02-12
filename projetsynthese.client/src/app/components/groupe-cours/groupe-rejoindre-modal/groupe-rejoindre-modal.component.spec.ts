import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupeRejoindreModalComponent } from './groupe-rejoindre-modal.component';
import { HttpClientModule } from '@angular/common/http';
import { FormsModule } from '@angular/forms';

describe('GroupeRejoindreModalComponent', () => {
  let component: GroupeRejoindreModalComponent;
  let fixture: ComponentFixture<GroupeRejoindreModalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [
        HttpClientModule,
        FormsModule
      ],
      declarations: [GroupeRejoindreModalComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(GroupeRejoindreModalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('html textcontent should contain', () => {
    expect(fixture.nativeElement.textContent).toContain('Rejoindre un groupe'); 
  });
});
