import vertexai
import os
import json

from langchain_google_vertexai import VertexAIEmbeddings
from pinecone import Pinecone

pc = Pinecone(api_key=os.getenv("PINECONE_API_KEY"))
index = pc.Index(name="orders")

os.environ["GOOGLE_APPLICATION_CREDENTIALS"] = r"path/to/your/gcp-service-account-credentials.json"
PROJECT_ID = os.getenv("GCP_PROJECT_ID")
LOCATION = "us-central1"
vertexai.init(project=PROJECT_ID, location=LOCATION)
embeddings = VertexAIEmbeddings(model_name="text-embedding-005")

def date_to_int(date: str):
    return int(date.replace("-", ""))

# def convert_order_to_text(order: dict):
#     order_text = "Order Items:\n"
#     items = order["platformSpecificDetails"]["order"]["items"]
#     for item in items:
#         order_text += f"* {item['name']}\n"
#     return order_text

# def convert_order_to_doc(order: dict):
#     doc_order = order.copy()

#     # TODO: remove the fields that are not needed (Internal fields that are not needed to exposed to the user)
#     doc_order.pop("id", None)
#     return json.dumps(doc_order)

def convert_order_to_text(order: dict):
    order_text = order["text"]
    return order_text

def convert_order_to_doc(order: dict):
    order_text = order["text"]
    return order_text

def add_order(order: dict):
    try:
        embedding = embeddings.embed_query(convert_order_to_text(order))
    except Exception as e:
        print(e)
        return

    index.upsert(
        vectors=[
            {
                "id": order["id"], 
                "values": embedding, 
                "metadata": {
                    "date": date_to_int(order["eventDate"][:10]), 
                    "user_id": order["userId"], 
                    "platform": order["platform"],
                    "text": convert_order_to_doc(order)
                }
            }
        ]
    )

# TODO: Add all the orders in our database to pinecone by running add_order for each order
