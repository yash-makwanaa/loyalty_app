export interface Event {
  connect_url: string;
  action_js?: string;
  scraper?: {
    scrape_js?: string;
    res_endpoint?: string;
  };
  max_action_count?: number;
  user_agent?: string;
  interceptor: Interceptor[];
  extra_params?: any;
  is_global_exit?: boolean;
}

interface Interceptor {
  api: String;
  attributes_to_capture: Attribute[];
  http_method: string;
  res_endpoint: string;
  check_stop: string;
  cookie_for: string;
  response_type: string;
}

interface Attribute {
  attribute: string;
  response_key: string;
}

export const getResEndpoint = (event: Event) => {
  const res_endpoint = event.scraper
    ? event.scraper?.res_endpoint
    : event.interceptor?.[0]?.res_endpoint;
  return res_endpoint;
};
