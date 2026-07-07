# Deployment Guide

## Netlify

1. Push the project to GitHub.
2. In Netlify, choose **Add new site** and connect the repository.
3. Keep the build command empty.
4. Set the publish directory to the project root.
5. Deploy the site.

## Vercel

1. Push the project to GitHub.
2. In Vercel, choose **Add New Project** and import the repository.
3. Leave the framework preset as **Other** or **Static**.
4. Keep the output directory at the project root.
5. Deploy the project.

## Notes

- This project is fully static, so no build step is required.
- Keep the OpenWeatherMap API key configured in `js/config.js` for the weather page.
