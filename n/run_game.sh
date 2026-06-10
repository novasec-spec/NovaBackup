#!/bin/bash

# Fix for Termux X11 keyboard
export DISPLAY=:0
export SDL_VIDEO_X11_NET_WM_BYPASS_COMPOSITOR=1
export SDL_VIDEO_X11_XKBDEFAULT=1
export SDL_VIDEO_X11_XINPUT=1
export SDL_VIDEO_GL_DRIVER="/data/data/com.termux/files/usr/lib/libGL.so"

# Run the game
./game
