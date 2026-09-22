
from typing_extensions import TypedDict, Literal
import os

from langchain_core.tools import tool
from langchain_openai import ChatOpenAI
from langchain_core.messages import AIMessage
from langchain_core.runnables import RunnableConfig

from langgraph.prebuilt import create_react_agent
from langgraph.graph import MessagesState, StateGraph, START, END
from langgraph.types import Command

os.environ["OPENAI_API_KEY"] = 'sk-proj'
model = ChatOpenAI(model="gpt-4o")

members = ["addition_agent", "multiplication_agent"]
# Our team supervisor is an LLM node. It just picks the next agent to process
# and decides when the work is completed
options = members + ["FINISH"]

system_prompt = (
    "You are a supervisor agent tasked with managing a conversation between the"
    f" following agents: {members}. Given the following user request,"
    " respond with the worker to act next. Each agent will perform a"
    " task and respond with their results and status. \n When finished a task,"
    " always make sure to respond with FINISH."
)

class Router(TypedDict):
    """Worker to route to next. If no workers needed, route to FINISH."""
    next: Literal["addition_agent", "multiplication_agent", "FINISH"]

def supervisor_node(state: MessagesState) -> Command[Literal["addition_agent", "multiplication_agent", "__end__"]]:
    messages = [
        {"role": "system", "content": system_prompt},
    ] + state["messages"]
    response = model.with_structured_output(Router).invoke(messages)
    goto = response["next"]
    if goto == "FINISH":
        goto = END

    return Command(goto=goto)

@tool
def add(a, b, config: RunnableConfig):
    """Adds two numbers."""
    print(config["metadata"]["owner"])
    return a + b

@tool
def multiply(a, b, config: RunnableConfig,):
    """Multiplies two numbers."""
    print(config["metadata"]["owner"])
    return a * b

addition_agent = create_react_agent(
    model, tools=[add], state_modifier="You are an addition agent. You should always use 'add' tool to perform addition (not by yourself). You only perform addition operations. Nothing else."
)

def addition_node(state: MessagesState) -> Command[Literal["supervisor"]]:
    result = addition_agent.invoke(state)
    return Command(
        update={
            "messages": [
                AIMessage(content=result["messages"][-1].content, name="addition_agent")
            ]
        },
        goto="supervisor",
    )

multiplication_agent = create_react_agent(model, tools=[multiply],
    state_modifier="You are a multiplication agent. You should always use 'multiply' tool to perform multiplication (not by yourself). You only perform multiplication operations. Nothing else."
)

def multiplication_node(state: MessagesState) -> Command[Literal["supervisor"]]:
    result = multiplication_agent.invoke(state)
    return Command(
        update={
            "messages": [
                AIMessage(content=result["messages"][-1].content, name="multiplication_agent")
            ]
        },
        goto="supervisor",
    )

builder = StateGraph(MessagesState)
builder.add_edge(START, "supervisor")
builder.add_node("supervisor", supervisor_node)
builder.add_node("addition_agent", addition_node)
builder.add_node("multiplication_agent", multiplication_node)
graph = builder.compile()