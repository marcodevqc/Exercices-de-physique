import { ComponentFixture, TestBed } from '@angular/core/testing';

import { GroupeCoursExercicesComponent } from './groupe-cours-exercices.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { RouterTestingModule } from '@angular/router/testing';
import { FormsModule } from '@angular/forms';

describe('GroupeCoursExercicesComponent', () => {
  let component: GroupeCoursExercicesComponent;
  let fixture: ComponentFixture<GroupeCoursExercicesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [GroupeCoursExercicesComponent],
      imports: [
        HttpClientTestingModule,
        RouterTestingModule,
        FormsModule
      ],
    })
    .compileComponents();

    fixture = TestBed.createComponent(GroupeCoursExercicesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
