import uuid
import json
from livekit.agents import Agent

class Assistant(Agent):
    def __init__(self, token: str) -> None:
        thread_id = str(uuid.uuid4())
        content = json.dumps({"threadId": thread_id, "token": token})
        super().__init__(instructions=content)