import type { Database } from '../types'

export const seed: Database = {
  users: [{ username: 'akrem', password: '@6ua1iy', name: 'Akrem Muktar', role: 'superadmin' }],
  students: [
    { id: 1024, name: 'Ahmed Hassan', age: 21, gender: 'Male', address: '12 Garden Road', phone: '555-0142', result: '88%', registrationFee: 120, monthlyFee: 75, classification: 'university', initials: 'AH', tone: 'sage', registrationPaid: true, monthlyPaid: true },
    { id: 1023, name: 'Yusuf Ibrahim', age: 16, gender: 'Male', address: '7 Cedar Lane', phone: '555-0191', result: '92%', registrationFee: 100, monthlyFee: 65, classification: 'boarding', initials: 'YI', tone: 'sand' },
    { id: 1022, name: 'Maryam Abdullah', age: 19, gender: 'Female', address: '42 Palm Street', phone: '555-0182', result: '95%', registrationFee: 110, monthlyFee: 70, classification: 'ladies', initials: 'MA', tone: 'rose' },
    { id: 1021, name: 'Bilal Mohammed', age: 13, gender: 'Male', address: '9 Market View', phone: '555-0167', result: '84%', registrationFee: 80, monthlyFee: 45, classification: 'weekend', initials: 'BM', tone: 'blue' },
    { id: 1019, name: 'Ismail Saeed', age: 11, gender: 'Male', address: '16 River Walk', phone: '555-0148', result: '87%', registrationFee: 60, monthlyFee: 35, classification: 'daily', initials: 'IS', tone: 'sage', registrationPaid: true },
    { id: 1020, name: 'Omar Farooq', age: 23, gender: 'Male', address: '33 Lake Avenue', phone: '555-0105', result: '90%', registrationFee: 120, monthlyFee: 75, classification: 'university', initials: 'OF', tone: 'violet' },
  ],
  teachers: [
    { id: 201, name: 'Ustadh Hamza Noor', age: 41, gender: 'Male', address: '18 Mosque Close', phone: '555-0131', subject: 'Qur’an & Tajweed', salary: 820, initials: 'HN', tone: 'sage' },
    { id: 202, name: 'Ustadha Safiya Ali', age: 36, gender: 'Female', address: '4 Olive Crescent', phone: '555-0193', subject: 'Fiqh & Seerah', salary: 780, initials: 'SA', tone: 'rose' },
    { id: 203, name: 'Ustadh Idris Musa', age: 45, gender: 'Male', address: '25 North Road', phone: '555-0158', subject: 'Arabic Language', salary: 850, initials: 'IM', tone: 'sand' },
  ],
  exams: [],
  properties: [
    { id: 301, name: 'Student desks', unit: 'pieces', price: 48, quantity: 42, description: 'Solid wood classroom desks' },
    { id: 302, name: 'Prayer mats', unit: 'pieces', price: 22, quantity: 85, description: 'Main prayer hall carpet mats' },
    { id: 303, name: 'Desktop computers', unit: 'sets', price: 620, quantity: 6, description: 'Administration office equipment' },
    { id: 304, name: 'Water dispensers', unit: 'units', price: 180, quantity: 4, description: 'For student and visitor areas' },
  ],
}

