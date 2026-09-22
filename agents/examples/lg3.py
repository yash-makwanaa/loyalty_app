
from typing_extensions import Literal
import os

from langchain_openai import ChatOpenAI
from langchain_core.messages import AIMessage

from langgraph.graph import MessagesState, StateGraph, START, END
from langgraph.types import Command

model = ChatOpenAI(model="gpt-4o")

system_prompt = (
    "You are a supervisor agent, respond to the user with the appropriate result based on the task provided."
)

def supervisor_node(state: MessagesState) -> Command[Literal["__end__"]]:
    messages = [
        {"role": "system", "content": system_prompt},
    ] + state["messages"]
    response = model.invoke(messages)
    return Command(
        update={"messages": [
            AIMessage(content=response.content, name="supervisor")]},
        goto=END,
    )

builder = StateGraph(MessagesState)
builder.add_edge(START, "supervisor")
builder.add_node("supervisor", supervisor_node)
graph = builder.compile()
