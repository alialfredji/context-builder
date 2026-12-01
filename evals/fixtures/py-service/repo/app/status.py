from app.generated.models import STATUSES

HELD = 'HELD'
CUSTOMS = 'CUSTOMS'


def is_known(status: str) -> bool:
    return status in STATUSES


def needs_inspection(status: str) -> bool:
    return status == HELD
