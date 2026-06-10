#ifndef WALL_H
#define WALL_H

#include <SDL2/SDL.h>

class Wall {
public:
    SDL_Rect rect;

    Wall(int x, int y, int w, int h);
    void render(SDL_Renderer* renderer, int camX, int camY);
};

#endif
