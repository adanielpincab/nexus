import { ComponentFixture, TestBed } from '@angular/core/testing';

import { Fourofour } from './fourofour';

describe('Fourofour', () => {
  let component: Fourofour;
  let fixture: ComponentFixture<Fourofour>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [Fourofour]
    })
    .compileComponents();

    fixture = TestBed.createComponent(Fourofour);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
