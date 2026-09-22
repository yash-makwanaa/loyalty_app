import { Clipboard } from '@angular/cdk/clipboard';
import { CommonModule } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, Input } from '@angular/core';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import { MarkdownModule, MarkdownService, provideMarkdown } from 'ngx-markdown';
import { MessageComponent } from '../message-component/message.component';

@Component({
    selector: 'app-assistant-message',
    imports: [CommonModule, MatSnackBarModule, MarkdownModule],
    templateUrl: './assistant-message.component.html',
    styleUrl: './assistant-message.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [provideMarkdown()]
})
export class AssistantMessageComponent extends MessageComponent {
  private _snackBar = inject(MatSnackBar);
  private _clipboard = inject(Clipboard);
  @Input() override message?: string;
  @Input() override showRefreshIcon: boolean = false;
  private _markdown = inject(MarkdownService);

  formatAssistantMessage(message?: string) {
    if (!message) {
      return '';
    }
    // // Replace specific markers to create formatted HTML
    // const formatted = message
    //   .replace(/---/g, '') // Replace "---" with horizontal rule
    //   .replace(/####\s+(.*)/g, '<h4 class="my-2">$1</h4>') // Replace "####" with H4 tags
    //   .replace(/###\s+(.*)/g, '<h3 class="mb-2">$1</h3>') // Replace "###" with H3 tags
    //   .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>') // Replace "**text**" with bold
    //   .replace(/- \*\*(.*?)\*\*:/g, '<li><strong>$1:</strong>') // Replace list items with bold labels
    //   .replace(/- (.*?)$/gm, '<li>$1</li>') // Replace list items with <li>
    //   .replace(/<\/li>\s*<li>/g, '</li><li>') // Fix any malformed list joins
    //   .replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank">$1</a>') // Auto-link URLs
    //   .replace(/<\/li><li>/g, '</li>\n<li>'); // Add proper formatting for list items

    const formatted = message.replace('\n', '<br>');

    // // Wrap lists with <ul> tags
    // const withLists = formatted.replace(/(<li>.*?<\/li>)/gs, '<ul>$1</ul>');

    // Return the formatted HTML
    return formatted;
  }

  onCopyClick() {
    if (!this.message) {
      return;
    }
    const textCopied = this._clipboard.copy(this.formatAssistantMessage(this.message));
    if (textCopied) {
      this._snackBar.open('Copied', 'Close', {
        duration: 1000,
      });
    }
  }

  onRefreshClick() {
    throw new Error('Method not implemented.');
  }
}
