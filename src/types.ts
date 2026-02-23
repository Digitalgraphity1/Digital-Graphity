export interface Customer {
  id?: number;
  name: string;
  contact: string;
  email: string;
  address: string;
  created_at?: string;
}

export interface Vehicle {
  id?: number;
  type: string;
  registration_number: string;
  capacity: number;
  created_at?: string;
}

export interface Driver {
  id?: number;
  name: string;
  license_number: string;
  contact: string;
  photo?: string;
  license_photo?: string;
  created_at?: string;
}

export interface Bill {
  id?: number;
  bill_number?: string;
  customer_id?: number;
  vehicle_id?: number;
  driver_id?: number;
  customer_name: string;
  customer_contact: string;
  customer_address: string;
  vehicle_type: string;
  vehicle_number: string;
  driver_name: string;
  trip_date: string;
  end_date?: string;
  pickup_location: string;
  via_locations?: string; // Stored as JSON string
  drop_location: string;
  start_km: number;
  end_km: number;
  total_km: number;
  rate_per_km: number;
  min_km: number;
  driver_allowance: number;
  toll_charges: number;
  parking_charges: number;
  state_tax: number;
  other_charges: number;
  total_amount: number;
  created_at?: string;
}

export interface BillFormData {
  customerId?: number;
  vehicleId?: number;
  driverId?: number;
  customerName: string;
  customerContact: string;
  customerAddress: string;
  vehicleType: string;
  vehicleNumber: string;
  driverName: string;
  tripDate: string;
  endDate?: string;
  pickupLocation: string;
  viaLocations: string[];
  dropLocation: string;
  startKm: number;
  endKm: number;
  totalKm: number;
  ratePerKm: number;
  minKm: number;
  driverAllowance: number;
  tollCharges: number;
  parkingCharges: number;
  stateTax: number;
  otherCharges: number;
  totalAmount: number;
}
