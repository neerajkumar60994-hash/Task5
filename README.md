# ApexPlanet Internship Website

A responsive multi-page frontend project built with **HTML**, **CSS**, and **vanilla JavaScript**.

## Project Overview

ApexPlanet is a polished internship website with shared navigation, theme switching, animated content, a live weather app, and a persistent todo app. It is designed to be lightweight, responsive, and easy to deploy on static hosting platforms.

## Features

- Multi-page layout with Home, About, Services, Contact, Weather, and Todo pages
- Dark mode with saved preference in `localStorage`
- Weather app powered by the OpenWeatherMap API
- Todo app with add, edit, delete, complete, and filter actions
- Responsive navigation and mobile-friendly layouts
- Contact form validation with inline feedback
- Reusable UI components and clean semantic structure

## Tech Stack

- HTML5
- CSS3
- Vanilla JavaScript
- OpenWeatherMap API
- `localStorage`

## Installation

1. Clone or download the project.
2. Open the folder in your editor.
3. Open `index.html` directly in a browser or use a local server.

### Local Server

```bash
npx serve
```

Or:

```bash
python -m http.server 8000
```

Then open `http://localhost:8000`.

## Usage

- Open the home page to explore the main site.
- Use the theme toggle to switch between light and dark mode.
- Open the Weather page to search by city and view live conditions.
- Open the Todo page to manage tasks and keep them after refresh.
- Visit the Contact page to try the validation flow.

## Screenshots

Add project screenshots here before final submission.

- Home page: `docs/screenshots/home.png`
- Dark mode: `docs/screenshots/dark-mode.png`
- Weather app: `docs/screenshots/weather.png`
- Todo app: `docs/screenshots/todo.png`
- Mobile view: `docs/screenshots/mobile.png`

## Live Demo

Live demo link: `https://your-live-demo-here`

## GitHub Repository

GitHub repository link: `https://github.com/your-username/your-repository`

## Deployment

See the short guide in [`docs/deployment-guide.md`](docs/deployment-guide.md).

## Demo Video Script

See [`docs/demo-video-script.md`](docs/demo-video-script.md).

## Final Submission Checklist

See [`docs/final-submission-checklist.md`](docs/final-submission-checklist.md).

## Project Structure

```text
project/
|-- about.html
|-- contact.html
|-- index.html
|-- services.html
|-- todo.html
|-- weather.html
|-- css/
|-- docs/
|-- images/
|-- js/
|-- .gitignore
|-- README.md
|-- netlify.toml
`-- vercel.json
```
