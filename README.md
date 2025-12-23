# Tech Event Website

A single-page website for a 1-day tech event. This project displays a schedule of talks and allows users to filter them by category.

## Features

- View a full-day schedule of tech talks.
- Dynamically filter talks by category.
- Responsive design for mobile and desktop browsers.

## Project Structure

```
/
├── data/
│   └── talks.json        # Contains the schedule data
├── public/
│   ├── index.html        # Main HTML file
│   ├── script.js         # Frontend JavaScript for dynamic content
│   └── styles.css        # Stylesheet
├── .gitignore
├── package.json
├── package-lock.json
└── server.js             # Express server to serve the site and API
```

## Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) (v14 or later recommended)
- [npm](https://www.npmjs.com/)

### Installation & Running

1.  **Clone the repository:**
    ```bash
    git clone <repository-url>
    cd tech-event-website
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Start the server:**
    ```bash
    npm start
    ```

4.  **Open in your browser:**
    Navigate to `http://localhost:3000`.

## How It Works

- The backend is a simple **Express.js** server.
- It serves the static files (HTML, CSS, JS) from the `public` directory.
- It provides a single API endpoint, `/api/schedule`, which reads the `data/talks.json` file and returns its content.
- The frontend JavaScript fetches the schedule data from the API and dynamically generates the schedule on the page.
- The search input allows users to filter the displayed talks based on their categories.
