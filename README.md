# Tiny Vishal

A web application that helps users embrace uncertainty and personal growth through systematic experimentation. Based on Anne-Laure Le Cunff's "Tiny Experiments" framework.

## 🎯 Product Vision

Replace anxiety-driven planning with curiosity-driven discovery. Start small experiments, track your progress, and learn from every step.

## ✨ Features

- **🔐 Authentication**: Sign up and sign in with Pocketbase
- **📊 Dashboard**: View all your active and past experiments at a glance
- **🧪 Create Experiments**: Multi-step form to create experiments in 6 categories
  - Health: Body & wellness experiments
  - Productivity: Work & time experiments
  - Learning: Knowledge & skill experiments
  - Mindfulness: Awareness & presence experiments
  - Social: Connection & relationship experiments
  - Other: Everything else
- **✅ Daily Check-Ins**: Track your progress with optional notes and mood tracking
- **📈 Progress Tracking**: Visual progress bars, streaks, and completion rates
- **🎨 Beautiful UI**: Calm, encouraging design with Tailwind CSS and custom components

## 🛠 Tech Stack

- **Frontend**: React, Next.js 15 (App Router), TypeScript
- **Styling**: Tailwind CSS, shadcn/ui components
- **Database**: Pocketbase
- **Auth**: Pocketbase authentication

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- Node.js 18+ and npm
- Pocketbase (download from [https://pocketbase.io/](https://pocketbase.io/))

## 🚀 Getting Started

### 1. Clone the Repository

```bash
git clone <your-repo-url>
cd tiny-vishal
```

### 2. Install Dependencies

```bash
npm install
```

### 3. Set Up Pocketbase

#### Download and Install Pocketbase

1. Download Pocketbase from [https://pocketbase.io/](https://pocketbase.io/)
   - For Linux: `pocketbase_linux_amd64.zip`
   - For macOS: `pocketbase_darwin_amd64.zip` (Intel) or `pocketbase_darwin_arm64.zip` (Apple Silicon)
   - For Windows: `pocketbase_windows_amd64.zip`

2. Extract to a `pocketbase` directory in the project root:

```bash
mkdir pocketbase
cd pocketbase
# Extract the downloaded zip here
unzip pocketbase_*.zip
```

3. Start Pocketbase:

```bash
./pocketbase serve
```

Pocketbase will start on `http://127.0.0.1:8090`

4. Open the admin UI at `http://127.0.0.1:8090/_/` and create an admin account

#### Configure Database Schema

After starting Pocketbase and creating an admin account, set up the following collections:

**1. Users Collection (Built-in)**
   - Already configured with email, name, created, and updated fields

**2. Experiments Collection**

Create a new collection called `experiments` with these fields:

| Field Name | Type | Required | Options |
|------------|------|----------|---------|
| userId | Relation | Yes | Relation to `users` collection, Cascade delete |
| type | Select | Yes | Options: `health`, `productivity`, `learning`, `mindfulness`, `social`, `other` |
| title | Text | Yes | Max length: 100 |
| description | Text | No | Max length: 500 |
| durationDays | Number | Yes | Min: 1, Max: 365 |
| startDate | Date | Yes | |
| endDate | Date | Yes | |
| status | Select | Yes | Options: `active`, `completed`, `abandoned`, `archived`, Default: `active` |

**Collection Rules:**
- List rule: `@request.auth.id != "" && userId = @request.auth.id`
- View rule: `@request.auth.id != "" && userId = @request.auth.id`
- Create rule: `@request.auth.id != "" && @request.data.userId = @request.auth.id`
- Update rule: `@request.auth.id != "" && userId = @request.auth.id`
- Delete rule: `@request.auth.id != "" && userId = @request.auth.id`

**3. CheckIns Collection**

Create a new collection called `checkIns` with these fields:

| Field Name | Type | Required | Options |
|------------|------|----------|---------|
| experimentId | Relation | Yes | Relation to `experiments` collection, Cascade delete |
| date | Date | Yes | |
| note | Text | No | Max length: 300 |
| mood | Select | No | Options: `struggling`, `neutral`, `good`, `great` |
| completed | Bool | Yes | Default: true |

**Collection Rules:**
- List rule: `@request.auth.id != "" && experimentId.userId = @request.auth.id`
- View rule: `@request.auth.id != "" && experimentId.userId = @request.auth.id`
- Create rule: `@request.auth.id != "" && experimentId.userId = @request.auth.id`
- Update rule: `@request.auth.id != "" && experimentId.userId = @request.auth.id`
- Delete rule: `@request.auth.id != "" && experimentId.userId = @request.auth.id`

See [POCKETBASE_SETUP.md](./POCKETBASE_SETUP.md) for detailed instructions.

### 4. Configure Environment Variables

The `.env.local` file is already created with the default configuration:

```env
NEXT_PUBLIC_POCKETBASE_URL=http://127.0.0.1:8090
```

If you're running Pocketbase on a different port, update this file accordingly.

### 5. Start the Development Server

In a new terminal (keep Pocketbase running in the first terminal):

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 📖 Usage

### First Time Setup

1. Navigate to `http://localhost:3000`
2. Click "Sign Up" and create an account
3. After signing up, you'll be automatically logged in and redirected to your dashboard

### Creating an Experiment

1. Click "New Experiment" from the dashboard
2. **Step 1**: Choose an experiment type (Health, Productivity, Learning, etc.)
3. **Step 2**: Enter a title and optional description
4. **Step 3**: Select a duration (3, 7, 14, 30, or 90 days, or custom)
5. **Step 4**: Review and confirm your experiment

### Daily Check-Ins

1. From the dashboard, click on an active experiment
2. Click "Check In Now"
3. Indicate whether you completed the experiment today
4. Optionally add your mood and notes
5. Click "Save Check-In"

### Tracking Progress

- View your progress on the dashboard with visual progress bars
- See your current streak and completion rate
- Review all your check-in history on the experiment detail page

## 🏗 Project Structure

```
tiny-vishal/
├── app/                      # Next.js App Router pages
│   ├── dashboard/           # Dashboard page
│   ├── experiments/         # Experiment pages
│   │   ├── new/            # Create experiment form
│   │   └── [id]/           # Experiment detail page
│   ├── globals.css         # Global styles
│   ├── layout.tsx          # Root layout
│   └── page.tsx            # Landing page
├── components/
│   └── ui/                 # UI components (Button, Card, etc.)
├── lib/
│   ├── constants.ts        # App constants
│   ├── date-utils.ts       # Date utility functions
│   ├── pocketbase.ts       # Pocketbase client
│   └── utils.ts            # General utilities
├── types/
│   └── index.ts            # TypeScript type definitions
└── pocketbase/             # Pocketbase binary (you create this)
```

## 🎨 Design Philosophy

The app embodies these principles:

1. **Process Over Outcome**: Focus on experimentation rather than rigid goals
2. **No Success/Failure Language**: Experiments teach, they don't fail
3. **Low Stakes**: Small experiments reduce anxiety
4. **Curiosity-Driven**: Data is feedback for learning, not judgment
5. **Calm & Encouraging**: Soft colors, generous spacing, gentle language

## 🧪 Technology Decisions

### Why Pocketbase?

- Lightweight and perfect for local development
- Built-in authentication
- Real-time database with an easy-to-use API
- No complex setup required
- Self-contained binary - no external dependencies

### Why Next.js App Router?

- Modern React patterns with Server Components
- Excellent developer experience
- Built-in routing and optimizations
- TypeScript support out of the box

### Why Tailwind CSS?

- Rapid UI development
- Consistent design system
- Small bundle size with purging
- Excellent responsive design utilities

## 🔧 Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

### Adding New Features

The codebase is structured to make it easy to add new features:

- Add new experiment types in `lib/constants.ts`
- Create new UI components in `components/ui/`
- Add new pages in the `app/` directory
- Define new types in `types/index.ts`

## 📝 Notes

- This is currently configured for **local development only**
- Pocketbase data is stored in `pocketbase/pb_data/` (gitignored)
- User sessions are persisted in localStorage via Pocketbase
- The app uses client-side rendering for most pages to interact with Pocketbase

## 🐛 Troubleshooting

### Pocketbase Connection Issues

- Ensure Pocketbase is running on `http://127.0.0.1:8090`
- Check that `.env.local` has the correct URL
- Verify database collections are set up correctly

### Build Errors

- Delete `.next` folder and `node_modules`, then run `npm install` again
- Ensure all dependencies are installed
- Check that TypeScript errors are resolved

### Authentication Issues

- Clear browser localStorage and try signing in again
- Verify Pocketbase admin panel shows users collection
- Check Pocketbase logs for authentication errors

## 📚 Resources

- [Product Specification](./PRODUCT_SPEC.md) (if you have one)
- [Pocketbase Setup Guide](./POCKETBASE_SETUP.md)
- [Anne-Laure Le Cunff's Tiny Experiments Framework](https://nesslabs.com/tiny-experiments)

## 🤝 Contributing

This is a personal project, but contributions are welcome! Feel free to:

- Report bugs
- Suggest new features
- Improve documentation
- Submit pull requests

## 📄 License

MIT License - feel free to use this project for your own experiments!

## 🙏 Credits

- Based on [Anne-Laure Le Cunff's "Tiny Experiments" framework](https://nesslabs.com/)
- Built with [Next.js](https://nextjs.org/)
- Database powered by [Pocketbase](https://pocketbase.io/)
- UI components inspired by [shadcn/ui](https://ui.shadcn.com/)

---

**Happy Experimenting! 🎉**
