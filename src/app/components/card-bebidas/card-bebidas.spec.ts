import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CardBebidas } from './card-bebidas';

describe('CardBebidas', () => {
  let component: CardBebidas;
  let fixture: ComponentFixture<CardBebidas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [CardBebidas]
    })
    .compileComponents();

    fixture = TestBed.createComponent(CardBebidas);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
