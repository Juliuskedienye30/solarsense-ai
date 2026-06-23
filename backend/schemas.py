from pydantic import BaseModel, EmailStr
from typing import Optional
from datetime import datetime

# ── Auth ──────────────────────────────────────────────────────────────────────
class UserCreate(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    password: str

class UserLogin(BaseModel):
    email: EmailStr
    password: str

class UserOut(BaseModel):
    id: int
    email: str
    full_name: Optional[str] = None
    role: str
    created_date: datetime
    model_config = {"from_attributes": True}

class Token(BaseModel):
    access_token: str
    token_type: str

# ── BatteryReading ─────────────────────────────────────────────────────────────
class BatteryReadingCreate(BaseModel):
    charge_level: float
    voltage: Optional[float] = None
    current_draw: Optional[float] = None
    temperature: Optional[float] = None
    health_status: Optional[str] = "good"
    risk_level: Optional[str] = "low"
    notes: Optional[str] = None

class BatteryReadingOut(BatteryReadingCreate):
    id: int
    user_id: int
    created_date: datetime
    model_config = {"from_attributes": True}

# ── EnergyUsage ────────────────────────────────────────────────────────────────
class EnergyUsageCreate(BaseModel):
    date: str
    consumption_kwh: float
    solar_generation_kwh: Optional[float] = 0
    lighting: Optional[float] = 0
    refrigerator: Optional[float] = 0
    phone_charging: Optional[float] = 0
    tv: Optional[float] = 0
    water_pump: Optional[float] = 0
    other: Optional[float] = 0

class EnergyUsageOut(EnergyUsageCreate):
    id: int
    user_id: int
    created_date: datetime
    model_config = {"from_attributes": True}

# ── AIPrediction ───────────────────────────────────────────────────────────────
class AIPredictionCreate(BaseModel):
    prediction_type: Optional[str] = "depletion"
    depletion_hours: Optional[float] = None
    generation_forecast_kwh: Optional[float] = None
    recommendation: Optional[str] = None
    confidence: Optional[float] = None
    input_battery_level: Optional[float] = None
    input_weather: Optional[str] = None

class AIPredictionOut(AIPredictionCreate):
    id: int
    user_id: int
    created_date: datetime
    model_config = {"from_attributes": True}

# ── Alert ──────────────────────────────────────────────────────────────────────
class AlertCreate(BaseModel):
    alert_type: str
    channel: Optional[str] = "in_app"
    priority: Optional[str] = "medium"
    message: str
    is_read: Optional[bool] = False

class AlertOut(AlertCreate):
    id: int
    user_id: int
    created_date: datetime
    model_config = {"from_attributes": True}

# ── SystemConfig ───────────────────────────────────────────────────────────────
class SystemConfigCreate(BaseModel):
    battery_capacity_ah: Optional[float] = 200
    battery_voltage: Optional[float] = 12
    num_solar_panels: Optional[int] = 4
    panel_wattage: Optional[float] = 300
    inverter_capacity: Optional[float] = 3000
    installation_date: Optional[str] = None
    latitude: Optional[float] = -1.2921
    longitude: Optional[float] = 36.8219
    preferred_language: Optional[str] = "en"
    alert_sms: Optional[bool] = False
    alert_email: Optional[bool] = True
    alert_whatsapp: Optional[bool] = False
    voice_enabled: Optional[bool] = True
    font_size: Optional[str] = "normal"
    high_contrast: Optional[bool] = False
    dark_mode: Optional[bool] = False

class SystemConfigOut(SystemConfigCreate):
    id: int
    user_id: int
    model_config = {"from_attributes": True}

# ── Admin ──────────────────────────────────────────────────────────────────────
class RoleUpdate(BaseModel):
    role: str