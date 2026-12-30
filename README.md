# Chef Along

"Uhh... ok... what... wait... where was I?!" Follow recipes one tiny step at a time, and you'll always know.

1. **Bring any recipe.** Paste a link or a TikTok, or take a photo of Grandma's card.
2. **We break it into tiny steps.** You'll see one at a time, in type you can read from across the kitchen.
3. **Cook until you're done.** Your timers stay on the screen, and you never lose your place.

![The first screen of Chef Along, with a box for your recipe at the top and an idea for dinner below it, coconut curry beef broth bowls, with a photo by The Recipe Critic](docs/chef-along.jpg)

**[Cook the chicken sausage rice bowl right now](https://bookbran.github.io/chef-along/r/chicken-sausage-rice-bowl/)**, on your phone or laptop, with nothing to install.

Say you're on step four of a recipe, with chicken on your hands, and step four has six jobs in it. One of them starts with "meanwhile." You've been cooking for three minutes and you're already behind.

So we broke recipes into very small steps. Your first step might be "Get out a bowl," and most people can get out a bowl. You click Next, and then you squeeze two limes. You keep doing one small job after another, and at the end you have dinner, and you never had to find your place in a paragraph.

We measure cooking and baking differently, too. When you cook, you can be pretty relaxed about amounts. We'll tell you to add 2 tablespoons of soy sauce, a pinch of salt, and a handful of cilantro, and nobody's checking the size of your hand. If you pour a little extra, you're still having dinner.

Baking is chemistry, and nobody should relax around chemistry. If you guess at the flour, you might make twelve blueberry paperweights. So when you bake, we give you grams for your scale, measuring spoons, and a picture of a measuring cup filled to the line.

- **Get ideas.** We'll suggest a dish on the first screen, with a big photo. Click What else? until one sounds good. If you stopped halfway through a recipe, you can go back to your step from there.
- **Find recipes fast.** Pick dinner, bread, cookies or recipes under an hour, or type an ingredient, and you'll see what you can make.
- **Gather your ingredients.** Tap each ingredient as you set it on the counter, and you'll see what's missing before you turn on the stove.
- **Make more servings, or fewer.** Click plus or minus above the ingredients, and we'll change the amounts in the list and in the steps, and the timers that need it. Then click the red button to rewrite the steps, and your AI will fix any that need to change. If you forget, we'll ask before you start cooking. Dinners go one serving at a time, so you can feed a table or make lunches for the week. Baking goes by the batch, because nobody can crack two thirds of an egg.
- **Pass your steps along.** When your AI rewrites a recipe for six servings, click Leave these for the next cook. You did the work already, so they'll use less AI, and you can use theirs, too.
- **Skip the second store.** Some recipes need fish paste from a store across town. When swaps would still make a delicious dinner, you'll see a button for a supermarket version, and your AI will write it once. We'll tell you what you'll keep, what you'll miss, and where to look in the store. When swaps would ruin dinner, we'll tell you which ingredient to make the trip for. If you cook your version and like it, you can share it with other cooks.
- **Switch to cups or grams.** Click Grams, and you'll see grams and milliliters, with Celsius next to the oven heat. If you don't have a scale, click Cups, and you can bake with cups and sticks of butter. We'll remember your pick for cooking and your pick for baking.
- **Set timers and keep cooking.** Your timers count along the top while you carry on with the next step. When one rings, you can go back to that pot with one press.
- **Ask from any step.** Type a question, and you'll read a short answer on the same page. Swap an ingredient, and your agent can rewrite the rest of the recipe to match.
- **Paste links.** Find recipes on websites, Instagram, TikTok or YouTube, and your agent turns them into small steps.
- **Take photos.** Add pictures of cookbook pages or Grandma's recipe cards.
- **Talk it out.** Type or say what you're craving and what's in your fridge. Your agent looks into it and suggests a dish, and you click a button to save it or start cooking.
- **Share recipes.** Press Share, and you'll get a link your friends can cook from, on phones and laptops, with nothing to install. If you got the recipe from another cook, we'll credit them on the page and link to their recipe.
- **See the finished dish.** For recipes from other websites, you'll see the photo from the cook's page on the plate. Add a photo of the one you made, and it goes on the plate from then on.
- **Cook what other people share.** Tick "Let other cooks see it in Chef Along" when you share a recipe, and it shows up under From other cooks in everybody's kitchen. You can heart recipes and photos, comment on them, and flag posts that don't belong. The photos with the most hearts go on everybody's plates.
- **Fill the screen.** Move your mouse, and you'll see the full screen button in the upper right corner.

I included 48 recipes to start with:

- **Viral in 2026:** 30 dishes from the year's viral and favorites lists, including Golden Diner pancakes, dumpling lasagna, gochujang chicken stir-fry, hot honey salmon, million dollar cucumber salad, and a Japanese cheesecake with two ingredients.
- **From Reddit's most upvoted posts of 2026:** an ombré apple pie, chocolate chip dippin' sticks, chocolate chip cookies with MSG, char siu pork, and sweet potatoes you start in a cold oven.
- **Bread:** the Tartine country loaf that [Michael Pollan calls his favorite](https://x.com/michaelpollan/status/706675919994429444), a harvest bread, and soft pretzels.
- **Dinner:** bún bò Huế (spicy beef and pork noodle soup), nem rán (Vietnamese fried rolls), lemongrass chicken over hand-pulled biang biang noodles, shakshuka, a chicken sausage rice bowl, and Anthony Bourdain's mortadella sandwich.
- **Sweet:** a lemon Dutch baby, blueberry muffins, and brown butter chocolate chip cookies.

When a recipe came from another cook, you'll see a link to them on its page, and we wrote the steps in our words. Press "Not for me" to put a recipe away.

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
- When you talk about what to cook, Claude gets your words, your photos and your kitchen notes, and can search the web and read recipe pages. Claude can't open your files or run commands. Your computer opens the links you paste, and only public pages.
- When you click the microphone, your browser turns your speech into text. Chrome and Edge send the sound to Google and Microsoft to do that. You'll see the words in the box, and you decide when to send them.
- When you press Share and then Get a link, Chef Along puts that recipe on a public web page on your GitHub, in a repository called `recipes` (or `chef-along-recipes`, if you already have one). We use GitHub's `gh` program and your sign-in there, and the first time, we make the repository and turn on GitHub Pages. We send the recipe and leave your kitchen notes, questions and history on your computer. Nothing goes out until you click the button. When you take a page down, people can still find old copies in the repository's history.
- To show you photos, your computer opens the pages your recipes came from and keeps copies of the photos with your temporary files for a month. Photos you add stay in `tools/chef-along/photos`. We put them on the pages you share only when you tick the box for it.
- To show you recipes and photos from other cooks, your computer reads [our page on GitHub](https://github.com/bookbran/chef-along/issues), and loads their pictures from their GitHub pages.
- When you share steps your AI rewrote, we post them on that page too. We send the amounts and steps your AI changed and its one-line note, and you can read them before you click.
- When you let other cooks see a recipe or a photo, we post it on that page from your GitHub account, and anybody can see it. Hearts, comments and flags come from your account too. You can take back recipes, photos and steps whenever you like, and people could still find old copies.

## Who looks at what you share

Nobody checks what you send to people you know. When you press Get a link, you decide who gets that link.

When you let other cooks see your recipes, photos and steps, we look at them. Claude reads your post on Dan's computer and checks that it's food and fit for everybody. Your first post waits for that check, which can take a day. After that your posts show up right away, and Claude still looks at all of them, and at new comments. Dan decides about any post Claude isn't sure of. If two cooks flag a post, we hide it until Dan looks.

## Your screen

- While you cook, Chef Along keeps your screen awake, with a short PowerShell script on Windows and `caffeinate` on Macs. On Linux, you'll want to change your screen timeout yourself.

## Credits

I made Chef Along with Andy, my agent in Astrolabe. The fonts are [Bagel Fat One](https://github.com/JAMO-TYPEFACE/BagelFat) and [Figtree](https://github.com/erikdkennedy/figtree), both under the SIL Open Font License, and you can read both licenses in `skills/chef-along/app/fonts`.

You can use, change and share the code under the MIT license.
