import { Type } from '@angular/core';

import { AssistantMessageComponent } from '../components/elements/assistant-message/assistant-message.component';
import { UserMessageComponent } from '../components/elements/user-message/user-message.component';
import { MessageComponent } from '../components/elements/message-component/message.component';

export const messageComponentMap = new Map<string, Type<InstanceType<typeof MessageComponent>>>();

messageComponentMap.set('ai', AssistantMessageComponent);
messageComponentMap.set('human', UserMessageComponent);
