import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GuideService } from '../../../core/services/guide.service';
import { toGuideResult } from '../../../core/utils/guide-result';
import { Panel } from '../../../shared/components/panel/panel';
import { StatusMessage } from '../../../shared/components/status-message/status-message';
import { GUIDE_VERSION } from '../../../core/constants/guide-version';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-credits',
  imports: [AsyncPipe, RouterLink, Panel, StatusMessage],
  templateUrl: './credits.html',
  styleUrl: './credits.scss',
})
export class Credits {
  readonly guideVersion = GUIDE_VERSION;
  private readonly guideService = inject(GuideService);

  readonly viewModel$ = this.guideService.getCredits().pipe(toGuideResult);
}
