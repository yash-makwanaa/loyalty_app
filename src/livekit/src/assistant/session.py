import os
from uuid import uuid4
from livekit.agents import AgentSession
from livekit.plugins import deepgram, openai, silero
from livekit.plugins.turn_detector.english import EnglishModel
from ..langgraph_adaptor import LangGraphAdapter
from langgraph.pregel.remote import RemoteGraph


def create_session(token: str):
    return AgentSession(
        stt=deepgram.STT(model="nova-3", language="en"),
        llm=LangGraphAdapter(
            graph=RemoteGraph(
                os.getenv("LANGGRAPH_ASSISTANT_ID"),
                url=os.getenv("LANGGRAPH_API_URL"),
                headers={
                    "Authorization": f"Bearer {token}"
                },
            ),
            config={
                "configurable": {
                    "thread_id": uuid4(),
                }
            }
        ),
        tts=openai.TTS(),
        vad=silero.VAD.load(
            min_speech_duration=0.2,
            min_silence_duration=1.2,
            prefix_padding_duration=0.4,
            max_buffered_speech=30.0,
            activation_threshold=0.7,
            sample_rate=16000,
            force_cpu=True,
        ),
        turn_detection=EnglishModel(),
    )
