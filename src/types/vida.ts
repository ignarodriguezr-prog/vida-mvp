export type Language = 'es' | 'en';
export type ThemeMode = 'light' | 'dark' | 'system';
export type ViewMode = 'phone' | 'computer';
export type DesktopRole = 'operator' | 'authority' | 'technician';
export type CitizenRole = 'resident' | 'visitor';
export type AlertLevel = 0 | 1 | 2 | 3;

export type CommuneId =
  | 'valparaiso'
  | 'vina'
  | 'quilpue'
  | 'santajuana'
  | 'constitucion'
  | 'pucon';

export interface Point2D {
  x: number;
  y: number;
}

export interface ThermalTower {
  id: string;
  name: string;
  x: number;
  y: number;
  baseTemp: number;
  currentTemp: number;
  status: 'operative' | 'anomaly' | 'maintenance';
  link: 'Fibra + LEO' | 'LEO + LoRa' | 'LoRaWAN Mesh';
  batteryPct: number;
  lastCalibrated: string;
}

export interface FireStation {
  id: string;
  name: string;
  x: number;
  y: number;
  etaMinutes: number;
  unitsAvailable: number;
  assigned: boolean;
}

export interface RiskHouse {
  id: string;
  x: number;
  y: number;
  sector: string;
  vulnerableNote?: string;
}

export interface SafeZone {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface EscapeStep {
  id: string;
  instructionEs: string;
  instructionEn: string;
  distanceMeters: number;
  targetPoint: Point2D;
}

export interface CommuneData {
  id: string;
  key: CommuneId;
  name: string;
  region: string;
  coords: string;
  waterLabel: { es: string; en: string };
  waterPath: string;
  forestPaths: string[];
  roads: string[];
  towers: ThermalTower[];
  fireStations: FireStation[];
  houses: RiskHouse[];
  safeZones: SafeZone[];
  userPosition: Point2D;
  fireCenter: Point2D;
  escapeRoute: Point2D[];
  escapeSteps: EscapeStep[];
  weather: {
    tempC: number;
    humidityPct: number;
    windKmh: number;
    windDir: string;
  };
  vulnerableHouseholds: {
    id: string;
    address: string;
    conditionEs: string;
    conditionEn: string;
    residents: number;
  }[];
}

export interface RiskConditions {
  reducedMobility: boolean;
  elderly: boolean;
  pets: boolean;
}

export interface UserProfile {
  name: string;
  rut?: string;
  email?: string;
  role: CitizenRole;
  authMethod: 'claveunica' | 'email';
  commune: CommuneId;
  riskConditions: RiskConditions;
  /** Solo visitantes: fecha de término de la estadía (AAAA-MM-DD). */
  stayUntil?: string;
  tutorialCompleted: boolean;
  certified: boolean;
}

export interface PendingValidationItem {
  id: string;
  commune: CommuneId;
  type: 'thermal' | 'citizen';
  titleEs: string;
  titleEn: string;
  detailEs: string;
  detailEn: string;
  coords: string;
  azimuthDeg?: number;
  suggestedLevel: AlertLevel;
  timestamp: string;
  status: 'pending' | 'dispatched' | 'discarded';
  x: number;
  y: number;
  hasPhoto?: boolean;
  /** HU-04: false cuando lo envía una cuenta de visitante (no verificada). */
  verified?: boolean;
}

export interface MeshMessage {
  id: string;
  sender: string;
  sector: string;
  statusType: 'safe' | 'blocked' | 'help' | 'custom';
  textEs: string;
  textEn: string;
  timestamp: string;
  hops: number;
  via: 'BLE Mesh' | 'LoRa Relay';
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  actor: string;
  commune: CommuneId;
  actionEs: string;
  actionEn: string;
  level?: AlertLevel;
  channel: string;
}

export interface TowerInspection {
  towerId: string;
  commune: CommuneId;
  calibrated: boolean;
  lensClean: boolean;
  powerChecked: boolean;
  resultingStatus: 'operative' | 'maintenance' | 'anomaly';
  observations: string;
  updatedAt: string;
}

export interface MapLayerVisibility {
  cameras: boolean;
  firefighters: boolean;
  houses: boolean;
  route: boolean;
}
