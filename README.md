# Sports science portfolio

Projects that turn rugby league training data into clear coaching decisions: who needs a fast run, who is tired, what a drill costs, and whether training worked.

![The portfolio home page](preview.png)

**[Open the live site](https://toginky.github.io/sports-science-portfolio/)**

Scroll and a cloud of dots turns from a sprinter into each project's data. Every project has a demo you can play with.

Open `index.html` in a browser, no build step. `scene.js` draws the dots with plain WebGL, `projects.js` holds the projects and demos, `app.js` runs the page and `style.css` is the look.

`examples/` has the core methods in Python and R, with tests:

```
pip install numpy pytest
python -m pytest examples
Rscript examples/speed_profile.R
```

## Data

Every player and number is made up. These are independent projects, not club systems.

## Method sources

- Speed profile from training data: Morin et al., 2021.
- Repeat-effort bouts, three or more efforts with under 21 seconds between them: Couderc et al., 2023.

<sub>Directed by Kit, built with AI coding tools.</sub>
