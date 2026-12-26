from dataclasses import dataclass
from typing import Literal, cast, get_args
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
import jwt
from jwt.jwks_client import PyJWKClient
from jwt.exceptions import InvalidKeyError


security = HTTPBearer(auto_error=True)
jwks_client = PyJWKClient(
	"http://keycloak:8080/auth/realms/ColdChain/protocol/openid-connect/certs",
	cache_keys=True
)

@dataclass
class AuthContext:
	user_id: str
	site: str
	role: Role

Role = Literal['dispatcher','admin','receiver','quality_officer']
VALID_ROLES : frozenset[str] = frozenset(get_args(Role))

def get_auth_context(creds: HTTPAuthorizationCredentials = Depends(security)) -> AuthContext:
	token = creds.credentials

	try:
		signing_key = jwks_client.get_signing_key_from_jwt(token)
		claims = jwt.decode(
			token,
			signing_key.key,
			algorithms=["RS256"],
			issuer="http://localhost/auth/realms/ColdChain",
			options={"verify_aud": False}
		)

	except jwt.PyJWTError as exc:
		print(exc)
		raise HTTPException(
			status_code=status.HTTP_401_UNAUTHORIZED,
			detail="Invalid or expired token"
		) from exc

	sub = claims.get('sub', None)

	realm_access = claims.get('realm_access') or {}
	realm_roles : list[str] = realm_access.get('roles') or []

	main_role = None
	for role in realm_roles:
		normalized = role.strip().lower().replace(' ', '_')
		if normalized in VALID_ROLES:
			main_role = cast(Role, normalized)
			break

	site = claims.get('site', None)

	if not (sub and main_role and site):
		raise HTTPException(
			status_code=status.HTTP_403_FORBIDDEN,
			detail="you do not have the privilege to view this data"
		)

	return AuthContext(
		user_id=sub,
		site=site,
		role=main_role
	)

def require_role(*allowed: Role):
	allowed_set = {role.lower() for role in allowed}
	def _check(auth: AuthContext = Depends(get_auth_context)) -> AuthContext:
		print("REQUIRE_ROLE EXECUTED")
		print("AUTH CONTEXT:", auth)
		print("ALLOWED:", allowed_set)
		if auth.role not in allowed_set:
			raise HTTPException(
				status_code=status.HTTP_403_FORBIDDEN,
				detail="you do not have the privilege to view this data"
			)
		return auth
	return _check