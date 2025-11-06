# Pocketbase Setup Guide

## Installation

1. Download Pocketbase from [https://pocketbase.io/](https://pocketbase.io/)
   - For Linux: `pocketbase_linux_amd64.zip`
   - For macOS: `pocketbase_darwin_amd64.zip` (Intel) or `pocketbase_darwin_arm64.zip` (Apple Silicon)
   - For Windows: `pocketbase_windows_amd64.zip`

2. Extract the downloaded file to a `pocketbase` directory in the project root:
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

## Database Schema Setup

After starting Pocketbase and creating an admin account, set up the following collections:

### 1. Users Collection (Built-in)
The default `users` collection is already configured with:
- id (auto-generated)
- email
- name
- created
- updated

### 2. Experiments Collection

Create a new collection called `experiments` with the following fields:

| Field Name | Type | Required | Options |
|------------|------|----------|---------|
| userId | Relation | Yes | Relation to `users` collection, Cascade delete |
| type | Select | Yes | Options: `health`, `productivity`, `learning`, `mindfulness`, `social`, `other` |
| title | Text | Yes | Max length: 100, Min length: 1 |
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

### 3. CheckIns Collection

Create a new collection called `checkIns` with the following fields:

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

## Environment Variables

Create a `.env.local` file in the project root:

```env
NEXT_PUBLIC_POCKETBASE_URL=http://127.0.0.1:8090
```

## Starting the Application

1. Start Pocketbase in one terminal:
   ```bash
   cd pocketbase
   ./pocketbase serve
   ```

2. Start Next.js in another terminal:
   ```bash
   npm run dev
   ```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

## Pocketbase Admin Panel

Access the admin panel at `http://127.0.0.1:8090/_/` to:
- View and manage database records
- Configure collection schemas
- Manage users
- Monitor API logs
