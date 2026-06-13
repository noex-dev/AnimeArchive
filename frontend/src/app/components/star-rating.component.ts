import { Component, computed, input, model, signal } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-star-rating',
  imports: [MatIconModule],
  template: `
    <div class="wrap" [class.editable]="!readonly()" [class.nowrap]="!wrap()">
      <div class="stars" (mouseleave)="hover.set(null)">
        @for (star of [1, 2, 3, 4, 5]; track star) {
          <span class="star">
            <mat-icon class="icon">{{ iconFor(star) }}</mat-icon>
            @if (!readonly()) {
              <button
                type="button"
                class="half left"
                [attr.aria-label]="'Set score ' + (star * 2 - 1)"
                (click)="commit(star * 2 - 1)"
                (mouseenter)="hover.set(star * 2 - 1)"
              ></button>
              <button
                type="button"
                class="half right"
                [attr.aria-label]="'Set score ' + star * 2"
                (click)="commit(star * 2)"
                (mouseenter)="hover.set(star * 2)"
              ></button>
            }
          </span>
        }
      </div>
      @if (showValue()) {
        <span class="value">{{ displayScore() }}/10</span>
      }
    </div>
  `,
  styles: `
    .wrap {
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .stars {
      display: inline-flex;
      flex-wrap: wrap;
      gap: 1px;
      color: #ffca28;
      line-height: 1;
      max-width: 110px;
    }
    .editable .stars {
      max-width: 165px;
    }
    .star {
      position: relative;
      display: inline-flex;
    }
    .icon {
      font-size: 20px;
      width: 20px;
      height: 20px;
    }
    .editable .icon {
      font-size: 30px;
      width: 30px;
      height: 30px;
    }
    .half {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 50%;
      padding: 0;
      margin: 0;
      border: none;
      background: transparent;
      cursor: pointer;
    }
    .left { left: 0; }
    .right { right: 0; }
    .value {
      color: var(--mat-sys-on-surface-variant, #bbb);
      font-size: 0.85rem;
    }
    @media (max-width: 640px) {
      .wrap:not(.nowrap) {
        flex-direction: column;
        align-items: flex-start;
        gap: 2px;
      }
      .wrap:not(.nowrap) .stars {
        width: 64px;
        max-width: 64px;
        justify-content: center;
      }
      .wrap.editable:not(.nowrap) .stars {
        width: 96px;
        max-width: 96px;
      }
    }
  `,
})
export class StarRatingComponent {
  readonly score = model<number>(0);
  readonly readonly = input(true, { transform: (v: boolean | string) => v !== false && v !== 'false' });
  readonly showValue = input(false, { transform: (v: boolean | string) => v !== false && v !== 'false' });
  readonly wrap = input(true, { transform: (v: boolean | string) => v !== false && v !== 'false' });

  protected readonly hover = signal<number | null>(null);
  protected readonly displayScore = computed(() => this.hover() ?? this.score());

  protected iconFor(star: number): string {
    const value = this.displayScore();
    if (value >= star * 2) return 'star';
    if (value >= star * 2 - 1) return 'star_half';
    return 'star_border';
  }

  protected commit(value: number): void {
    this.score.set(value);
  }
}
