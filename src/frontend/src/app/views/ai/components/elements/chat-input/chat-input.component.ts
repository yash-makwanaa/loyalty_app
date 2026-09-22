import { CommonModule } from '@angular/common';
import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ElementRef,
  EventEmitter,
  inject,
  Input,
  Output,
  ViewChild,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatMenuModule } from '@angular/material/menu';
import { Router } from '@angular/router';
import { SpeechRecognition } from '@capacitor-community/speech-recognition';
import { NotificationService } from 'src/app/shared/services/notification.service';

@Component({
    selector: 'app-chat-input',
    imports: [CommonModule, FormsModule, MatButtonModule, MatIconModule, MatMenuModule],
    templateUrl: './chat-input.component.html',
    styleUrl: './chat-input.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChatInputComponent {
  @ViewChild('textarea') textarea!: ElementRef;
  @Output() message: EventEmitter<string> = new EventEmitter<string>();
  @Output() onTextareaFocusChanged: EventEmitter<boolean> = new EventEmitter<boolean>();
  @Output() onStopStreaming: EventEmitter<any> = new EventEmitter<any>();
  @Input() textareaContent: string = '';
  @Input() isAssistantResponding: boolean = false;
  @Input() disabled: boolean = false;
  dynamicPlaceholder: string = 'Message';
  private _ref = inject(ChangeDetectorRef);
  private _router = inject(Router);
  private _notificationService = inject(NotificationService);
  isListening: boolean = false;
  @Input() aiTasks?: string[];

  ngAfterViewChecked(): void {
    this.resizeTextArea(this.textarea.nativeElement);
  }

  updateTextContent(text: string, type?: number) {
    if (text === 'Chat History') {
      this._router.navigate(['ai/chats']);
    } else if (!type) {
      this.textareaContent = text;
    } else {
      this.navigateToAIChat(type);
    }
  }

  private navigateToAIChat(type: number) {
    this.stopListening();
    this._router.navigate(['ai/ai-chat'], { state: { type } });
  }

  onTextareaFocused(): void {
    this.onTextareaFocusChanged.emit(true);
  }

  onTextareaBlured(): void {
    this.onTextareaFocusChanged.emit(false);
  }

  get disableInput(): boolean {
    return (this.isListening && this.textareaContent.trim().length === 0) || this.disabled;
  }

  resizeTextArea(textarea: HTMLTextAreaElement): void {
    textarea.style.height = 'auto';
    const maxHeight = parseInt(getComputedStyle(textarea).lineHeight || '20') * 3;
    const newHeight = Math.max(40, Math.min(textarea.scrollHeight, maxHeight));
    textarea.style.height = `${newHeight}px`;
  }

  async checkPermissions(): Promise<void> {
    const value = await SpeechRecognition.checkPermissions();
    if (
      value.speechRecognition === 'prompt' ||
      value.speechRecognition === 'prompt-with-rationale'
    ) {
      await SpeechRecognition.requestPermissions();
    }
  }

  async startListening() {
    this._notificationService.playSound();
    try {
      await this.checkPermissions();
      this.isListening = true;
      this.textareaContent = '';
      this.dynamicPlaceholder = 'Listening.......';
      this._ref.detectChanges();

      const result = await SpeechRecognition.start({
        language: 'en-US',
        prompt: 'Say something',
        partialResults: true,
        popup: false,
        maxResults: 1,
      });
      SpeechRecognition.addListener('partialResults', (data: any) => {
        this.textareaContent = data.matches[0];
        this._ref.detectChanges();
      });
    } catch (error) {
      this.isListening = false;
    }
  }

  sendData() {
    this.message.emit(this.textareaContent);
    this.stopListening();
  }

  stopListening() {
    SpeechRecognition.removeAllListeners();
    SpeechRecognition.stop();
    this.isListening = false;
    this.textarea.nativeElement.style.height = 'auto';
    this.dynamicPlaceholder = 'Message';
    this.textareaContent = '';
    this._ref.detectChanges();
  }

  stopStreaming() {
    this.onStopStreaming.emit();
  }

  goToMicPage() {
    this._router.navigate(['ai/voice-assistant']);
  }
}
