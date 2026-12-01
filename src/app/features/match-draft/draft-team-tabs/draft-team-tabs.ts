import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { LINEUP_TEAM_IDS, LineupTeamId } from '../../../core/models/lineup.model';

// Team selector for the match draft (team tabs 1–5). `locked` disables switching away
// from the active team, e.g. while it has unsaved edits.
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
