import * as Location from "expo-location";
import { LocationService, LocationSnapshot, LocationStatus } from "./types";

class ExpoForegroundLocationService implements LocationService {
  currentLocation: LocationSnapshot | null = null;
  accuracy: number | null = null;
  status: LocationStatus = "idle";
  private subscription: Location.LocationSubscription | null = null;
  private listeners = new Set<() => void>();

  subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  }

  private notify() {
    this.listeners.forEach((listener) => listener());
  }

  private setStatus(status: LocationStatus) {
    this.status = status;
    this.notify();
  }

  async startTracking() {
    if (this.subscription) return;
    this.setStatus("requestingPermission");
    const servicesEnabled = await Location.hasServicesEnabledAsync();
    if (!servicesEnabled) {
      this.setStatus("unavailable");
      return;
    }
    const permission = await Location.requestForegroundPermissionsAsync();
    if (!permission.granted) {
      this.setStatus("permissionDenied");
      return;
    }
    this.setStatus("searching");
    this.subscription = await Location.watchPositionAsync(
      {
        accuracy: Location.Accuracy.High,
        timeInterval: 2_000,
        distanceInterval: 2,
        mayShowUserSettingsDialog: true,
      },
      (location) => {
        this.currentLocation = {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          accuracy: location.coords.accuracy,
          altitude: location.coords.altitude,
          speed: location.coords.speed,
          heading: location.coords.heading,
          timestamp: location.timestamp,
        };
        this.accuracy = location.coords.accuracy;
        this.status = location.coords.accuracy != null && location.coords.accuracy > 15
          ? "poorAccuracy"
          : "ready";
        this.notify();
      },
    );
  }

  stopTracking() {
    this.subscription?.remove();
    this.subscription = null;
    this.status = "idle";
    this.notify();
  }
}

export const locationService = new ExpoForegroundLocationService();
