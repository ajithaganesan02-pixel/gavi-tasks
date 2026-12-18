import random
from datetime import datetime
from typing import List

from app.schemas.task_schema import SupportTicketCreate, SupportTicketResponse
from fastapi import APIRouter, status

router = APIRouter()

TICKETS_DB: List[dict] = [
    {
        "id": "GAVI-TKT-8941",
        "title": "High contrast card borders in Pure Black theme",
        "type": "UI Glitch",
        "description": "Card border distinction is subtle on older LCD monitors.",
        "steps": "Go to Settings -> Toggle Pure Black theme.",
        "status": "RESOLVED",
        "created": "2026-11-06 11:20",
    }
]


@router.get("", response_model=List[SupportTicketResponse])
def get_all_tickets():
    return TICKETS_DB


@router.post("", response_model=SupportTicketResponse, status_code=status.HTTP_201_CREATED)
def submit_ticket(ticket_in: SupportTicketCreate):
    new_ticket = ticket_in.model_dump()
    new_ticket["id"] = f"GAVI-TKT-{random.randint(1000, 9999)}"
    new_ticket["status"] = "UNDER REVIEW"
    new_ticket["created"] = datetime.now().strftime("%Y-%m-%d %H:%M")
    TICKETS_DB.insert(0, new_ticket)
    return new_ticket
