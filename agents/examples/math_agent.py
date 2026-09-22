from typing import Annotated

from langchain_openai import ChatOpenAI
from langgraph.prebuilt import create_react_agent, InjectedState 
from langgraph.config import get_stream_writer

from app.ux_mode import mode, UXMode, logs_key

model = ChatOpenAI(model="gpt-4o", temperature=0.1)

def add(a: float, b: float) -> float:
    """Add two numbers."""
    writer = get_stream_writer()
    if mode == UXMode.UI:
        writer({logs_key: f"Calculating the sum of {a} and {b}"})
    elif mode == UXMode.Audio:
        writer({logs_key: f"I am calculating the sum of {a} and {b}"})
    return a + b

def sum_list_of_numbers(a: list[float], state: Annotated[dict, InjectedState]) -> float:
    """Calculate the sum of all numbers in a list."""
    writer = get_stream_writer()
    if mode == UXMode.UI:
        writer({logs_key: f"Calculating the sum of {a}"})
        state.update({logs_key: f"Calculating the sum of {a}"})

    elif mode == UXMode.Audio:
        writer({logs_key: f"I am calculating the sum of {a}"})
        state.update({logs_key: f"I am calculating the sum of {a}"})
    return sum(a)

def multiply(a: float, b: float) -> float:
    """Multiply two numbers."""
    writer = get_stream_writer()
    if mode == UXMode.UI:
        writer({logs_key: f"Calculating the product of {a} and {b}"})
    elif mode == UXMode.Audio:
        writer({logs_key: f"I am calculating the product of {a} and {b}"})
    return a * b

def divide(a: float, b: float) -> float:
    """Divide two numbers."""
    writer = get_stream_writer()
    if mode == UXMode.UI:
        writer({logs_key: f"Calculating the quotient of {a} and {b}"})
    elif mode == UXMode.Audio:
        writer({logs_key: f"I am calculating the quotient of {a} and {b}"})
    return a / b

def subtract(a: float, b: float) -> float:
    """Subtract two numbers."""
    writer = get_stream_writer()
    if mode == UXMode.UI:
        writer({logs_key: f"Calculating the difference of {a} and {b}"})
    elif mode == UXMode.Audio:
        writer({logs_key: f"I am calculating the difference of {a} and {b}"})
    return a - b

math_agent = create_react_agent(
    model=model,
    tools=[add, sum_list_of_numbers, multiply, divide, subtract],
    name="math_agent",
    prompt="You are a math agent. You should always perform math operations using the provided tools."
    "You should not conclude the answer without performing the math operations using provided tools."
)