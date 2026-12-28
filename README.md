# Chef Along

Follow recipes one small step at a time, in type you can read from across the kitchen.

![A Chef Along step in big type, with a big Next button](docs/chef-along.jpg)

Say you're on step four of a recipe, with chicken on your hands, and step four has six jobs in it. One of them starts with "meanwhile." You've been cooking for three minutes and you're already behind.

So we broke recipes into very small steps. Your first step might be "Get out a bowl," and most people can get out a bowl. You press Next, and then you squeeze two limes. You keep doing one small job after another, and at the end you have dinner, and you never had to find your place in a paragraph.

We measure cooking and baking differently, too. When you cook, you can be pretty relaxed about amounts. We'll tell you to pour in a shot glass of fish sauce or a mug of rice, because you already know how big a mug is. If you pour a little extra, you're still having dinner.

Baking is chemistry, and nobody should relax around chemistry. If you guess at the flour, you might make twelve blueberry paperweights. So when you bake, we give you grams for your scale, measuring spoons, and a picture of a measuring cup filled to the line.

- **Set timers and keep cooking.** Your timers count along the top while you carry on with the next step. When one rings, you can go back to that pot with one press.
- **Ask from any step.** Type a question, and you'll read a short answer on the same page. Swap an ingredient, and your agent can rewrite the rest of the recipe to match.
- **Add recipes by asking.** Name a dish or paste a link, and your agent writes the steps.

I included three recipes to start with: a chicken sausage rice bowl with a Vietnamese-style lime and fish sauce dressing, blueberry muffins, and brown butter chocolate chip cookies.

## Install

In Astrolabe, find Chef Along in the Store and press Get this skill.

In Claude Code:

```
/plugin marketplace add bookbran/chef-along
/plugin install chef-along@chef-along
```

With any other assistant, copy `skills/chef-along` into your project's `.agents/skills` folder and say "let's cook".

You'll need Node 18 or newer. Chef Along uses no other packages.

## What it runs, and where your recipes go

- A small Node program serves the page on your computer, at `127.0.0.1:27710`. Other computers can't reach it.
- You'll find your recipes, your kitchen notes and the list of dishes you've made in `tools/chef-along`, in your project folder. Updates never touch them.
- If you have Claude Code, each question you ask on the page runs `claude` once, under your sign-in, and counts toward your plan. Claude gets the recipe, the step you're on, your running timers, your earlier questions about the recipe, and your kitchen notes (allergies included). Without Claude Code, your question goes to your Astrolabe chat.
- While you cook, Chef Along keeps your screen awake, with a short PowerShell script on Windows and `caffeinate` on Macs. On Linux, you'll want to change your screen timeout yourself.

## Credits

I made Chef Along with Andy, my agent in Astrolabe. The fonts are [Bagel Fat One](https://github.com/JAMO-TYPEFACE/BagelFat) and [Figtree](https://github.com/erikdkennedy/figtree), both under the SIL Open Font License, and you can read both licenses in `skills/chef-along/app/fonts`.

You can use, change and share the code under the MIT license.
