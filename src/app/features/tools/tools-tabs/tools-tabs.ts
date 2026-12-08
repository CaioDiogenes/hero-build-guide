import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-tools-tabs',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './tools-tabs.html',
  styleUrl: './tools-tabs.scss',
})
export class ToolsTabs {}
