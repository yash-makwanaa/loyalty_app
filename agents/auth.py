import jwt
from langgraph_sdk import Auth
from jwt import ExpiredSignatureError, InvalidTokenError
import os

# The "Auth" object is a container that LangGraph will use to mark our authentication function
auth = Auth()

# The `authenticate` decorator tells LangGraph to call this function as middleware
# for every request. This will determine whether the request is allowed or not


@auth.authenticate
async def get_current_user(authorization: str | None) -> Auth.types.MinimalUserDict:
    """Check if the user's token is valid."""
    secret_key = os.environ.get("JWT_KEY")
    assert authorization
    scheme, token = authorization.split()
    assert scheme.lower() == "bearer"
    # Check if token is valid
    try:
        # Decode the token using the secret key
        decoded_token = jwt.decode(token, secret_key, algorithms=["HS256"])
        user_info = decoded_token.get("user_info", {})
        timezone = user_info.get("timezone")
        return {
            "identity": decoded_token["user_id"],
            "token": token,
            "timezone": timezone,
        }
    except (ExpiredSignatureError, InvalidTokenError) as e:
        raise Auth.exceptions.HTTPException(
            status_code=401, detail="Invalid token")


@auth.on
async def add_owner(
    ctx: Auth.types.AuthContext,  # Contains info about the current user
    value: dict,  # The resource being created/accessed
):
    """Make resources private to their creator."""
    filters = {"owner": ctx.user.identity}
    metadata = value.setdefault("metadata", {})
    metadata.update(filters)

    # Only let users see their own resources
    return filters


@auth.on.threads.create
async def on_thread_create(
    ctx: Auth.types.AuthContext,
    value: Auth.types.on.threads.create.value,
):
    """Add owner when creating threads.

    This handler runs when creating new threads and does two things:
    1. Sets metadata on the thread being created to track ownership
    2. Returns a filter that ensures only the creator can access it
    """
    metadata = value.setdefault("metadata", {})
    metadata["owner"] = ctx.user.identity
    metadata["token"] = ctx.user.token
    metadata["timezone"] = ctx.user.timezone

    # Return filter to restrict access to just the creator
    return {"owner": ctx.user.identity}


@auth.on.threads.read
async def on_thread_read(
    ctx: Auth.types.AuthContext,
    value: Auth.types.on.threads.read.value,
):
    """Only let users read their own threads.

    This handler runs on read operations. We don't need to set
    metadata since the thread already exists - we just need to
    return a filter to ensure users can only see their own threads.
    """
    return {"owner": ctx.user.identity}


@auth.on.assistants.create
async def on_assistants(
    ctx: Auth.types.AuthContext,
    value: Auth.types.on.assistants.value,
):
    print(ctx.user.identity)
    if ctx.user.identity == '141a1e46-4a23-4984-a701-7527ada44467':
        return {"owner": ctx.user.identity}
    else:
        raise Auth.exceptions.HTTPException(
            status_code=403,
            detail="User lacks the required permissions.",
        )


@auth.on.threads.create_run
async def on_thread_run_create(
    ctx: Auth.types.AuthContext,
    value: Auth.types.on.threads.create_run.value,
):
    metadata = value.setdefault("metadata", {})
    metadata["owner"] = ctx.user.identity
    metadata["token"] = ctx.user.token
    metadata["timezone"] = ctx.user.timezone

# # Assumes you organize information in store like (user_id, resource_type, resource_id)
# @auth.on.store()
# async def authorize_store(ctx: Auth.types.AuthContext, value: dict):
#     # The "namespace" field for each store item is a tuple you can think of as the directory of an item.
#     namespace: tuple = value["namespace"]
#     assert namespace[0] == ctx.user.identity, "Not authorized"
