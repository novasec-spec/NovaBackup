#include "../include/Wall.h"

Wall::Wall(int x, int y, int w, int h) {
    rect = {x, y, w, h};
}

void Wall::render(SDL_Renderer* renderer, int camX, int camY) {

    SDL_Rect drawRect = {
        rect.x - camX,
        rect.y - camY,
        rect.w,
        rect.h
    };

    SDL_SetRenderDrawColor(renderer, 100, 100, 100, 255);
    SDL_RenderFillRect(renderer, &drawRect);
}
