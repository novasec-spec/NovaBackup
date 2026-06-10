#include <SDL2/SDL.h>
#include <vector>
#include "../include/Wall.h"
const int WORLD_WIDTH = 3000;
const int WORLD_HEIGHT = 3000;
int camX = 0;
int camY = 0;
int oldX = player.x;
int oldY = player.y;

player.handleInput(state);

SDL_Rect playerRect = player.getRect();

for(auto &wall : walls) {

    if(SDL_HasIntersection(
        &playerRect,
        &wall.rect))
    {
        player.x = oldX;
        player.y = oldY;
    }
}
camX = player.x - 640;
camY = player.y - 360;

if(camX < 0) camX = 0;
if(camY < 0) camY = 0;

int main() {
    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window* window = SDL_CreateWindow(
        "Nova Game",
        SDL_WINDOWPOS_CENTERED,
        SDL_WINDOWPOS_CENTERED,
        800,
        600,
        SDL_WINDOW_SHOWN
    );


std::vector<Wall> walls;

walls.push_back(Wall(300, 100, 300, 50));
walls.push_back(Wall(600, 300, 50, 300));
walls.push_back(Wall(900, 500, 400, 50));

    SDL_Renderer* renderer = SDL_CreateRenderer(
        window,
        -1,
        SDL_RENDERER_ACCELERATED
    );

    bool running = true;
    SDL_Event event;

    int x = 100;
    int y = 100;

    while (running) {

        while (SDL_PollEvent(&event)) {

            if (event.type == SDL_QUIT)
                running = false;

            if (event.type == SDL_KEYDOWN) {

                switch(event.key.keysym.sym) {
                    case SDLK_w:
                        y -= 10;
                        break;

                    case SDLK_s:
                        y += 10;
                        break;

                    case SDLK_a:
                        x -= 10;
                        break;

                    case SDLK_d:
                        x += 10;
                        break;
                }
            }
        }

        SDL_SetRenderDrawColor(renderer, 20, 20, 20, 255);
        SDL_RenderClear(renderer);

        SDL_Rect player = {x, y, 50, 50};

        SDL_SetRenderDrawColor(renderer, 0, 255, 0, 255);
        SDL_RenderFillRect(renderer, &player);

        SDL_RenderPresent(renderer);
    }

    SDL_DestroyRenderer(renderer);
    SDL_DestroyWindow(window);
    SDL_Quit();

    return 0;
}
