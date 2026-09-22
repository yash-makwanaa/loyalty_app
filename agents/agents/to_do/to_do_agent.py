import grpc

from typing import Annotated, List, Optional
from langchain_openai import ChatOpenAI
from langchain_core.runnables import RunnableConfig
from google.protobuf.json_format import MessageToJson

from langgraph.prebuilt import create_react_agent
from pydantic import Field

from app.agents.to_do.grpc_build import todo_pb2_grpc, todo_pb2
from app.utils import channel, model
from langgraph.config import get_stream_writer
from app.ux_mode import logs_key

stub = todo_pb2_grpc.ToDoStub(channel)

DEFAULT_LIST = 'TO-DOS'


def get_to_dos(config: RunnableConfig):
    """Fetch all todo lists for the user.
        Examples:
        - get my todos
        - whats on my list?
        - what do I need to do today?"""

    writer = get_stream_writer()
    writer({logs_key: f"Retrieving your to-dos."})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = todo_pb2.GetToDosRequest(userId=user_id)
        response = stub.getToDos(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def add_to_do(items: Annotated[List[str], Field(description="Items for the list.")],
              config: RunnableConfig,
              name: Annotated[Optional[str], Field(description=f"The name of the list, if no list name provived use {DEFAULT_LIST} just for this function.")] = None):
    """Create a new todo list or add items to an list for the user.
    Examples:
        - add buy shoes to my list
        - create a new movies list with Inception and The Matrix
        - add buy groceries to my shopping list"""

    writer = get_stream_writer()
    writer({logs_key: f"Adding the items to your {name} list."})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]

    if not user_id:
        return {"error": "User ID is required"}

    list_name = (name if name else DEFAULT_LIST).upper()

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = todo_pb2.AddToDoRequest(
            name=list_name,
            items=items,
            userId=user_id,
        )
        response = stub.addToDo(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


def mark_item_completed(id: Annotated[str, Field(description="id of the item or list to mark completed")], config: RunnableConfig):
    """Mark a list completed or an item of a list completd for the user.
        Examples:
        - mark movies as completed
        - i have completed my shopping
        - complete my groceries list """
    writer = get_stream_writer()
    writer({logs_key: f"Marking that as done."})
    user_id = config["metadata"]["owner"]
    token = config["metadata"]["token"]
    if not user_id:
        return {"error": "User ID is required"}

    metadata = [("authorization", f"Bearer {token}")]

    try:
        request = todo_pb2.MarkTodoRequest(id=id)
        response = stub.markToDo(request, metadata=metadata)
        return MessageToJson(response)
    except grpc.RpcError as e:
        return {"error": f"gRPC Error: {e.code()} - {e.details()}"}


to_do_agent = create_react_agent(
    model,
    tools=[get_to_dos, add_to_do, mark_item_completed],
    name="to_do_agent",
    prompt="You are a to-do list manager. Use tools to fetch, create or mark to-do items completed for users.",
)
