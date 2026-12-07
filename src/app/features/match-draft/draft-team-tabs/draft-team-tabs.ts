import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { LINEUP_TEAM_IDS, LineupTeamId } from '../../../core/models/lineup.model';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-draft-team-tabs',
  templateUrl: './draft-team-tabs.html',
  styleUrl: './draft-team-tabs.scss',
})
export class DraftTeamTabs {
  readonly active = input.required<LineupTeamId>();
  readonly locked = input(false);
  readonly selected = output<LineupTeamId>();

  readonly teamIds = LINEUP_TEAM_IDS;
}
