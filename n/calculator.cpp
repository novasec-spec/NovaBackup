#include <SDL2/SDL.h>
#include <SDL2/SDL_ttf.h>
#include <SDL2/SDL2_gfxPrimitives.h>
#include <curl/curl.h>
#include <json/json.h>
#include <iostream>
#include <string>
#include <vector>
#include <cmath>
#include <ctime>
#include <algorithm>
#include <sstream>
#include <iomanip>
#include <map>

using namespace std;

// Window settings
const int SCREEN_WIDTH = 1200;
const int SCREEN_HEIGHT = 800;

// Colors
struct Color {
    Uint8 r, g, b, a;
    Color(Uint8 r_=0, Uint8 g_=0, Uint8 b_=0, Uint8 a_=255) : r(r_), g(g_), b(b_), a(a_) {}
};

// Weather data structure
struct WeatherData {
    string city;
    string country;
    double temperature;
    double feels_like;
    double temp_min;
    double temp_max;
    int humidity;
    double pressure;
    double wind_speed;
    int wind_degree;
    string weather_main;
    string weather_description;
    string weather_icon;
    double visibility;
    int clouds;
    double uv_index;
    time_t sunrise;
    time_t sunset;
    
    // Forecast
    struct Forecast {
        time_t dt;
        double temperature;
        double temp_min;
        double temp_max;
        int humidity;
        string weather_main;
        string weather_icon;
    };
    vector<Forecast> forecast;
};

// Callback for curl
size_t WriteCallback(void* contents, size_t size, size_t nmemb, string* output) {
    size_t totalSize = size * nmemb;
    output->append((char*)contents, totalSize);
    return totalSize;
}

class WeatherStation {
private:
    SDL_Window* window;
    SDL_Renderer* renderer;
    TTF_Font* titleFont;
    TTF_Font* largeFont;
    TTF_Font* mediumFont;
    TTF_Font* smallFont;
    bool running;
    bool isDragging;
    int dragStartX, dragStartY;
    int mouseX, mouseY;
    bool mousePressed;
    
    // Weather data
    WeatherData weather;
    string apiKey;
    string searchCity;
    bool isLoading;
    bool error;
    string errorMessage;
    
    // UI state
    bool showForecast;
    int selectedDay;
    bool showSettings;
    bool celsius;
    string inputBuffer;
    bool inputActive;
    
    // Animations
    float cloudOffset;
    float rainDrop;
    int particleCount;
    
    // Graphs
    vector<double> tempHistory;
    vector<string> timeLabels;
    
public:
    WeatherStation() : window(nullptr), renderer(nullptr), titleFont(nullptr),
                      largeFont(nullptr), mediumFont(nullptr), smallFont(nullptr),
                      running(true), isDragging(false), dragStartX(0), dragStartY(0),
                      mouseX(0), mouseY(0), mousePressed(false),
                      apiKey("7ff2ee1403acd1e064848f75c0c11135"), searchCity("London"),
                      isLoading(true), error(false), showForecast(true),
                      selectedDay(0), showSettings(false), celsius(true),
                      inputActive(false), cloudOffset(0), rainDrop(0),
                      particleCount(0) {
        
        // Initialize weather data
        weather.city = "London";
        weather.country = "UK";
        weather.temperature = 0;
        weather.humidity = 0;
        
        // Get API key from environment or use default
        const char* envKey = getenv("OPENWEATHER_API_KEY");
        if (envKey) apiKey = envKey;
        
        fetchWeatherData("London");
    }
    
    bool init() {
        if (SDL_Init(SDL_INIT_VIDEO) < 0) return false;
        if (TTF_Init() < 0) return false;
        curl_global_init(CURL_GLOBAL_DEFAULT);
        
        window = SDL_CreateWindow("Weather Station - Desktop Weather App", 
            SDL_WINDOWPOS_CENTERED, SDL_WINDOWPOS_CENTERED,
            SCREEN_WIDTH, SCREEN_HEIGHT, SDL_WINDOW_SHOWN | SDL_WINDOW_RESIZABLE);
        if (!window) return false;
        
        renderer = SDL_CreateRenderer(window, -1, SDL_RENDERER_ACCELERATED);
        if (!renderer) return false;
        
        // Load fonts (fallback to default if not available)
        titleFont = TTF_OpenFont("DejaVuSans.ttf", 28);
        if (!titleFont) titleFont = TTF_OpenFont("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 28);
        if (!titleFont) titleFont = TTF_OpenFont("arial.ttf", 28);
        
        largeFont = TTF_OpenFont("DejaVuSans.ttf", 72);
        if (!largeFont) largeFont = TTF_OpenFont("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 72);
        
        mediumFont = TTF_OpenFont("DejaVuSans.ttf", 18);
        if (!mediumFont) mediumFont = TTF_OpenFont("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 18);
        
        smallFont = TTF_OpenFont("DejaVuSans.ttf", 14);
        if (!smallFont) smallFont = TTF_OpenFont("/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf", 14);
        
        // Initialize temperature history
        for (int i = 0; i < 24; i++) {
            tempHistory.push_back(15 + sin(i * M_PI / 12) * 10);
            timeLabels.push_back(to_string(i) + ":00");
        }
        
        SDL_ShowCursor(SDL_ENABLE);
        return true;
    }
    
    string fetchFromAPI(const string& url) {
        CURL* curl = curl_easy_init();
        string response;
        
        if (curl) {
            curl_easy_setopt(curl, CURLOPT_URL, url.c_str());
            curl_easy_setopt(curl, CURLOPT_WRITEFUNCTION, WriteCallback);
            curl_easy_setopt(curl, CURLOPT_WRITEDATA, &response);
            curl_easy_setopt(curl, CURLOPT_TIMEOUT, 10L);
            
            CURLcode res = curl_easy_perform(curl);
            if (res != CURLE_OK) {
                error = true;
                errorMessage = "Network error: " + string(curl_easy_strerror(res));
                response = "";
            }
            curl_easy_cleanup(curl);
        }
        return response;
    }
    
    void fetchWeatherData(const string& city) {
        isLoading = true;
        error = false;
        
        // Current weather
        string currentUrl = "https://api.openweathermap.org/data/2.5/weather?q=" + 
                           city + "&appid=" + apiKey + "&units=metric";
        
        string currentResponse = fetchFromAPI(currentUrl);
        
        // Forecast
        string forecastUrl = "https://api.openweathermap.org/data/2.5/forecast?q=" + 
                            city + "&appid=" + apiKey + "&units=metric";
        
        string forecastResponse = fetchFromAPI(forecastUrl);
        
        if (!currentResponse.empty()) {
            parseCurrentWeather(currentResponse);
        }
        
        if (!forecastResponse.empty()) {
            parseForecast(forecastResponse);
        }
        
        isLoading = false;
    }
    
    void parseCurrentWeather(const string& jsonData) {
        Json::Value root;
        Json::CharReaderBuilder builder;
        string errors;
        
        istringstream sstream(jsonData);
        if (Json::parseFromStream(builder, sstream, &root, &errors)) {
            weather.city = root["name"].asString();
            weather.country = root["sys"]["country"].asString();
            weather.temperature = root["main"]["temp"].asDouble();
            weather.feels_like = root["main"]["feels_like"].asDouble();
            weather.temp_min = root["main"]["temp_min"].asDouble();
            weather.temp_max = root["main"]["temp_max"].asDouble();
            weather.humidity = root["main"]["humidity"].asInt();
            weather.pressure = root["main"]["pressure"].asDouble();
            weather.wind_speed = root["wind"]["speed"].asDouble();
            weather.wind_degree = root["wind"]["deg"].asInt();
            weather.weather_main = root["weather"][0]["main"].asString();
            weather.weather_description = root["weather"][0]["description"].asString();
            weather.weather_icon = root["weather"][0]["icon"].asString();
            weather.visibility = root["visibility"].asDouble() / 1000.0;
            weather.clouds = root["clouds"]["all"].asInt();
            weather.sunrise = root["sys"]["sunrise"].asInt64();
            weather.sunset = root["sys"]["sunset"].asInt64();
        }
    }
    
    void parseForecast(const string& jsonData) {
        Json::Value root;
        Json::CharReaderBuilder builder;
        string errors;
        
        istringstream sstream(jsonData);
        if (Json::parseFromStream(builder, sstream, &root, &errors)) {
            weather.forecast.clear();
            
            const Json::Value& list = root["list"];
            for (int i = 0; i < list.size() && i < 40; i += 8) { // Every 24 hours
                WeatherData::Forecast forecast;
                forecast.dt = list[i]["dt"].asInt64();
                forecast.temperature = list[i]["main"]["temp"].asDouble();
                forecast.temp_min = list[i]["main"]["temp_min"].asDouble();
                forecast.temp_max = list[i]["main"]["temp_max"].asDouble();
                forecast.humidity = list[i]["main"]["humidity"].asInt();
                forecast.weather_main = list[i]["weather"][0]["main"].asString();
                forecast.weather_icon = list[i]["weather"][0]["icon"].asString();
                weather.forecast.push_back(forecast);
            }
        }
    }
    
    void renderText(const string& text, int x, int y, Color color, TTF_Font* font = nullptr) {
        if (!font) font = mediumFont;
        if (!font) return;
        
        SDL_Surface* surface = TTF_RenderText_Blended(font, text.c_str(), 
            {color.r, color.g, color.b, color.a});
        if (surface) {
            SDL_Texture* texture = SDL_CreateTextureFromSurface(renderer, surface);
            SDL_Rect dest = {x, y, surface->w, surface->h};
            SDL_RenderCopy(renderer, texture, NULL, &dest);
            SDL_FreeSurface(surface);
            SDL_DestroyTexture(texture);
        }
    }
    
    void drawRoundedRect(int x, int y, int w, int h, int radius, Color color) {
        SDL_SetRenderDrawColor(renderer, color.r, color.g, color.b, color.a);
        
        // Draw main rectangle
        SDL_Rect rect = {x + radius, y, w - 2 * radius, h};
        SDL_RenderFillRect(renderer, &rect);
        
        rect = {x, y + radius, w, h - 2 * radius};
        SDL_RenderFillRect(renderer, &rect);
        
        // Draw corners
        for (int i = -radius; i <= radius; i++) {
            for (int j = -radius; j <= radius; j++) {
                if (i*i + j*j <= radius*radius) {
                    SDL_RenderDrawPoint(renderer, x + radius + i, y + radius + j);
                    SDL_RenderDrawPoint(renderer, x + w - radius + i, y + radius + j);
                    SDL_RenderDrawPoint(renderer, x + radius + i, y + h - radius + j);
                    SDL_RenderDrawPoint(renderer, x + w - radius + i, y + h - radius + j);
                }
            }
        }
    }
    
    void drawGradientBackground() {
        for (int i = 0; i < SCREEN_HEIGHT; i++) {
            float t = (float)i / SCREEN_HEIGHT;
            Uint8 r = 20 + (40 - 20) * t;
            Uint8 g = 30 + (50 - 30) * t;
            Uint8 b = 50 + (80 - 50) * t;
            SDL_SetRenderDrawColor(renderer, r, g, b, 255);
            SDL_RenderDrawLine(renderer, 0, i, SCREEN_WIDTH, i);
        }
    }
    
    void drawWeatherIcon(int x, int y, int size, const string& icon) {
        // Draw weather icon based on condition
        Color mainColor = {255, 200, 100, 255};
        
        if (weather.weather_main == "Clear") {
            // Sun
            filledCircleColor(renderer, x + size/2, y + size/2, size/3, 
                SDL_MapRGB(SDL_AllocFormat(SDL_PIXELFORMAT_RGB888), 255, 200, 100));
            
            // Sun rays
            for (int i = 0; i < 12; i++) {
                float angle = (SDL_GetTicks() / 1000.0f + i) * M_PI * 2 / 12;
                int x1 = x + size/2 + cos(angle) * size/2;
                int y1 = y + size/2 + sin(angle) * size/2;
                int x2 = x + size/2 + cos(angle) * size/1.5f;
                int y2 = y + size/2 + sin(angle) * size/1.5f;
                thickLineColor(renderer, x1, y1, x2, y2, 3, 
                    SDL_MapRGB(SDL_AllocFormat(SDL_PIXELFORMAT_RGB888), 255, 200, 100));
            }
        } 
        else if (weather.weather_main == "Rain") {
            // Cloud
            filledCircleColor(renderer, x + size/2.5f, y + size/3, size/3,
                SDL_MapRGB(SDL_AllocFormat(SDL_PIXELFORMAT_RGB888), 150, 150, 150));
            filledCircleColor(renderer, x + size/1.7f, y + size/3, size/3.5f,
                SDL_MapRGB(SDL_AllocFormat(SDL_PIXELFORMAT_RGB888), 140, 140, 140));
            
            // Rain drops
            for (int i = 0; i < 8; i++) {
                int dropX = x + size/2.5f + i * 8;
                int dropY = y + size/1.5f + (SDL_GetTicks() / 50 + i * 10) % 20;
                thickLineColor(renderer, dropX, dropY, dropX, dropY + 10, 2,
                    SDL_MapRGB(SDL_AllocFormat(SDL_PIXELFORMAT_RGB888), 100, 150, 255));
            }
        }
        else if (weather.weather_main == "Clouds") {
            filledCircleColor(renderer, x + size/2.5f, y + size/2.5f, size/2.5f,
                SDL_MapRGB(SDL_AllocFormat(SDL_PIXELFORMAT_RGB888), 180, 180, 190));
            filledCircleColor(renderer, x + size/1.6f, y + size/2.8f, size/2.8f,
                SDL_MapRGB(SDL_AllocFormat(SDL_PIXELFORMAT_RGB888), 170, 170, 180));
            filledCircleColor(renderer, x + size/1.2f, y + size/2.5f, size/3,
                SDL_MapRGB(SDL_AllocFormat(SDL_PIXELFORMAT_RGB888), 160, 160, 170));
        }
        else if (weather.weather_main == "Snow") {
            // Cloud
            filledCircleColor(renderer, x + size/2, y + size/3, size/2.5f,
                SDL_MapRGB(SDL_AllocFormat(SDL_PIXELFORMAT_RGB888), 200, 200, 210));
            
            // Snowflakes
            for (int i = 0; i < 12; i++) {
                int snowX = x + size/2 + (i % 4 - 2) * 15;
                int snowY = y + size/1.5f + (i * 7) % 30;
                filledCircleColor(renderer, snowX, snowY, 3,
                    SDL_MapRGB(SDL_AllocFormat(SDL_PIXELFORMAT_RGB888), 255, 255, 255));
            }
        }
        else {
            // Default icon
            filledCircleColor(renderer, x + size/2, y + size/2, size/2,
                SDL_MapRGB(SDL_AllocFormat(SDL_PIXELFORMAT_RGB888), 100, 150, 200));
        }
    }
    
    void drawTemperatureGraph() {
        int graphX = 50;
        int graphY = 450;
        int graphW = SCREEN_WIDTH - 100;
        int graphH = 200;
        
        // Graph background
        drawRoundedRect(graphX - 10, graphY - 10, graphW + 20, graphH + 20, 10, 
            {30, 30, 40, 200});
        
        // Draw grid
        SDL_SetRenderDrawColor(renderer, 80, 80, 100, 100);
        for (int i = 0; i <= 4; i++) {
            int y = graphY + (graphH / 4) * i;
            SDL_RenderDrawLine(renderer, graphX, y, graphX + graphW, y);
        }
        
        // Draw temperature line
        if (tempHistory.size() > 1) {
            float maxTemp = *max_element(tempHistory.begin(), tempHistory.end());
            float minTemp = *min_element(tempHistory.begin(), tempHistory.end());
            float tempRange = maxTemp - minTemp;
            if (tempRange < 0.1) tempRange = 1;
            
            for (size_t i = 0; i < tempHistory.size() - 1; i++) {
                int x1 = graphX + (graphW / (tempHistory.size() - 1)) * i;
                int y1 = graphY + graphH - ((tempHistory[i] - minTemp) / tempRange) * graphH;
                
                int x2 = graphX + (graphW / (tempHistory.size() - 1)) * (i + 1);
                int y2 = graphY + graphH - ((tempHistory[i + 1] - minTemp) / tempRange) * graphH;
                
                SDL_SetRenderDrawColor(renderer, 100, 200, 255, 255);
                SDL_RenderDrawLine(renderer, x1, y1, x2, y2);
                
                // Draw points
                filledCircleColor(renderer, x1, y1, 4,
                    SDL_MapRGB(SDL_AllocFormat(SDL_PIXELFORMAT_RGB888), 100, 200, 255));
            }
        }
        
        // X-axis labels
        for (size_t i = 0; i < timeLabels.size() && i < tempHistory.size(); i += 3) {
            int x = graphX + (graphW / (tempHistory.size() - 1)) * i;
            Color white = {255, 255, 255, 255};
            renderText(timeLabels[i], x - 15, graphY + graphH + 5, white, smallFont);
        }
        
        // Y-axis labels
        renderText("Temp (°C)", graphX - 40, graphY + graphH/2, {200, 200, 200, 255}, smallFont);
    }
    
    void drawWeatherCard(int x, int y, int w, int h, const string& title, const string& value, 
                         const string& unit, Color iconColor) {
        drawRoundedRect(x, y, w, h, 10, {40, 40, 60, 200});
        
        renderText(title, x + 15, y + 15, {180, 180, 200, 255}, smallFont);
        renderText(value, x + 15, y + 50, iconColor, largeFont);
        renderText(unit, x + 15 + (value.length() * 30), y + 55, {150, 150, 170, 255}, mediumFont);
    }
    
    void drawSearchBar() {
        int w = 300;
        int h = 40;
        int x = SCREEN_WIDTH - w - 20;
        int y = 70;
        
        // Search box background
        SDL_Color bgColor = {50, 50, 70, 255};
        if (inputActive) bgColor = {70, 70, 90, 255};
        
        SDL_Rect searchRect = {x, y, w, h};
        SDL_SetRenderDrawColor(renderer, bgColor.r, bgColor.g, bgColor.b, bgColor.a);
        SDL_RenderFillRect(renderer, &searchRect);
        SDL_SetRenderDrawColor(renderer, 100, 100, 150, 255);
        SDL_RenderDrawRect(renderer, &searchRect);
        
        // Search icon
        renderText("🔍", x + 10, y + 10, {200, 200, 200, 255}, mediumFont);
        
        // Input text
        string displayText = inputBuffer.empty() ? "Search city..." : inputBuffer;
        Color textColor = inputBuffer.empty() ? {150, 150, 150, 255} : {255, 255, 255, 255};
        renderText(displayText, x + 40, y + 12, textColor, smallFont);
        
        // Search button
        SDL_Rect searchBtn = {x + w - 60, y, 60, h};
        SDL_SetRenderDrawColor(renderer, 60, 120, 200, 255);
        SDL_RenderFillRect(renderer, &searchBtn);
        renderText("Go", x + w - 45, y + 12, {255, 255, 255, 255}, smallFont);
        
        // Handle search
        if (mousePressed && mouseX >= searchBtn.x && mouseX <= searchBtn.x + searchBtn.w &&
            mouseY >= searchBtn.y && mouseY <= searchBtn.y + searchBtn.h) {
            if (!inputBuffer.empty()) {
                fetchWeatherData(inputBuffer);
                inputBuffer.clear();
                inputActive = false;
            }
        }
        
        // Handle input box click
        if (mousePressed && mouseX >= searchRect.x && mouseX <= searchRect.x + searchRect.w &&
            mouseY >= searchRect.y && mouseY <= searchRect.y + searchRect.h) {
            inputActive = true;
        }
    }
    
    void drawForecast() {
        int cardW = 150;
        int cardH = 180;
        int startX = (SCREEN_WIDTH - (cardW + 15) * weather.forecast.size()) / 2;
        int y = 650;
        
        renderText("5-Day Forecast", SCREEN_WIDTH/2 - 80, y - 30, {255, 255, 255, 255}, titleFont);
        
        for (size_t i = 0; i < weather.forecast.size() && i < 5; i++) {
            int x = startX + i * (cardW + 15);
            
            // Card background
            drawRoundedRect(x, y, cardW, cardH, 8, 
                i == selectedDay ? {80, 100, 140, 220} : {50, 60, 80, 200});
            
            // Day name
            char timeStr[64];
            struct tm* timeinfo = localtime(&weather.forecast[i].dt);
            strftime(timeStr, sizeof(timeStr), "%a", timeinfo);
            renderText(timeStr, x + cardW/2 - 15, y + 10, {255, 255, 255, 255}, mediumFont);
            
            // Date
            strftime(timeStr, sizeof(timeStr), "%d/%m", timeinfo);
            renderText(timeStr, x + cardW/2 - 20, y + 35, {180, 180, 200, 255}, smallFont);
            
            // Temperature
            double temp = celsius ? weather.forecast[i].temperature : 
                         weather.forecast[i].temperature * 9/5 + 32;
            string tempStr = to_string((int)temp);
            renderText(tempStr + "°", x + cardW/2 - 20, y + 80, {100, 200, 255, 255}, largeFont);
            
            // Weather icon (simplified)
            drawWeatherIcon(x + cardW/2 - 20, y + 110, 40, weather.forecast[i].weather_icon);
            
            // Humidity
            renderText("💧 " + to_string(weather.forecast[i].humidity) + "%", 
                      x + cardW/2 - 30, y + 150, {150, 200, 255, 255}, smallFont);
            
            // Selection
            if (mousePressed && mouseX >= x && mouseX <= x + cardW && 
                mouseY >= y && mouseY <= y + cardH) {
                selectedDay = i;
            }
        }
    }
    
    void drawMainWeather() {
        int centerX = SCREEN_WIDTH / 2;
        
        // City name
        renderText(weather.city + ", " + weather.country, centerX - 150, 80, 
                  {255, 255, 255, 255}, titleFont);
        
        // Temperature
        double temp = celsius ? weather.temperature : weather.temperature * 9/5 + 32;
        string tempStr = to_string((int)temp);
        string unitSymbol = celsius ? "°C" : "°F";
        renderText(tempStr, centerX - 100, 140, {100, 200, 255, 255}, largeFont);
        renderText(unitSymbol, centerX + (tempStr.length() * 20), 145, 
                  {150, 150, 170, 255}, largeFont);
        
        // Weather description
        renderText(weather.weather_description, centerX - 80, 220, 
                  {200, 200, 200, 255}, mediumFont);
        
        // Weather icon (large)
        drawWeatherIcon(centerX - 80, 250, 120, weather.weather_icon);
        
        // Stats cards
        drawWeatherCard(50, 320, 250, 120, "Feels Like", 
                       to_string((int)(celsius ? weather.feels_like : weather.feels_like * 9/5 + 32)),
                       unitSymbol, {150, 200, 255, 255});
        
        drawWeatherCard(320, 320, 250, 120, "Humidity", 
                       to_string(weather.humidity), "%", {150, 255, 150, 255});
        
        drawWeatherCard(590, 320, 250, 120, "Wind Speed", 
                       to_string((int)weather.wind_speed), "km/h", {200, 200, 150, 255});
        
        drawWeatherCard(860, 320, 250, 120, "Pressure", 
                       to_string((int)weather.pressure), "hPa", {255, 200, 100, 255});
        
        // Additional info
        int infoY = 470;
        Color infoColor = {180, 180, 200, 255};
        
        renderText("🌅 Sunrise: " + string(ctime(&weather.sunrise)), 50, infoY, infoColor, smallFont);
        renderText("🌇 Sunset: " + string(ctime(&weather.sunset)), 350, infoY, infoColor, smallFont);
        renderText("👁️ Visibility: " + to_string((int)weather.visibility) + " km", 650, infoY, infoColor, smallFont);
        renderText("☁️ Clouds: " + to_string(weather.clouds) + "%", 900, infoY, infoColor, smallFont);
    }
    
    void drawTitleBar() {
        int w, h;
        SDL_GetWindowSize(window, &w, &h);
        
        SDL_Rect titleBar = {0, 0, w, 40};
        SDL_SetRenderDrawColor(renderer, 30, 30, 40, 255);
        SDL_RenderFillRect(renderer, &titleBar);
        
        renderText("🌤️ Weather Station Pro", 15, 10, {255, 255, 255, 255}, titleFont);
        
        // Window buttons
        int btnSize = 30;
        int btnY = 5;
        
        // Settings button
        SDL_Rect settingsBtn = {w - 135, btnY, btnSize, btnSize};
        SDL_SetRenderDrawColor(renderer, 80, 80, 100, 255);
        SDL_RenderFillRect(renderer, &settingsBtn);
        renderText("⚙️", w - 125, btnY + 8, {255, 255, 255, 255}, smallFont);
        
        // Celsius/Fahrenheit toggle
        SDL_Rect tempToggle = {w - 100, btnY, 40, btnSize};
        SDL_SetRenderDrawColor(renderer, celsius ? 60 : 80, 
                               celsius ? 120 : 80, 
                               celsius ? 160 : 80, 255);
        SDL_RenderFillRect(renderer, &tempToggle);
        renderText(celsius ? "°C" : "°F", w - 95, btnY + 8, {255, 255, 255, 255}, smallFont);
        
        // Minimize
        SDL_Rect minBtn = {w - 60, btnY, btnSize, btnSize};
        SDL_SetRenderDrawColor(renderer, 80, 80, 100, 255);
        SDL_RenderFillRect(renderer, &minBtn);
        SDL_RenderDrawLine(renderer, minBtn.x + 8, minBtn.y + 20, minBtn.x + 22, minBtn.y + 20);
        
        // Close
        SDL_Rect closeBtn = {w - 30, btnY, btnSize, btnSize};
        SDL_SetRenderDrawColor(renderer, 200, 60, 60, 255);
        SDL_RenderFillRect(renderer, &closeBtn);
        SDL_RenderDrawLine(renderer, closeBtn.x + 8, closeBtn.y + 8, closeBtn.x + 22, closeBtn.y + 22);
        SDL_RenderDrawLine(renderer, closeBtn.x + 22, closeBtn.y + 8, closeBtn.x + 8, closeBtn.y + 22);
        
        // Handle clicks
        if (mousePressed) {
            if (mouseX >= closeBtn.x && mouseX <= closeBtn.x + closeBtn.w &&
                mouseY >= closeBtn.y && mouseY <= closeBtn.y + closeBtn.h) {
                running = false;
            }
            else if (mouseX >= minBtn.x && mouseX <= minBtn.x + minBtn.w &&
                     mouseY >= minBtn.y && mouseY <= minBtn.y + minBtn.h) {
                SDL_MinimizeWindow(window);
            }
            else if (mouseX >= settingsBtn.x && mouseX <= settingsBtn.x + settingsBtn.w &&
                     mouseY >= settingsBtn.y && mouseY <= settingsBtn.y + settingsBtn.h) {
                showSettings = !showSettings;
            }
            else if (mouseX >= tempToggle.x && mouseX <= tempToggle.x + tempToggle.w &&
                     mouseY >= tempToggle.y && mouseY <= tempToggle.y + tempToggle.h) {
                celsius = !celsius;
            }
            else if (mouseY >= 0 && mouseY <= 40 && !isDragging) {
                isDragging = true;
                dragStartX = mouseX;
                dragStartY = mouseY;
            }
        }
        
        if (isDragging && !mousePressed) isDragging = false;
        if (isDragging && mousePressed) {
            int newX, newY;
            SDL_GetWindowPosition(window, &newX, &newY);
            SDL_SetWindowPosition(window, newX + (mouseX - dragStartX), newY + (mouseY - dragStartY));
            dragStartX = mouseX;
            dragStartY = mouseY;
        }
    }
    
    void drawLoadingScreen() {
        drawGradientBackground();
        
        renderText("Fetching Weather Data...", SCREEN_WIDTH/2 - 150, SCREEN_HEIGHT/2 - 20, 
                  {255, 255, 255, 255}, titleFont);
        
        // Animated loading bar
        int barW = 400;
        int barH = 10;
        int barX = SCREEN_WIDTH/2 - barW/2;
        int barY = SCREEN_HEIGHT/2 + 20;
        
        SDL_SetRenderDrawColor(renderer, 80, 80, 100, 255);
        SDL_Rect barBg = {barX, barY, barW, barH};
        SDL_RenderFillRect(renderer, &barBg);
        
        int progress = (SDL_GetTicks() / 20) % barW;
        SDL_SetRenderDrawColor(renderer, 100, 200, 255, 255);
        SDL_Rect barFill = {barX, barY, progress, barH};
        SDL_RenderFillRect(renderer, &barFill);
    }
    
    void drawErrorScreen() {
        drawGradientBackground();
        
        renderText("⚠️ Error", SCREEN_WIDTH/2 - 80, SCREEN_HEIGHT/2 - 60, 
                  {255, 100, 100, 255}, titleFont);
        renderText(errorMessage, SCREEN_WIDTH/2 - 200, SCREEN_HEIGHT/2 - 20, 
                  {255, 255, 255, 255}, mediumFont);
        renderText("Press any key to retry...", SCREEN_WIDTH/2 - 130, SCREEN_HEIGHT/2 + 20, 
                  {200, 200, 200, 255}, smallFont);
    }
    
    void handleEvents() {
        SDL_Event event;
        while (SDL_PollEvent(&event)) {
            if (event.type == SDL_QUIT) {
                running = false;
            }
            else if (event.type == SDL_MOUSEMOTION) {
                mouseX = event.motion.x;
                mouseY = event.motion.y;
            }
            else if (event.type == SDL_MOUSEBUTTONDOWN) {
                mousePressed = true;
            }
            else if (event.type == SDL_MOUSEBUTTONUP) {
                mousePressed = false;
            }
            else if (event.type == SDL_KEYDOWN) {
                if (error) {
                    fetchWeatherData(searchCity);
                }
                else if (inputActive) {
                    if (event.key.keysym.sym == SDLK_RETURN) {
                        if (!inputBuffer.empty()) {
                            fetchWeatherData(inputBuffer);
                            inputBuffer.clear();
                            inputActive = false;
                        }
                    }
                    else if (event.key.keysym.sym == SDLK_BACKSPACE) {
                        if (!inputBuffer.empty()) inputBuffer.pop_back();
                    }
                    else if (event.key.keysym.sym == SDLK_ESCAPE) {
                        inputActive = false;
                        inputBuffer.clear();
                    }
                    else if (event.key.keysym.sym >= 32 && event.key.keysym.sym <= 126) {
                        inputBuffer += (char)event.key.keysym.sym;
                    }
                }
            }
        }
        
        // Update animations
        cloudOffset += 0.01f;
        rainDrop += 0.5f;
    }
    
    void render() {
        if (isLoading) {
            drawLoadingScreen();
        } else if (error) {
            drawErrorScreen();
        } else {
            drawGradientBackground();
            drawTitleBar();
            drawSearchBar();
            drawMainWeather();
            drawTemperatureGraph();
            drawForecast();
        }
        
        SDL_RenderPresent(renderer);
    }
    
    void run() {
        while (running) {
            handleEvents();
            render();
            SDL_Delay(16);
        }
    }
    
    ~WeatherStation() {
        if (titleFont) TTF_CloseFont(titleFont);
        if (largeFont) TTF_CloseFont(largeFont);
        if (mediumFont) TTF_CloseFont(mediumFont);
        if (smallFont) TTF_CloseFont(smallFont);
        if (renderer) SDL_DestroyRenderer(renderer);
        if (window) SDL_DestroyWindow(window);
        TTF_Quit();
        SDL_Quit();
        curl_global_cleanup();
    }
};

int main(int argc, char* argv[]) {
    WeatherStation app;
    if (!app.init()) {
        cout << "Failed to initialize application!" << endl;
        return -1;
    }
    app.run();
    return 0;
}
