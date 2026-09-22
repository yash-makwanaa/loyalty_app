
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


@tool
def add(a, b, config: RunnableConfig):
    """Adds two numbers."""
    # print(config["metadata"]["owner"])
    return a + b

@tool
def multiply(a, b, config: RunnableConfig,):
    """Multiplies two numbers."""
    # print(config["metadata"]["owner"])
    return a * b

graph = create_react_agent(
    model, tools=[add,multiply], state_modifier="You are an calculator agent. You should use tools to perform calculator operations (not by yourself)."
)
