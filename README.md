# intranet-rateio

[![Vite](https://img.shields.io/badge/Vite-5-646CFF?logo=vite&logoColor=white)](https://vitejs.dev/)
[![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white)](https://react.dev/)
[![MUI](https://img.shields.io/badge/MUI-5-007FFF?logo=mui&logoColor=white)](https://mui.com/)
[![License](https://img.shields.io/badge/license-MIT-green.svg)](LICENSE)

CodeCrafterrs internal admin UI for cost-sharing (rateio) operations. React 18 SPA built with Vite and Material UI, paired with the [codecrafterrs-intranet-rateio-api](https://github.com/lucasdcorrea1/codecrafterrs-intranet-rateio-api) Go backend.

## Tech stack

- **React 18** + **Vite 5**
- **Material UI 5** + Ant Design icons + Emotion
- **Formik + Yup** for forms
- **Axios + SWR** for data fetching
- **ApexCharts** for visualizations
- **Framer Motion** for animations
- **React Router v6**

## Getting started

```bash
git clone https://github.com/lucasdcorrea1/intranet-rateio.git
cd intranet-rateio
npm install
npm start
```

## Available scripts

| Script               | What it does                              |
| -------------------- | ----------------------------------------- |
| `npm start`          | Starts Vite in dev mode (HMR, LAN-host).  |
| `npm run build`      | Production build.                         |
| `npm run preview`    | Serves the production build locally.      |
| `npm run lint`       | ESLint over `src/**/*.{js,jsx,ts,tsx}`.   |
| `npm run lint:fix`   | ESLint with `--fix`.                      |
| `npm run prettier`   | Formats sources with Prettier.            |

## Environment variables

Create a `.env.local` at the project root (git-ignored):

```env
VITE_API_URL=https://api.example.com
```

## Author

**Lucas Damas Correa**
- GitHub: [@lucasdcorrea1](https://github.com/lucasdcorrea1)
- LinkedIn: [lucas-damas](https://www.linkedin.com/in/lucas-damas/)
