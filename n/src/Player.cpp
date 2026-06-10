#include "../include/Player.h"

Player::Player() {
    x = 100;
    y = 100;
    speed = 5;
}

void Player::handleInput(const Uint8* state) {

    if(state[SDL_SCANCODE_W])
        y -= speed;

    if(state[SDL_SCANCODE_S])
        y += speed;

    if(state[SDL_SCANCODE_A])
        x -= speed;

    if(state[SDL_SCANCODE_D])
        x += speed;
}

void Player::render(SDL_Renderer* renderer) {

SDL_Rect Player::getRect() {
    return {x, y, 40, 40};
}
    SDL_SetRenderDrawColor(
        renderer,
        0,
        255,
        255,
        255
    );

    SDL_RenderFillRect(renderer, &rect);
}
