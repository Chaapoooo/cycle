# 🌸 Cycles

**Cycles** is a personal menstrual cycle and intimate health tracker designed to help users understand their cycles, keep track of their intimate life and visualize their health history.

The application combines an interactive calendar, daily logs, cycle predictions, detailed statistics and couple integration in one place.

---

## ✨ Features

### 🗓️ Menstrual Calendar

- Interactive monthly calendar.
- Track menstrual days.
- Navigate between months.
- Quick access to the current date.
- Predict upcoming periods based on recorded cycles.
- Visualize menstrual history.

### 📝 Daily Journal

Each day can be customized with personal information:

- Menstrual status.
- Pain level.
- Personal notes.
- Intimate activity tracking:
  - Protected intercourse.
  - Unprotected intercourse.
  - Oral sex.
  - Orgasms.
  - Masturbation.

All information can be edited directly through a dedicated daily entry window.

### 📊 Statistics

Cycles provides a statistics dashboard with three viewing periods:

- **Monthly** — Statistics for the selected month.
- **Yearly** — Statistics for the selected year.
- **Global** — Complete recorded history.

Available indicators include:

- Average cycle length.
- Average period duration.
- Shortest and longest cycles.
- Shortest and longest periods.
- Average pain level.
- Number of days with pain.
- Total menstrual days.
- Detailed intimate activity statistics.

### 💞 Couple Integration

Cycles includes a system to associate two users through an invitation code.

- Create a couple.
- Generate an invitation code.
- Join an existing couple using an invitation code.
- Refresh user data after joining.

### ☁️ Cloud synchronization

Cycles uses [Supabase](https://supabase.com/) as its backend, with a PostgreSQL database for persistent data storage and synchronization.

Each installation requires its own Supabase project.

**Important:**

- The repository does not include a shared Supabase instance.
- Users must create and configure their own Supabase project.
- Database tables, authentication and Row Level Security policies must be configured independently.
- Supabase credentials must be provided through the application's configuration.

The original developer's Supabase instance is not intended to be used by external installations.

---

## 🛠️ Technologies

| Technology | Purpose |
|---|---|
| HTML5 | Application structure |
| CSS3 | Styling and animations |
| JavaScript | Application logic |
| Vite | Development environment and build tool |
| Supabase | Backend and database |
| PostgreSQL | Data storage |
| Supabase JS | Supabase API integration |

---

## 🚀 Installation

### Prerequisites

- [Node.js](https://nodejs.org/)
- npm
- A [Supabase](https://supabase.com/) account and project

### 1. Clone the repository

```bash
git clone <repository-url>
cd cycle-app
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure Supabase

Create your own Supabase project.

Configure the database, authentication, tables and Row Level Security policies required by the application.

Provide your Supabase URL and credentials through the application's configuration.

### 4. Start the development server

```bash
npm run dev
```

### 5. Build for production

```bash
npm run build
```

To preview the production build:

```bash
npm run preview
```

---

## 📁 Project Structure

Cycles is organized into several JavaScript modules, each responsible for a specific part of the application.

| Module | Responsibility |
|---|---|
| `database.js` | Supabase communication and couple management |
| Calendar modules | Calendar and cycle management |
| Statistics modules | Statistics calculations and display |
| UI modules | Interface interactions and modals |

---

## 🔒 Privacy

Cycles handles personal and potentially sensitive information.

Since every installation uses its own Supabase project, users remain responsible for their own backend configuration and data security.

Make sure to:

- Configure appropriate Row Level Security (RLS) policies.
- Restrict access to each user's personal data.
- Never expose Supabase service role keys in client-side code.
- Keep your project credentials secure.

---

## 📌 Version

**Current version:** `1.1.0.4`

---

## 🗺️ Roadmap

- [ ] Further improve cycle predictions.
- [ ] Expand statistics and data visualization.
- [ ] Improve the couple experience.
- [ ] Enhance the mobile experience.
- [ ] Add data export capabilities.
- [ ] Improve customization options.

---

## 📄 License

To be determined.

---

<p align="center">
  <i>Cycles — Understand your body, one cycle at a time. 🌸</i>
</p>
