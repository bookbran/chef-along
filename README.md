# Cook along

Follow recipes one small step at a time, in type you can read from across the kitchen.

![A Cook along step in big type, with a big Next button](docs/cook-along.jpg)

Put your laptop on the counter and press Next. You'll see one job at a time (get out a bowl, squeeze two limes), with a hint about what to look for.

- **Set timers and keep cooking.** Your timers count along the top while you carry on with the next step. When one rings, you can go back to that pot with one press.
- **Ask from any step.** Type a question, and you'll read a short answer on the same page. Swap an ingredient, and your agent can rewrite the rest of the recipe to match.
- **Measure your way.** Cooking recipes use amounts you can picture, like a shot glass of fish sauce. Baking recipes use grams, measuring spoons and a measuring cup.
- **Add recipes by asking.** Name a dish or paste a link, and your agent writes the steps.

I included three recipes to start with: a chicken sausage rice bowl with a Vietnamese-style lime and fish sauce dressing, blueberry muffins, and brown butter chocolate chip cookies.

## Install

In Astrolabe, find Cook along in the Store and press Get this skill.

In Claude Code:

```
/plugin marketplace add bookbran/cook-along
/plugin install cook-along@cook-along
```

With any other assistant, copy `skills/cook-along` into your project's `.agents/skills` folder and say "let's cook".

You'll need Node 18 or newer. Cook along uses no other packages.

## What it runs, and where your recipes go

- A small Node program serves the page on your computer, at `127.0.0.1:27710`. Other computers can't reach it.
- You'll find your recipes, your kitchen notes and the list of dishes you've made in `tools/cook-along`, in your project folder. Updates never touch them.
- If you have Claude Code, each question you ask on the page runs `claude` once, under your sign-in, and counts toward your plan. Claude gets the recipe, the step you're on, your running timers, your earlier questions about the recipe, and your kitchen notes (allergies included). Without Claude Code, your question goes to your Astrolabe chat.
- While you cook, Cook along keeps your screen awake, with a short PowerShell script on Windows and `caffeinate` on Macs. On Linux, you'll want to change your screen timeout yourself.

## Credits

I made Cook along with Andy, my agent in Astrolabe. The fonts are [Bagel Fat One](https://github.com/JAMO-TYPEFACE/BagelFat) and [Figtree](https://github.com/erikdkennedy/figtree), both under the SIL Open Font License, and you can read both licenses in `skills/cook-along/app/fonts`.

You can use, change and share the code under the MIT license.
