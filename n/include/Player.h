#ifndef PLAYER_H
#define PLAYER_H

#include <SDL2/SDL.h>

class Player {
public:
    int x;
    int y;
    int speed;

    Player();

    void handleInput(const Uint8* state);

    void render(SDL_Renderer* renderer);
};
SDL_Rect getRect();
#endif
