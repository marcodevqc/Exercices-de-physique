import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ArchiveActiviteComponent } from './archive-activite.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';

describe('ArchiveActiviteComponent', () => {
  let component: ArchiveActiviteComponent;
  let fixture: ComponentFixture<ArchiveActiviteComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ArchiveActiviteComponent],
      imports: [HttpClientTestingModule]
    })
      .compileComponents();

    fixture = TestBed.createComponent(ArchiveActiviteComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

