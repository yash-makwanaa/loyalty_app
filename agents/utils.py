
import os
import grpc
from langchain_openai import ChatOpenAI
from langchain_google_genai import ChatGoogleGenerativeAI

if os.getenv("GRPC_SECURE") == "True":
    channel = grpc.secure_channel(
        os.getenv("GRPC_URL"), grpc.ssl_channel_credentials())
else:
    channel = grpc.insecure_channel(os.getenv("GRPC_URL"))

model = ChatOpenAI(model="gpt-4.1-nano-2025-04-14", temperature=0.1)

#model = ChatOpenAI( model="gpt-5-nano-2025-08-07")

# model = ChatGoogleGenerativeAI(model="gemini-2.5-flash")
##
# model = ChatOpenAI(
#     model="meta-llama/llama-4-maverick-17b-128e-instruct",
#     temperature=0.1,
#     base_url="https://api.groq.com/openai/v1",
#     api_key=os.getenv("GROQ_API_KEY")
# )

# model = ChatOpenAI(
#     model="qwen-3-32b",
#     temperature=0.1,
#     base_url="https://api.cerebras.ai/v1",
#     api_key=os.getenv("CEREBRAS_API_KEY")
# )
