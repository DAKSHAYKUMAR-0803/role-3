# Welcome to your Lovable project

This project was built with [Lovable](https://lovable.dev).

## Build with Lovable

Open your project in the [Lovable editor](https://lovable.dev) and keep building.

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: connect the project to GitHub and every change made in Lovable is committed straight to your repository.
- **Full ownership**: this code is yours. Push to your repository and your changes sync back into Lovable, ready for your next prompt.

## Run the website locally (Command Prompt / terminal)

Follow these steps to open VisionMate in your browser at `localhost`.

### 1. Install the requirements (one time)

- **Node.js** (version 18 or newer) from <https://nodejs.org> — choose the LTS installer.
- **Git** from <https://git-scm.com/downloads>.

Check that they are installed by opening **Command Prompt** (press `Win + R`, type `cmd`, press Enter) and running:

```cmd
node -v
npm -v
git --version
```

Each command should print a version number.

### 2. Download the project

```cmd
git clone https://github.com/DAKSHAYKUMAR-0803/role-3.git
cd role-3
```

(Or click **Code → Download ZIP** on GitHub, extract it, and run `cd` into the extracted folder.)

### 3. Install dependencies

```cmd
npm install
```

This can take a few minutes the first time.

### 4. Start the development server

```cmd
npm run dev
```

When it is ready, the terminal prints a local address such as:

```
Local:   http://localhost:5173/
```

### 5. Open the website

Hold `Ctrl` and click the address shown in the terminal, or copy it into your browser. The port number may differ (for example `8080`), so always use the address printed in your terminal.

To stop the server, press `Ctrl + C` in Command Prompt.

### Other useful commands

| Command | What it does |
| --- | --- |
| `npm run build` | Create a production build |
| `npm run preview` | Preview the production build locally |
| `npm run lint` | Check the code for problems |
| `npm test` | Run the tests |

### Troubleshooting

- **`'npm' is not recognized`** — Node.js is not installed, or Command Prompt was opened before installing it. Install Node.js, then close and reopen Command Prompt.
- **Port already in use** — close the other program using that port, or open the different address the terminal shows.
- **Install errors** — delete the `node_modules` folder and run `npm install` again.
- **Prefer Bun?** Run `bun install` and `bun run dev` instead.

## Built with

- TanStack Start
- TypeScript
- React
- Tailwind CSS
