import { api } from '@/api/client';

export async function generateDemoData() {
  if (!localStorage.getItem('access_token')) return;
  if (localStorage.getItem('demo_data_seeded')) return;

  const now = new Date();

  const batteryReadings = Array.from({ length: 48 }, (_, i) => {
    const charge = i < 24 ? Math.round(85 - i * 1.875) : Math.round(40 + (i - 24) * 1.875);
    const c = Math.max(10, Math.min(100, charge));
    return {
      charge_level: c,
      voltage: parseFloat((11.5 + (c / 100) * 2.5).toFixed(2)),
      current_draw: parseFloat((2 + Math.random() * 3).toFixed(2)),
      temperature: parseFloat((28 + Math.random() * 8).toFixed(1)),
      health_status: c > 70 ? 'good' : c > 40 ? 'fair' : 'poor',
      risk_level: c > 50 ? 'low' : c > 25 ? 'medium' : 'high',
    };
  });

  const energyUsage = Array.from({ length: 14 }, (_, i) => {
    const date = new Date(now); date.setDate(date.getDate() - (13 - i));
    const consumption = parseFloat((2.5 + Math.random() * 2.5).toFixed(2));
    const lighting = parseFloat((consumption * 0.3).toFixed(2));
    const refrigerator = parseFloat((consumption * 0.25).toFixed(2));
    const phone_charging = parseFloat((consumption * 0.1).toFixed(2));
    const tv = parseFloat((consumption * 0.2).toFixed(2));
    const water_pump = parseFloat((consumption * 0.1).toFixed(2));
    const other = parseFloat((consumption - lighting - refrigerator - phone_charging - tv - water_pump).toFixed(2));
    return {
      date: date.toISOString().split('T')[0],
      consumption_kwh: consumption,
      solar_generation_kwh: parseFloat((3 + Math.random() * 3).toFixed(2)),
      lighting, refrigerator, phone_charging, tv, water_pump, other,
    };
  });

  const predictions = Array.from({ length: 5 }, (_, i) => ({
    prediction_type: ['depletion', 'generation', 'recommendation'][i % 3],
    depletion_hours: Math.round(8 + Math.random() * 16),
    generation_forecast_kwh: parseFloat((3 + Math.random() * 3).toFixed(2)),
    recommendation: [
      'Reduce water pump usage between 12pm-3pm to extend battery life.',
      'Good solar conditions. Run high-load appliances now.',
      'Battery health is fair. Schedule a maintenance check.',
      'Net surplus today. Battery fully charged by 2pm.',
      'Cloudy tomorrow. Minimize refrigerator door openings.',
    ][i],
    confidence: Math.round(70 + Math.random() * 25),
    input_battery_level: Math.round(40 + Math.random() * 45),
    input_weather: ['sunny', 'partly cloudy', 'cloudy', 'sunny', 'overcast'][i],
  }));

  const alerts = [
    { alert_type: 'battery_low', channel: 'in_app', priority: 'high', message: 'Battery dropped below 25%. Reduce load.', is_read: false },
    { alert_type: 'poor_forecast', channel: 'in_app', priority: 'medium', message: 'Overcast expected tomorrow. Generation 40% lower.', is_read: false },
    { alert_type: 'health_deterioration', channel: 'in_app', priority: 'critical', message: 'Battery health is POOR. Inspect immediately.', is_read: true },
  ];

  try {
    await Promise.all([
      api.bulkBattery(batteryReadings),
      api.bulkEnergy(energyUsage),
      api.bulkPredictions(predictions),
      api.bulkAlerts(alerts),
    ]);
    localStorage.setItem('demo_data_seeded', 'true');
  } catch (e) {
    console.warn('Could not seed demo data - using localStorage fallback');
    localStorage.setItem('batteryReadings', JSON.stringify(batteryReadings.map((r, i) => ({ ...r, id: i }))));
    localStorage.setItem('energyUsage', JSON.stringify(energyUsage.map((r, i) => ({ ...r, id: i }))));
    localStorage.setItem('aiPredictions', JSON.stringify(predictions.map((r, i) => ({ ...r, id: i }))));
    localStorage.setItem('alerts', JSON.stringify(alerts.map((r, i) => ({ ...r, id: i }))));
  }
}
