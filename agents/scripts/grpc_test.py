import grpc
from agents.to_do.grpc_build import todo_pb2_grpc, todo_pb2

channel = grpc.secure_channel(
    'grpc.staging.casho.co', grpc.ssl_channel_credentials())
stub = todo_pb2_grpc.ToDoStub(channel)

try:
    metadata = [("authorization", f"Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxODA3NjkyNDUxLCJpYXQiOjE3MjEyOTI0NTEsImp0aSI6ImMxOGYyNGUxMDAwZjQwZTFhZGFkYjJhNDAxZDMzODJlIiwidXNlcl9pZCI6IjE0MWExZTQ2LTRhMjMtNDk4NC1hNzAxLTc1MjdhZGE0NDQ2NyIsInVzZXJfaW5mbyI6eyJwaG9uZV9udW1iZXIiOiIrOTE5MDk5MjM3MzUxIiwicGhvbmVfY291bnRyeV9jb2RlIjo5MSwidXNlcl9pZCI6IjE0MWExZTQ2LTRhMjMtNDk4NC1hNzAxLTc1MjdhZGE0NDQ2NyJ9fQ.t_QeotJchKwjWy4PBAeosjrmh5q95X6XcH6MaakiMuU")]
    request = todo_pb2.GetToDosRequest(userId='141a1e46-4a23-4984-a701-7527ada44467')
    response = stub.getToDos(request, metadata=metadata)
    print (str(response))
except grpc.RpcError as e:
    print(str({"error": f"gRPC Error: {e.code()} - {e.details()}"}))