import csv
import io
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session
from app.database import get_db
from app import crud

router = APIRouter(prefix="/audit", tags=["Audit & Governance"])


@router.get("/logs")
def get_audit_logs_endpoint(
    limit: int = Query(50, ge=1, le=500, description="Max logs to return"),
    offset: int = Query(0, ge=0, description="Offset for pagination"),
    intent: Optional[str] = Query(None, description="Filter by intent (e.g. FEE_WAIVER)"),
    decision: Optional[str] = Query(None, description="Filter by status (e.g. APPROVED, ESCALATED)"),
    search: Optional[str] = Query(None, description="Search term across prompts, sessions, rules"),
    db: Session = Depends(get_db)
):
    """
    Returns paginated audit log entries with optional intent/decision filtering and keyword search.
    Ensures timestamps end with 'Z' ISO UTC suffix.
    """
    try:
        logs = crud.get_audit_logs(
            db=db,
            limit=limit,
            offset=offset,
            intent=intent,
            decision=decision,
            search=search
        )
        
        formatted_logs = []
        for log in logs:
            ts_str = ""
            if log.timestamp:
                iso = log.timestamp.isoformat()
                ts_str = iso if iso.endswith("Z") else f"{iso}Z"

            formatted_logs.append({
                "id": log.id,
                "session_id": log.session_id,
                "user_id": log.user_id,
                "user_prompt": log.user_prompt,
                "intent": log.intent,
                "entities": log.entities_json,
                "rule_evaluated": log.rule_evaluated,
                "status": log.status,
                "decision_reason": log.decision_reason,
                "llm_provider": log.llm_provider,
                "tool_executed": log.tool_executed,
                "execution_time": log.execution_time,
                "hash_sha256": log.hash_sha256,
                "timestamp": ts_str
            })

        return {
            "total_returned": len(formatted_logs),
            "offset": offset,
            "limit": limit,
            "logs": formatted_logs
        }
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.get("/statistics")
def get_audit_statistics_endpoint(db: Session = Depends(get_db)):
    """
    Returns real-time aggregated governance metrics and analytics KPIs.
    """
    try:
        return crud.get_audit_statistics(db)
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))


@router.get("/export-csv")
def export_audit_logs_csv_endpoint(db: Session = Depends(get_db)):
    """
    Generates and returns a downloadable CSV file containing complete audit trail records.
    """
    try:
        logs = crud.get_audit_logs(db=db, limit=1000, offset=0)
        output = io.StringIO()
        writer = csv.writer(output)

        # CSV Header
        writer.writerow([
            "Log ID", "Session ID", "User ID", "Timestamp (UTC)", "User Prompt", 
            "Intent", "Rule Evaluated", "Status", "Decision Reason", 
            "LLM Provider", "Tool Executed", "Execution Time (s)", "SHA256 Hash"
        ])

        # CSV Rows
        for log in logs:
            ts_str = ""
            if log.timestamp:
                iso = log.timestamp.isoformat()
                ts_str = iso if iso.endswith("Z") else f"{iso}Z"

            writer.writerow([
                log.id,
                log.session_id,
                log.user_id or "",
                ts_str,
                log.user_prompt or "",
                log.intent or "",
                log.rule_evaluated or "",
                log.status or "",
                log.decision_reason or "",
                log.llm_provider or "",
                log.tool_executed or "",
                log.execution_time,
                log.hash_sha256 or ""
            ])

        csv_content = output.getvalue()
        return Response(
            content=csv_content,
            media_type="text/csv",
            headers={"Content-Disposition": "attachment; filename=sentinel_audit_logs.csv"}
        )
    except Exception as e:
        raise HTTPException(status_code=status.HTTP_500_INTERNAL_SERVER_ERROR, detail=str(e))
