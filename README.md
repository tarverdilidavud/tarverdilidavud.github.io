# Davud Tarverdili — Portfolio

A responsive personal portfolio featuring an About page, project showcases, and an interactive driving resume.

## Pages

- **Home** — Introduction and profile photo.
- **About** — Education, experience, research, awards, skills, languages, and hobbies.
- **Projects** — Project descriptions, images, and embedded videos.
- **Interactive Resume** — Drive through resume checkpoints using the arrow keys, WASD, or on-screen controls.

## Project structure

```text
.
├── index.html
├── about.html
├── projects.html
├── game.html
├── css/
│   ├── style.css
│   └── game.css
├── js/
│   ├── main.js
│   └── game.js
└── images/
    ├── profile.png
    ├── project1.jpg
    ├── hourofcode.jpg
    └── robot.jpg
```

## Technologies

- HTML5
- CSS3, including responsive layouts
- Vanilla JavaScript and the Canvas API

No build step or package installation is required.

## Run locally

From the project root, start a local static web server:

```sh
python -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000) in a browser. Stop the server with `Ctrl+C`.

## Live site

[https://tarverdilidavud.github.io](https://tarverdilidavud.github.io)
