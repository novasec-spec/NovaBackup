#include <SDL2/SDL.h>
#include "../include/Player.h"

int main() {

    SDL_Init(SDL_INIT_VIDEO);

    SDL_Window* window =
        SDL_CreateWindow(
            "NovaSec",
            SDL_WINDOWPOS_CENTERED,
            SDL_WINDOWPOS_CENTERED,
            1280,
            720,
            SDL_WINDOW_SHOWN
        );

    SDL_Renderer* renderer =
        SDL_CreateRenderer(
            window,
            -1,
            SDL_RENDERER_ACCELERATED
        );

    Player player;

    bool running = true;
    SDL_Event event;

    while(running) {

        while(SDL_PollEvent(&event)) {

            if(event.type == SDL_QUIT)
                running = false;
        }

        const Uint8* state =
            SDL_GetKeyboardState(NULL);

        player.handleInput(state);

        SDL_SetRenderDrawColor(
            renderer,
            15,
            15,
            25,
            255
        );

        SDL_RenderClear(renderer);

        player.render(renderer);

        SDL_RenderPresent(renderer);

        SDL_Delay(16);
    }

    SDL_DestroyRenderer(renderer);
    SDL_DestroyWindow(window);
    SDL_Quit();

    return 0;
}
