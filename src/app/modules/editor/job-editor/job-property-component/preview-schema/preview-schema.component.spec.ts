import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PreviewSchemaComponent } from './preview-schema.component';

describe('PreviewSchemaComponent', () => {
  let component: PreviewSchemaComponent;
  let fixture: ComponentFixture<PreviewSchemaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ PreviewSchemaComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PreviewSchemaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
