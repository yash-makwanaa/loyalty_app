from langgraph_sdk import get_client
import asyncio

async def main():
    # Create clients for both users
    alice = get_client(
        url="http://localhost:2024",
        headers={"Authorization": "Bearer user1-token"}
    )

    bob = get_client(
        url="http://localhost:2024",
        headers={"Authorization": "Bearer user2-token"}
    )

    # Alice creates an assistant
    alice_assistant = await alice.assistants.create(graph_id='chat')
    print(f"✅ Alice created assistant: {alice_assistant['assistant_id']}")
    assistant_id = alice_assistant['assistant_id']

    # Alice creates a thread and chats
    alice_thread = await alice.threads.create()
    print(f"✅ Alice created thread: {alice_thread['thread_id']}")

    await alice.runs.create(
        thread_id=alice_thread["thread_id"],
        assistant_id=assistant_id,
        input={"messages": [{"role": "user", "content": "Hi, what is 345.67 * (234.4 + 213.2)?"}]}
    )

    # Bob tries to access Alice's thread
    try:
        await bob.threads.get(alice_thread["thread_id"])
        print("❌ Bob shouldn't see Alice's thread!")
    except Exception as e:
        print("✅ Bob correctly denied access:", e)

    # Bob creates his own thread
    bob_thread = await bob.threads.create()
    await bob.runs.create(
        thread_id=bob_thread["thread_id"],
        assistant_id=assistant_id,
        input={"messages": [{"role": "user", "content": "Hi, what is 345.67 * (234.4 + 213.2)?"}]}
    )
    print(f"✅ Bob created his own thread: {bob_thread['thread_id']}")

    # List threads - each user only sees their own
    alice_threads = await alice.threads.search()
    bob_threads = await bob.threads.search()
    print(f"✅ Alice sees {len(alice_threads)} thread")
    print(f"✅ Bob sees {len(bob_threads)} thread")

asyncio.run(main())