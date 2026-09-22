import { Component, EventEmitter, Input, Output } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-animation-icon',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './animation-icon.component.html',
  styleUrls: ['./animation-icon.component.scss']
})
export class AnimationIconComponent {
  @Input() isPlaying: boolean = false;
  @Input() tooltip: string = 'Play Random Animation';
  @Output() animationClick = new EventEmitter<void>();

  isHovered: boolean = false;
  showRipple: boolean = false;

  onClick(): void {
    // Trigger ripple effect
    this.showRipple = true;
    setTimeout(() => {
      this.showRipple = false;
    }, 600);

    // Emit click event
    this.animationClick.emit();
  }

  onMouseEnter(): void {
    this.isHovered = true;
  }

  onMouseLeave(): void {
    this.isHovered = false;
  }
} 