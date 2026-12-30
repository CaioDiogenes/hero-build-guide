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
  readonly confirmClose = input<() => boolean>();
  readonly closed = output<void>();

  readonly closing = signal(false);
  readonly closeDuration = `${CLOSE_DURATION_MS}ms`;

  private pressedBackdrop = false;

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');

  ngAfterViewInit(): void {
    this.dialog().nativeElement.showModal();
  }

  requestClose(): void {
    if (!this.closing() && (this.confirmClose()?.() ?? true)) {
      void this.dismiss();
    }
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
      this.requestClose();
    }
  }

  onDialogClose(event: Event): void {
    if (event.target === this.dialog().nativeElement) {
      this.closed.emit();
    }
  }

  onPointerDown(event: Event): void {
    this.pressedBackdrop = this.isBackdrop(event);
  }

  onClick(event: MouseEvent): void {
    if (this.pressedBackdrop && this.isBackdrop(event)) {
      this.requestClose();
    }
  }

  private isBackdrop(event: Event): boolean {
    return event.target === this.dialog().nativeElement;
  }
}
