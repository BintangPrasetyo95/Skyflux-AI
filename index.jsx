import React from 'react';
import {
  LayoutDashboard, Briefcase, Map as MapIcon, Radio, Zap, BrainCircuit, FileText, Settings,
  Plane, ShieldCheck, MapPin, Satellite, Mountain, Gauge, Compass, BatteryMedium,
  Sun, Thermometer, Droplet, CircleDot, Cloud, Flame, Activity,
  AlertTriangle, AlertCircle, TrendingUp, Lightbulb,
  CheckCircle2, Clock, Target, Flag, Home, CheckCircle,
  Cpu, Server, Wifi, HardDrive,
} from 'lucide-react';

/* ------------------------------------------------------------------ */
/* STATIC JSON STATE — single source of truth for all displayed data  */
/* ------------------------------------------------------------------ */
const missionData = {
  header: {
    mission: 'Mission 01',
    mode: 'NORMAL',
    uavStatus: 'CONNECTED',
    time: '00:12:45',
    gps: '-6.208753, 106.845632',
    dateTime: '25 Mei 2025 10:30:15',
  },
  flightStatus: {
    mode: 'AUTO.MISSION',
    armed: 'ARMED',
    gpsFix: '3D FIX',
    satellites: 16,
    alt: '120.5 m',
    speed: '12.4 m/s',
    yaw: '85.6 °',
    battery: '15.2 V (78%)',
    failsafe: 'SAFE',
  },
  solar: {
    left: { v: '17.8 V', c: '0.32 A', p: '5.69 W' },
    right: { v: '17.5 V', c: '0.30 A', p: '5.25 W' },
    total: '10.94 W',
    mppt: 'CHARGING',
    energyMode: 'NORMAL',
  },
  sensors: {
    temp: '29.5 °C',
    humidity: '72.4 %',
    pressure: '1008.2 hPa',
    pm1: '18 µg/m³',
    pm25: '35 µg/m³',
    pm10: '58 µg/m³',
    co2: '650 ppm',
    ch4: '2.1 ppm',
    aqi: 112,
    aqiStatus: 'WARNING',
  },
  battery: { percent: 78, v: '15.2 V', c: '1.25 A', cap: '3120 mAh' },
  ai: {
    status: 'ACTIVE',
    anomaly: 'DETECTED',
    type: 'PM2.5 HIGH',
    confidence: 87,
    sampling: 'HIGH FREQUENCY',
    rec: 'MARK LOCATION',
  },
  dataQuality: {
    sensor: 'VALID',
    gps: 'VALID',
    vibration: 'NORMAL',
    sync: 'SYNCED',
    completeness: '98 %',
    logger: 'RECORDING',
  },
  missionRec: {
    status: 'ONGOING',
    action: 'COLLECTING DATA',
    nextWp: 'WP 03',
    eta: '00:01:45',
    rtl: 'NOT REQUIRED',
    final: 'CONTINUE MISSION',
  },
  system: {
    fcu: 'Pixhawk 6X',
    companion: 'Raspberry Pi 5',
    telemetry: '433 MHz',
    storage: 'SD Card (32GB)',
    uptime: '00:12:45',
  },
  logs: [
    { time: '10:29:12', type: 'SENSOR', desc: 'PM2.5 = 31 µg/m³', loc: '-6.209123, 106.844567', alt: '118.2', quality: 'VALID', isError: false },
    { time: '10:29:45', type: 'SENSOR', desc: 'CO2 = 640 ppm', loc: '-6.209876, 106.845001', alt: '119.3', quality: 'VALID', isError: false },
    { time: '10:30:05', type: 'ANOMALY', desc: 'PM2.5 HIGH (35 µg/m³)', loc: '-6.208753, 106.845632', alt: '120.5', quality: 'VALID', isError: true },
    { time: '10:30:15', type: 'SYSTEM', desc: 'Energy Mode: NORMAL', loc: '-6.208753, 106.845632', alt: '120.5', quality: 'VALID', isError: false },
  ],
};

/* ------------------------------------------------------------------ */
/* COLOR HELPERS                                                      */
/* ------------------------------------------------------------------ */
const STATUS_COLORS = {
  SAFE: 'text-green-600',
  VALID: 'text-green-600',
  NORMAL: 'text-green-600',
  ACTIVE: 'text-green-600',
  ARMED: 'text-green-600',
  SYNCED: 'text-green-600',
  CHARGING: 'text-green-600',
  'NOT REQUIRED': 'text-green-600',
  CONNECTED: 'text-green-600',
  'AUTO.MISSION': 'text-blue-600',
  ANOMALY: 'text-red-500',
  DETECTED: 'text-red-500',
  ONGOING: 'text-blue-600',
};

function statusColor(value, fallback = 'text-gray-900') {
  if (typeof value !== 'string') return fallback;
  if (STATUS_COLORS[value]) return STATUS_COLORS[value];
  if (value.includes('WARNING')) return 'text-orange-500';
  return fallback;
}

/* ------------------------------------------------------------------ */
/* SHARED PRIMITIVES                                                   */
/* ------------------------------------------------------------------ */
function Panel({ title, className = '', children }) {
  return (
    <div className={`bg-white border border-gray-200 rounded-lg shadow-sm p-4 flex flex-col ${className}`}>
      <h2 className="text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">{title}</h2>
      {children}
    </div>
  );
}

function DataRow({ icon: Icon, label, value, valueClass = 'text-gray-900' }) {
  return (
    <div className="flex items-center justify-between py-1.5 border-b border-gray-100 last:border-0 gap-2">
      <div className="flex items-center gap-2 text-gray-400 min-w-0">
        {Icon && <Icon size={14} className="shrink-0" />}
        <span className="text-xs font-medium uppercase tracking-wide text-gray-500 truncate">{label}</span>
      </div>
      <span className={`text-xs font-bold whitespace-nowrap ${valueClass}`}>{value}</span>
    </div>
  );
}

function Badge({ text, tone = 'orange' }) {
  const tones = {
    orange: 'bg-orange-50 text-orange-500 border-orange-300',
    yellow: 'bg-yellow-100 text-yellow-700 border-yellow-300',
    red: 'bg-red-50 text-red-500 border-red-300',
    green: 'bg-green-50 text-green-600 border-green-300',
  };
  return (
    <span className={`text-xs font-bold uppercase rounded px-2 py-0.5 border ${tones[tone]}`}>
      {text}
    </span>
  );
}

function BlinkingDot({ color = 'bg-red-500', ringColor = 'bg-red-400' }) {
  return (
    <span className="relative flex h-2 w-2">
      <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${ringColor}`} />
      <span className={`relative inline-flex rounded-full h-2 w-2 ${color}`} />
    </span>
  );
}

/* ------------------------------------------------------------------ */
/* SIDEBAR                                                             */
/* ------------------------------------------------------------------ */
const NAV_ITEMS = [
  { icon: LayoutDashboard, label: 'Dashboard', active: true },
  { icon: Briefcase, label: 'Mission' },
  { icon: MapIcon, label: 'Map' },
  { icon: Radio, label: 'Sensors' },
  { icon: Zap, label: 'Energy' },
  { icon: BrainCircuit, label: 'AI & Data Quality' },
  { icon: FileText, label: 'Log' },
  { icon: Settings, label: 'Settings' },
];

function Sidebar() {
  return (
    <nav
      className="w-16 sm:w-20 shrink-0 h-screen flex flex-col items-center gap-1 py-4 overflow-y-auto"
      style={{ backgroundColor: '#0B1221' }}
    >
      {NAV_ITEMS.map(({ icon: Icon, label, active }) => (
        <div
          key={label}
          className={`w-[88%] flex flex-col items-center gap-1 py-2.5 rounded-lg cursor-pointer transition-colors ${
            active ? 'bg-blue-600' : 'hover:bg-white/5'
          }`}
        >
          <Icon size={18} className={active ? 'text-white' : 'text-gray-400'} />
          <span
            className={`text-xs font-medium text-center leading-tight px-1 hidden sm:block ${
              active ? 'text-white' : 'text-gray-400'
            }`}
          >
            {label}
          </span>
        </div>
      ))}
    </nav>
  );
}

/* ------------------------------------------------------------------ */
/* HEADER                                                              */
/* ------------------------------------------------------------------ */
function HeaderStat({ label, value, valueClass }) {
  return (
    <div className="flex flex-col gap-0.5 min-w-0">
      <span className="text-xs font-semibold text-gray-400 uppercase tracking-wide whitespace-nowrap">{label}</span>
      <span className={`text-sm font-bold whitespace-nowrap ${valueClass}`}>{value}</span>
    </div>
  );
}

function Header() {
  const h = missionData.header;
  return (
    <header className="bg-white border-b border-gray-200 px-4 md:px-6 py-3 flex flex-wrap items-center gap-x-8 gap-y-3">
      <div className="flex items-center gap-3 pr-4 border-r border-gray-200">
        <div className="bg-blue-600 rounded-md p-2 flex items-center justify-center">
          <Plane size={20} className="text-white" />
        </div>
        <div>
          <p className="text-lg font-bold text-gray-900 leading-tight">SKYFLUX-AI</p>
          <p className="text-xs text-gray-400 leading-tight">Scientific Mission Controller</p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-x-8 gap-y-3">
        <HeaderStat label="Mission" value={h.mission} valueClass="text-blue-600" />
        <HeaderStat label="Mode" value={h.mode} valueClass={statusColor(h.mode)} />
        <HeaderStat label="UAV Status" value={h.uavStatus} valueClass={statusColor(h.uavStatus)} />
        <HeaderStat label="Time in Mission" value={h.time} valueClass="text-blue-600" />
        <HeaderStat label="GPS Coordinate" value={h.gps} valueClass="text-gray-700" />
        <HeaderStat label="Date & Time" value={h.dateTime} valueClass="text-gray-700" />
      </div>
    </header>
  );
}

/* ------------------------------------------------------------------ */
/* FLIGHT STATUS PANEL                                                 */
/* ------------------------------------------------------------------ */
function FlightStatusPanel() {
  const f = missionData.flightStatus;
  return (
    <Panel title="Flight Status" className="col-span-12 lg:col-span-3">
      <DataRow icon={Plane} label="Flight Mode" value={f.mode} valueClass={statusColor(f.mode)} />
      <DataRow icon={ShieldCheck} label="Armed Status" value={f.armed} valueClass={statusColor(f.armed)} />
      <DataRow icon={MapPin} label="GPS Fix" value={f.gpsFix} />
      <DataRow icon={Satellite} label="Satellites" value={f.satellites} />
      <DataRow icon={Mountain} label="Altitude" value={f.alt} />
      <DataRow icon={Gauge} label="Ground Speed" value={f.speed} />
      <DataRow icon={Compass} label="Heading (Yaw)" value={f.yaw} />
      <DataRow icon={BatteryMedium} label="Battery (FC)" value={f.battery} />
      <DataRow icon={ShieldCheck} label="Failsafe Status" value={f.failsafe} valueClass={statusColor(f.failsafe)} />
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* MAP REAL-TIME PANEL                                                 */
/* ------------------------------------------------------------------ */
function MissionMap() {
  return (
    <div className="relative w-full h-72 sm:h-80 rounded-md overflow-hidden bg-gray-100 border border-gray-200">
      <svg viewBox="0 0 600 300" preserveAspectRatio="none" className="w-full h-full">
        <defs>
          <pattern id="mapGrid" width="30" height="30" patternUnits="userSpaceOnUse">
            <path d="M30 0 L0 0 0 30" fill="none" stroke="#e2e5e0" strokeWidth="1" />
          </pattern>
        </defs>
        <rect width="600" height="300" fill="#eef1ec" />
        <rect width="600" height="300" fill="url(#mapGrid)" />

        {/* faint background roads */}
        <path d="M-10,255 C150,230 260,150 610,35" stroke="#dadfd6" strokeWidth="7" fill="none" />
        <path d="M40,-10 C120,90 190,150 260,310" stroke="#dadfd6" strokeWidth="5" fill="none" />
        <path d="M-10,130 L610,175" stroke="#e1e5dc" strokeWidth="3" fill="none" />

        {/* flight path segments */}
        <polyline points="80,235 160,200 235,160" fill="none" stroke="#16a34a" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="235,160 320,130" fill="none" stroke="#f97316" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
        <polyline points="320,130 470,58" fill="none" stroke="#ef4444" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />

        {/* Start marker */}
        <circle cx="80" cy="235" r="7" fill="#16a34a" stroke="white" strokeWidth="2" />
        <text x="80" y="256" fontSize="12" fontWeight="700" fill="#374151" textAnchor="middle">Start</text>

        {/* UAV live position (plane) */}
        <g transform="translate(160,200) rotate(-35)">
          <path d="M0,-8 L6,6 L0,3 L-6,6 Z" fill="#2563eb" stroke="white" strokeWidth="0.75" />
        </g>

        {/* Waypoint markers (sampling points) */}
        <rect x="227" y="152" width="16" height="16" fill="#f97316" stroke="white" strokeWidth="1.5" transform="rotate(45 235 160)" />
        <rect x="312" y="122" width="16" height="16" fill="#f97316" stroke="white" strokeWidth="1.5" transform="rotate(45 320 130)" />

        {/* End / anomaly pin */}
        <g transform="translate(470,58)">
          <path d="M0,-17 C9,-17 15,-11 15,-3 C15,8 0,19 0,19 C0,19 -15,8 -15,-3 C-15,-11 -9,-17 0,-17 Z" fill="#ef4444" stroke="white" strokeWidth="1.5" />
          <circle cx="0" cy="-3" r="4.5" fill="white" />
        </g>
        <text x="470" y="35" fontSize="12" fontWeight="700" fill="#374151" textAnchor="middle">End</text>
      </svg>

      {/* Zoom controls */}
      <div className="absolute top-2 left-2 flex flex-col bg-white rounded shadow-sm border border-gray-200 overflow-hidden">
        <button type="button" className="w-7 h-7 flex items-center justify-center text-gray-600 font-bold text-sm border-b border-gray-200 hover:bg-gray-50">+</button>
        <button type="button" className="w-7 h-7 flex items-center justify-center text-gray-600 font-bold text-sm hover:bg-gray-50">−</button>
      </div>

      {/* Scale bar */}
      <div className="absolute bottom-2 left-2 bg-white/90 px-2 py-1 rounded text-xs font-semibold text-gray-600 border border-gray-200">
        200 m
      </div>

      {/* Legend */}
      <div className="absolute bottom-2 right-2 bg-white border border-gray-200 rounded-md shadow-sm px-3 py-2 space-y-1.5">
        <div className="flex items-center gap-2">
          <Plane size={12} className="text-blue-600" />
          <span className="text-xs text-gray-600 font-medium">UAV Position</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-green-600 inline-block" />
          <span className="text-xs text-gray-600 font-medium">Waypoint</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 bg-orange-500 inline-block rotate-45" />
          <span className="text-xs text-gray-600 font-medium">Sampling Point</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-2.5 h-2.5 rounded-full bg-red-500 inline-block" />
          <span className="text-xs text-gray-600 font-medium">Anomaly</span>
        </div>
        <div className="flex items-center gap-2">
          <Home size={12} className="text-violet-600" />
          <span className="text-xs text-gray-600 font-medium">Return Home</span>
        </div>
      </div>
    </div>
  );
}

function MapPanel() {
  return (
    <Panel title="Map Real-Time" className="col-span-12 lg:col-span-5">
      <MissionMap />
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* SOLAR ENERGY PANEL                                                  */
/* ------------------------------------------------------------------ */
function Sparkline({ id, color = '#16a34a' }) {
  return (
    <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="w-full h-8 mt-2">
      <defs>
        <linearGradient id={`grad-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M0,22 L8,18 L16,20 L24,12 L32,16 L40,9 L48,14 L56,7 L64,11 L72,6 L80,10 L88,5 L100,8 L100,30 L0,30 Z"
        fill={`url(#grad-${id})`}
        stroke="none"
      />
      <path
        d="M0,22 L8,18 L16,20 L24,12 L32,16 L40,9 L48,14 L56,7 L64,11 L72,6 L80,10 L88,5 L100,8"
        fill="none"
        stroke={color}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SolarSubPanel({ id, title, stats }) {
  return (
    <div className="border border-gray-100 rounded-md p-3 flex-1 min-w-0">
      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">{title}</p>
      <div className="flex items-end justify-between gap-2">
        <div>
          <p className="text-base font-bold text-gray-900">{stats.v}</p>
          <p className="text-xs text-gray-400 uppercase">Voltage</p>
        </div>
        <div>
          <p className="text-base font-bold text-gray-900">{stats.c}</p>
          <p className="text-xs text-gray-400 uppercase">Current</p>
        </div>
        <div>
          <p className="text-base font-bold text-gray-900">{stats.p}</p>
          <p className="text-xs text-gray-400 uppercase">Power</p>
        </div>
      </div>
      <Sparkline id={id} />
    </div>
  );
}

function SolarEnergyPanel() {
  const s = missionData.solar;
  return (
    <Panel title="Solar Energy (PV)" className="col-span-12 lg:col-span-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <SolarSubPanel id="left" title="Panel Kiri (10W)" stats={s.left} />
        <SolarSubPanel id="right" title="Panel Kanan (10W)" stats={s.right} />
      </div>
      <div className="grid grid-cols-3 gap-2 pt-3 mt-3 border-t border-gray-100">
        <div>
          <p className="text-lg font-bold text-gray-900">{s.total}</p>
          <p className="text-xs text-gray-400 uppercase tracking-wide">Total PV Power</p>
        </div>
        <div>
          <p className={`text-lg font-bold ${statusColor(s.mppt)}`}>{s.mppt}</p>
          <p className="text-xs text-gray-400 uppercase tracking-wide">MPPT Status</p>
        </div>
        <div>
          <p className={`text-lg font-bold ${statusColor(s.energyMode)}`}>{s.energyMode}</p>
          <p className="text-xs text-gray-400 uppercase tracking-wide">Energy Mode</p>
        </div>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* ATMOSPHERIC SENSOR DATA PANEL                                       */
/* ------------------------------------------------------------------ */
function AtmosphericPanel() {
  const s = missionData.sensors;
  return (
    <Panel title="Atmospheric Sensor Data" className="col-span-12 md:col-span-6 lg:col-span-3">
      <DataRow icon={Thermometer} label="Temperature" value={s.temp} />
      <DataRow icon={Droplet} label="Humidity" value={s.humidity} />
      <DataRow icon={Gauge} label="Pressure" value={s.pressure} />
      <DataRow icon={CircleDot} label="PM1.0" value={s.pm1} />
      <DataRow icon={CircleDot} label="PM2.5" value={s.pm25} />
      <DataRow icon={CircleDot} label="PM10" value={s.pm10} />
      <DataRow icon={Cloud} label="CO2" value={s.co2} />
      <DataRow icon={Flame} label="CH4" value={s.ch4} />
      <div className="flex items-center justify-between py-1.5 gap-2">
        <div className="flex items-center gap-2 text-gray-400">
          <Activity size={14} />
          <span className="text-xs font-medium uppercase tracking-wide text-gray-500">Air Quality Index</span>
        </div>
        <div className="flex items-center gap-2">
          <Badge text={s.aqiStatus} tone="yellow" />
          <span className="text-sm font-bold text-gray-900">{s.aqi}</span>
        </div>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* BATTERY STATUS PANEL                                                */
/* ------------------------------------------------------------------ */
function BatteryIcon({ percent }) {
  const innerWidth = 70;
  const fillWidth = Math.max(0, Math.min(innerWidth, (innerWidth * percent) / 100));
  return (
    <svg viewBox="0 0 90 44" className="w-16 h-9 shrink-0">
      <rect x="2" y="2" width="78" height="40" rx="7" fill="none" stroke="#16a34a" strokeWidth="3" />
      <rect x="82" y="14" width="6" height="16" rx="2" fill="#16a34a" />
      <rect x="7" y="7" width={fillWidth} height="30" rx="3" fill="#16a34a" />
    </svg>
  );
}

function BatteryStatusPanel() {
  const b = missionData.battery;
  return (
    <Panel title="Battery Status" className="col-span-12 md:col-span-6 lg:col-span-2">
      <div className="flex items-center gap-3 mb-3">
        <BatteryIcon percent={b.percent} />
        <span className="text-3xl font-bold text-gray-900">{b.percent}%</span>
      </div>
      <div className="flex items-center justify-between py-1.5 border-b border-gray-100">
        <span className="text-xs font-medium uppercase tracking-wide text-gray-500">Voltage</span>
        <span className="text-xs font-bold text-gray-900">{b.v}</span>
      </div>
      <div className="flex items-center justify-between py-1.5 border-b border-gray-100">
        <span className="text-xs font-medium uppercase tracking-wide text-gray-500">Current</span>
        <span className="text-xs font-bold text-gray-900">{b.c}</span>
      </div>
      <div className="flex items-center justify-between py-1.5">
        <span className="text-xs font-medium uppercase tracking-wide text-gray-500">Remaining Capacity</span>
        <span className="text-xs font-bold text-gray-900">{b.cap}</span>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* EDGE AI STATUS PANEL                                                */
/* ------------------------------------------------------------------ */
function EdgeAIPanel() {
  const a = missionData.ai;
  return (
    <Panel title="Edge AI Status" className="col-span-12 md:col-span-6 lg:col-span-2">
      <DataRow icon={BrainCircuit} label="AI Status" value={a.status} valueClass={statusColor(a.status)} />
      <DataRow icon={AlertTriangle} label="Anomaly Status" value={a.anomaly} valueClass={statusColor(a.anomaly)} />
      <DataRow icon={AlertCircle} label="Anomaly Type" value={a.type} valueClass="text-red-500" />
      <div className="py-1.5 border-b border-gray-100">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-gray-400">
            <TrendingUp size={14} />
            <span className="text-xs font-medium uppercase tracking-wide text-gray-500">Confidence</span>
          </div>
          <span className="text-xs font-bold text-gray-900">{a.confidence} %</span>
        </div>
        <div className="w-full h-1.5 bg-gray-200 rounded-full mt-1.5">
          <div className="h-1.5 bg-green-500 rounded-full" style={{ width: `${a.confidence}%` }} />
        </div>
      </div>
      <DataRow icon={Radio} label="Sampling Mode" value={a.sampling} />
      <div className="flex items-center justify-between py-1.5 gap-2">
        <div className="flex items-center gap-2 text-gray-400">
          <Lightbulb size={14} />
          <span className="text-xs font-medium uppercase tracking-wide text-gray-500">Recommendation</span>
        </div>
        <Badge text={a.rec} tone="orange" />
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* DATA QUALITY PANEL                                                  */
/* ------------------------------------------------------------------ */
function DataQualityPanel() {
  const d = missionData.dataQuality;
  return (
    <Panel title="Data Quality" className="col-span-12 md:col-span-6 lg:col-span-2">
      <DataRow icon={CheckCircle2} label="Sensor Data Quality" value={d.sensor} valueClass={statusColor(d.sensor)} />
      <DataRow icon={Satellite} label="GPS Quality" value={d.gps} valueClass={statusColor(d.gps)} />
      <DataRow icon={Activity} label="Vibration Status" value={d.vibration} valueClass={statusColor(d.vibration)} />
      <DataRow icon={Clock} label="Timestamp Sync" value={d.sync} valueClass={statusColor(d.sync)} />
      <DataRow icon={CheckCircle2} label="Data Completeness" value={d.completeness} />
      <div className="flex items-center justify-between py-1.5 gap-2">
        <div className="flex items-center gap-2 text-gray-400">
          <FileText size={14} />
          <span className="text-xs font-medium uppercase tracking-wide text-gray-500">Logger Status</span>
        </div>
        <div className="flex items-center gap-1.5">
          <BlinkingDot />
          <span className="text-xs font-bold text-gray-900">{d.logger}</span>
        </div>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* SCIENTIFIC MISSION RECOMMENDATION PANEL                             */
/* ------------------------------------------------------------------ */
function MissionRecPanel() {
  const m = missionData.missionRec;
  return (
    <Panel title="Scientific Mission Recommendation" className="col-span-12 md:col-span-6 lg:col-span-3">
      <DataRow icon={FileText} label="Mission Status" value={m.status} valueClass={statusColor(m.status)} />
      <DataRow icon={Target} label="Current Action" value={m.action} />
      <DataRow icon={Flag} label="Next Waypoint" value={m.nextWp} valueClass="text-blue-600" />
      <DataRow icon={Clock} label="Est. Time to Next WP" value={m.eta} />
      <DataRow icon={Home} label="Return to Home" value={m.rtl} valueClass={statusColor(m.rtl)} />
      <div className="mt-3 border-2 border-green-500 bg-green-50 rounded-lg p-3 flex items-center gap-3">
        <CheckCircle size={22} className="text-green-600 shrink-0" />
        <div>
          <p className="text-xs text-gray-500 font-semibold uppercase tracking-wide">Mission Recommendation</p>
          <p className="text-lg font-bold text-green-600 leading-tight">{m.final}</p>
        </div>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* SCIENTIFIC MISSION LOG PANEL                                        */
/* ------------------------------------------------------------------ */
function MissionLogPanel() {
  const logs = missionData.logs;
  const typeColor = (type) => {
    if (type === 'ANOMALY') return 'text-red-500';
    if (type === 'SYSTEM') return 'text-gray-500';
    return 'text-blue-600';
  };
  return (
    <Panel title="Scientific Mission Log" className="col-span-12 lg:col-span-9">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[640px]">
          <thead>
            <tr className="border-b border-gray-200">
              {['Time', 'Type', 'Value / Description', 'Location (Lat, Lon)', 'Alt (m)', 'Data Quality'].map((col) => (
                <th key={col} className="text-xs font-semibold text-gray-400 uppercase tracking-wide pb-2 pr-4 whitespace-nowrap">
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {logs.map((log, i) => (
              <tr
                key={i}
                className={`border-b border-gray-100 last:border-0 ${log.isError ? 'text-red-500' : 'text-gray-700'}`}
              >
                <td className="text-xs font-semibold py-2.5 pr-4 whitespace-nowrap">{log.time}</td>
                <td className={`text-xs font-bold py-2.5 pr-4 whitespace-nowrap ${log.isError ? 'text-red-500' : typeColor(log.type)}`}>
                  {log.type}
                </td>
                <td className="text-xs py-2.5 pr-4 whitespace-nowrap">{log.desc}</td>
                <td className="text-xs py-2.5 pr-4 whitespace-nowrap">{log.loc}</td>
                <td className="text-xs py-2.5 pr-4 whitespace-nowrap">{log.alt}</td>
                <td className={`text-xs font-bold py-2.5 pr-4 whitespace-nowrap ${statusColor(log.quality)}`}>
                  {log.quality}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* SYSTEM INFO PANEL                                                   */
/* ------------------------------------------------------------------ */
function SystemInfoPanel() {
  const s = missionData.system;
  return (
    <Panel title="System Info" className="col-span-12 lg:col-span-3">
      <DataRow icon={Cpu} label="FCU" value={s.fcu} />
      <DataRow icon={Server} label="Companion" value={s.companion} />
      <DataRow icon={Wifi} label="Telemetry" value={s.telemetry} />
      <DataRow icon={HardDrive} label="Storage" value={s.storage} />
      <DataRow icon={Clock} label="Uptime" value={s.uptime} />
    </Panel>
  );
}

/* ------------------------------------------------------------------ */
/* ROOT COMPONENT                                                      */
/* ------------------------------------------------------------------ */
export default function SkyfluxDashboard() {
  return (
    <div className="flex h-screen bg-gray-50 font-sans text-gray-900">
      <Sidebar />
      <div className="flex-1 flex flex-col overflow-y-auto">
        <Header />
        <main className="p-4 grid grid-cols-12 gap-4">
          <FlightStatusPanel />
          <MapPanel />
          <SolarEnergyPanel />

          <AtmosphericPanel />
          <BatteryStatusPanel />
          <EdgeAIPanel />
          <DataQualityPanel />
          <MissionRecPanel />

          <MissionLogPanel />
          <SystemInfoPanel />
        </main>
      </div>
    </div>
  );
}