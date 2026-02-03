import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TopicConsumerComponent } from './topic-consumer.component';

describe('TopicConsumerComponent', () => {
  let component: TopicConsumerComponent;
  let fixture: ComponentFixture<TopicConsumerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ TopicConsumerComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TopicConsumerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
