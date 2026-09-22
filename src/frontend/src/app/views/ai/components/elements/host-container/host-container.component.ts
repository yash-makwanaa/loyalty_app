import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  ComponentRef,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  Output,
  SimpleChanges,
  ViewChild,
  ViewContainerRef,
} from '@angular/core';
import { ChatMessage } from 'src/app/core/interfaces/user';
import { MessageComponent } from '../message-component/message.component';
import { CommonModule } from '@angular/common';
import { ToolComponent } from '../tool-component/tool.component';
import { toolComponentMap } from '../../../util/tool-component-map';
import { messageComponentMap } from '../../../util/message-component-map';

@Component({
  selector: 'app-connector',
  standalone: true,
  template: `
    <div style="text-align: center;">
      <img src="assets/images/icons/ic_connector.svg" alt="Connector" width="12px" height="28px" />
    </div>
  `,
})
export class ConnectorComponent {}
@Component({
    selector: 'app-host-container',
    imports: [CommonModule, ConnectorComponent],
    templateUrl: './host-container.component.html',
    styleUrl: './host-container.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush
})
export class HostContainerComponent implements OnChanges {
  @ViewChild('toolContainer', { read: ViewContainerRef }) viewContainerRef?: ViewContainerRef;
  componentRefs: { [key: string]: ComponentRef<ToolComponent<any>> } = {};
  messageRefs: { [key: string]: ComponentRef<MessageComponent> } = {};
  @Input() showCopyIcon: boolean = false;
  @Input() showRefreshIcon: boolean = false;
  @Input() message: ChatMessage | undefined;
  @Output() onRefresh: EventEmitter<string> = new EventEmitter<string>();
  private _ref = inject(ChangeDetectorRef);

  constructor() {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['message'] || changes['showRefreshIcon']) {
      this.renderToolComponent();
    }
  }
  ngAfterViewInit(): void {
    if (this.message) {
      this.renderToolComponent();
    }
  }
  ngOnDestroy(): void {
    this.destroyToolComponents();
  }

  renderToolComponent() {
    if (
      this.message?.type === 'human' ||
      (this.message?.type === 'ai' &&
        (!this.message.tool_calls || this.message.tool_calls?.length === 0))
    ) {
      const messageComponentType = messageComponentMap.get(this.message?.type);
      if (this.viewContainerRef && messageComponentType && this.message?.id) {
        let componentRef = this.messageRefs[this.message.id];
        if (!componentRef) {
          componentRef = this.viewContainerRef.createComponent(messageComponentType);
          this.messageRefs[this.message.id] = componentRef;
        }
        // Set the properties and trigger change detection
        Object.assign(componentRef.instance, {
          message: this.message?.content,
          showCopyIcon: this.showCopyIcon,
          showRefreshIcon: this.showRefreshIcon,
          onRefresh: this.onRefresh,
        });

        // Mark for check to ensure change detection runs
        componentRef.instance.changeDetectorRef?.markForCheck();
        componentRef.changeDetectorRef.detectChanges();
      }
    } else {
      this.message?.tool_calls?.forEach((toolCall) => {
        const toolComponentType = toolComponentMap.get(toolCall.name);
        let componentRef = this.componentRefs[toolCall.name];
        if (this.viewContainerRef && toolComponentType) {
          if (!componentRef) {
            if (Object.keys(this.componentRefs).length > 0) {
              this.viewContainerRef.createComponent(ConnectorComponent);
            }
            componentRef = this.viewContainerRef.createComponent(toolComponentType);
            this.componentRefs[toolCall.name] = componentRef;
          }

          if (Array.isArray(toolCall.result)) {
            componentRef.instance.addItem(toolCall.result);
          } else {
            componentRef.instance.addItem({
              ...toolCall.result,
              ...toolCall.args,
              id: toolCall.id,
              error: toolCall.error,
            });
          }
        }
      });
    }
    this._ref.detectChanges();
  }

  destroyToolComponents() {
    Object.values(this.componentRefs).forEach((componentRef) => {
      componentRef.destroy();
    });

    Object.values(this.messageRefs).forEach((messageRef) => {
      messageRef.destroy();
    });
  }
}
