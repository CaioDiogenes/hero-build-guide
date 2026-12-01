import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideTestServices } from '../../../testing/test-providers';

import { HeroDirectory } from './hero-directory';

describe('HeroDirectory', () => {
  let component: HeroDirectory;
  let fixture: ComponentFixture<HeroDirectory>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HeroDirectory],
      providers: [provideTestServices()],
    }).compileComponents();

    fixture = TestBed.createComponent(HeroDirectory);
    component = fixture.componentInstance;
    await fixture.whenStable();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
