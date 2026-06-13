import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, effect, ElementRef, signal, ViewChild } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import * as Highcharts from 'highcharts';
import { HighchartsChartComponent } from 'highcharts-angular';
import { Weather } from './services/weather';
import { FormsModule, NgModel } from '@angular/forms';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, CommonModule, HighchartsChartComponent, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {

  protected title = 'weather-app';

  isDay = false;
  searchOpen = false;
  citySearch = signal('');
  cityData = signal<{ name: string, lat: number, lon: number } | null>(null);

  currentWeather: any = {
    city: '',
    temp: 0,
    humidity: 0,
    wind: 0,
    code: '',
    lastUpdate: ''
  };
  forecast: any[] = [];


  @ViewChild('cityInput') cityInput!: ElementRef<HTMLInputElement>;

  constructor(public weatherService: Weather) { }

  weatherEffect = effect(() => {

    const current = this.weatherService.currentWeather();
    const daily = this.weatherService.dailyForecast();
    const hourly = this.weatherService.hourlyWeather();

    if (!current) return;

    this.isDay = current.is_day;

    if (current) {


      this.currentWeather = {
        city: this.cityData()?.name ?? '',
        temp: Math.trunc(current.temperature_2m),
        humidity: current.relative_humidity_2m,
        wind: current.wind_speed_10m,
        code: current.weather_code,
        lastUpdate: 'آخرین بروزرسانی در ' + current.time.slice(11, 16)
      };

    }

    if (daily) {

      this.forecast = daily.time.slice(0, 7).map((date: string, i: number) => {

        let dayName: string;

        if (i === 0) {
          dayName = 'امروز';
        } else if (i === 1) {
          dayName = 'فردا';
        } else {
          dayName = new Intl.DateTimeFormat('fa-IR', {
            weekday: 'long'
          }).format(new Date(date));
        }

        return {
          name: dayName,
          max: Math.trunc(daily.temperature_2m_max[i]),
          min: Math.trunc(daily.temperature_2m_min[i]),
          code: daily.weather_code[i]
        };

      });

    }

    if (hourly) {

      this.chartOptions = {
        ...this.chartOptions,
        series: [{
          type: 'area',
          data: hourly.temperature_2m.slice(0, 24)
        }]
      };
    }

  });


  saveCityEffect = effect(() => {
    const city = this.cityData();

    if (city) {
      localStorage.setItem('selectedCity', JSON.stringify(city));
    }
  });

  ngOnInit() {

    const saved = localStorage.getItem('selectedCity');

    if (saved) {
      const city = JSON.parse(saved);

      this.cityData.set(city);

      this.weatherService.getCurrentWeather(city.lat, city.lon);
      this.weatherService.getDailyForecast(city.lat, city.lon);
      this.weatherService.getHourlyWeather(city.lat, city.lon);

    } else {

      const tehran = {
        name: 'Tehran , Iran',
        lat: 35.6892,
        lon: 51.3890
      };

      this.cityData.set(tehran);

      this.weatherService.getCurrentWeather(tehran.lat, tehran.lon);
      this.weatherService.getDailyForecast(tehran.lat, tehran.lon);
      this.weatherService.getHourlyWeather(tehran.lat, tehran.lon);
    }
  }


  searchCity(city: string) {
    this.weatherService.searchCity(city);
  }

  selectCity(city: any) {

    const data = {
      name: city.name + ' , ' + city.country,
      lat: city.latitude,
      lon: city.longitude
    };

    this.cityData.set(data);

    this.weatherService.getCurrentWeather(data.lat, data.lon);
    this.weatherService.getDailyForecast(data.lat, data.lon);
    this.weatherService.getHourlyWeather(data.lat, data.lon);

    this.closeSearch();
  }

  openSearch() {
    this.searchOpen = true;
    setTimeout(() => {
      this.cityInput.nativeElement.focus();
    });
  }

  closeSearch() {
    this.searchOpen = false;
  }

  getWeatherText(code: number) {
    switch (true) {
      case code === 0:
        return 'آسمان صاف';

      case code === 1:
        return 'کمی ابری';

      case code === 2 || code === 3:
        return 'ابری';

      case code >= 45 && code <= 48:
        return 'مه آلود';

      case code >= 51 && code <= 55:
        return 'نم نم باران';

      case code >= 61 && code <= 65:
        return 'بارندگی';

      case code >= 71 && code <= 77:
        return 'برف';

      case code >= 80 && code <= 82:
        return 'رگبار';

      case code === 95:
        return 'رعد و برق';

      case code >= 96 && code <= 99:
        return 'تگرگ';

      default:
        return 'نامشخص';
    }
  }

  getWeatherImage(code: number, isDay: boolean) {
    switch (true) {
      case code === 0:
        return isDay
          ? 'image/icons8-sun-100.png'
          : 'image/icons8-full-moon-100.png';

      case code === 1:
        return isDay
          ? 'image/icons8-partly-cloudy-day-100.png'
          : 'image/icons8-night-100.png';

      case code === 2 || code === 3:
        return 'image/icons8-cloud-100.png';

      case code >= 45 && code <= 48:
        return isDay
          ? 'image/icons8-haze-100.png'
          : 'image/icons8-fog-100.png';

      case code >= 51 && code <= 55:
        return 'image/icons8-rain-cloud-100.png';

      case code >= 61 && code <= 65:
        return 'image/icons8-rain-100.png';

      case code >= 71 && code <= 77:
        return 'image/icons8-snow-100.png';

      case code >= 80 && code <= 82:
        return 'image/icons8-heavy-rain-100.png';

      case code === 95:
        return 'image/icons8-storm-100.png';

      case code >= 96 && code <= 99:
        return 'image/icons8-torrential-rain-100.png';

      default:
        return 'نامشخص';
    }
  }

  chartOptions: Highcharts.Options = {
    chart: {
      type: 'area',
      height: 200,
      backgroundColor: 'transparent',
      spacing: [10, 10, 10, 10]
    },

    title: { text: undefined },

    legend: { enabled: false },

    credits: { enabled: false },

    xAxis: {
      categories: Array.from({ length: 24 }, (_, i) => i.toString()),
      tickInterval: 3,
      lineColor: '#e5e7eb',
      tickColor: '#e5e7eb',
      labels: {
        style: {
          color: '#9ca3af',
          fontSize: '11px'
        }
      }
    },

    yAxis: {
      title: { text: undefined },
      gridLineColor: 'transparent',
      labels: {
        style: {
          color: '#9ca3af',
          fontSize: '11px'
        }
      }
    },

    tooltip: {
      useHTML: true,
      shadow: false,
      backgroundColor: '#ffffff40',
      borderWidth: 0,
      borderRadius: 8,
      padding: 5,
      style: {
        color: '#fff',
        fontSize: '12px'
      },
      formatter: function () {
        return `
      <div style="text-align:center;">
        <b>${this.x}:00</b><br/>
        🌡 ${this.y}°C
      </div>
    `;
      }
    }
    ,

    plotOptions: {
      series: {
        states: {
          hover: {
            halo: {
              size: 0
            }
          },
          inactive: {
            enabled: false
          }
        }
      },
      area: {
        marker: {
          enabled: false
        }
      }
    }
    ,

    series: [
      {
        type: 'area',
        data: []
      }
    ]
  };

}
