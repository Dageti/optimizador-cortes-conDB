from pydantic import BaseModel
from typing import List, Optional, Any
from datetime import datetime

# Users
class UserCreate(BaseModel):
    username: str
    password: str

class UserResponse(BaseModel):
    id: int
    username: str
    
    class Config:
        from_attributes = True

# Projects
class CorteItem(BaseModel):
    ancho: Optional[float] = None
    alto: Optional[float] = None
    cantidad: Optional[int] = None

class ProjectCreate(BaseModel):
    nombre: str
    planchaAncho: float
    planchaAlto: float
    margen: float
    cortes: List[dict] = []
    resultados: Optional[dict] = None

class ProjectUpdate(BaseModel):
    nombre: Optional[str] = None
    planchaAncho: Optional[float] = None
    planchaAlto: Optional[float] = None
    margen: Optional[float] = None
    cortes: Optional[List[dict]] = None
    resultados: Optional[dict] = None

class ProjectResponse(BaseModel):
    id: int
    user_id: int
    nombre: str
    planchaAncho: float
    planchaAlto: float
    margen: float
    cortes: List[dict]
    resultados: Optional[dict]
    fecha_creacion: datetime

    class Config:
        from_attributes = True

# Auth Token
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None
