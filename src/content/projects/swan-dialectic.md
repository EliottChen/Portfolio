---
title: "Swan Dialectic"
section: personal
order: 1
summary: "A dialogue scripting language with its own C++ compiler, and the Unreal Engine plugin that plays it."
genre: "Tool, Unreal Engine plugin"
year: 2026
engine: "Unreal Engine 5.7"
tools: "C++20, Blueprint, CMake, Git, Claude Code"
role: "Solo: language design, compiler, tools"
cover: ./covers/swan-dialectic.jpg
coverVideo: /videos/swan-dialectic.mp4
---

## In short

I designed **Swan**, a small language that lets writers script game dialogue and its rhythm in a plain text file. I then built what runs it: a compiler in standard C++ and **Dialectic**, a plugin for Unreal Engine 5.7.

- **For writers:** pauses, speed changes and sudden reveals are written inside the line, as in a play.
- **For designers:** drag a script into Unreal, add one component to an actor, and build the UI in Blueprint.
- **For programmers:** the compiler has no engine dependency. The same code runs in a console app and in Unreal.

![Two characters talking in a dialogue scene running in Unreal Engine](./images/swan-dialectic/scene.jpg "A test scene in Unreal. Characters and artwork come from the Fire Emblem series.")

It is a working first version. Lines, characters, chapters, jumps and text rhythm work. Player choices and variables are next.

## Writing in Swan

:::split

In *Breath of the Wild*, text slows down, stops and jumps with the emotion of the character. I wanted that control to belong to the writer.

Guessing the rhythm from punctuation is fragile, because punctuation changes from one language to another. In Swan, the rhythm is explicit, and a translator can move a pause along with the words it belongs to.

A line is just `character : text`. A name only counts as a speaker if it was declared, so writers can use colons freely.

![Typing a Swan script in a code editor](/videos/swan-dialectic-writing.mp4 "Writing a script in VS Code, sped up")

:::

```text
define FirstChapter = "intro"
define character r = "Robin"

chapter "intro" {
    r : Did you hear that?<pause 0.5> Stay close.
    <jump "ambush">
}

chapter "ambush" {
    r : <speed 0.3>Too late...<pause 1><skip> RUN!<endskip>
    The torches go out.
}
```

- `<pause 0.5>` holds the text for half a second.
- `<speed 0.3>` slows the typing down until the end of the line.
- `<skip>` shows everything up to `<endskip>` at once, to make a word snap.
- A line without a speaker belongs to the narrator.

I tested the syntax with a programmer and a sound designer. In about 10 minutes, their scene was playing in the console. They picked up the line syntax right away. Their mistakes came from the spaces around tags: people type them as they would around words, and those spaces end up on screen. Cleaning them up in the compiler is on my list.

## Under the hood

![Diagram: a script goes through the lexer and parser to become a program, saved as a binary file and run by a virtual machine in each engine](./images/swan-dialectic/architecture.svg "From script to screen")

### Why bytecode

I compared two designs: walking a syntax tree, or compiling to bytecode for a small virtual machine. A dialogue spends its time waiting for the player, so I chose for portability.

With a tree, each engine that uses another language needs its own parser, tree and runner. With bytecode, the script is compiled once, and each engine only needs a file reader and a small loop. The price is an instruction set and a binary format to design.

### A lexer with two modes

In dialogue, almost every character is text. In a tag, `pause` is a keyword and `0.5` is a number. The lexer switches between a text mode and a code mode, so writers never have to escape their punctuation.

### One pass, no tree

The parser emits instructions as it reads. A jump can target a chapter that comes later in the file, so the parser writes a placeholder, remembers it, and fixes it once every chapter is known. This is called backpatching:

```cpp
// Backpatch: every chapter is known now
for (const PendingJump& lJump : m_pendingJumps){
    auto it = m_chapters.find(lJump.chapter);
    if (it == m_chapters.end()){
        Error("unknown chapter '" + lJump.chapter + "' in <jump>");
        continue;
    }
    m_program.instructions[lJump.instruction] = MakeJump(static_cast<std::uint32_t>(it->second));
}
```

The script above compiles to this program. Instruction 3 is the patched jump:

```text
---- 12 instructions, entry 0 ----
   0  Say        [1] #0
   1  WaitInput
   2  Clear
   3  Jump       -> 5
   4  End
   5  Say        [1] #1
   6  WaitInput
   7  Clear
   8  Say        [0] #2
   9  WaitInput
  10  Clear
  11  End
```

`[1]` is the speaker and `#0` the line in the text table. Six instructions are enough: `Say`, `Jump`, `WaitInput`, `Clear`, `End` and `Speed`. Rhythm tags stay inside the text and are only read when the line is displayed.

### A binary format that trusts nothing

A compiled script is a `.swlc` file: a `SWAN` signature, a version, then the characters, the texts and the instructions. Numbers have a fixed size and byte order, so the file reads the same on every platform.

The file can also be truncated or corrupted. The reader checks each size before allocating memory, and each index before using it. An error gives the exact position:

```text
instruction 2 at byte 65: unknown opcode 9
text count at byte 30: 4294967295 texts cannot fit in the 49 bytes left
```

A script runs the reader on 21 test files, nearly all broken on purpose, and compares every message with the expected one. A compile-time check also stops the build if I add an instruction without updating the format version:

```cpp
static_assert(static_cast<std::uint8_t>(OpCode::Count) == 6,
    "OpCode changed: bump kFormatVersion, then update this check");
```

## Inside Unreal

The plugin has three modules: **Core** is the compiler, **Editor** imports the scripts, and **Runtime** plays them.

![The line played in the console app](./images/swan-dialectic/console.jpg "The console app, to test without opening Unreal")
![The same line played in Unreal Engine](./images/swan-dialectic/unreal.jpg "The same line in Unreal")

### Sharing one core

Unreal builds without exceptions, so the core cannot rely on functions that throw. `std::stof`, for example, would have crashed the editor on a number that is too large. I also compile the core from source inside the plugin: Unreal replaces the memory allocator in each module, which makes passing a `std::string` from an external DLL unsafe.

The core never prints anything. It returns data, and the console or Unreal decides how to show it.

### Import and reimport

:::split

![Details panel of a dialogue asset listing its characters and source file](./images/swan-dialectic/asset.jpg "An imported dialogue and its source file")

Dropping a `.swl` file in the Content Browser compiles it and creates an asset. Errors go to the Output Log with their line and column.

The script stays a text file next to the asset, so several writers can merge their work with Git. If a new version has errors, the asset keeps the last program that compiled.

:::

### The virtual machine

The runner is a component. It executes instructions until one of them blocks, either to type a line or to wait for the player:

```cpp
// Moved forward BEFORE running the instruction, so a Jump can overwrite it
m_instructionIndex++;

switch (lInstruction.op)
{
    case OpCode::Say:
        m_instantInstructionExecuted = 0;
        BeginLine(lInstruction);   // -> Typing
        break;

    case OpCode::WaitInput:
        m_instantInstructionExecuted = 0;
        CurrentState = EDialogueRunnerState::WaitingForInput;
        break;

    case OpCode::Jump:
        m_instructionIndex = lInstruction.args[OpCodeParams::JumpIndex];
        m_instantInstructionExecuted++;
        break;
    // ...
}
```

The counter protects the game from a script that loops forever: after 1,000 instructions in a row without a line, the dialogue stops with an error.

The component knows nothing about the UI. It sends events such as "text changed" or "speaker changed", and a Blueprint widget listens to them. It only ticks while a line is being typed.

## Working with an AI agent

I used Claude Code on this project. I wanted to learn how compilers work, so I wrote the parts that teach it and gave the agent work I could review.

### Who did what

- **Me:** the language, the lexer, the parser, the instruction set, the binary serialization, and the structure of the Unreal virtual machine.
- **The agent, under my review:** splitting the code into files, moving the core into the plugin, build files, the safe number parsing, and much of the Unreal import code.
- **The agent, from a design we had settled first:** the binary deserialization, with the file format and its checks as the specification, and the letter-by-letter typing, which plugs into my virtual machine. I plan to rewrite the deserialization myself as an exercise.

### What I learned

**Delegate what I can check.** Moving code between files is a good task for an agent: the console must print exactly the same thing before and after. I keep the design choices, because I am the one who has to justify them.

**Write decisions down.** A `CLAUDE.md` file held the architecture, the conventions and the reasons behind them. It also set limits, translated here from French:

```text
- The Unreal VM is written by the author. Claude helps with design, explains
  and reviews, but does not write it.
- Do not start anything big without discussing it first.
- Clearly separate what is verified from what is not.
- One branch per change. The author merges.
```

**Choose how the agent answers.** Claude Code has output styles that change how it works with me. Explanatory adds the reasoning behind the code as it goes. Learning leaves some pieces for me to write. Both help me understand code I will have to maintain.

**Keep the steps small.** One branch per change and one commit per step keep each diff short enough to actually read. If I cannot explain a diff, I do not merge it.

**Read all the critical code.** I read every line the agent wrote for critical systems, such as the binary deserialization. That code handles files that may be corrupted, so I need to know what each check protects against.

**Keep track of who wrote what.** I note which parts the agent wrote, so I know which ones to study again before changing them.

## What's next

- Player choices and variables, which need a conditional jump.
- Events sent to the game from a `<tag>` in the text.
- Translation files in XLIFF, a format that can protect tags from accidental edits.
- Two known bugs where a line made only of tags hides the speaker's name.
- A second engine, to put the portability to the test.
