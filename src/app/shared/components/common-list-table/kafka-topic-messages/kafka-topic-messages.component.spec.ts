import { ComponentFixture, TestBed } from '@angular/core/testing';

import { KafkaTopicMessagesComponent } from './kafka-topic-messages.component';

describe('KafkaTopicMessagesComponent', () => {
  let component: KafkaTopicMessagesComponent;
  let fixture: ComponentFixture<KafkaTopicMessagesComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ KafkaTopicMessagesComponent ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(KafkaTopicMessagesComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
