
import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class Weather {

  constructor(private http: HttpClient) {}

  cities = signal<any[]>([]);
  currentWeather = signal<any>(null);
  dailyForecast = signal<any>(null);
  hourlyWeather = signal<any>(null);

  // search city :

  searchCity(name: string) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${name}&count=10&language=fa&format=json`;
    
    this.http.get<any>(url).subscribe(res => {
      this.cities.set(res.results || []);
    });
  }

  // get info of current city : 

  getCurrentWeather(lat: number, lon: number) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,wind_speed_10m,weather_code,is_day&timezone=auto`;

    this.http.get<any>(url).subscribe(res => {
      this.currentWeather.set(res.current);
    });
  }

  // 7 days forecast :

  getDailyForecast(lat: number, lon: number) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=7&timezone=auto`;

    this.http.get<any>(url).subscribe(res => {
      this.dailyForecast.set(res.daily);
    });
  }

  // daily weather of current city :

  getHourlyWeather(lat: number, lon: number) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m&forecast_days=1&timezone=auto`;

    this.http.get<any>(url).subscribe(res => {
      this.hourlyWeather.set(res.hourly);
    });
  }
}
