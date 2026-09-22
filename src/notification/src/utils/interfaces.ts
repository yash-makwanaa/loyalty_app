export interface LLMResponse<T1, T2> {
  success: boolean;
  error?: string;
  result?: T1;
  args: T2;
}

export interface UserPayload {
  user_id: string;
  user_info: {
    email?: string;
    phone_number?: string;
    country_code?: string;
  };
}
