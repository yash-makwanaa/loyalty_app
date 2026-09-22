from langchain_openai import ChatOpenAI
from langgraph_supervisor import create_supervisor

from app.examples.math_agent import math_agent
from app.rag import get_rag_agent
model = ChatOpenAI(model="gpt-4o", temperature=0.1)

# Create supervisor workflow
# workflow = create_supervisor(
#     [math_agent, rag_agent],
#     model=model,
#     prompt=(
#         "You are a team supervisor managing a Math Agent and Amazon Orders Insights Agent."
#         "For any math related queries, use the Math Agent."
#         "For any orders related queries, use the Amazon Orders Insights Agent."
#         "Please plan the steps to solve the problem and then execute the steps one by one. Do not skip any steps."
#         "Finally, respond with a single concise sentence summarizing the outcome."
#     ),
#     output_mode="full_history"
# )

workflow = create_supervisor(
    [math_agent],
    model=model,
    prompt=(
        "You are a team supervisor managing a Math Agent."
        "For any math related queries, always use the Math Agent."
        "Please plan the steps to solve the problem and then execute the steps one by one. Do not skip any steps."
        "Finally, respond with a single concise sentence summarizing the outcome."
    ),
    output_mode="last_message"
)

graph = workflow.compile()
