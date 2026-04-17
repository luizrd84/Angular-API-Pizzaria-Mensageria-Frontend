import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EscolherSabores } from './escolher-sabores';

describe('EscolherSabores', () => {
  let component: EscolherSabores;
  let fixture: ComponentFixture<EscolherSabores>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [EscolherSabores]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EscolherSabores);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
