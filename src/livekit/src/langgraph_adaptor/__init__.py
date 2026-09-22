"""
LangGraphAdapter masquerades as a livekit.LLM and translates the LiveKit chat chunks
into LangGraph messages.
"""

from typing import Any, Optional, Dict, List, Union
from livekit.agents import llm
from langgraph.pregel import PregelProtocol
from langchain_core.messages import BaseMessageChunk, AIMessage, HumanMessage
from livekit.agents.types import APIConnectOptions, DEFAULT_API_CONNECT_OPTIONS
from livekit.agents.tts import SynthesizeStream
from livekit.agents.utils import shortuuid
from langgraph.types import Command
from langgraph.errors import GraphInterrupt
from httpx import HTTPStatusError

import logging

logger = logging.getLogger(__name__)


class FlushSentinel(str, SynthesizeStream._FlushSentinel):
    def __new__(cls, *args, **kwargs):
        obj = super().__new__(cls, *args, **kwargs)
        return obj


class LangGraphStream(llm.LLMStream):
    def __init__(
        self,
        llm: llm.LLM,
        chat_ctx: llm.ChatContext,
        graph: PregelProtocol,
        conn_options: APIConnectOptions = None,
        tools: Optional[List] = None,
        seen_messages: Optional[set] = None,
    ):
        super().__init__(llm, chat_ctx=chat_ctx, conn_options=conn_options, tools=tools)
        self._graph = graph
        self._seen_messages = seen_messages if seen_messages is not None else set()

    def _extract_content(self, message):
        content = message.get("content", "")
        if isinstance(content, list):
            return " ".join(
                item.get("text", "") for item in content
                if isinstance(item, dict) and item.get("type") == "text"
            )
        return content

    async def _run(self):

        input_human_message = None
        for message in reversed(self.chat_ctx._items):
            if message.role == "user":
                input_human_message = self._to_message(message)
                break

        messages = []
        if input_human_message:
            for msg in input_human_message.content:
                if msg.get("type") == "text":
                    messages.append({
                        "role": "human",
                        "content": msg["text"]
                    })
        input_data = {"messages": messages}

        if (interrupt := await self._get_interrupt()):
            used_messages = [AIMessage(interrupt.value), input_human_message]
            input_data = Command(
                resume=(input_human_message.content, used_messages)
            )

        try:
            async for mode, chunk in self._graph.astream(
                input_data, config=self._llm._config, stream_mode=[
                    "updates", "custom"]
            ):

                delta_content = None

                # Handle logs from custom events
                if mode == "custom" and chunk.get("logs"):
                    delta_content = chunk["logs"]
                    chat_chunk = llm.ChatChunk(
                        id=shortuuid(),
                        delta=llm.ChoiceDelta(
                            role="assistant",
                            content=delta_content,
                        ),
                    )
                    self._event_ch.send_nowait(chat_chunk)
                    continue

                # Handle updates (agent messages)
                if mode == "updates" and isinstance(chunk, dict):
                    key = list(chunk.keys())[0] if chunk else None
                    agent_data = chunk.get(key, {})
                    messages = agent_data.get("messages", [])

                    for message in messages:
                        msg_hash = hash(str(message))
                        if msg_hash in self._seen_messages:
                            continue
                        self._seen_messages.add(msg_hash)

                        if (
                            message.get("type") == "ai"
                            and message.get("name") == "supervisor"
                        ):
                            content = message.get("content")
                            if not content or content == "Transferring back to supervisor":
                                continue

                            if isinstance(content, list):
                                for block in content:
                                    if block.get("type") == "text":
                                        delta_content = block.get("text", "")
                                        if delta_content:
                                            chat_chunk = llm.ChatChunk(
                                                id=shortuuid(),
                                                delta=llm.ChoiceDelta(
                                                    role="assistant",
                                                    content=delta_content,
                                                ),
                                            )
                                            self._event_ch.send_nowait(
                                                chat_chunk)
                            elif isinstance(content, str):
                                delta_content = content.strip()
                                if delta_content:
                                    chat_chunk = llm.ChatChunk(
                                        id=shortuuid(),
                                        delta=llm.ChoiceDelta(
                                            role="assistant",
                                            content=delta_content,
                                        ),
                                    )
                                    self._event_ch.send_nowait(chat_chunk)

        except GraphInterrupt as e:
            logger.info(f"Graph interrupted: {e}")
        except Exception as e:
            logger.error(f"Error in stream processing: {e}", exc_info=True)
            raise
        # Final interrupt
        if (interrupt := await self._get_interrupt()):
            chat_chunk = llm.ChatChunk(
                id=shortuuid(),
                delta=llm.ChoiceDelta(
                    role="assistant",
                    content=delta_content or "",
                ),
            )
            self._event_ch.send_nowait(chat_chunk)

    async def _get_interrupt(self) -> Optional[GraphInterrupt]:
        try:
            state = await self._graph.aget_state(config=self._llm._config)
            interrupts = [i for task in state.tasks for i in task.interrupts]
            return next(
                (i for i in reversed(interrupts) if isinstance(i.value, str)), None
            )
        except HTTPStatusError:
            return None

    def _to_message(self, msg: llm.ChatMessage) -> HumanMessage:
        if isinstance(msg.content, str):
            content = msg.content
        elif isinstance(msg.content, list):
            content = []
            for c in msg.content:
                if isinstance(c, str):
                    content.append({"type": "text", "text": c})
                elif isinstance(c, llm.ChatImage):
                    if isinstance(c.image, str):
                        content.append(
                            {"type": "image_url", "image_url": c.image})
                    else:
                        logger.warning("Unsupported image type")
                else:
                    logger.warning("Unsupported content type")
        else:
            content = ""
        return HumanMessage(content=content, id=msg.id)

    @staticmethod
    def _create_livekit_chunk(
        content: Union[str, dict],
        *,
        id: Optional[str] = None,
    ) -> llm.ChatChunk:
        if isinstance(content, dict):
            return llm.ChatChunk(id=id or shortuuid(), content=content)
        return llm.ChatChunk(
            id=id or shortuuid(),
            content={"delta": {"role": "assistant", "content": content}},
        )

    @staticmethod
    async def _to_livekit_chunk(
        msg: Union[BaseMessageChunk, str, None],
    ) -> Optional[llm.ChatChunk]:
        if not msg:
            return None

        if isinstance(msg, str):
            return LangGraphStream._create_livekit_chunk(msg)

        if hasattr(msg, "content") and isinstance(msg.content, str):
            return LangGraphStream._create_livekit_chunk(
                msg.content, id=getattr(msg, "id", None)
            )

        if isinstance(msg, dict):
            return LangGraphStream._create_livekit_chunk(
                msg.get("content"), id=msg.get("id")
            )

        return None


class LangGraphAdapter(llm.LLM):
    def __init__(self, graph: Any, config: Optional[Dict[str, Any]] = None):
        super().__init__()
        self._graph = graph
        self._config = config or {}
        self._seen_messages = set()

    def chat(
        self,
        chat_ctx: llm.ChatContext,
        tools: Optional[List] = None,
        tool_choice: Optional[str] = None,
        conn_options: APIConnectOptions = DEFAULT_API_CONNECT_OPTIONS,
        stream: bool = True,
        temperature: Optional[float] = None,
        max_tokens: Optional[int] = None,
    ) -> llm.LLMStream:
        return LangGraphStream(
            self,
            chat_ctx=chat_ctx,
            graph=self._graph,
            conn_options=conn_options,
            tools=tools,
            seen_messages=self._seen_messages,
        )
