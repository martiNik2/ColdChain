from fastapi import APIRouter, Depends, HTTPException, status
from utils.auth import AuthContext, require_role
from data.dtos import CreateAuditDTO
from data.data_access import get_transaction, query_db
from data.models import AuditEntry

audit_router = APIRouter(tags=["Audit entries"])



@audit_router.post("/audit_entries", status_code=status.HTTP_201_CREATED)
async def post_audit(audit: CreateAuditDTO, auth: AuditEntry = Depends(require_role('quality_officer'))):
	async with get_transaction() as tr:
		audits = await query_db(
			tr,
			"SELECT * FROM create_audit(%s,%s,%s,%s)",
			(audit.actor_id, audit.action, audit.target, audit.description),
			AuditEntry
		)

		if not audits:
			raise HTTPException(
				status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
				detail="could not create audit entry"
			)


@audit_router.get("/audit_entries")
async def get_audits(auth: AuthContext = Depends(require_role("admin"))):
	async with get_transaction() as tr:
		audits = await query_db(
			tr,
			'SELECT * FROM audit_entries',
			(),
			AuditEntry
		)

		if not audits:
			raise HTTPException(
				status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
				detail="could not retrieve audit entries"
			)

		return audits

