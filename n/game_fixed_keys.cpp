#include <SDL2/SDL.h>
#include <cstdlib>
#include <ctime>
#include <vector>
#include <algorithm>
#include <iostream>

const int SCREEN_WIDTH = 800;
const int SCREEN_HEIGHT = 600;
const int PLAYER_SIZE = 40;
const int BULLET_SIZE = 5;
const int ENEMY_SIZE = 35;

struct GameObject {
    float x, y;
    int width, height;
    bool active;
    float speed;
    
    SDL_Rect getRect() const {
        SDL_Rect rect = {(int)x, (int)y, width, height};
        return rect;
    }
    
    GameObject() : x(0), y(0), width(0), height(0), active(true), speed(3.0f) {}
    
    GameObject(float x_, float y_, int w, int h, bool a, float s = 3.0f) 
        : x(x_), y(y_), width(w), height(h), active(a), speed(s) {}
};

class Game {
private:
    SDL_Window* window;
    SDL_Renderer* renderer;
    bool running;
    bool gameOver;
    
    GameObject player;
    std::vector<GameObject> bullets;
    std::vector<GameObject> enemies;
    
    int score;
    int highScore;
    int enemySpawnCounter;
    int frames;
    int playerLives;
    int invincibleFrames;
    
    // Touch control positions
    int touchLeftX, touchRightX;
    bool touchActive;
    
public:
    Game() : window(nullptr), renderer(nullptr), running(true), gameOver(false), 
             score(0), highScore(0), enemySpawnCounter(0), frames(0), 
             playerLives(3), invincibleFrames(0), touchActive(false) {
        srand(time(nullptr));
    }
    
    bool init() {
        if (SDL_Init(SDL_INIT_VIDEO) < 0) {
            return false;
        }
        
        window = SDL_CreateWindow("SPACE SHOOTER - Touch Left Side to Move, Right Side to Shoot", 
            SDL_WINDOWPOS_CENTERED, SDL_WINDOWPOS_CENTERED,
            SCREEN_WIDTH, SCREEN_HEIGHT, SDL_WINDOW_SHOWN);
        if (!window) return false;
        
        renderer = SDL_CreateRenderer(window, -1, SDL_RENDERER_ACCELERATED | SDL_RENDERER_PRESENTVSYNC);
        if (!renderer) return false;
        
        touchLeftX = SCREEN_WIDTH / 2;
        touchRightX = SCREEN_WIDTH;
        
        resetGame();
        return true;
    }
    
    void resetGame() {
        player = GameObject(SCREEN_WIDTH/2 - PLAYER_SIZE/2, 
                  SCREEN_HEIGHT - 80, 
                  PLAYER_SIZE, PLAYER_SIZE, true);
        bullets.clear();
        enemies.clear();
        score = 0;
        playerLives = 3;
        invincibleFrames = 0;
        gameOver = false;
        enemySpawnCounter = 0;
    }
    
    void handleEvents() {
        SDL_Event event;
        while (SDL_PollEvent(&event)) {
            if (event.type == SDL_QUIT) {
                running = false;
            }
            else if (event.type == SDL_KEYDOWN) {
                // Log key presses for debugging
                std::cout << "Key pressed: " << (int)event.key.keysym.sym << std::endl;
                
                switch(event.key.keysym.sym) {
                    case SDLK_SPACE:
                        if (!gameOver) shoot();
                        break;
                    case SDLK_ESCAPE:
                        running = false;
                        break;
                    case SDLK_r:
                        if (gameOver) resetGame();
                        break;
                    case SDLK_RETURN:
                        if (gameOver) resetGame();
                        break;
                    // Arrow keys with direct mapping
                    case SDLK_LEFT:
                        if (!gameOver) player.x -= 20;
                        break;
                    case SDLK_RIGHT:
                        if (!gameOver) player.x += 20;
                        break;
                    case SDLK_UP:
                        if (!gameOver) player.y -= 15;
                        break;
                    case SDLK_DOWN:
                        if (!gameOver) player.y += 15;
                        break;
                    // Alternative keys
                    case SDLK_h:
                        if (!gameOver) player.x -= 20;
                        break;
                    case SDLK_l:
                        if (!gameOver) player.x += 20;
                        break;
                    case SDLK_k:
                        if (!gameOver) player.y -= 15;
                        break;
                    case SDLK_j:
                        if (!gameOver) player.y += 15;
                        break;
                }
                
                // Clamp player position
                if (player.x < 0) player.x = 0;
                if (player.x > SCREEN_WIDTH - PLAYER_SIZE) player.x = SCREEN_WIDTH - PLAYER_SIZE;
                if (player.y < 0) player.y = 0;
                if (player.y > SCREEN_HEIGHT - PLAYER_SIZE) player.y = SCREEN_HEIGHT - PLAYER_SIZE;
            }
            else if (event.type == SDL_KEYUP) {
                // No continuous movement needed with direct mapping
            }
            // Touch controls for mobile
            else if (event.type == SDL_FINGERMOTION || event.type == SDL_FINGERDOWN) {
                float touchX = event.tfinger.x * SCREEN_WIDTH;
                float touchY = event.tfinger.y * SCREEN_HEIGHT;
                
                if (!gameOver) {
                    if (touchX < SCREEN_WIDTH / 2) {
                        // Left side - move to touch position
                        player.x = touchX - PLAYER_SIZE/2;
                        player.y = touchY - PLAYER_SIZE/2;
                        
                        // Clamp position
                        if (player.x < 0) player.x = 0;
                        if (player.x > SCREEN_WIDTH - PLAYER_SIZE) player.x = SCREEN_WIDTH - PLAYER_SIZE;
                        if (player.y < 0) player.y = 0;
                        if (player.y > SCREEN_HEIGHT - PLAYER_SIZE) player.y = SCREEN_HEIGHT - PLAYER_SIZE;
                    }
                }
            }
            else if (event.type == SDL_FINGERUP) {
                if (!gameOver && !touchActive) {
                    float touchX = event.tfinger.x * SCREEN_WIDTH;
                    if (touchX > SCREEN_WIDTH / 2) {
                        shoot(); // Right side - shoot
                    }
                }
                touchActive = false;
            }
        }
        
        // Continuous keyboard movement using key states
        if (!gameOver) {
            const Uint8* state = SDL_GetKeyboardState(NULL);
            bool moved = false;
            
            if (state[SDL_SCANCODE_LEFT] || state[SDL_SCANCODE_H]) {
                player.x -= 7;
                moved = true;
            }
            if (state[SDL_SCANCODE_RIGHT] || state[SDL_SCANCODE_L]) {
                player.x += 7;
                moved = true;
            }
            if (state[SDL_SCANCODE_UP] || state[SDL_SCANCODE_K]) {
                player.y -= 5;
                moved = true;
            }
            if (state[SDL_SCANCODE_DOWN] || state[SDL_SCANCODE_J]) {
                player.y += 5;
                moved = true;
            }
            
            if (moved) {
                if (player.x < 0) player.x = 0;
                if (player.x > SCREEN_WIDTH - PLAYER_SIZE) player.x = SCREEN_WIDTH - PLAYER_SIZE;
                if (player.y < 0) player.y = 0;
                if (player.y > SCREEN_HEIGHT - PLAYER_SIZE) player.y = SCREEN_HEIGHT - PLAYER_SIZE;
            }
        }
    }
    
    void shoot() {
        bullets.push_back(GameObject(player.x + PLAYER_SIZE/2 - BULLET_SIZE/2,
                          player.y - 10,
                          BULLET_SIZE, BULLET_SIZE, true, -12.0f));
    }
    
    void spawnEnemy() {
        int enemyType = rand() % 3;
        int enemyWidth, enemyHeight;
        float enemySpeed;
        
        switch(enemyType) {
            case 0:
                enemyWidth = ENEMY_SIZE;
                enemyHeight = ENEMY_SIZE;
                enemySpeed = 3.0f;
                break;
            case 1:
                enemyWidth = ENEMY_SIZE - 10;
                enemyHeight = ENEMY_SIZE - 10;
                enemySpeed = 5.0f;
                break;
            default:
                enemyWidth = ENEMY_SIZE + 10;
                enemyHeight = ENEMY_SIZE + 10;
                enemySpeed = 2.0f;
                break;
        }
        
        int x = rand() % (SCREEN_WIDTH - enemyWidth);
        enemies.push_back(GameObject((float)x, -enemyHeight, enemyWidth, enemyHeight, true, enemySpeed));
    }
    
    void update() {
        if (gameOver) return;
        
        if (invincibleFrames > 0) {
            invincibleFrames--;
        }
        
        for (auto& bullet : bullets) {
            bullet.y += bullet.speed;
            if (bullet.y + bullet.height < 0 || bullet.y > SCREEN_HEIGHT) {
                bullet.active = false;
            }
        }
        
        for (auto& enemy : enemies) {
            enemy.y += enemy.speed;
            if (enemy.y > SCREEN_HEIGHT + 100) {
                enemy.active = false;
            }
        }
        
        for (auto& bullet : bullets) {
            if (!bullet.active) continue;
            
            for (auto& enemy : enemies) {
                if (!enemy.active) continue;
                
                SDL_Rect bulletRect = bullet.getRect();
                SDL_Rect enemyRect = enemy.getRect();
                
                if (SDL_HasIntersection(&bulletRect, &enemyRect)) {
                    bullet.active = false;
                    enemy.active = false;
                    score += 10;
                    if (score > highScore) highScore = score;
                }
            }
        }
        
        if (invincibleFrames == 0) {
            SDL_Rect playerRect = player.getRect();
            for (auto& enemy : enemies) {
                if (!enemy.active) continue;
                
                SDL_Rect enemyRect = enemy.getRect();
                if (SDL_HasIntersection(&playerRect, &enemyRect)) {
                    playerLives--;
                    invincibleFrames = 60;
                    enemy.active = false;
                    if (playerLives <= 0) gameOver = true;
                    break;
                }
            }
        }
        
        bullets.erase(std::remove_if(bullets.begin(), bullets.end(),
            [](const GameObject& obj) { return !obj.active; }), bullets.end());
        enemies.erase(std::remove_if(enemies.begin(), enemies.end(),
            [](const GameObject& obj) { return !obj.active; }), enemies.end());
        
        enemySpawnCounter++;
        int spawnDelay = std::max(20, 50 - (score / 200));
        if (enemySpawnCounter > spawnDelay) {
            enemySpawnCounter = 0;
            spawnEnemy();
        }
    }
    
    void render() {
        SDL_SetRenderDrawColor(renderer, 10, 10, 20, 255);
        SDL_RenderClear(renderer);
        
        // Stars
        SDL_SetRenderDrawColor(renderer, 255, 255, 255, 255);
        for (int i = 0; i < 100; i++) {
            int starX = (i * 131) % SCREEN_WIDTH;
            int starY = (frames + i * 73) % SCREEN_HEIGHT;
            SDL_RenderDrawPoint(renderer, starX, starY);
        }
        
        // Player
        if (invincibleFrames > 0 && (frames % 4) < 2) {
            SDL_SetRenderDrawColor(renderer, 100, 100, 100, 255);
        } else {
            SDL_SetRenderDrawColor(renderer, 0, 255, 0, 255);
        }
        SDL_Rect playerRect = player.getRect();
        SDL_RenderFillRect(renderer, &playerRect);
        
        // Bullets
        SDL_SetRenderDrawColor(renderer, 255, 255, 0, 255);
        for (const auto& bullet : bullets) {
            SDL_Rect bulletRect = bullet.getRect();
            SDL_RenderFillRect(renderer, &bulletRect);
        }
        
        // Enemies
        for (const auto& enemy : enemies) {
            if (enemy.width < ENEMY_SIZE) {
                SDL_SetRenderDrawColor(renderer, 255, 100, 0, 255);
            } else if (enemy.width > ENEMY_SIZE) {
                SDL_SetRenderDrawColor(renderer, 139, 0, 139, 255);
            } else {
                SDL_SetRenderDrawColor(renderer, 255, 0, 0, 255);
            }
            SDL_Rect enemyRect = enemy.getRect();
            SDL_RenderFillRect(renderer, &enemyRect);
        }
        
        // UI
        SDL_SetRenderDrawColor(renderer, 255, 255, 255, 255);
        int scoreBars = std::min(score / 10, 50);
        for (int i = 0; i < scoreBars; i++) {
            SDL_Rect scoreBar = {10 + i * 5, 10, 3, 20};
            SDL_RenderFillRect(renderer, &scoreBar);
        }
        
        // Controls hint
        SDL_SetRenderDrawColor(renderer, 150, 150, 150, 255);
        SDL_Rect controlsHint = {SCREEN_WIDTH - 200, SCREEN_HEIGHT - 30, 190, 25};
        SDL_RenderDrawRect(renderer, &controlsHint);
        
        if (gameOver) {
            SDL_SetRenderDrawColor(renderer, 0, 0, 0, 200);
            SDL_Rect overlay = {0, 0, SCREEN_WIDTH, SCREEN_HEIGHT};
            SDL_RenderFillRect(renderer, &overlay);
            
            SDL_SetRenderDrawColor(renderer, 255, 0, 0, 255);
            for (int i = 0; i < 80; i++) {
                SDL_Rect textPixel = {SCREEN_WIDTH/2 - 100 + i, SCREEN_HEIGHT/2 - 20, 2, 2};
                SDL_RenderFillRect(renderer, &textPixel);
            }
            
            SDL_SetRenderDrawColor(renderer, 0, 255, 0, 255);
            for (int i = 0; i < 120; i++) {
                SDL_Rect restartRect = {SCREEN_WIDTH/2 - 60 + i, SCREEN_HEIGHT/2 + 60, 1, 5};
                SDL_RenderFillRect(renderer, &restartRect);
            }
        }
        
        // Touch zones indicator
        SDL_SetRenderDrawColor(renderer, 255, 255, 255, 50);
        SDL_RenderDrawLine(renderer, SCREEN_WIDTH/2, 0, SCREEN_WIDTH/2, SCREEN_HEIGHT);
        
        SDL_RenderPresent(renderer);
        frames++;
    }
    
    void run() {
        const int TARGET_FPS = 60;
        const int FRAME_DELAY = 1000 / TARGET_FPS;
        
        Uint32 frameStart;
        int frameTime;
        
        while (running) {
            frameStart = SDL_GetTicks();
            handleEvents();
            update();
            render();
            
            frameTime = SDL_GetTicks() - frameStart;
            if (FRAME_DELAY > frameTime) {
                SDL_Delay(FRAME_DELAY - frameTime);
            }
        }
    }
    
    ~Game() {
        if (renderer) SDL_DestroyRenderer(renderer);
        if (window) SDL_DestroyWindow(window);
        SDL_Quit();
    }
};

int main(int argc, char* argv[]) {
    Game game;
    if (!game.init()) return -1;
    game.run();
    return 0;
}
