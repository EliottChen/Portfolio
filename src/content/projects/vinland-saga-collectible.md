---
title: "Vinland Saga inspired collectible"
section: personal
order: 2
summary: "Simple VFX made on the theme of Vinland Saga."
# duration: "12 hours on a weekend"
engine: "Unreal Engine 5"
tools: "Niagara Particle System, Blueprint"
cover: ./covers/vinland-saga-collectible.jpg
coverVideo: /videos/vinland-saga-collectible.mp4
---



## you can see below the complete making off.

https://www.youtube.com/watch?v=e-JIPq4WoM8
A Vinland Saga inspired collectible with invincibility effect, made in UE5.7

## What I did & Learned

- Learned the Niagara system.
- Material creation practice.
- Learned Post Process
- Frame by Frame animation
- Unreal Modeling tools

![vinland saga cover](./images/vinland-saga-vfx.jpg)
## How it was made
### Black hole

:::split

The black hole is a material placed on a sphere with reversed normals, so the camera only sees the inside of it.
After that, the little embers are made with a niagara particle system is placed in the center of the sphere
And a simple mesh with a dagger from the anime/manga is also placed in the center, the rotation of the dagger is handled in blueprint, alongside with the collision detection with the player character.

![Side view of a camera looking at a sphere. With normals facing out, the line of sight stops on the near side and the dagger inside is hidden. With reversed normals, the near side is culled, so the camera sees the dagger and the far inner side](./images/vinland-saga-collectible/reversed-normals.svg "Backface culling, seen from the side")

:::

### Invincibility effect

When the player touches the collectible, it calls a function in the player character, which starts the player's own animations. The collectible then disables itself: collisions, rendering and everything else.

On the player side, the function caches the initial speed of the character, then applies the invincible speed. It also turns on two things:

- An overlay material on the character, with an opacity between 0 and 1.
- A post process, which adds grain and a vignette to the screen.

A timeline in Blueprint drives the opacity of the overlay, the amount of grain and the opacity of the vignette. Each one follows its own sine wave, so the three parts pulse independently.

Once the effect is over, everything is turned off.
