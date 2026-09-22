import { HttpClient, HttpContext } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Thread } from '@langchain/langgraph-sdk';
import { Store } from '@ngrx/store';
import { catchError, concat, concatMap, from, map, Observable, pipe, take } from 'rxjs';
import { SHOW_LOADER } from 'src/app/core/intercepter/loader.interceptor';
import { AssistantMessage, ChatMessage, LangEvent } from 'src/app/core/interfaces/user';
import { AuthService } from 'src/app/core/services/auth.service';
import { AppState } from 'src/app/shared/+state/states/app.state';
import { AblyService } from 'src/app/shared/services/ably.service';
import { environment } from 'src/environments/environment';
import { sendMessage } from '../state/chat.actions';
import { v4 as uuidv4 } from 'uuid';
import { toolComponentMap } from '../util/tool-component-map';
import { StorageService } from 'src/app/core/services/storage.service';
import { LangGraphTokenService } from './lanngraph-token.service';
import { StreamEvent } from 'node_modules/@langchain/langgraph-sdk/dist/types';

interface Event {
  data: DataMessage;
  event: StreamEvent;
}
interface DataMessage {
  run_id: string;
  tools?: Tool;
  supervisor?: Supervisor;
}

interface Tool {
  messages: Message[];
}

interface Supervisor {
  messages: Message[];
}

interface Message {
  name: string;
  id: string;
  content?: string;
}
@Injectable({
  providedIn: 'root',
})
export class ChatService {
  private _store = inject(Store<AppState>);
  private _ablyService = inject(AblyService);
  private _storageService = inject(StorageService);
  private _langgraphTokenService = inject(LangGraphTokenService);
  private _http = inject(HttpClient);
  private _authService = inject(AuthService);
  private currentRunId: string | null = null;
  constructor() {}

  createThread(): Observable<Thread> {
    const client$ = from(this._langgraphTokenService.getClient());
    return client$.pipe(concatMap((client) => client.threads.create()));
  }

  async getThreads(userId: string): Promise<Observable<{ thread: Thread; userId: string }[]>> {
    const client = await this._langgraphTokenService.getClient();
    return from(client.threads.search()).pipe(
      map((res) => {
        return res.map((thread) => {
          if (thread.values) {
            const messages = (thread.values as any)?.messages || [];
            (thread.values as any).messages = this._parseMessages(messages);
          }
          return {
            thread,
            userId,
          };
        });
      }),
      catchError(this._authService.handleError),
    );
  }

  async cancelThread(threadId: string): Promise<void> {
    const client = await this._langgraphTokenService.getClient();
    if (!this.currentRunId) return Promise.resolve();

    return client.runs
      .cancel(threadId, this.currentRunId)
      .then(() => {})
      .catch((err) => {
        throw err;
      })
      .finally(() => {
        this.currentRunId = null;
      });
  }

  async runThread(
    threadId: string,
    message: string,
  ): Promise<Observable<{ message?: LangEvent; hasStreamEnded: boolean }>> {
    const client = await this._langgraphTokenService.getClient();
    const messages = [{ type: 'human', content: message }];
    return new Observable((observer) => {
      const streamResponse: AsyncGenerator<Event, any, any> = client.runs.stream(
        threadId,
        environment.assistantId,
        {
          input: { messages },
          streamMode: ['updates'],
          streamSubgraphs: true,
          multitaskStrategy: 'enqueue',
        },
      );
      (async () => {
        try {
          const id = uuidv4();
          let supervisorMessage: Message | undefined;

          for await (const event of streamResponse) {
            const data = event.data;
            if (event.event === 'metadata' && event.data.run_id) {
              this.currentRunId = event.data.run_id;
              continue;
            }

            if (data.tools) {
              data.tools.messages.forEach((message) => {
                if (message.content) {
                  let langEvent: LangEvent = {
                    message_id: id,
                    content: message.content,
                    id: uuidv4(),
                    name: message.name,
                  };

                  const toolComponentType = toolComponentMap.get(message.name);
                  if (toolComponentType) {
                    observer.next({ message: langEvent, hasStreamEnded: false });
                  }
                }
              });
            }

            if (data.supervisor && data.supervisor.messages) {
              supervisorMessage = data.supervisor.messages[data.supervisor.messages.length - 1];
            }
            if (event.event === 'error' && event.data) {
              observer.error(event.data);
            }
          }

          if (supervisorMessage && supervisorMessage.content) {
            let langEvent: LangEvent = {
              message_id: id,
              id: uuidv4(),
              content: supervisorMessage.content,
            };
            observer.next({ message: langEvent, hasStreamEnded: false });
          }
          observer.next({ message: undefined, hasStreamEnded: true });
        } catch (error) {
          observer.error(error);
        } finally {
          observer.complete();
        }
      })();
    });
  }

  _parseMessages(messages: any[]): ChatMessage[] {
    const chatMessages: ChatMessage[] = [];

    let lastSupervisorMessage: ChatMessage | undefined;
    let didRenderTool = false;
    let messageId = uuidv4();
    for (const message of messages) {
      if (message.type === 'human') {
        messageId = uuidv4();

        if (!didRenderTool && lastSupervisorMessage) {
          chatMessages.push(lastSupervisorMessage);
        }
        didRenderTool = false;
        chatMessages.push({
          id: messageId,
          type: 'human',
          content: message.content,
        });
        messageId = uuidv4();
      } else if (message.type === 'ai' && message.name === 'supervisor') {
        lastSupervisorMessage = {
          id: messageId,
          type: 'ai',
          name: message.name,
          content: message.content,
        };
      } else if (message.type === 'tool') {
        const toolComponentType = toolComponentMap.get(message.name);
        if (toolComponentType && message.content) {
          didRenderTool = true;
          chatMessages.push({
            id: messageId,
            type: message.type,
            name: message.name,
            content: message.content,
          });
        }
      }
    }
    if (!didRenderTool && lastSupervisorMessage) {
      chatMessages.push(lastSupervisorMessage);
    }
    return chatMessages;
  }

  async getThreadHistory(threadId: string): Promise<Observable<ChatMessage[]>> {
    const client = await this._langgraphTokenService.getClient();
    return from(client.threads.getHistory(threadId)).pipe(
      map((res) => {
        const messages = (res[0]?.values as any)?.messages || [];
        return this._parseMessages(messages);
      }),
      catchError(this._authService.handleError),
    );
  }

  async onSendMessage(message: string, serviceName: string) {
    this._store.dispatch(
      sendMessage({ serviceName: serviceName, role: 'human', showLoader: false, message }),
    );
  }

  getChatHistory(
    serviceName: string,
    offset: number,
    limit: number,
  ): Observable<AssistantMessage[]> {
    return this._http
      .get<AssistantMessage[]>(`${environment.baseUrl}/${serviceName}/assistant/chat-history/`, {
        params: { offset: offset.toString(), limit: limit.toString() },
      })
      .pipe(catchError(this._authService.handleError));
  }

  sendMessage(
    serviceName: string,
    message: string,
    showLoader: boolean,
  ): Observable<AssistantMessage[]> {
    const context = new HttpContext().set(SHOW_LOADER, showLoader);
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    return this._http
      .post<AssistantMessage[]>(
        `${environment.baseUrl}/${serviceName}/assistant`,
        { timezone, message },
        { context: context },
      )
      .pipe(catchError(this._authService.handleError));
  }

  async deleteThread(threadId: string): Promise<Observable<void>> {
    const client = await this._langgraphTokenService.getClient();
    return from(client.threads.delete(threadId)).pipe(catchError(this._authService.handleError));
  }
}
