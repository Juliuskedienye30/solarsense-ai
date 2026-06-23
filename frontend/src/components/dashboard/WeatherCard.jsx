import React, { useState, useEffect } from 'react';
import { Sun, Cloud, CloudRain, Moon, Wind, Droplets } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { api } from '@/api/client';

const containerVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.5,
      ease: 'easeOut',
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: 'easeOut' },
  },
};

const iconVariants = {
  initial: { scale: 0, rotate: -90, opacity: 0 },
  animate: {
    scale: 1,
    rotate: 0,
    opacity: 1,
    transition: {
      type: 'spring',
      stiffness: 200,
      damping: 15,
    },
  },
};

const pulseVariants = {
  animate: {
    opacity: [0.5, 1, 0.5],
    transition: {
      duration: 3,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

const loadingSkeletonVariants = {
  animate: {
    opacity: [0.4, 0.8, 0.4],
    transition: {
      duration: 2,
      repeat: Infinity,
      ease: 'easeInOut',
    },
  },
};

const conditionConfig = {
  Sunny: {
    Icon: Sun,
    color: 'text-orange-600 dark:text-orange-400',
    bg: 'bg-orange-50 dark:bg-orange-950/30',
    border: 'border-orange-200 dark:border-orange-800/40',
    badge: 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300',
  },
  'Partly Cloudy': {
    Icon: Cloud,
    color: 'text-sky-600 dark:text-sky-400',
    bg: 'bg-sky-50 dark:bg-sky-950/30',
    border: 'border-sky-200 dark:border-sky-800/40',
    badge: 'bg-sky-100 dark:bg-sky-900/40 text-sky-700 dark:text-sky-300',
  },
  Cloudy: {
    Icon: Cloud,
    color: 'text-gray-600 dark:text-gray-400',
    bg: 'bg-gray-50 dark:bg-gray-800/40',
    border: 'border-gray-200 dark:border-gray-700/40',
    badge: 'bg-gray-100 dark:bg-gray-700/60 text-gray-700 dark:text-gray-300',
  },
  Rainy: {
    Icon: CloudRain,
    color: 'text-blue-600 dark:text-blue-400',
    bg: 'bg-blue-50 dark:bg-blue-950/30',
    border: 'border-blue-200 dark:border-blue-800/40',
    badge: 'bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300',
  },
  Night: {
    Icon: Moon,
    color: 'text-indigo-600 dark:text-indigo-400',
    bg: 'bg-indigo-50 dark:bg-indigo-950/30',
    border: 'border-indigo-200 dark:border-indigo-800/40',
    badge: 'bg-indigo-100 dark:bg-indigo-900/40 text-indigo-700 dark:text-indigo-300',
  },
};

const genPotentialColor = {
  High: 'text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/40 ring-1 ring-emerald-200 dark:ring-emerald-800/50',
  Medium: 'text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-900/40 ring-1 ring-amber-200 dark:ring-amber-800/50',
  Low: 'text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-900/40 ring-1 ring-rose-200 dark:ring-rose-800/50',
  None: 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800/50 ring-1 ring-gray-200 dark:ring-gray-700/50',
};

export default function WeatherCard({ lang = 'en' }) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let cancelled = false;
    const fetchWeather = async () => {
      try {
        const data = await api.getWeather();
        if (cancelled) return;
        setWeather(data);
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    fetchWeather();
    const interval = setInterval(fetchWeather, 600000);
    return () => {
      cancelled = true;
      clearInterval(interval);
    };
  }, []);

  let condition = 'Night';
  let Icon = Moon;
  let config = conditionConfig.Night;
  let sunlightHours = '0.0';
  let genPotential = 'None';
  let temp = '--';
  let humidity = '--';
  let windSpeed = '--';
  let cloudCover = '--';
  let feelsLike = '--';

  if (weather && !error) {
    const main = weather.main || {};
    const clouds = weather.clouds || {};
    const sys = weather.sys || {};
    const wind = weather.wind || {};
    const weatherCond = weather.weather?.[0] || {};
    const rainVal = weather.rain?.['1h'] ?? weather.rain?.['3h'] ?? 0;
    const isRainy = rainVal > 0.5 || (weatherCond.id >= 200 && weatherCond.id < 700);

    temp = `${Math.round(main.temp)}°C`;
    feelsLike = `${Math.round(main.feels_like ?? main.temp)}°C`;
    humidity = `${main.humidity}%`;
    windSpeed = `${Math.round(wind.speed ?? 0)} km/h`;
    cloudCover = `${clouds.all}%`;

    if (isRainy) {
      condition = 'Rainy';
      config = conditionConfig.Rainy;
      genPotential = 'Low';
    } else if (clouds.all < 30) {
      condition = 'Sunny';
      config = conditionConfig.Sunny;
      genPotential = 'High';
    } else if (clouds.all < 70) {
      condition = 'Partly Cloudy';
      config = conditionConfig['Partly Cloudy'];
      genPotential = 'Medium';
    } else {
      condition = 'Cloudy';
      config = conditionConfig.Cloudy;
      genPotential = 'Low';
    }

    const sunrise = new Date((sys.sunrise || 0) * 1000);
    const sunset = new Date((sys.sunset || 0) * 1000);
    sunlightHours = Math.max(0, (sunset - sunrise) / (1000 * 60 * 60)).toFixed(1);
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: 'easeOut' }}
      className={`relative rounded-xl border ${config.border} ${config.bg} shadow-sm hover:shadow-md transition-all duration-300`}
      aria-label="Weather"
    >
      <div className="p-5 space-y-4">
        <motion.div
          className="flex items-center justify-between"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          <motion.div className="flex items-center gap-3" variants={itemVariants}>
            <motion.div
              className={`p-2.5 rounded-xl ${config.bg} border ${config.border}`}
              variants={iconVariants}
              initial="initial"
              animate="animate"
            >
              <Icon className={`${config.color}`} size={22} />
            </motion.div>
            <div>
              <h2 className="font-semibold text-gray-800 dark:text-gray-100 text-[15px]">Weather</h2>
              <motion.p
                className="text-xs text-gray-500 dark:text-gray-400 font-medium"
                variants={pulseVariants}
                animate="animate"
              >
                {weather ? `${weather.name || 'Unknown'}, ${weather.sys?.country || ''}` : 'Nairobi, Kenya'}
              </motion.p>
            </div>
          </motion.div>

          <AnimatePresence mode="wait">
            {!loading && !error && (
              <motion.span
                key={genPotential}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.25 }}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold ${genPotentialColor[genPotential] || genPotentialColor.None}`}
              >
                {genPotential} Generation
              </motion.span>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.div className="relative rounded-xl overflow-hidden border border-gray-200/60 dark:border-gray-700/40 bg-slate-900" variants={itemVariants}>
          <svg viewBox="0 0 300 120" className="w-full h-24">
            <defs>
              <radialGradient id="mapGlow" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(59,130,246,0.3)" />
                <stop offset="100%" stopColor="rgba(59,130,246,0)" />
              </radialGradient>
              <radialGradient id="pulse" cx="50%" cy="50%" r="50%">
                <stop offset="0%" stopColor="rgba(251,146,60,0.6)" />
                <stop offset="100%" stopColor="rgba(251,146,60,0)" />
              </radialGradient>
              <filter id="blur" x="-50%" y="-50%" width="200%" height="200%">
                <feGaussianBlur in="SourceGraphic" stdDeviation="2" />
              </filter>
              <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth="0.5" />
              </pattern>
            </defs>

            <rect width="300" height="120" fill="#0f172a" />
            <rect width="300" height="120" fill="url(#grid)" />

            <path d="M0,80 Q75,60 150,75 T300,70 L300,120 L0,120 Z" fill="rgba(30,58,138,0.4)" />
            <path d="M0,90 Q100,85 200,95 T300,88 L300,120 L0,120 Z" fill="rgba(30,58,138,0.3)" />

            <path d="M20,40 L60,35 L100,45 L140,30 L180,42 L220,32 L260,45 L300,35" fill="none" stroke="rgba(148,163,184,0.3)" strokeWidth="1" />
            <path d="M30,70 L70,65 L110,75 L150,60 L190,72 L230,62 L270,75" fill="none" stroke="rgba(148,163,184,0.2)" strokeWidth="0.8" />
            <path d="M0,50 L300,48" fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth="0.5" />
            <path d="M0,85 L300,82" fill="none" stroke="rgba(148,163,184,0.15)" strokeWidth="0.5" />

            <circle cx="150" cy="55" r="40" fill="url(#mapGlow)" opacity="0.4">
              <animate attributeName="r" values="35;45;35" dur="4s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.3;0.5;0.3" dur="4s" repeatCount="indefinite" />
            </circle>

            <motion.circle
              cx="150"
              cy="55"
              r="4"
              fill="#fb923c"
              initial={{ scale: 0 }}
              animate={{ scale: [0, 1.3, 1] }}
              transition={{ duration: 0.6, delay: 0.4, ease: 'easeOut' }}
            />
            <motion.circle
              cx="150"
              cy="55"
              r="8"
              fill="none"
              stroke="#fb923c"
              strokeWidth="2"
              opacity="0.6"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 2.5, opacity: 0 }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeOut', delay: 0.8 }}
            />
            <motion.circle
              cx="150"
              cy="55"
              r="8"
              fill="none"
              stroke="#fb923c"
              strokeWidth="1.5"
              opacity="0.4"
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 4, opacity: 0 }}
              transition={{ duration: 2.5, repeat: Infinity, ease: 'easeOut', delay: 1.2 }}
            />

            <motion.path
              d="M120,30 L150,38 L180,30 L150,22 Z"
              fill="rgba(251,146,60,0.2)"
              stroke="rgba(251,146,60,0.4)"
              strokeWidth="0.5"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6, duration: 1 }}
            />

            <motion.g
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1, duration: 0.8 }}
            >
              <path d="M85,50 L95,48 L92,58 L78,56 Z" fill="rgba(59,130,246,0.25)" stroke="rgba(59,130,246,0.4)" strokeWidth="0.5" />
              <text x="82" y="70" fill="rgba(148,163,184,0.6)" fontSize="5" fontFamily="sans-serif">Nairobi</text>
            </motion.g>

            <motion.circle
              cx="150"
              cy="55"
              r="15"
              fill="none"
              stroke="rgba(251,146,60,0.3)"
              strokeWidth="0.8"
              strokeDasharray="3 3"
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: [0, 1, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: 'easeInOut' }}
            />
          </svg>

          <div className="absolute bottom-1.5 right-2 flex items-center gap-1.5">
            <motion.span
              className="w-1.5 h-1.5 rounded-full bg-emerald-400"
              animate={{ opacity: [0.4, 1, 0.4] }}
              transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
            />
            <span className="text-[9px] font-mono text-gray-400/80 dark:text-gray-500/80">
              {weather ? `${weather.coord?.lat?.toFixed(4) ?? '--'}°S, ${weather.coord?.lon?.toFixed(4) ?? '--'}°E` : '-1.2921°S, 36.8219°E'}
            </span>
          </div>
        </motion.div>

        {loading ? (
          <motion.div className="space-y-3" variants={containerVariants} initial="hidden" animate="visible">
            <motion.div className="flex justify-center" variants={itemVariants}>
              <motion.div
                className="w-14 h-14 rounded-full bg-gray-200 dark:bg-gray-700/60"
                variants={loadingSkeletonVariants}
                animate="animate"
              />
            </motion.div>
            <motion.div className="space-y-2" variants={itemVariants}>
              <motion.div className="h-7 w-20 bg-gray-200 dark:bg-gray-700/60 rounded-md mx-auto" variants={loadingSkeletonVariants} animate="animate" />
              <motion.div className="h-3.5 w-28 bg-gray-200 dark:bg-gray-700/60 rounded-md mx-auto" variants={loadingSkeletonVariants} animate="animate" />
            </motion.div>
            <motion.div className="grid grid-cols-2 gap-2" variants={itemVariants}>
              {[...Array(4)].map((_, i) => (
                <motion.div key={i} className="h-9 bg-gray-200 dark:bg-gray-700/60 rounded-lg" variants={loadingSkeletonVariants} animate="animate" />
              ))}
            </motion.div>
          </motion.div>
        ) : error ? (
          <motion.div className="text-center space-y-2" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <CloudRain className="mx-auto text-gray-400 dark:text-gray-500" size={28} />
            <p className="text-lg font-bold text-gray-600 dark:text-gray-300">--°C</p>
            <p className="text-sm text-gray-500 dark:text-gray-400">Weather unavailable</p>
            <p className="text-xs text-gray-400 dark:text-gray-500">Showing default estimates</p>
          </motion.div>
        ) : (
          <motion.div className="space-y-4" variants={containerVariants} initial="hidden" animate="visible">
            <motion.div className="text-center" variants={itemVariants}>
              <motion.p
                className="text-3xl font-bold text-gray-800 dark:text-gray-100 tracking-tight"
                key={temp}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.35, ease: 'easeOut' }}
              >
                {temp}
              </motion.p>
              <div className="flex items-center justify-center gap-2 mt-1">
                <motion.p className="text-sm text-gray-600 dark:text-gray-300 font-medium" variants={itemVariants}>
                  {condition}
                </motion.p>
                <span className="text-gray-300 dark:text-gray-600">·</span>
                <motion.p className="text-xs text-gray-500 dark:text-gray-400" variants={itemVariants}>
                  Feels {feelsLike}
                </motion.p>
              </div>
            </motion.div>

            <motion.div className="grid grid-cols-2 gap-2" variants={itemVariants}>
              <div className="flex items-center gap-2.5 bg-white/70 dark:bg-black/20 rounded-xl px-3 py-2.5 border border-gray-100 dark:border-gray-700/40 backdrop-blur-sm">
                <Sun className="text-amber-500 dark:text-amber-400" size={15} />
                <div>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium">Sunlight</p>
                  <p className="text-sm font-bold text-gray-800 dark:text-gray-100">{sunlightHours}h</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 bg-white/70 dark:bg-black/20 rounded-xl px-3 py-2.5 border border-gray-100 dark:border-gray-700/40 backdrop-blur-sm">
                <Wind className="text-teal-600 dark:text-teal-400" size={15} />
                <div>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium">Wind</p>
                  <p className="text-sm font-bold text-gray-800 dark:text-gray-100">{windSpeed}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 bg-white/70 dark:bg-black/20 rounded-xl px-3 py-2.5 border border-gray-100 dark:border-gray-700/40 backdrop-blur-sm">
                <Droplets className="text-blue-600 dark:text-blue-400" size={15} />
                <div>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium">Humidity</p>
                  <p className="text-sm font-bold text-gray-800 dark:text-gray-100">{humidity}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 bg-white/70 dark:bg-black/20 rounded-xl px-3 py-2.5 border border-gray-100 dark:border-gray-700/40 backdrop-blur-sm">
                <Cloud className="text-gray-500 dark:text-gray-400" size={15} />
                <div>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 uppercase tracking-wide font-medium">Clouds</p>
                  <p className="text-sm font-bold text-gray-800 dark:text-gray-100">{cloudCover}</p>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}
