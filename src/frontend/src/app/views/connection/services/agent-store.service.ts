import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from 'src/environments/environment';

export interface Agents {
  username: string;
  id: string;
  user_id: string;
  name: string;
  description: string;
  system_prompt: string;
  capabilities: string[];
  agents?: Agents[];
}

export interface WorkFlow {
  username?: string;
  id?: string;
  user_id: string;
  name: string;
  description: string;
  workflows?: WorkFlow[];
  actions?: WorkflowStep[];
}

export interface WorkflowStep {
  id: string;
  order: number;
  prompt: string;
  tool_name: string;
  tool_icon: string;
}

@Injectable({
  providedIn: 'root',
})
export class AgentStoreService {
  private _http = inject(HttpClient);

  createAgent(agentData: any, userId: string): Observable<any> {
    return this._http.post(`${environment.baseUrl}/user/agents/${userId}/`, agentData);
  }

  getMyAgents(userId: string): Observable<Agents> {
    return this._http.get<any>(`${environment.baseUrl}/user/agents/${userId}/`);
  }

  getAllAgents(limit = 10, offset = 0): Observable<Agents> {
    return this._http.get<any>(
      `${environment.baseUrl}/user/agents/global?limit=${limit}&offset=${offset}`,
    );
  }

  createWorkflow(workflowData: any, userId: string): Observable<any> {
    return this._http.post(`${environment.baseUrl}/user/workflows/${userId}/`, workflowData);
  }

  getMyWorkflows(userId: string): Observable<WorkFlow> {
    return this._http.get<any>(`${environment.baseUrl}/user/workflows/${userId}/`);
  }

  getAllWorkflows(limit = 10, offset = 0): Observable<WorkFlow> {
    return this._http.get<any>(
      `${environment.baseUrl}/user/workflows/global?limit=${limit}&offset=${offset}`,
    );
  }
}
