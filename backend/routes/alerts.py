from fastapi import APIRouter, Depends, HTTPException, status
from data.dtos import CreateAlertDTO
from utils.auth import AuthContext, require_role
from data.models import Alert
from data.data_access import get_transaction, query_db


alerts_router=APIRouter(tags=['Alerts'])


@alerts_router.get('/alerts', response_model=list[Alert])
async def get_alerts(
	auth: AuthContext = Depends(require_role('dispatcher','quality_officer','receiver'))
):
	async with get_transaction() as tr:
		alerts = await query_db(
			tr,
			'SELECT * FROM alerts WHERE target_site = %s',
			(auth.site,),
			Alert
		)

		return alerts


@alerts_router.post('/alerts', response_model=Alert, status_code=status.HTTP_201_CREATED)
async def create_alert(
	alert: CreateAlertDTO,
	auth: AuthContext = Depends(require_role('dispatcher','quality_officer','receiver'))
):
	async with get_transaction() as tr:
		alerts = await query_db(
			tr,
			'INSERT INTO alerts(title, body, target_site) VALUES(%s,%s,%s) RETURNING *',
			(alert.title, alert.body, alert.target_site),
			Alert
		)

		if not alerts:
			raise HTTPException(
				status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
				detail='failed to retrieve record'
			)

		return alerts[0]
