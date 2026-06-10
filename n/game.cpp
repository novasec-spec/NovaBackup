#include <SDL2/SDL.h>
#include <cmath>
#include <cstdlib>
#include <ctime>
#include <vector>
#include <algorithm>
#include <string>

const int SCREEN_WIDTH = 1024;
const int SCREEN_HEIGHT = 768;

struct Color {
    int r, g, b;
    Color(int r_=0, int g_=0, int b_=0) : r(r_), g(g_), b(b_) {}
};

struct Point3D {
    float x, y, z;
    Point3D(float x_=0, float y_=0, float z_=0) : x(x_), y(y_), z(z_) {}
};

class RacingGame {
private:
    SDL_Window* window;
    SDL_Renderer* renderer;
    bool running;
    bool gameOver;
    bool paused;
    
    // Car properties
    float carX;
    float carYaw;
    float speed;
    float targetSpeed;
    float maxSpeed;
    float acceleration;
    float turnSpeed;
    
    // Score
    int score;
    int highScore;
    float distance;
    
    // Road properties
    float roadCurve;
    float roadOffset;
    float rumble;
    
    // Camera
    float cameraY;
    float cameraTilt;
    
    // World objects
    struct Tree {
        float x, z;
        float scale;
    };
    std::vector<Tree> trees;
    
    struct Building {
        float x, z;
        float width, height;
        Color color;
    };
    std::vector<Building> buildings;
    
    struct Obstacle {
        float x, z;
        float width;
        bool active;
        int type;
    };
    std::vector<Obstacle> obstacles;
    
    // Mouse control
    int mouseX, mouseY;
    bool mousePressed;
    float mouseSensitivity;
    
    // Particles
    struct Particle {
        float x, z;
        float life;
    };
    std::vector<Particle> particles;
    
    // Effects
    float screenShake;
    int scoreFlash;
    int frames;
    
public:
    RacingGame() : running(true), gameOver(false), paused(false),
                   carX(0), carYaw(0), speed(0), targetSpeed(0),
                   maxSpeed(25), acceleration(1.5f), turnSpeed(2.5f),
                   score(0), highScore(0), distance(0),
                   roadCurve(0), roadOffset(0), rumble(0),
                   cameraY(0), cameraTilt(0),
                   mouseX(SCREEN_WIDTH/2), mouseY(SCREEN_HEIGHT/2), 
                   mousePressed(false), mouseSensitivity(0.5f),
                   screenShake(0), scoreFlash(0), frames(0) {
        srand(time(nullptr));
        
        // Generate trees
        for (int i = 0; i < 200; i++) {
            Tree t;
            t.x = (rand() % 2000) - 1000;
            t.z = (rand() % 5000) - 1000;
            t.scale = 0.5f + (rand() % 100) / 100.0f;
            trees.push_back(t);
        }
        
        // Generate buildings
        for (int i = 0; i < 50; i++) {
            Building b;
            b.x = (rand() % 1500) - 750;
            b.z = (rand() % 3000) - 500;
            b.width = 30 + rand() % 50;
            b.height = 40 + rand() % 100;
            b.color = Color(rand() % 100 + 100, rand() % 100 + 100, rand() % 100 + 100);
            buildings.push_back(b);
        }
    }
    
    bool init() {
        if (SDL_Init(SDL_INIT_VIDEO) < 0) return false;
        
        window = SDL_CreateWindow("3D RACING - Arrow Keys or Mouse!", 
            SDL_WINDOWPOS_CENTERED, SDL_WINDOWPOS_CENTERED,
            SCREEN_WIDTH, SCREEN_HEIGHT, SDL_WINDOW_SHOWN);
        if (!window) return false;
        
        renderer = SDL_CreateRenderer(window, -1, SDL_RENDERER_ACCELERATED);
        if (!renderer) return false;
        
        SDL_ShowCursor(SDL_DISABLE);
        resetGame();
        return true;
    }
    
    void resetGame() {
        carX = 0;
        carYaw = 0;
        speed = 0;
        targetSpeed = 0;
        score = 0;
        distance = 0;
        roadCurve = 0;
        roadOffset = 0;
        obstacles.clear();
        particles.clear();
        gameOver = false;
        
        // Create initial obstacles
        for (int i = 0; i < 20; i++) {
            spawnObstacle(500 + i * 200);
        }
    }
    
    void spawnObstacle(float zPos) {
        Obstacle obs;
        obs.x = (rand() % 200) - 100;
        obs.z = zPos;
        obs.width = 25 + rand() % 15;
        obs.active = true;
        obs.type = rand() % 3;
        obstacles.push_back(obs);
    }
    
    void addParticle(float x, float z) {
        Particle p;
        p.x = x;
        p.z = z;
        p.life = 20;
        particles.push_back(p);
    }
    
    void handleEvents() {
        SDL_Event event;
        while (SDL_PollEvent(&event)) {
            if (event.type == SDL_QUIT) {
                running = false;
            }
            else if (event.type == SDL_KEYDOWN) {
                switch(event.key.keysym.sym) {
                    case SDLK_ESCAPE:
                        running = false;
                        break;
                    case SDLK_r:
                        if (gameOver) resetGame();
                        break;
                    case SDLK_p:
                        paused = !paused;
                        break;
                    case SDLK_SPACE:
                        if (!gameOver && !paused && speed > 10) {
                            targetSpeed = std::min(maxSpeed + 5, targetSpeed + 10);
                            addParticle(carX, 0);
                        }
                        break;
                }
            }
            else if (event.type == SDL_MOUSEMOTION) {
                mouseX = event.motion.x;
                mouseY = event.motion.y;
                if (!gameOver && !paused && speed > 0) {
                    float targetX = ((mouseX - SCREEN_WIDTH/2) / (float)SCREEN_WIDTH) * 200;
                    carX += (targetX - carX) * 0.1f;
                    carYaw = -carX / 15;
                }
            }
            else if (event.type == SDL_MOUSEBUTTONDOWN) {
                if (event.button.button == SDL_BUTTON_LEFT) {
                    mousePressed = true;
                }
            }
            else if (event.type == SDL_MOUSEBUTTONUP) {
                if (event.button.button == SDL_BUTTON_LEFT) {
                    mousePressed = false;
                }
            }
        }
        
        if (!gameOver && !paused) {
            const Uint8* state = SDL_GetKeyboardState(NULL);
            
            // Accelerate/Brake
            if (state[SDL_SCANCODE_UP] || state[SDL_SCANCODE_W]) {
                targetSpeed += acceleration;
                if (targetSpeed > maxSpeed) targetSpeed = maxSpeed;
            }
            else if (state[SDL_SCANCODE_DOWN] || state[SDL_SCANCODE_S]) {
                targetSpeed -= acceleration * 1.5f;
                if (targetSpeed < -5) targetSpeed = -5;
            }
            else {
                targetSpeed *= 0.98f;
            }
            
            // Keyboard steering
            float steerAmount = 0;
            if (state[SDL_SCANCODE_LEFT] || state[SDL_SCANCODE_A]) {
                steerAmount = -1;
            }
            else if (state[SDL_SCANCODE_RIGHT] || state[SDL_SCANCODE_D]) {
                steerAmount = 1;
            }
            
            if (steerAmount != 0 && speed != 0) {
                carX += steerAmount * turnSpeed * (speed / maxSpeed);
                carYaw = steerAmount * (speed / maxSpeed) * 30;
            } else {
                carYaw *= 0.95f;
            }
            
            // Update speed
            speed += (targetSpeed - speed) * 0.1f;
            
            // Road boundaries
            float maxX = 120;
            if (carX > maxX) {
                carX = maxX;
                if (speed > 5) screenShake = 5;
            }
            if (carX < -maxX) {
                carX = -maxX;
                if (speed > 5) screenShake = 5;
            }
            
            // Update road curve
            roadCurve = sin(distance * 0.005f) * 30 + cos(distance * 0.003f) * 20;
            roadOffset += (roadCurve - roadOffset) * 0.05f;
            
            // Camera effects
            cameraY = sin(distance * 0.01f) * 3;
            cameraTilt = carYaw * 0.3f;
            
            // Update distance and score
            if (speed > 0) {
                distance += speed * 0.5f;
                score += (int)(speed * 0.5f);
                if (score > highScore) highScore = score;
            }
            
            // Update obstacles
            for (auto& obs : obstacles) {
                obs.z -= speed;
            }
            
            // Remove old obstacles and spawn new ones
            obstacles.erase(std::remove_if(obstacles.begin(), obstacles.end(),
                [](const Obstacle& o) { return o.z < -500; }), obstacles.end());
            
            if (obstacles.size() < 15 && frames % 30 == 0) {
                spawnObstacle(800 + rand() % 500);
            }
            
            // Collision detection
            for (const auto& obs : obstacles) {
                if (fabs(obs.z) < 100 && fabs(carX - obs.x) < 35) {
                    if (speed > 8) {
                        targetSpeed = -10;
                        screenShake = 15;
                        addParticle(carX, 0);
                        score -= 50;
                        if (score < 0) score = 0;
                    } else {
                        gameOver = true;
                    }
                    break;
                }
            }
            
            // Screen shake fade
            if (screenShake > 0) screenShake *= 0.9f;
            if (scoreFlash > 0) scoreFlash--;
            
            // Update particles
            for (auto& p : particles) {
                p.life--;
            }
            particles.erase(std::remove_if(particles.begin(), particles.end(),
                [](const Particle& p) { return p.life <= 0; }), particles.end());
        }
        
        frames++;
    }
    
    void projectPoint(float x, float y, float z, float& screenX, float& screenY, float& scale) {
        float perspective = 500.0f / (z + 300);
        screenX = SCREEN_WIDTH/2 + (x - roadOffset) * perspective;
        screenY = SCREEN_HEIGHT - (y + 100) * perspective + cameraY;
        scale = perspective;
    }
    
    void drawSky() {
        // Gradient sky
        for (int i = 0; i < SCREEN_HEIGHT/2; i++) {
            float t = (float)i / (SCREEN_HEIGHT/2);
            int r = 20 + (int)((40 - 20) * t);
            int g = 40 + (int)((60 - 40) * t);
            int b = 80 + (int)((120 - 80) * t);
            SDL_SetRenderDrawColor(renderer, r, g, b, 255);
            SDL_RenderDrawLine(renderer, 0, i, SCREEN_WIDTH, i);
        }
        
        // Sun
        SDL_SetRenderDrawColor(renderer, 255, 200, 100, 255);
        for (int i = 0; i < 30; i++) {
            SDL_Rect sun = {SCREEN_WIDTH - 100 + i/2, 80 + i/3, 30 - i, 30 - i};
            SDL_RenderFillRect(renderer, &sun);
        }
        
        // Clouds
        SDL_SetRenderDrawColor(renderer, 200, 200, 220, 150);
        for (int i = 0; i < 5; i++) {
            float cloudX = fmod(frames * 0.2f + i * 200, SCREEN_WIDTH + 400) - 200;
            for (int j = 0; j < 3; j++) {
                SDL_Rect cloud = {(int)cloudX + j * 30, 60 + i * 50, 40, 25};
                SDL_RenderFillRect(renderer, &cloud);
            }
        }
    }
    
    void drawEnvironment() {
        float screenX, screenY, scale;
        
        // Draw trees
        for (const auto& tree : trees) {
            float z = tree.z - distance;
            if (z > -200 && z < 800) {
                projectPoint(tree.x, 0, z, screenX, screenY, scale);
                if (screenX > 0 && screenX < SCREEN_WIDTH) {
                    float treeScale = scale * tree.scale;
                    float size = 30 * treeScale;
                    
                    // Tree trunk
                    SDL_SetRenderDrawColor(renderer, 101, 67, 33, 255);
                    SDL_Rect trunk = {(int)(screenX - size/6), (int)(screenY - size), 
                                     (int)(size/3), (int)size};
                    SDL_RenderFillRect(renderer, &trunk);
                    
                    // Tree leaves
                    SDL_SetRenderDrawColor(renderer, 34, 139, 34, 255);
                    for (int i = 0; i < 3; i++) {
                        SDL_Rect leaves = {(int)(screenX - size/3), 
                                          (int)(screenY - size - i * size/3), 
                                          (int)(size * 0.66f), (int)(size/2)};
                        SDL_RenderFillRect(renderer, &leaves);
                    }
                }
            }
        }
        
        // Draw buildings
        for (const auto& building : buildings) {
            float z = building.z - distance;
            if (z > -200 && z < 600) {
                projectPoint(building.x, 0, z, screenX, screenY, scale);
                if (screenX > -100 && screenX < SCREEN_WIDTH + 100) {
                    float width = building.width * scale;
                    float height = building.height * scale;
                    
                    SDL_SetRenderDrawColor(renderer, building.color.r, building.color.g, building.color.b, 255);
                    SDL_Rect buildRect = {(int)(screenX - width/2), 
                                         (int)(screenY - height), 
                                         (int)width, (int)height};
                    SDL_RenderFillRect(renderer, &buildRect);
                    
                    // Windows
                    SDL_SetRenderDrawColor(renderer, 255, 255, 200, 255);
                    for (int w = 0; w < 3; w++) {
                        for (int h = 0; h < 4; h++) {
                            SDL_Rect window = {(int)(screenX - width/4 + w * width/4),
                                              (int)(screenY - height + h * height/5),
                                              (int)(width/6), (int)(height/8)};
                            SDL_RenderFillRect(renderer, &window);
                        }
                    }
                }
            }
        }
    }
    
    void drawRoad() {
        // Draw road segments
        for (int z = -500; z < 800; z += 20) {
            float roadZ = z - distance;
            if (roadZ < -200) continue;
            
            float perspective = 500.0f / (roadZ + 300);
            float roadWidth = 300 * perspective;
            float leftEdge = SCREEN_WIDTH/2 + (carX * 0.3f - roadOffset) * perspective - roadWidth/2;
            float rightEdge = SCREEN_WIDTH/2 + (carX * 0.3f - roadOffset) * perspective + roadWidth/2;
            float y = SCREEN_HEIGHT - (roadZ + 100) * perspective + cameraY;
            
            if (y > SCREEN_HEIGHT) continue;
            
            // Road surface
            int brightness = 100 - (int)(z / 10);
            if (brightness < 30) brightness = 30;
            SDL_SetRenderDrawColor(renderer, brightness, brightness, brightness, 255);
            SDL_Rect roadRect = {(int)leftEdge, (int)y - 10, 
                                (int)(rightEdge - leftEdge), 15};
            SDL_RenderFillRect(renderer, &roadRect);
            
            // Lane markings
            if (z % 40 < 20) {
                float laneX = SCREEN_WIDTH/2 + (carX * 0.3f - roadOffset) * perspective;
                SDL_SetRenderDrawColor(renderer, 255, 255, 255, 255);
                SDL_Rect laneRect = {(int)laneX - 5, (int)y - 8, 10, 10};
                SDL_RenderFillRect(renderer, &laneRect);
            }
            
            // Road edges
            SDL_SetRenderDrawColor(renderer, 255, 255, 0, 255);
            SDL_Rect leftMark = {(int)leftEdge - 5, (int)y - 8, 5, 10};
            SDL_Rect rightMark = {(int)rightEdge, (int)y - 8, 5, 10};
            SDL_RenderFillRect(renderer, &leftMark);
            SDL_RenderFillRect(renderer, &rightMark);
        }
    }
    
    void drawObstacles() {
        float screenX, screenY, scale;
        
        for (const auto& obs : obstacles) {
            float z = obs.z - distance;
            if (z > -100 && z < 500) {
                projectPoint(obs.x, 0, z, screenX, screenY, scale);
                if (screenX > -50 && screenX < SCREEN_WIDTH + 50) {
                    float width = obs.width * scale;
                    float height = 40 * scale;
                    
                    // Obstacle color based on type
                    Color color;
                    switch(obs.type) {
                        case 0: color = Color(255, 0, 0); break;
                        case 1: color = Color(0, 0, 255); break;
                        case 2: color = Color(255, 100, 0); break;
                        default: color = Color(255, 0, 0); break;
                    }
                    
                    SDL_SetRenderDrawColor(renderer, color.r, color.g, color.b, 255);
                    SDL_Rect obsRect = {(int)(screenX - width/2), 
                                       (int)(screenY - height), 
                                       (int)width, (int)height};
                    SDL_RenderFillRect(renderer, &obsRect);
                    
                    // Car details
                    SDL_SetRenderDrawColor(renderer, 255, 255, 255, 255);
                    SDL_Rect windows = {(int)(screenX - width/3), 
                                       (int)(screenY - height + height/4), 
                                       (int)(width * 0.66f), (int)(height/3)};
                    SDL_RenderFillRect(renderer, &windows);
                    
                    // Wheels
                    SDL_SetRenderDrawColor(renderer, 50, 50, 50, 255);
                    SDL_Rect wheel1 = {(int)(screenX - width/2 - 5), 
                                      (int)(screenY - height/3), 8, (int)(height/3)};
                    SDL_Rect wheel2 = {(int)(screenX + width/2 - 3), 
                                      (int)(screenY - height/3), 8, (int)(height/3)};
                    SDL_RenderFillRect(renderer, &wheel1);
                    SDL_RenderFillRect(renderer, &wheel2);
                }
            }
        }
    }
    
    void drawParticles() {
        float screenX, screenY, scale;
        
        for (const auto& p : particles) {
            projectPoint(p.x, 0, p.z - distance, screenX, screenY, scale);
            if (screenX > 0 && screenX < SCREEN_WIDTH) {
                float alpha = p.life / 20;
                SDL_SetRenderDrawColor(renderer, 255, 200, 0, (int)(255 * alpha));
                SDL_Rect particleRect = {(int)screenX - 3, (int)screenY - 3, 6, 6};
                SDL_RenderFillRect(renderer, &particleRect);
            }
        }
    }
    
    void drawPlayerCar() {
        float carScreenX = SCREEN_WIDTH/2 + carX * 1.5f;
        float carScreenY = SCREEN_HEIGHT - 120;
        float carWidth = 50;
        float carHeight = 35;
        
        if (screenShake > 0) {
            carScreenX += (rand() % (int)screenShake) - screenShake/2;
            carScreenY += (rand() % (int)screenShake/2) - screenShake/4;
        }
        
        // Car body
        SDL_SetRenderDrawColor(renderer, 0, 255, 0, 255);
        SDL_Rect carBody = {(int)(carScreenX - carWidth/2 + carYaw), 
                           (int)(carScreenY - carHeight/2), 
                           (int)carWidth, (int)carHeight};
        SDL_RenderFillRect(renderer, &carBody);
        
        // Racing stripe
        SDL_SetRenderDrawColor(renderer, 255, 255, 255, 255);
        SDL_Rect stripe = {(int)(carScreenX - carWidth/4 + carYaw/2), 
                          (int)(carScreenY - carHeight/4), 
                          (int)(carWidth/2), (int)(carHeight/8)};
        SDL_RenderFillRect(renderer, &stripe);
        
        // Windows
        SDL_SetRenderDrawColor(renderer, 100, 200, 255, 255);
        SDL_Rect windows = {(int)(carScreenX - carWidth/3 + carYaw/2), 
                           (int)(carScreenY - carHeight/2 + 5), 
                           (int)(carWidth * 0.66f), (int)(carHeight/3)};
        SDL_RenderFillRect(renderer, &windows);
        
        // Wheels
        SDL_SetRenderDrawColor(renderer, 40, 40, 40, 255);
        SDL_Rect wheelFL = {(int)(carScreenX - carWidth/2 - 5), 
                           (int)(carScreenY - carHeight/3), 12, 15};
        SDL_Rect wheelFR = {(int)(carScreenX + carWidth/2 - 7), 
                           (int)(carScreenY - carHeight/3), 12, 15};
        SDL_Rect wheelBL = {(int)(carScreenX - carWidth/2 - 5), 
                           (int)(carScreenY + carHeight/4), 12, 15};
        SDL_Rect wheelBR = {(int)(carScreenX + carWidth/2 - 7), 
                           (int)(carScreenY + carHeight/4), 12, 15};
        SDL_RenderFillRect(renderer, &wheelFL);
        SDL_RenderFillRect(renderer, &wheelFR);
        SDL_RenderFillRect(renderer, &wheelBL);
        SDL_RenderFillRect(renderer, &wheelBR);
        
        // Headlights
        SDL_SetRenderDrawColor(renderer, 255, 255, 100, 255);
        SDL_Rect lightL = {(int)(carScreenX - carWidth/2), 
                          (int)(carScreenY - carHeight/2), 8, 6};
        SDL_Rect lightR = {(int)(carScreenX + carWidth/2 - 8), 
                          (int)(carScreenY - carHeight/2), 8, 6};
        SDL_RenderFillRect(renderer, &lightL);
        SDL_RenderFillRect(renderer, &lightR);
        
        // Speed trail
        if (speed > 15) {
            SDL_SetRenderDrawColor(renderer, 255, 100, 0, 100);
            for (int i = 0; i < 5; i++) {
                SDL_Rect trail = {(int)(carScreenX - carWidth/2 + i * carWidth/5), 
                                 (int)(carScreenY + carHeight/3), 5, 8};
                SDL_RenderFillRect(renderer, &trail);
            }
        }
    }
    
    void drawUI() {
        // Speedometer background
        SDL_SetRenderDrawColor(renderer, 30, 30, 30, 200);
        SDL_Rect speedBg = {20, 20, 250, 120};
        SDL_RenderFillRect(renderer, &speedBg);
        SDL_RenderDrawRect(renderer, &speedBg);
        
        // Speed dial
        float speedPercent = std::min(1.0f, speed / maxSpeed);
        for (int i = 0; i <= 180; i += 10) {
            float angle = (i - 90) * 3.14159f / 180;
            int x = 145 + (int)(cos(angle) * 80);
            int y = 80 + (int)(sin(angle) * 80);
            if (i / 180.0f < speedPercent) {
                SDL_SetRenderDrawColor(renderer, 0, 255, 0, 255);
            } else {
                SDL_SetRenderDrawColor(renderer, 100, 100, 100, 255);
            }
            SDL_RenderDrawLine(renderer, 145, 80, x, y);
        }
        
        // Speed needle
        float needleAngle = (speedPercent * 180 - 90) * 3.14159f / 180;
        int needleX = 145 + (int)(cos(needleAngle) * 70);
        int needleY = 80 + (int)(sin(needleAngle) * 70);
        SDL_SetRenderDrawColor(renderer, 255, 0, 0, 255);
        SDL_RenderDrawLine(renderer, 145, 80, needleX, needleY);
        
        // Center cap
        SDL_SetRenderDrawColor(renderer, 255, 255, 255, 255);
        SDL_Rect center = {142, 77, 6, 6};
        SDL_RenderFillRect(renderer, &center);
        
        // Score display
        SDL_SetRenderDrawColor(renderer, 255, 215, 0, 255);
        for (int i = 0; i < std::min(score / 100, 50); i++) {
            SDL_Rect scoreBar = {SCREEN_WIDTH - 200 + i * 4, 30, 3, 25};
            SDL_RenderFillRect(renderer, &scoreBar);
        }
        
        // High score
        SDL_SetRenderDrawColor(renderer, 255, 100, 0, 255);
        for (int i = 0; i < std::min(highScore / 100, 40); i++) {
            SDL_Rect highScoreBar = {SCREEN_WIDTH - 200 + i * 4, 65, 3, 15};
            SDL_RenderDrawRect(renderer, &highScoreBar);
        }
        
        // Controls hint
        SDL_SetRenderDrawColor(renderer, 50, 50, 50, 200);
        SDL_Rect hintBox = {SCREEN_WIDTH - 220, SCREEN_HEIGHT - 80, 210, 70};
        SDL_RenderFillRect(renderer, &hintBox);
        SDL_RenderDrawRect(renderer, &hintBox);
        
        // Mouse crosshair
        if (!gameOver && !paused) {
            SDL_SetRenderDrawColor(renderer, 255, 255, 255, 255);
            SDL_RenderDrawLine(renderer, mouseX - 15, mouseY, mouseX - 5, mouseY);
            SDL_RenderDrawLine(renderer, mouseX + 5, mouseY, mouseX + 15, mouseY);
            SDL_RenderDrawLine(renderer, mouseX, mouseY - 15, mouseX, mouseY - 5);
            SDL_RenderDrawLine(renderer, mouseX, mouseY + 5, mouseX, mouseY + 15);
        }
        
        // Game over screen
        if (gameOver) {
            SDL_SetRenderDrawColor(renderer, 0, 0, 0, 200);
            SDL_Rect overlay = {0, 0, SCREEN_WIDTH, SCREEN_HEIGHT};
            SDL_RenderFillRect(renderer, &overlay);
            
            // Game Over text
            for (int i = 0; i < 120; i++) {
                SDL_SetRenderDrawColor(renderer, 255, 0, 0, 255);
                SDL_Rect textPixel = {SCREEN_WIDTH/2 - 120 + i, SCREEN_HEIGHT/2 - 40, 2, 2};
                SDL_RenderFillRect(renderer, &textPixel);
            }
            
            // Final score
            SDL_SetRenderDrawColor(renderer, 255, 215, 0, 255);
            for (int i = 0; i < std::min(score / 5, 200); i++) {
                SDL_Rect finalScore = {SCREEN_WIDTH/2 - 100 + i, SCREEN_HEIGHT/2 + 20, 1, 10};
                SDL_RenderFillRect(renderer, &finalScore);
            }
            
            // Restart instruction
            SDL_SetRenderDrawColor(renderer, 0, 255, 0, 255);
            for (int i = 0; i < 80; i++) {
                SDL_Rect restartRect = {SCREEN_WIDTH/2 - 60 + i, SCREEN_HEIGHT/2 + 60, 2, 5};
                SDL_RenderFillRect(renderer, &restartRect);
            }
        }
        
        // Pause screen
        if (paused && !gameOver) {
            SDL_SetRenderDrawColor(renderer, 0, 0, 0, 200);
            SDL_Rect overlay = {0, 0, SCREEN_WIDTH, SCREEN_HEIGHT};
            SDL_RenderFillRect(renderer, &overlay);
            
            SDL_SetRenderDrawColor(renderer, 255, 255, 255, 255);
            for (int i = 0; i < 60; i++) {
                SDL_Rect pauseRect = {SCREEN_WIDTH/2 - 80 + i, SCREEN_HEIGHT/2, 2, 30};
                SDL_RenderFillRect(renderer, &pauseRect);
            }
        }
    }
    
    void render() {
        // Apply screen shake
        SDL_Rect viewport;
        if (screenShake > 0) {
            int shakeX = (rand() % (int)screenShake) - screenShake/2;
            int shakeY = (rand() % (int)screenShake/2) - screenShake/4;
            viewport = {shakeX, shakeY, SCREEN_WIDTH, SCREEN_HEIGHT};
        } else {
            viewport = {0, 0, SCREEN_WIDTH, SCREEN_HEIGHT};
        }
        SDL_RenderSetViewport(renderer, &viewport);
        
        // Draw everything
        drawSky();
        drawEnvironment();
        drawRoad();
        drawObstacles();
        drawParticles();
        drawPlayerCar();
        drawUI();
        
        SDL_RenderPresent(renderer);
    }
    
    void run() {
        const int TARGET_FPS = 60;
        const int FRAME_DELAY = 1000 / TARGET_FPS;
        
        Uint32 frameStart;
        int frameTime;
        
        while (running) {
            frameStart = SDL_GetTicks();
            handleEvents();
            render();
            
            frameTime = SDL_GetTicks() - frameStart;
            if (FRAME_DELAY > frameTime) {
                SDL_Delay(FRAME_DELAY - frameTime);
            }
        }
    }
    
    ~RacingGame() {
        if (renderer) SDL_DestroyRenderer(renderer);
        if (window) SDL_DestroyWindow(window);
        SDL_Quit();
    }
};

int main(int argc, char* argv[]) {
    RacingGame game;
    if (!game.init()) return -1;
    game.run();
    return 0;
}
