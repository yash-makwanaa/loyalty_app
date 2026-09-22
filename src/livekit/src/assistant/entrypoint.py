from .agent import Assistant
from .session import create_session
from livekit.agents import RoomInputOptions
from livekit.plugins import noise_cancellation


async def entrypoint(ctx):
    await ctx.connect()

    participant_id = list(ctx.room.remote_participants.keys())[0]
    participant = ctx.room.remote_participants[participant_id]
    session = create_session(participant.metadata)

    await session.start(
        room=ctx.room,
        agent=Assistant(participant.metadata),
        room_input_options=RoomInputOptions(
            noise_cancellation=noise_cancellation.BVC(),
        )
    )
