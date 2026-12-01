import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTestServices } from '../../../testing/test-providers';

import { HeroDetail } from './hero-detail';

describe('HeroDetail', () => {
  let component: HeroDetail;
  let fixture: ComponentFixture<HeroDetail>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeroDetail],
      providers: [provideTestServices()],
    }).compileComponents();

    fixture = TestBed.createComponent(HeroDetail);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
