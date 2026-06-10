#include <SDL2/SDL.h>
#include <cstdlib>
#include <ctime>
#include <vector>
#include <algorithm>

const int SCREEN_WIDTH = 800;
const int SCREEN_HEIGHT = 600;
const int PLAYER_SIZE = 40;
const int BULLET_SIZE = 5;
const int ENEMY_SIZE = 30;

struct GameObject {
    float x, y;
    int width, height;
    bool active;
    
    SDL_Rect getRect() const {
        return {(int)x, (int)y, width, height};
    }
};

class Game {
private:
    SDL_Window* window;
    SDL_Renderer* renderer;
    bool running;
    
    GameObject player;
    std::vector<GameObject> bullets;
    std::vector<GameObject> enemies;
    
    int score;
    int enemySpawnCounter;
    
public:
    Game() : window(nullptr), renderer(nullptr), running(true), score(0), enemySpawnCounter(0) {
        srand(time(nullptr));
    }
    
    bool init() {
        if (SDL_Init(SDL_INIT_VIDEO) < 0) return false;
        
        window = SDL_CreateWindow("Space Shooter", 
            SDL_WINDOWPOS_CENTERED, SDL_WINDOWPOS_CENTERED,
            SCREEN_WIDTH, SCREEN_HEIGHT, SDL_WINDOW_SHOWN);
        if (!window) return false;
        
        renderer = SDL_CreateRenderer(window, -1, SDL_RENDERER_ACCELERATED);
        if (!renderer) return false;
        
        player = {SCREEN_WIDTH/2 - PLAYER_SIZE/2, 
                  SCREEN_HEIGHT - 60, 
                  PLAYER_SIZE, PLAYER_SIZE, true};
        
        return true;
    }
    
    void handleEvents() {
        SDL_Event event;
        while (SDL_PollEvent(&event)) {
            if (event.type == SDL_QUIT) {
                running = false;
            }
            else if (event.type == SDL_KEYDOWN) {
                if (event.key.keysym.sym == SDLK_SPACE) {
                    shoot();
                }
                else if (event.key.keysym.sym == SDLK_ESCAPE) {
                    running = false;
                }
            }
        }
        
        const Uint8* state = SDL_GetKeyboardState(NULL);
        if (state[SDL_SCANCODE_LEFT] && player.x > 0) {
            player.x -= 8;
        }
        if (state[SDL_SCANCODE_RIGHT] && player.x < SCREEN_WIDTH - PLAYER_SIZE) {
            player.x += 8;
        }
        if (state[SDL_SCANCODE_UP] && player.y > 0) {
            player.y -= 5;
        }
        if (state[SDL_SCANCODE_DOWN] && player.y < SCREEN_HEIGHT - PLAYER_SIZE) {
            player.y += 5;
        }
    }
    
    void shoot() {
        bullets.push_back({player.x + PLAYER_SIZE/2 - BULLET_SIZE/2,
                          player.y - 10,
                          BULLET_SIZE, BULLET_SIZE, true});
    }
    
    void spawnEnemy() {
        int x = rand() % (SCREEN_WIDTH - ENEMY_SIZE);
        enemies.push_back({(float)x, -ENEMY_SIZE, ENEMY_SIZE, ENEMY_SIZE, true});
    }
    
    void update() {
        for (auto& bullet : bullets) {
            bullet.y -= 10;
            if (bullet.y + bullet.height < 0 || bullet.y > SCREEN_HEIGHT) {
                bullet.active = false;
            }
        }
        
        for (auto& enemy : enemies) {
            enemy.y += 3;
            if (enemy.y > SCREEN_HEIGHT) {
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
                }
            }
        }
        
        SDL_Rect playerRect = player.getRect();
        for (auto& enemy : enemies) {
            if (!enemy.active) continue;
            
            SDL_Rect enemyRect = enemy.getRect();
            if (SDL_HasIntersection(&playerRect, &enemyRect)) {
                running = false;
            }
        }
        
        bullets.erase(std::remove_if(bullets.begin(), bullets.end(),
            [](const GameObject& obj) { return !obj.active; }), bullets.end());
        enemies.erase(std::remove_if(enemies.begin(), enemies.end(),
            [](const GameObject& obj) { return !obj.active; }), enemies.end());
        
        enemySpawnCounter++;
        if (enemySpawnCounter > 30) {
            enemySpawnCounter = 0;
            spawnEnemy();
        }
    }
    
    void render() {
        SDL_SetRenderDrawColor(renderer, 0, 0, 0, 255);
        SDL_RenderClear(renderer);
        
        // Draw player (green)
        SDL_SetRenderDrawColor(renderer, 0, 255, 0, 255);
        SDL_Rect playerRect = player.getRect();
        SDL_RenderFillRect(renderer, &playerRect);
        
        // Draw bullets (red)
        SDL_SetRenderDrawColor(renderer, 255, 0, 0, 255);
        for (const auto& bullet : bullets) {
            SDL_Rect bulletRect = bullet.getRect();
            SDL_RenderFillRect(renderer, &bulletRect);
        }
        
        // Draw enemies (blue)
        SDL_SetRenderDrawColor(renderer, 0, 0, 255, 255);
        for (const auto& enemy : enemies) {
            SDL_Rect enemyRect = enemy.getRect();
            SDL_RenderFillRect(renderer, &enemyRect);
        }
        
        // Display score using simple rectangles (as numbers)
        SDL_SetRenderDrawColor(renderer, 255, 255, 255, 255);
        
        // Draw score as text using rectangles (simple visualization)
        int digitWidth = 15;
        int digitHeight = 25;
        int tempScore = score;
        int xOffset = 20;
        
        // Show "Score:" text
        for (int i = 0; i < 6; i++) {
            SDL_Rect dummy = {xOffset + i * 8, 15, 4, 20};
            SDL_RenderFillRect(renderer, &dummy);
        }
        
        // Show score value as simple bars
        int scoreBars = (score / 10) % 20; // Limit to 20 bars
        for (int i = 0; i < scoreBars; i++) {
            SDL_Rect bar = {xOffset + 80 + i * 5, 20, 3, 15};
            SDL_RenderFillRect(renderer, &bar);
        }
        
        SDL_RenderPresent(renderer);
    }
    
    void run() {
        const int FPS = 60;
        const int frameDelay = 1000 / FPS;
        
        Uint32 frameStart;
        int frameTime;
        
        while (running) {
            frameStart = SDL_GetTicks();
            
            handleEvents();
            update();
            render();
            
            frameTime = SDL_GetTicks() - frameStart;
            if (frameDelay > frameTime) {
                SDL_Delay(frameDelay - frameTime);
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
    
    if (!game.init()) {
        SDL_Log("Failed to initialize game!");
        return -1;
    }
    
    game.run();
    
    return 0;
}
