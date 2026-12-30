import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';

const MESSAGE_MS = 2500;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-share-button',
  templateUrl: './share-button.html',
  styleUrl: './share-button.scss',
})
export class ShareButton {
  readonly title = input.required<string>();

  readonly message = signal('');

  async share(): Promise<void> {
    const url = location.origin + location.pathname;

    try {
      if (navigator.share) {
        await navigator.share({ title: this.title(), url });
        return;
      }

      await navigator.clipboard.writeText(url);
      this.show('Link copied');
    } catch (error) {
      if ((error as Error).name !== 'AbortError') {
        this.show('Could not share');
      }
    }
  }

  private show(message: string): void {
    this.message.set(message);
    setTimeout(() => this.message.set(''), MESSAGE_MS);
  }
}
