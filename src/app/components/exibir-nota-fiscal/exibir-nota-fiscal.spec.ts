import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExibirNotaFiscal } from './exibir-nota-fiscal';

describe('ExibirNotaFiscal', () => {
  let component: ExibirNotaFiscal;
  let fixture: ComponentFixture<ExibirNotaFiscal>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExibirNotaFiscal]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExibirNotaFiscal);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
