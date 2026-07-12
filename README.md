# TransitOps - Smart Transport Operations Platform

TransitOps is a centralized, end-to-end transport operations platform designed to digitize and optimize fleet management, driver dispatch, maintenance logs, and expenses. It replaces fragmented workflows (like spreadsheets and manual logbooks) with a robust, real-time system that enforces strict business rules and provides actionable financial and operational insights.

---

## Screenshots

### Login
![TransitOps login screen](docs/screenshots/login.png)

### Fleet
![Fleet registry](docs/screenshots/fleet.png)

### Drivers
![Driver management](docs/screenshots/drivers.png)

### Trips
![Trip management and dispatch](docs/screenshots/trips.png)

### Users
![User management](docs/screenshots/users.png)

---

## 1. Project Objective & Context
Logistics operations often suffer from scheduling conflicts, underutilized vehicles, missed maintenance cycles, expired driver licenses, and inaccurate expense tracking. 
**TransitOps** solves these problems by providing:
- Real-time fleet and driver availability tracking.
- Intelligent dispatching validation (load capacity, license validity, status tracking).
- Closed-loop maintenance workflow.
- Direct link between trips, fuel logs, maintenance, and fleet profitability (ROI).

---

## 2. Target Users & Roles (RBAC)
The platform supports Role-Based Access Control (RBAC) for the following user personas:
1. **Fleet Manager**: Oversees fleet assets, schedules maintenance, manages vehicle lifecycles, and monitors overall operational efficiency.
2. **Driver**: Views assigned trips, logs trip status updates (start, complete), and manages daily driving logs. *(Note: The dispatch process assigns vehicles and drivers).*
3. **Safety Officer**: Monitors driver compliance, tracks license validity and categories, and audits driver safety scores.
4. **Financial Analyst**: Analyzes operational expenses (fuel, tolls, maintenance) and evaluates vehicle ROI and cost-efficiency.

---

## 3. System Requirements & Features

### 3.1. Authentication & Security
- Secure credential-based login (email/password).
- Role-Based Access Control (RBAC) restricting views and actions based on user roles.
- Protected API routes and view components.

### 3.2. Interactive Dashboard
- **KPI Summary Cards**:
  - Active Vehicles vs. Available Vehicles vs. Vehicles in Maintenance
  - Active Trips vs. Pending Trips
  - Drivers On Duty
  - Fleet Utilization Rate (%)
- **Filters**: Quickly filter the dashboard and fleet lists by Vehicle Type, Status, and Region.

### 3.3. Vehicle Registry (CRUD)
- Unique **Registration Number**.
- Model/Name, Vehicle Type (e.g., Van, Truck, Sedan), Maximum Load Capacity (kg), Odometer reading (km), and Acquisition Cost.
- **Status Lifecycle**: `Available` ➔ `On Trip` ➔ `In Shop` (Maintenance) ➔ `Retired`.

### 3.4. Driver Management (CRUD)
- Profile details: Name, unique License Number, License Category, License Expiry Date, Contact Number, and Safety Score.
- **Status Lifecycle**: `Available` ➔ `On Trip` ➔ `Off Duty` ➔ `Suspended`.

### 3.5. Trip Management & Dispatch
- **Create Trips**: Define Source, Destination, cargo weight, and planned distance.
- **Assignment**: Select from currently *Available* vehicles and *Available* drivers.
- **Trip Lifecycle**: `Draft` ➔ `Dispatched` (Active) ➔ `Completed` or `Cancelled`.

### 3.6. Maintenance Log & Workflow
- Record maintenance details (maintenance type, cost, start date, end date).
- **Automation**: Adding a vehicle to an active maintenance log automatically transitions its status to `In Shop`, making it unavailable for dispatch.
- **Resolution**: Completing/closing the maintenance log automatically restores the vehicle status to `Available` (unless marked as `Retired`).

### 3.7. Fuel & Expense Management
- Record Fuel logs (liters, cost, date, odometer reading).
- Record general expenses (tolls, insurance, driver allowance, maintenance costs).
- Automatically aggregate total operational costs (Fuel + Maintenance + Miscellaneous) per vehicle.

### 3.8. Reports & Analytics
- **Key Metrics**:
  - **Fuel Efficiency**: $\text{Distance (km)} / \text{Fuel Consumed (Lters)}$
  - **Fleet Utilization**: Percentage of fleet actively on trips or dispatched.
  - **Vehicle ROI**: Calculated as:
    $$\text{ROI} = \frac{\text{Revenue} - (\text{Maintenance Cost} + \text{Fuel Cost})}{\text{Acquisition Cost}}$$
- **Exporting**: Export analytics and tabular data to CSV (PDF export is optional).

---

## 4. Mandatory Business Rules
To ensure operational integrity, the platform must enforce the following validation and state transition rules:
1. **Unique Registration**: Duplicate vehicle registration numbers are rejected.
2. **Dispatch Availability**: Vehicles marked as `Retired` or `In Shop` and drivers marked as `Suspended` or `Off Duty` are filtered out of the dispatch selection pool.
3. **Double Booking Prevention**: Drivers/vehicles currently `On Trip` cannot be assigned to another trip.
4. **Capacity Limits**: A trip's Cargo Weight must not exceed the selected vehicle's Maximum Load Capacity.
5. **Driver License Compliance**: Expired licenses block driver assignment.
6. **Automatic Status Transitions**:
   - Dispatching a trip changes both vehicle and driver status to `On Trip`.
   - Completing a trip restores both vehicle and driver status to `Available`.
   - Cancelling a dispatched trip restores both vehicle and driver to `Available`.
   - Activating maintenance changes vehicle status to `In Shop`.
   - Closing maintenance restores vehicle status to `Available` (unless retired).

---

## 5. Proposed Database Schema (Entities)

### `Users` & `Roles`
- `id` (PK)
- `email` (Unique)
- `password_hash`
- `role` (Enum: Fleet Manager, Driver, Safety Officer, Financial Analyst)

### `Vehicles`
- `id` (PK)
- `registration_number` (Unique)
- `name_model`
- `type`
- `max_load_capacity`
- `odometer`
- `acquisition_cost`
- `status` (Enum: Available, On Trip, In Shop, Retired)

### `Drivers`
- `id` (PK)
- `name`
- `license_number` (Unique)
- `license_category`
- `license_expiry_date`
- `contact_number`
- `safety_score`
- `status` (Enum: Available, On Trip, Off Duty, Suspended)

### `Trips`
- `id` (PK)
- `source`
- `destination`
- `vehicle_id` (FK ➔ Vehicles)
- `driver_id` (FK ➔ Drivers)
- `cargo_weight`
- `planned_distance`
- `revenue` (for ROI calculations)
- `status` (Enum: Draft, Dispatched, Completed, Cancelled)
- `actual_distance_travelled` (recorded on completion)
- `fuel_consumed_liters` (recorded on completion)

### `MaintenanceLogs`
- `id` (PK)
- `vehicle_id` (FK ➔ Vehicles)
- `description`
- `cost`
- `start_date`
- `end_date`
- `status` (Enum: Active, Completed)

### `FuelLogs`
- `id` (PK)
- `vehicle_id` (FK ➔ Vehicles)
- `liters`
- `cost`
- `date`
- `odometer_reading`

### `Expenses`
- `id` (PK)
- `vehicle_id` (FK ➔ Vehicles, Optional)
- `trip_id` (FK ➔ Trips, Optional)
- `category` (Enum: Toll, Insurance, Maintenance, Other)
- `amount`
- `date`
- `description`

---

## 6. Example Workflow Walkthrough
```mermaid
sequenceDiagram
    autonumber
    actor FM as Fleet Manager / Operator
    participant Sys as System / DB
    
    FM->>Sys: Register Vehicle 'Van-05' (Max Capacity: 500kg, Status: Available)
    FM->>Sys: Register Driver 'Alex' (Valid License, Status: Available)
    FM->>Sys: Create Trip (Cargo Weight: 450kg)
    Note over Sys: Validate Cargo Weight (450kg <= 500kg)
    Note over Sys: Validate Driver & Vehicle are Available
    FM->>Sys: Dispatch Trip
    Sys->>Sys: Update status of Vehicle & Driver to 'On Trip'
    FM->>Sys: Complete Trip (Enter final odometer & fuel consumed)
    Sys->>Sys: Update status of Vehicle & Driver to 'Available'
    FM->>Sys: Create Active Maintenance Log (Oil Change)
    Sys->>Sys: Update Vehicle status to 'In Shop' (hidden from dispatch)
    Note over Sys: Dashboard charts, ROI, and Fuel Efficiency metrics update dynamically
```

---

## 7. Technology Stack Options & Setup
*(To be finalized based on the project requirements and constraints. Standard hackathon options include:)*
- **Frontend**: Single Page Application (React / Next.js / Vue / Vanilla JS) with rich styling (Tailwind CSS / CSS Variables / responsive layout / charts via Chart.js or Recharts).
- **Backend / Database**: Node.js (Express) or Python (FastAPI/Flask) or Odoo backend (Python/XML), with PostgreSQL / SQLite.
