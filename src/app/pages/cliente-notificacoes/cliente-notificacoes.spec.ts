import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ClienteNotificacoes } from './cliente-notificacoes';

describe('ClienteNotificacoes', () => {
  let component: ClienteNotificacoes;
  let fixture: ComponentFixture<ClienteNotificacoes>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ClienteNotificacoes]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ClienteNotificacoes);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
