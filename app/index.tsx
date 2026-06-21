import { useEffect, useState } from 'react';
import { StyleSheet, Text, View, ActivityIndicator, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ThemedView } from '@/components/themed-view';
import { Ionicons } from '@expo/vector-icons';

// Nasugbu, Batangas, PH coordinates
const LATITUDE = 14.0697;
const LONGITUDE = 120.6294;

interface WeatherData {
  temperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
}

function getWeatherCondition(code: number): string {
  if (code === 0) return 'Clear Sky';
  if (code === 1) return 'Mainly Clear';
  if (code === 2) return 'Partly Cloudy';
  if (code === 3) return 'Overcast';
  if (code === 45 || code === 48) return 'Foggy';
  if (code >= 51 && code <= 57) return 'Drizzle';
  if (code >= 61 && code <= 67) return 'Rain';
  if (code >= 71 && code <= 77) return 'Snow';
  if (code >= 80 && code <= 82) return 'Rain Showers';
  if (code >= 85 && code <= 86) return 'Snow Showers';
  if (code >= 95 && code <= 99) return 'Thunderstorm';
  return 'Unknown';
}

function getWeatherIcon(code: number): keyof typeof Ionicons.glyphMap {
  if (code === 0) return 'sunny-outline';
  if (code === 1 || code === 2) return 'partly-sunny-outline';
  if (code === 3) return 'cloud-outline';
  if (code === 45 || code === 48) return 'water-outline';
  if (code >= 51 && code <= 67) return 'rainy-outline';
  if (code >= 71 && code <= 86) return 'snow-outline';
  if (code >= 95 && code <= 99) return 'thunderstorm-outline';
  return 'cloud-outline';
}

export default function HomeScreen() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [weatherLoading, setWeatherLoading] = useState(true);
  const [weatherError, setWeatherError] = useState<string | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function fetchWeather() {
      try {
        setWeatherLoading(true);
        setWeatherError(null);

        const url = `https://api.open-meteo.com/v1/forecast?latitude=${LATITUDE}&longitude=${LONGITUDE}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code&timezone=auto`;

        const response = await fetch(url);
        if (!response.ok) {
          throw new Error('Failed to fetch weather');
        }

        const data = await response.json();

        setWeather({
          temperature: Math.round(data.current.temperature_2m),
          humidity: Math.round(data.current.relative_humidity_2m),
          windSpeed: Math.round(data.current.wind_speed_10m),
          weatherCode: data.current.weather_code,
        });
      } catch (err) {
        console.error('Weather fetch error:', err);
        setWeatherError('Unable to load weather');
      } finally {
        setWeatherLoading(false);
      }
    }

    fetchWeather();

    // Refresh weather every 15 minutes
    const weatherTimer = setInterval(fetchWeather, 15 * 60 * 1000);
    return () => clearInterval(weatherTimer);
  }, []);

  const timeString = currentTime.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: true,
  });

  const dateString = currentTime.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  });

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'left', 'right']}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <ThemedView style={styles.container}>
          <View style={styles.badgeRow}>
            <View style={
              styles.badge}>
              <Ionicons name="location" size={12} color="#D4AF37" />
              <Text style={styles.badgeText}>NASUGBU BATANGAS, PH</Text>
            </View>
          </View>

          <View style={styles.timeDateContainer}>
            <View style={styles.iconLabelRow}>
              <Ionicons name="time-outline" size={15} color="#D4AF37" />
              <Text style={styles.iconLabelText}>CURRENT TIME</Text>
            </View>

            <Text style={styles.timeText}>{timeString}</Text>
            <View style={styles.iconLabelRow}>
              <Ionicons name="calendar-outline" size={10} color="#A3A3A3" />
              <Text style={styles.dateText}>{dateString}</Text>
            </View>
          </View>

          <View style={styles.weatherContainer}>
            <View style={styles.iconLabelRow}>
              <Ionicons
                name={weather ? getWeatherIcon(weather.weatherCode) : 'cloud'}
                size={15}
                color="#D4AF37"
              />
              <Text style={styles.iconLabelText}>WEATHER UPDATES</Text>
            </View>

            {weatherLoading ? (
              <View style={styles.loaderWrapper}>
                <ActivityIndicator size="small" color="#D4AF37" />
              </View>
            ) : weatherError ? (
              <Text style={styles.conditionText}>{weatherError}</Text>
            ) : (
              <>
                <Text style={styles.tempText}>{weather?.temperature}°C</Text>
                <Text style={styles.conditionText}>
                  {getWeatherCondition(weather?.weatherCode ?? 0)}
                </Text>

                <View style={styles.weatherMetricsRow}>
                  <View style={styles.metricColumn}>
                    <Text style={styles.metricLabel}>HUMIDITY</Text>
                    <Text style={styles.metricValue}>{weather?.humidity}%</Text>
                  </View>
                  <View style={styles.divider} />
                  <View style={styles.metricColumn}>
                    <Text style={styles.metricLabel}>WIND</Text>
                    <Text style={styles.metricValue}>{weather?.windSpeed} km/h</Text>
                  </View>
                </View>
              </>
            )}
          </View>

          <View style={styles.nameContainer}>
            <View style={styles.iconLabelRow}>
              <Ionicons name="logo-react" size={15} color="#D4AF37" />
              <Text style={styles.iconLabelText}>REACT NATIVE</Text>
            </View>
            <Text style={[styles.nameLabelText, { width: '100%' }]}>SIR MAGS</Text>
          </View>

          <View style={styles.footerContainer}>
            <View style={styles.footerLine} />
            <View style={styles.footerBadge}>
              <Ionicons name="logo-react" size={12} color="#D4AF37" />
              <Text style={styles.footerBadgeText}>REACT NATIVE · LIVE MONITORS</Text>
            </View>
          </View>
        </ThemedView>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#4A0E17',
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    backgroundColor: '#4A0E17',
    paddingTop: 20,
    paddingBottom: 30,
  },
  badgeRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    width: '100%',
    marginBottom: 20,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    gap: 6,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
  timeDateContainer: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    margin: 20,
    height: 150,
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
  },
  nameContainer: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
  },
  timeText: {
    fontSize: 32,
    fontWeight: '700',
    color: '#ffffff',
  },
  dateText: {
    fontSize: 12,
    fontWeight: '500',
    color: '#A3A3A3',
    marginTop: 2,
    marginLeft: 6,
  },
  iconLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  iconLabelText: {
    color: '#D4AF37',
    fontSize: 12,
    fontWeight: '500',
    marginLeft: 8,
  },
  nameLabelText: {
    textAlign: 'center',
    alignSelf: 'center',
    color: '#ffffff',
    fontSize: 30,
    fontWeight: '500',
    marginTop: 15,
  },
  weatherContainer: {
    alignItems: 'flex-start',
    justifyContent: 'center',
    marginHorizontal: 20,
    marginBottom: 20,
    padding: 20,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.07)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.24)',
  },
  tempText: {
    fontSize: 48,
    fontWeight: '700',
    color: '#ffffff',
    marginTop: 8,
  },
  conditionText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#ffffff',
    marginBottom: 16,
  },
  weatherMetricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(0, 0, 0, 0.15)',
    borderRadius: 12,
    paddingVertical: 12,
    width: '100%',
  },
  metricColumn: {
    flex: 1,
    alignItems: 'center',
  },
  metricLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: '#A3A3A3',
    letterSpacing: 0.5,
  },
  metricValue: {
    fontSize: 14,
    fontWeight: '700',
    color: '#ffffff',
    marginTop: 2,
  },
  divider: {
    width: 1,
    height: '60%',
    backgroundColor: 'rgba(0, 0, 0, 0.2)',
  },
  loaderWrapper: {
    width: '100%',
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
  },
  footerContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 200,
    marginBottom: 24,
    gap: 12,
  },
  footerLine: {
    width: 40,
    height: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
  },
  footerBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  footerBadgeText: {
    color: '#A3A3A3',
    fontSize: 11,
    fontWeight: '600',
    letterSpacing: 0.8,
  },
});