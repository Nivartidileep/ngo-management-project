export const PROGRAMS = [
  { id: 1, title: 'Education for All', tag: 'Education', goal: 200000, base: 85000,
    desc: 'Free tuition, books and school kits for children from low-income families.' },
  { id: 2, title: 'Community Health Camps', tag: 'Health', goal: 150000, base: 60000,
    desc: 'Free check-ups, medicines and awareness sessions in rural villages.' },
  { id: 3, title: 'Green Earth Drive', tag: 'Environment', goal: 100000, base: 40000,
    desc: 'Tree planting, clean-up drives and waste awareness in local communities.' },
  { id: 4, title: 'Food for Families', tag: 'Food', goal: 120000, base: 30000,
    desc: 'Monthly ration kits and hot meals for families who need support.' },
  { id: 5, title: 'Safe Drinking Water', tag: 'Water', goal: 180000, base: 50000,
    desc: 'Clean water points and filters for villages without safe drinking water.' },
  { id: 6, title: 'Women Skill Training', tag: 'Empowerment', goal: 90000, base: 25000,
    desc: 'Tailoring, computer and small business training for women.' },
]

export const SEED = {
  donors: [
    { id: 1, name: 'Ravi Kumar', phone: '9876543210', email: 'ravi@example.com', city: 'Visakhapatnam' },
    { id: 2, name: 'Lakshmi Devi', phone: '9123456780', email: 'lakshmi@example.com', city: 'Vijayawada' }],
  volunteers: [
    { id: 1, name: 'Anil', phone: '9988776655', skill: 'Teaching', status: 'Active' },
    { id: 2, name: 'Sneha', phone: '9090909090', skill: 'First aid', status: 'Active' }],
  events: [
    { id: 1, title: 'Food Distribution Drive', date: '2026-12-15', location: 'Visakhapatnam', status: 'Upcoming' },
    { id: 2, title: 'Tree Plantation Day', date: '2027-01-10', location: 'Parvathipuram', status: 'Upcoming' },
    { id: 3, title: 'Free Health Camp', date: '2026-10-02', location: 'Parvathipuram', status: 'Completed' },
    { id: 4, title: 'Back to School Kit Drive', date: '2026-06-12', location: 'Vizianagaram', status: 'Completed' }],
  donations: [
    { id: 1, donorId: 1, amount: 5000, date: '2026-11-10', purpose: 'Education for All', mode: 'UPI' },
    { id: 2, donorId: 2, amount: 2500, date: '2026-11-20', purpose: 'Food for Families', mode: 'Cash' }],
}
