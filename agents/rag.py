import os
from datetime import datetime
from typing import Optional
import uuid

from langchain_core.runnables import RunnableConfig
from langchain_openai import ChatOpenAI
from langchain_pinecone import PineconeVectorStore
from pinecone import Pinecone
import vertexai
from langchain_google_vertexai import VertexAIEmbeddings

from langgraph.prebuilt import create_react_agent
from langgraph.config import get_stream_writer
from app.ux_mode import mode, UXMode, logs_key

# --- Vector DB setup ---
pc = Pinecone(api_key=os.getenv("PINECONE_API_KEY"))
index = pc.Index(name="user-behaviour")
PROJECT_ID = os.getenv("GCP_PROJECT_ID")
os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = r"service_account_key.json"
LOCATION = "asia-south1"
vertexai.init(project=PROJECT_ID, location=LOCATION)
embeddings = VertexAIEmbeddings(model_name="text-embedding-005")
vectorstore = PineconeVectorStore(index=index, embedding=embeddings)

# --- RAG Tools ---
def date_to_int(date: str):
    return int(date.replace("-", ""))

def build_date_filter(start_date: str, end_date: str):
    date_filter = []
    if start_date:
        date_filter.append({"date": {"$gte": date_to_int(start_date)}})
    if end_date:
        date_filter.append({"date": {"$lte": date_to_int(end_date)}})
    return {"$and": date_filter} if date_filter else None

def get_current_date():
    """Get the current date in the format YYYY-MM-DD."""
    return {"current_date": datetime.now().strftime("%Y-%m-%d")}

def retrieve_orders(query: str, config: RunnableConfig, start_date: Optional[str] = None, end_date: Optional[str] = None):
    """Retrieves orders given a query, e.g. 'orders on makeup from last month'."""
    function_id = str(uuid.uuid4())
    writer = get_stream_writer()
    if mode == UXMode.UI:
        writer({logs_key: f"Retrieving orders for query: {query}", "function_id": function_id})
    elif mode == UXMode.Audio:
        writer({logs_key: f"I am checking related orders for query: {query}", "function_id": function_id})

    user_id = config["metadata"]["owner"]
    platform = "amazon"
    user_platform_filter = {"$and": [{"user_id": user_id}, {"platform": platform}]}
    date_filter = build_date_filter(start_date, end_date)
    combined_filters = {"$and": [user_platform_filter, date_filter]} if date_filter else user_platform_filter

    orders = vectorstore.similarity_search_with_relevance_scores(
        query, k=20, filter=combined_filters, score_threshold=0.7
    )
    orders = {"orders": [order[0].page_content for order in orders]}

    if mode == UXMode.UI:
        writer({logs_key: f"Retrieved {len(orders['orders'])} orders", "function_id": function_id})
    elif mode == UXMode.Audio:
        writer({logs_key: f"And there are total of {len(orders['orders'])} orders", "function_id": function_id})
    return orders

# --- AGENT FACTORY FUNCTION (to match web3_agent style) ---
def get_rag_agent(model):
    """
    Returns a RAG agent for Amazon orders insights, using the provided model.
    Usage: rag_agent = get_rag_agent(model)
    """
    return create_react_agent(
        model=model,
        tools=[retrieve_orders, get_current_date],
        name="amazon_orders_insights_agent",
        prompt=(
            "You are an Amazon Orders Insights Agent. "
            "You retrieve orders from the database based on the user's query using the tools provided. "
            "You can only retrieve orders from the database using the tools provided. "
            "You cannot perform any other operations and do not perform any math operations."
        )
    )

# ---- Usage (in supervisor or app code) ----
# from app.utils import model
# rag_agent = get_rag_agent(model)
