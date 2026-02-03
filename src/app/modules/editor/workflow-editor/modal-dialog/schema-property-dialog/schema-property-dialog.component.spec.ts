import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SchemaPropertyDialogComponent } from './schema-property-dialog.component';

describe('SchemaPropertyDialogComponent', () => {
  let component: SchemaPropertyDialogComponent;
  let fixture: ComponentFixture<SchemaPropertyDialogComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ SchemaPropertyDialogComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SchemaPropertyDialogComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
