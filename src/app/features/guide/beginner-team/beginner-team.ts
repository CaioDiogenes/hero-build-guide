import { AsyncPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { GuideService } from '../../../core/services/guide.service';
import { toGuideResult } from '../../../core/utils/guide-result';
import { Panel } from '../../../shared/components/panel/panel';
import { StatusMessage } from '../../../shared/components/status-message/status-message';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-beginner-team',
  imports: [AsyncPipe, RouterLink, Panel, StatusMessage],
  templateUrl: './beginner-team.html',
  styleUrl: './beginner-team.scss',
})
export class BeginnerTeam {
  private readonly guideService = inject(GuideService);

  readonly viewModel$ = this.guideService.getBeginnerTeamGuide().pipe(toGuideResult);
}
