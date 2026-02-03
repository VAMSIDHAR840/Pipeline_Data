import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EventTopicsComponent } from './event-topics.component';

describe('EventTopicsComponent', () => {
  let component: EventTopicsComponent;
  let fixture: ComponentFixture<EventTopicsComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ EventTopicsComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EventTopicsComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
