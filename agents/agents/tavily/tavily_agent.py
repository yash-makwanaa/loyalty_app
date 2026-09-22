from langgraph.prebuilt import create_react_agent
from app.utils import model
from langchain_tavily import TavilySearch
tavily_agent = create_react_agent(
    model,
    tools=[TavilySearch(max_results=1, time_range="week",
                        include_answer=True)],
    name="tavily_agent",
        prompt="""You are a web search agent.
        if you want to search the web, using this agent.
        Resopond with the final proper answer to the user query, not the raw search results.""",
)
