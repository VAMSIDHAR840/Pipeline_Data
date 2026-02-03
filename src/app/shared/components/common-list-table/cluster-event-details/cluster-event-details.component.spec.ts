import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClusterEventDetailsComponent } from './cluster-event-details.component';

describe('ClusterEventDetailsComponent', () => {
  let component: ClusterEventDetailsComponent;
  let fixture: ComponentFixture<ClusterEventDetailsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ ClusterEventDetailsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClusterEventDetailsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
