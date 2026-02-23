import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import { createClient } from "@supabase/supabase-js";

const db = new Database("billing.db");

// Supabase Client
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = (supabaseUrl && supabaseKey) ? createClient(supabaseUrl, supabaseKey) : null;

// Helper function for automatic background sync
async function triggerCloudSync() {
  if (!supabase) return;
  
  try {
    const bills = db.prepare("SELECT * FROM bills").all();
    const customers = db.prepare("SELECT * FROM customers").all();
    const vehicles = db.prepare("SELECT * FROM vehicles").all();
    const drivers = db.prepare("SELECT * FROM drivers").all();

    // Sync in parallel for better performance
    await Promise.all([
      customers.length > 0 ? supabase.from('customers').upsert(customers, { onConflict: 'id' }) : Promise.resolve(),
      vehicles.length > 0 ? supabase.from('vehicles').upsert(vehicles, { onConflict: 'id' }) : Promise.resolve(),
      drivers.length > 0 ? supabase.from('drivers').upsert(drivers, { onConflict: 'id' }) : Promise.resolve(),
      bills.length > 0 ? supabase.from('bills').upsert(bills, { onConflict: 'id' }) : Promise.resolve()
    ]);
    
    console.log("Auto-sync to Supabase completed successfully");
  } catch (error) {
    console.error("Auto-sync to Supabase failed:", error);
  }
}

// Initialize database
db.exec(`
  CREATE TABLE IF NOT EXISTS customers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    contact TEXT NOT NULL,
    email TEXT,
    address TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS vehicles (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    type TEXT NOT NULL,
    registration_number TEXT NOT NULL UNIQUE,
    capacity INTEGER,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS drivers (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    license_number TEXT,
    contact TEXT NOT NULL,
    photo TEXT,
    license_photo TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS bills (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    bill_number TEXT UNIQUE,
    customer_id INTEGER,
    vehicle_id INTEGER,
    driver_id INTEGER,
    customer_name TEXT,
    customer_contact TEXT,
    customer_address TEXT,
    vehicle_type TEXT,
    vehicle_number TEXT,
    driver_name TEXT,
    trip_date TEXT,
    end_date TEXT,
    pickup_location TEXT,
    drop_location TEXT,
    via_locations TEXT,
    start_km INTEGER,
    end_km INTEGER,
    total_km INTEGER,
    rate_per_km REAL,
    min_km INTEGER,
    driver_allowance REAL,
    toll_charges REAL,
    parking_charges REAL,
    state_tax REAL,
    other_charges REAL,
    total_amount REAL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY(customer_id) REFERENCES customers(id),
    FOREIGN KEY(vehicle_id) REFERENCES vehicles(id),
    FOREIGN KEY(driver_id) REFERENCES drivers(id)
  );

  CREATE TABLE IF NOT EXISTS settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Migration: Add missing columns to bills table if they don't exist
const tableInfo = db.prepare("PRAGMA table_info(bills)").all();
const columns = (tableInfo as any[]).map((c: any) => c.name);

if (!columns.includes('customer_id')) {
  db.exec("ALTER TABLE bills ADD COLUMN customer_id INTEGER");
}
if (!columns.includes('vehicle_id')) {
  db.exec("ALTER TABLE bills ADD COLUMN vehicle_id INTEGER");
}
if (!columns.includes('driver_id')) {
  db.exec("ALTER TABLE bills ADD COLUMN driver_id INTEGER");
}
if (!columns.includes('end_date')) {
  db.exec("ALTER TABLE bills ADD COLUMN end_date TEXT");
}
if (!columns.includes('via_locations')) {
  db.exec("ALTER TABLE bills ADD COLUMN via_locations TEXT");
}

// Migration: Add missing columns to drivers table if they don't exist
const driverTableInfo = db.prepare("PRAGMA table_info(drivers)").all();
const driverColumns = (driverTableInfo as any[]).map((c: any) => c.name);

if (!driverColumns.includes('photo')) {
  db.exec("ALTER TABLE drivers ADD COLUMN photo TEXT");
}
if (!driverColumns.includes('license_photo')) {
  db.exec("ALTER TABLE drivers ADD COLUMN license_photo TEXT");
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Routes - Customers
  app.get("/api/customers", (req, res) => {
    try {
      const customers = db.prepare("SELECT * FROM customers ORDER BY name ASC").all();
      res.json(customers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch customers" });
    }
  });

  app.post("/api/customers", (req, res) => {
    try {
      const { name, contact, email, address } = req.body;
      const result = db.prepare("INSERT INTO customers (name, contact, email, address) VALUES (?, ?, ?, ?)").run(name, contact, email, address);
      res.json({ id: result.lastInsertRowid });
      triggerCloudSync(); // Auto-sync in background
    } catch (error) {
      res.status(500).json({ error: "Failed to save customer" });
    }
  });

  // API Routes - Vehicles
  app.get("/api/vehicles", (req, res) => {
    try {
      const vehicles = db.prepare("SELECT * FROM vehicles ORDER BY type ASC").all();
      res.json(vehicles);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch vehicles" });
    }
  });

  app.post("/api/vehicles", (req, res) => {
    try {
      const { type, registration_number, capacity } = req.body;
      const result = db.prepare("INSERT INTO vehicles (type, registration_number, capacity) VALUES (?, ?, ?)").run(type, registration_number, capacity);
      res.json({ id: result.lastInsertRowid });
      triggerCloudSync(); // Auto-sync in background
    } catch (error) {
      res.status(500).json({ error: "Failed to save vehicle" });
    }
  });

  // API Routes - Drivers
  app.get("/api/drivers", (req, res) => {
    try {
      const drivers = db.prepare("SELECT * FROM drivers ORDER BY name ASC").all();
      res.json(drivers);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch drivers" });
    }
  });

  app.post("/api/drivers", (req, res) => {
    try {
      const { name, license_number, contact, photo, license_photo } = req.body;
      const result = db.prepare("INSERT INTO drivers (name, license_number, contact, photo, license_photo) VALUES (?, ?, ?, ?, ?)").run(name, license_number, contact, photo, license_photo);
      res.json({ id: result.lastInsertRowid });
      triggerCloudSync(); // Auto-sync in background
    } catch (error) {
      res.status(500).json({ error: "Failed to save driver" });
    }
  });

  // API Routes - Bills
  app.get("/api/bills", (req, res) => {
    try {
      const bills = db.prepare("SELECT * FROM bills ORDER BY created_at DESC").all();
      res.json(bills);
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bills" });
    }
  });

  app.post("/api/bills", (req, res) => {
    try {
      const bill = req.body;
      const billNumber = `SS-${Date.now()}`;
      
      const insert = db.prepare(`
        INSERT INTO bills (
          bill_number, customer_id, vehicle_id, driver_id,
          customer_name, customer_contact, customer_address,
          vehicle_type, vehicle_number, driver_name, trip_date, end_date,
          pickup_location, drop_location, via_locations, start_km, end_km, total_km,
          rate_per_km, min_km, driver_allowance, toll_charges,
          parking_charges, state_tax, other_charges, total_amount
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);

      const result = insert.run(
        billNumber, bill.customerId || null, bill.vehicleId || null, bill.driverId || null,
        bill.customerName, bill.customerContact, bill.customerAddress,
        bill.vehicleType, bill.vehicleNumber, bill.driverName, bill.tripDate, bill.endDate || null,
        bill.pickupLocation, bill.dropLocation, JSON.stringify(bill.viaLocations || []), 
        bill.startKm, bill.endKm, bill.totalKm,
        bill.ratePerKm, bill.minKm, bill.driverAllowance, bill.tollCharges,
        bill.parkingCharges, bill.stateTax, bill.otherCharges, bill.totalAmount
      );

      res.json({ id: result.lastInsertRowid, billNumber });
      triggerCloudSync(); // Auto-sync in background
    } catch (error) {
      console.error(error);
      res.status(500).json({ error: "Failed to save bill" });
    }
  });

  app.get("/api/bills/:id", (req, res) => {
    try {
      const bill = db.prepare("SELECT * FROM bills WHERE id = ?").get(req.params.id);
      if (bill) {
        res.json(bill);
      } else {
        res.status(404).json({ error: "Bill not found" });
      }
    } catch (error) {
      res.status(500).json({ error: "Failed to fetch bill" });
    }
  });

  // API Route - Supabase Sync
  app.post("/api/supabase/sync", async (req, res) => {
    if (!supabase) {
      return res.status(400).json({ error: "Supabase not configured. Please add SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY to environment variables." });
    }

    try {
      const bills = db.prepare("SELECT * FROM bills").all();
      const customers = db.prepare("SELECT * FROM customers").all();
      const vehicles = db.prepare("SELECT * FROM vehicles").all();
      const drivers = db.prepare("SELECT * FROM drivers").all();

      // Sync Customers
      if (customers.length > 0) {
        const { error: cError } = await supabase.from('customers').upsert(customers, { onConflict: 'id' });
        if (cError) throw cError;
      }

      // Sync Vehicles
      if (vehicles.length > 0) {
        const { error: vError } = await supabase.from('vehicles').upsert(vehicles, { onConflict: 'id' });
        if (vError) throw vError;
      }

      // Sync Drivers
      if (drivers.length > 0) {
        const { error: dError } = await supabase.from('drivers').upsert(drivers, { onConflict: 'id' });
        if (dError) throw dError;
      }

      // Sync Bills
      if (bills.length > 0) {
        const { error: bError } = await supabase.from('bills').upsert(bills, { onConflict: 'id' });
        if (bError) throw bError;
      }

      res.json({ success: true, message: "Data synced to Supabase successfully" });
    } catch (error: any) {
      console.error("Supabase Sync Error:", error);
      res.status(500).json({ error: error.message || "Failed to sync data to Supabase" });
    }
  });

  app.get("/api/supabase/status", (req, res) => {
    res.json({ configured: !!supabase });
  });

  // API Route - Export All Data
  app.get("/api/export", (req, res) => {
    try {
      const bills = db.prepare("SELECT * FROM bills").all();
      const customers = db.prepare("SELECT * FROM customers").all();
      const vehicles = db.prepare("SELECT * FROM vehicles").all();
      const drivers = db.prepare("SELECT * FROM drivers").all();
      
      res.json({
        bills,
        customers,
        vehicles,
        drivers,
        exportedAt: new Date().toISOString()
      });
    } catch (error) {
      res.status(500).json({ error: "Failed to export data" });
    }
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
