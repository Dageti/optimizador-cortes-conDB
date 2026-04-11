import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON
from sqlalchemy.orm import relationship
from database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    
    projects = relationship("Project", back_populates="owner", cascade="all, delete-orphan")

class Project(Base):
    __tablename__ = "projects"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    nombre = Column(String, nullable=False)
    planchaAncho = Column(Float, nullable=False)
    planchaAlto = Column(Float, nullable=False)
    margen = Column(Float, nullable=False)
    
    # Aquí guardaremos el array de "cortes" como JSON
    cortes = Column(JSON, nullable=False, default=[])
    
    # Aquí guardaremos los resultados calculados como JSON si los hay
    resultados = Column(JSON, nullable=True)
    
    fecha_creacion = Column(DateTime, default=datetime.datetime.utcnow)

    owner = relationship("User", back_populates="projects")
