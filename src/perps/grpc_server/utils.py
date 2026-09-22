from dataclasses import asdict, dataclass
from typing import Generic, Optional, TypeVar

T1 = TypeVar("T1")
T2 = TypeVar("T2")


@dataclass
class LLMResponse(Generic[T1, T2]):
    success: bool
    args: T2
    error: Optional[str] = None
    result: Optional[T1] = None
