import {
  AfterViewInit,
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';

const CLOSE_DURATION_MS = 140;

@Component({
  changeDetection: ChangeDetectionStrategy.OnPush,
  selector: 'app-modal',
  templateUrl: './modal.html',
  styleUrl: './modal.scss',
  host: { '[style.--modal-close-duration]': 'closeDuration' },
})
export class Modal implements AfterViewInit {
  readonly label = input<string>();
  readonly heading = input<string>();
  readonly closed = output<void>();

  readonly closing = signal(false);
  readonly closeDuration = `${CLOSE_DURATION_MS}ms`;

  pressedBackdrop = false;

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  ngAfterViewInit(): void {
    this.dialog().nativeElement.showModal();
  }

  async dismiss(): Promise<void> {
    if (this.closing()) {
      return;
    }

    this.closing.set(true);

    const dialog = this.dialog().nativeElement;
    await new Promise((resolve) => setTimeout(resolve, CLOSE_DURATION_MS));
    dialog.close();
  }

  onCancel(event: Event): void {
    if (event.target === this.dialog().nativeElement) {
      event.preventDefault();
      this.dismiss();
    }
  }

  onDialogClose(event: Event): void {
    if (event.target === this.dialog().nativeElement) {
      this.closed.emit();
    }
  }

  onClick(event: MouseEvent): void {
    if (this.pressedBackdrop && this.isBackdrop(event)) {
      this.dismiss();
    }
  }

  isBackdrop(event: Event): boolean {
    return event.target === this.dialog().nativeElement;
  }
}
