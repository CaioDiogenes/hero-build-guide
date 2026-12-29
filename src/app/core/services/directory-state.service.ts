import { Injectable, signal } from '@angular/core';
import { Params } from '@angular/router';

@Injectable({
  providedIn: 'root',
})
export class DirectoryStateService {
  readonly queryParams = signal<Params>({});
}
